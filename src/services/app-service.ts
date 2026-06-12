import { readDatabase, writeDatabase } from "@/services/local-database";
import type {
  DashboardStats,
  Project,
  ProjectFormValues,
  Task,
  TaskComment,
  TaskFormValues,
  TaskStatus,
} from "@/types";

export const appService = {
  listProjects() {
    return readDatabase().projects.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  getProject(projectId: string) {
    return readDatabase().projects.find((project) => project.id === projectId) ?? null;
  },

  createProject(values: ProjectFormValues) {
    const database = readDatabase();
    const now = new Date().toISOString();
    const project: Project = {
      id: crypto.randomUUID(),
      title: values.title,
      description: values.description,
      ownerId: values.ownerId,
      teamMemberIds: values.teamMemberIds,
      startDate: values.startDate,
      endDate: values.endDate,
      priority: values.priority,
      status: values.status,
      progress: values.status === "completed" ? 100 : 12,
      budgetKz: Number(values.budgetKz) || 0,
      tags: values.tags
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      createdAt: now,
      updatedAt: now,
    };

    database.projects.unshift(project);
    database.activities.unshift({
      id: crypto.randomUUID(),
      entityType: "project",
      entityId: project.id,
      actorId: values.ownerId,
      message: `criou o projecto '${project.title}'`,
      createdAt: now,
    });
    writeDatabase(database);
    return project;
  },

  updateProject(projectId: string, values: ProjectFormValues) {
    const database = readDatabase();
    database.projects = database.projects.map((project) =>
      project.id === projectId
        ? {
            ...project,
            title: values.title,
            description: values.description,
            ownerId: values.ownerId,
            startDate: values.startDate,
            endDate: values.endDate,
            priority: values.priority,
            status: values.status,
            teamMemberIds: values.teamMemberIds,
            budgetKz: Number(values.budgetKz) || 0,
            tags: values.tags
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean),
            updatedAt: new Date().toISOString(),
          }
        : project,
    );
    writeDatabase(database);
  },

  removeProject(projectId: string) {
    const database = readDatabase();
    database.projects = database.projects.filter((project) => project.id !== projectId);
    database.tasks = database.tasks.filter((task) => task.projectId !== projectId);
    writeDatabase(database);
  },

  listTasks() {
    return readDatabase().tasks.sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
  },

  listTasksByProject(projectId: string) {
    return readDatabase().tasks.filter((task) => task.projectId === projectId);
  },

  getTask(taskId: string) {
    return readDatabase().tasks.find((task) => task.id === taskId) ?? null;
  },

  createTask(values: TaskFormValues) {
    const database = readDatabase();
    const now = new Date().toISOString();
    const task: Task = {
      id: crypto.randomUUID(),
      title: values.title,
      description: values.description,
      projectId: values.projectId,
      assigneeId: values.assigneeId,
      priority: values.priority,
      status: values.status,
      dueDate: values.dueDate,
      commentCount: 0,
      attachmentsCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    database.tasks.unshift(task);
    writeDatabase(database);
    return task;
  },

  updateTask(taskId: string, values: TaskFormValues) {
    const database = readDatabase();
    database.tasks = database.tasks.map((task) =>
      task.id === taskId
        ? {
            ...task,
            title: values.title,
            description: values.description,
            projectId: values.projectId,
            assigneeId: values.assigneeId,
            priority: values.priority,
            status: values.status,
            dueDate: values.dueDate,
            updatedAt: new Date().toISOString(),
          }
        : task,
    );
    writeDatabase(database);
  },

  removeTask(taskId: string) {
    const database = readDatabase();
    database.tasks = database.tasks.filter((task) => task.id !== taskId);
    database.comments = database.comments.filter((comment) => comment.taskId !== taskId);
    writeDatabase(database);
  },

  updateTaskStatus(taskId: string, status: TaskStatus) {
    const database = readDatabase();
    database.tasks = database.tasks.map((task) =>
      task.id === taskId ? { ...task, status, updatedAt: new Date().toISOString() } : task,
    );
    writeDatabase(database);
  },

  addTaskComment(taskId: string, authorId: string, content: string): TaskComment {
    const database = readDatabase();
    const mentions = Array.from(content.matchAll(/@([\wÀ-ÿ]+)/g)).map((match) => match[1]);
    const comment: TaskComment = {
      id: crypto.randomUUID(),
      taskId,
      authorId,
      content,
      mentions,
      createdAt: new Date().toISOString(),
    };

    database.comments.unshift(comment);
    database.tasks = database.tasks.map((task) =>
      task.id === taskId
        ? { ...task, commentCount: task.commentCount + 1, updatedAt: new Date().toISOString() }
        : task,
    );
    writeDatabase(database);
    return comment;
  },

  getCommentsByTask(taskId: string) {
    return readDatabase().comments.filter((comment) => comment.taskId === taskId);
  },

  listUsers() {
    return readDatabase().users;
  },

  listNotifications(userId: string) {
    return readDatabase().notifications.filter((notification) => notification.userId === userId);
  },

  markNotificationsRead(userId: string) {
    const database = readDatabase();
    database.notifications = database.notifications.map((notification) =>
      notification.userId === userId ? { ...notification, read: true } : notification,
    );
    writeDatabase(database);
  },

  getWorkspace() {
    return readDatabase();
  },

  getDashboardStats(): DashboardStats {
    const database = readDatabase();
    const completedTasks = database.tasks.filter((task) => task.status === "done").length;
    const pendingTasks = database.tasks.filter((task) => task.status !== "done").length;
    const activeProjects = database.projects.filter((project) => project.status === "active").length;
    const activeUsers = database.users.filter((user) => user.isActive).length;

    return {
      totalProjects: database.projects.length,
      totalTasks: database.tasks.length,
      completedTasks,
      pendingTasks,
      activeProjects,
      activeUsers,
    };
  },
};
