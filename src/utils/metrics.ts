import type { AppDatabase, PerformanceMetric, TaskStatus } from "@/types";

const statusLabels: Record<TaskStatus, string> = {
  backlog: "Backlog",
  todo: "A Fazer",
  in_progress: "Em Progresso",
  in_review: "Em Revisão",
  done: "Concluído",
};

export const buildTaskStatusData = (database: AppDatabase) =>
  Object.entries(statusLabels).map(([status, label]) => ({
    name: label,
    value: database.tasks.filter((task) => task.status === status).length,
  }));

export const buildProjectPriorityData = (database: AppDatabase) => {
  const labels = {
    low: "Baixa",
    medium: "Média",
    high: "Alta",
    critical: "Crítica",
  } as const;

  return Object.entries(labels).map(([priority, name]) => ({
    name,
    value: database.projects.filter((project) => project.priority === priority).length,
  }));
};

export const buildDelayRate = (database: AppDatabase) => {
  const total = database.tasks.length || 1;
  const delayed = database.tasks.filter((task) => task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "done").length;
  return Math.round((delayed / total) * 100);
};

export const getTopPerformer = (performance: PerformanceMetric[]) => [...performance].sort((a, b) => b.efficiency - a.efficiency)[0];
