export interface AdminUser {
  id: string;
  fullName: string;
  userName: string;
  email: string;
  phone: string;
  role: string;
  status: string;
  joinDate: string;
  lastActive: string;
  avatar: string;
}

export interface AdminUserListParams {
  PageNumber?: number;
  PageSize?: number;
  Search?: string;
  Role?: string;
  Status?: string;
}

export interface AdminUserSummary {
  total: number;
  active: number;
  inactive: number;
  blocked: number;
}

export interface AdminUserListResult {
  users: AdminUser[];
  summary: AdminUserSummary;
  totalCount: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(source: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) {
      return String(value);
    }
  }
  return "";
}

function normalizeRole(value: unknown) {
  if (typeof value === "number") {
    return value === 1 ? "admin" : "customer";
  }

  const role = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (role.includes("admin")) return "admin";
  if (role.includes("customer") || role.includes("user")) return "customer";
  return role || "customer";
}

function normalizeStatus(value: unknown) {
  if (typeof value === "boolean") {
    return value ? "active" : "inactive";
  }

  if (typeof value === "number") {
    if (value === 0) return "inactive";
    if (value === 1) return "active";
    return String(value);
  }

  const status = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (status.includes("block") || status.includes("ban")) return "blocked";
  if (status.includes("inactive") || status.includes("disable")) {
    return "inactive";
  }
  if (status.includes("active") || status.includes("enable")) return "active";
  if (status === "false") return "inactive";
  if (status === "true") return "active";
  return status || "active";
}

function normalizeUser(item: Record<string, unknown>): AdminUser {
  const firstName = readString(item, ["firstName", "firstname"]);
  const lastName = readString(item, ["lastName", "lastname"]);
  const fullNameFromParts = [firstName, lastName].filter(Boolean).join(" ");
  const userName = readString(item, [
    "userName",
    "username",
    "userTitle",
    "userTitleName",
  ]);
  const fullName =
    readString(item, ["fullName", "name", "displayName"]) ||
    fullNameFromParts ||
    userName ||
    "بدون نام";
  const email =
    readString(item, ["email", "emailAddress", "userEmail"]) || "";
  const phone = readString(item, [
    "phoneNumber",
    "mobile",
    "mobileNumber",
    "phone",
  ]);
  const roleRaw =
    item.role ??
    item.roleName ??
    (Array.isArray(item.roles) ? item.roles[0] : undefined);
  const statusRaw =
    item.status ?? item.userStatus ?? item.isActive ?? item.active;
  const avatar = readString(item, [
    "avatar",
    "avatarUrl",
    "image",
    "imageUrl",
    "profileImage",
  ]);

  return {
    id:
      readString(item, ["id", "userId", "userID"]) ||
      String(Date.now() + Math.random()),
    fullName,
    userName,
    email,
    phone,
    role: normalizeRole(roleRaw),
    status: normalizeStatus(statusRaw),
    joinDate: readString(item, [
      "joinedAt",
      "createdAt",
      "createdDate",
      "registerDate",
      "registeredAt",
      "joinDate",
      "creationDate",
    ]),
    lastActive: readString(item, [
      "lastActivityAt",
      "lastActive",
      "lastActiveAt",
      "lastLogin",
      "lastLoginAt",
      "lastSeen",
      "updatedAt",
    ]),
    avatar,
  };
}

function extractList(response: unknown) {
  if (Array.isArray(response)) return response;
  if (!isRecord(response)) return [];

  if (Array.isArray(response.list)) return response.list;
  if (Array.isArray(response.items)) return response.items;
  if (Array.isArray(response.data)) return response.data;

  if (isRecord(response.data)) {
    if (Array.isArray(response.data.list)) return response.data.list;
    if (Array.isArray(response.data.items)) return response.data.items;
    if (isRecord(response.data.data)) {
      if (Array.isArray(response.data.data.list)) {
        return response.data.data.list;
      }
      if (Array.isArray(response.data.data.items)) {
        return response.data.data.items;
      }
    }
  }

  return [];
}

function extractPagination(response: unknown) {
  if (!isRecord(response)) return null;

  if (isRecord(response.pagination)) return response.pagination;
  if (isRecord(response.items) || isRecord(response.summary)) return response;
  if (isRecord(response.data)) {
    if (isRecord(response.data.pagination)) return response.data.pagination;
    if (
      "totalCount" in response.data ||
      "totalPages" in response.data ||
      "pageNumber" in response.data ||
      "pageSize" in response.data
    ) {
      return response.data;
    }
    if (
      isRecord(response.data.data) &&
      isRecord(response.data.data.pagination)
    ) {
      return response.data.data.pagination;
    }
  }

  return null;
}

function extractSummary(response: unknown): AdminUserSummary | null {
  if (!isRecord(response)) return null;

  let source: Record<string, unknown> = response;

  if (isRecord(response.data)) {
    source = response.data;
    if (isRecord(response.data.data)) {
      source = response.data.data;
    }
  }

  const summary = isRecord(source.summary) ? source.summary : null;
  if (!summary) return null;

  return {
    total: readNumber(summary, "total"),
    active: readNumber(summary, "active"),
    inactive: readNumber(summary, "inactive"),
    blocked: readNumber(summary, "blocked"),
  };
}

function readNumber(source: Record<string, unknown>, key: string) {
  const value = Number(source[key]);
  return Number.isFinite(value) ? value : 0;
}

function buildQuery(params?: AdminUserListParams) {
  if (!params) return "";

  const searchParams = new URLSearchParams();

  if (params.PageNumber) {
    searchParams.set("PageNumber", String(params.PageNumber));
  }
  if (params.PageSize) {
    searchParams.set("PageSize", String(params.PageSize));
  }
  if (params.Search?.trim()) {
    searchParams.set("Search", params.Search.trim());
  }
  if (params.Role) searchParams.set("Role", params.Role);
  if (params.Status) searchParams.set("Status", params.Status);

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

async function getErrorMessage(response: Response) {
  const body = await response.json().catch(() => null);

  if (typeof body?.error === "string" && body.error) return body.error;
  if (typeof body?.message === "string" && body.message) return body.message;
  if (Array.isArray(body?.errors) && body.errors.length > 0) {
    const messages = body.errors.filter(
      (item: unknown): item is string =>
        typeof item === "string" && item.trim().length > 0,
    );
    if (messages.length > 0) return messages.join(" | ");
  }

  return "خطا در ارتباط با سرور";
}

export const userService = {
  getAdminUsers: async (
    params?: AdminUserListParams,
  ): Promise<AdminUserListResult> => {
    const response = await fetch(`/api/User/Admin${buildQuery(params)}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    const body = await response.json().catch(() => null);
    const list = extractList(body);
    const pagination = extractPagination(body);
    const summary = extractSummary(body);
    const users = list.filter(isRecord).map(normalizeUser);
    const pageNumber = params?.PageNumber ?? 1;
    const pageSize = params?.PageSize ?? users.length;
    const totalCount = pagination
      ? readNumber(pagination, "totalCount")
      : (summary?.total ?? users.length);
    const totalPages = pagination
      ? readNumber(pagination, "totalPages")
      : Math.max(1, Math.ceil(totalCount / Math.max(1, pageSize)));

    return {
      users,
      summary: summary ?? {
        total: totalCount,
        active: users.filter((user) => user.status === "active").length,
        inactive: users.filter((user) => user.status === "inactive").length,
        blocked: users.filter((user) => user.status === "blocked").length,
      },
      totalCount,
      totalPages,
      pageNumber: pagination
        ? readNumber(pagination, "pageNumber") || pageNumber
        : pageNumber,
      pageSize: pagination
        ? readNumber(pagination, "pageSize") || pageSize
        : pageSize,
    };
  },
};
