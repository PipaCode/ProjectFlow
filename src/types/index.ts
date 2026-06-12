export type UserRole = "admin" | "manager" | "collaborator";

export type ProjectStatus = "planning" | "active" | "on_hold" | "completed" | "cancelled";
export type ProjectPriority = "low" | "medium" | "high" | "critical";

export type TaskStatus = "backlog" | "todo" | "in_progress" | "in_review" | "done";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: UserRole;
  title: string;
  isActive: boolean;
  weeklyCapacity: number;
  timezone: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  ownerId: string;
  teamMemberIds: string[];
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  progress: number;
  budgetKz: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  assigneeId?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string;
  commentCount: number;
  attachmentsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskComment {
  id: string;
  taskId: string;
  authorId: string;
  content: string;
  mentions: string[];
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  entityType: "project" | "task" | "team";
  entityId: string;
  actorId: string;
  message: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: "task_due" | "comment" | "project_created" | "status_changed";
  title: string;
  description: string;
  read: boolean;
  entityId?: string;
  entityType?: "project" | "task";
  createdAt: string;
}

export interface WeeklyMetric {
  day: string;
  completed: number;
  created: number;
}

export interface PerformanceMetric {
  userId: string;
  completed: number;
  delayed: number;
  efficiency: number;
}

export interface DashboardStats {
  totalProjects: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  activeProjects: number;
  activeUsers: number;
}

export interface AppDatabase {
  users: AppUser[];
  projects: Project[];
  tasks: Task[];
  comments: TaskComment[];
  notifications: NotificationItem[];
  activities: ActivityItem[];
  weeklyMetrics: WeeklyMetric[];
  performance: PerformanceMetric[];
}

export interface ProjectFormValues {
  title: string;
  description: string;
  ownerId: string;
  startDate: string;
  endDate: string;
  priority: ProjectPriority;
  status: ProjectStatus;
  teamMemberIds: string[];
  budgetKz: number;
  tags: string;
}

export interface TaskFormValues {
  title: string;
  description: string;
  projectId: string;
  assigneeId?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string;
}

export interface LoginFormValues {
  email: string;
  password: string;
  remember: boolean;
}

export interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
  title: string;
}

export interface SettingsFormValues {
  companyName: string;
  timezone: string;
  notificationsEnabled: boolean;
  digestEnabled: boolean;
}
