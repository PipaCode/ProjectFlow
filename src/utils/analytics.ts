import type { AppUser, PerformanceMetric, Task, WeeklyMetric } from "@/types";

const DAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const isoDayKey = (date: Date) => startOfDay(date).toISOString().slice(0, 10);

export const deriveWeeklyMetrics = (tasks: Task[], reference = new Date()): WeeklyMetric[] => {
  const days: Array<{ date: Date; key: string; label: string }> = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(reference);
    date.setDate(reference.getDate() - offset);
    const key = isoDayKey(date);
    const dayLabel = DAY_LABELS[date.getDay()];
    days.push({ date, key, label: dayLabel });
  }

  return days.map(({ key, label }) => {
    const created = tasks.filter((task) => task.createdAt.slice(0, 10) === key).length;
    const completed = tasks.filter((task) => task.status === "done" && task.updatedAt.slice(0, 10) === key).length;
    return { day: label, created, completed };
  });
};

export const derivePerformanceMetrics = (users: AppUser[], tasks: Task[]): PerformanceMetric[] => {
  return users.map((user) => {
    const assigned = tasks.filter((task) => task.assigneeId === user.id);
    const completed = assigned.filter((task) => task.status === "done").length;
    const delayed = assigned.filter((task) => task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "done").length;
    const denominator = assigned.length || 1;
    const efficiency = Math.max(0, Math.min(100, Math.round((completed / denominator) * 100 - delayed * 3)));

    return { userId: user.id, completed, delayed, efficiency };
  });
};

