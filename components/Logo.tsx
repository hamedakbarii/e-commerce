import { useRouter } from "next/navigation";

const Logo = () => {
  const router = useRouter();

  return (
    <div
      onClick={() => {
        router.push("/");
      }}
      className="cursor-pointer"
    >
      Logo
    </div>
  );
};

export default Logo;
