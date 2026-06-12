// WorkspaceContext — uses only the local database.
// Firebase/Firestore has been removed; all data operations go through
// local-database + app-service, which store state in localStorage.
// If you want a real backend, swap the local-database calls for your own API.

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { appService } from "@/services/app-service";
import { readDatabase, subscribeToDatabase, writeDatabase } from "@/services/local-database";
import { seedDatabase } from "@/constants/mock-data";
import type {
  AppDatabase,
  AppUser,
  Project,
  ProjectFormValues,
  Task,
  TaskComment,
  TaskFormValues,
  TaskStatus,
  UserRole,
} from "@/types";

// ---------------------------------------------------------------------------
// Context shape
// ---------------------------------------------------------------------------

interface WorkspaceContextValue {
  database: AppDatabase;
  loading: boolean;
  updateUser: (
    userId: string,
    patch: Partial<Pick<AppUser, "name" | "title" | "role" | "isActive" | "weeklyCapacity" | "timezone">>,
  ) => Promise<void>;
  createProject: (values: ProjectFormValues) => Promise<Project>;
  updateProject: (projectId: string, values: ProjectFormValues) => Promise<void>;
  removeProject: (projectId: string) => Promise<void>;
  createTask: (values: TaskFormValues) => Promise<Task>;
  updateTask: (taskId: string, values: TaskFormValues) => Promise<void>;
  removeTask: (taskId: string) => Promise<void>;
  updateTaskStatus: (taskId: string, status: TaskStatus) => Promise<void>;
  addTaskComment: (taskId: string, authorId: string, content: string) => Promise<TaskComment>;
  listCommentsByTask: (taskId: string) => Promise<TaskComment[]>;
  markNotificationsRead: (userId: string) => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(undefined);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const ensureIso = (value: unknown) =>
  typeof value === "string" ? value : new Date().toISOString();

const normalizeUser = (user: AppUser): AppUser => ({
  ...user,
  createdAt: ensureIso(user.createdAt),
  updatedAt: ensureIso(user.updatedAt),
});

const normalizeProject = (project: Project): Project => ({
  ...project,
  createdAt: ensureIso(project.createdAt),
  updatedAt: ensureIso(project.updatedAt),
});

const normalizeTask = (task: Task): Task => ({
  ...task,
  createdAt: ensureIso(task.createdAt),
  updatedAt: ensureIso(task.updatedAt),
});

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export const WorkspaceProvider = ({
  children,
  user,
}: {
  children: ReactNode;
  user: AppUser | null;
}) => {
  const [database, setDatabase] = useState<AppDatabase>(() => readDatabase());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToDatabase(() => {
      const latest = readDatabase();
      setDatabase({
        ...latest,
        users: latest.users.map(normalizeUser),
        projects: latest.projects.map(normalizeProject),
        tasks: latest.tasks.map(normalizeTask),
        weeklyMetrics: latest.weeklyMetrics?.length
          ? latest.weeklyMetrics
          : seedDatabase.weeklyMetrics,
        performance: latest.performance?.length
          ? latest.performance
          : seedDatabase.performance,
      });
      setLoading(false);
    });

    // Trigger initial read
    const initial = readDatabase();
    setDatabase({
      ...initial,
      users: initial.users.map(normalizeUser),
      projects: initial.projects.map(normalizeProject),
      tasks: initial.tasks.map(normalizeTask),
      weeklyMetrics: initial.weeklyMetrics?.length
        ? initial.weeklyMetrics
        : seedDatabase.weeklyMetrics,
      performance: initial.performance?.length
        ? initial.performance
        : seedDatabase.performance,
    });
    setLoading(false);

    return unsubscribe;
  }, [user]);

  const actions = useMemo<WorkspaceContextValue>(
    () => ({
      database,
      loading,

      async updateUser(userId, patch) {
        const role = patch.role as UserRole | undefined;
        if (role && !["admin", "manager", "collaborator"].includes(role)) {
          throw new Error("Role inválido.");
        }
        const current = readDatabase();
        writeDatabase({
          ...current,
          users: current.users.map((item) =>
            item.id === userId
              ? { ...item, ...patch, updatedAt: new Date().toISOString() }
              : item,
          ),
        });
      },

      async createProject(values) {
        return appService.createProject(values);
      },

      async updateProject(projectId, values) {
        appService.updateProject(projectId, values);
      },

      async removeProject(projectId) {
        appService.removeProject(projectId);
      },

      async createTask(values) {
        return appService.createTask(values);
      },

      async updateTask(taskId, values) {
        appService.updateTask(taskId, values);
      },

      async removeTask(taskId) {
        appService.removeTask(taskId);
      },

      async updateTaskStatus(taskId, status) {
        appService.updateTaskStatus(taskId, status);
      },

      async addTaskComment(taskId, authorId, content) {
        return appService.addTaskComment(taskId, authorId, content);
      },

      async listCommentsByTask(taskId) {
        return appService.getCommentsByTask(taskId);
      },

      async markNotificationsRead(userId) {
        appService.markNotificationsRead(userId);
      },
    }),
    [database, loading],
  );

  return (
    <WorkspaceContext.Provider value={actions}>
      {children}
    </WorkspaceContext.Provider>
  );
};

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export const useWorkspaceContext = () => {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error(
      "useWorkspaceContext deve ser usado dentro de WorkspaceProvider",
    );
  }
  return context;
};
