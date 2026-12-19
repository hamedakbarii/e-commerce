import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Task {
  id: string;
  title: string;
  description: string;
  createdAt: string;
}

interface TaskStore {
  tasks: Task[];
  addTask: (input: { title: string; description: string }) => Task;
}

let taskSequence = 0;

export const useTaskStore = create<TaskStore>()(
  persist(
    (set) => ({
      tasks: [],

      addTask: ({ title, description }) => {
        const task: Task = {
          id: `${Date.now().toString(36)}-${++taskSequence}`,
          title,
          description,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({ tasks: [task, ...state.tasks] }));

        return task;
      },
    }),
    { name: "task-storage" },
  ),
);
