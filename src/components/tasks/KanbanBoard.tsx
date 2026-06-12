import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useMemo, useState } from "react";
import { TaskCard } from "@/components/tasks/TaskCard";
import { cn } from "@/lib/utils";
import type { AppUser, Project, Task, TaskStatus } from "@/types";

const columns: Array<{ id: TaskStatus; label: string }> = [
  { id: "backlog", label: "Backlog" },
  { id: "todo", label: "A Fazer" },
  { id: "in_progress", label: "Em Progresso" },
  { id: "in_review", label: "Em Revisão" },
  { id: "done", label: "Concluído" },
];

const statusFromId = (id: string): TaskStatus | null => {
  const match = columns.find((column) => column.id === id);
  return match ? match.id : null;
};

const KanbanColumn = ({
  status,
  label,
  tasks,
  projects,
  users,
  onOpenTask,
}: {
  status: TaskStatus;
  label: string;
  tasks: Task[];
  projects: Project[];
  users: AppUser[];
  onOpenTask: (task: Task) => void;
}) => {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const projectMap = useMemo(() => new Map(projects.map((project) => [project.id, project])), [projects]);
  const userMap = useMemo(() => new Map(users.map((user) => [user.id, user])), [users]);

  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between rounded-3xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-950">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">{label}</p>
        <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {tasks.length}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className={cn(
          "mt-4 min-h-[240px] space-y-3 rounded-3xl border border-dashed border-slate-200 bg-slate-50/70 p-3 transition dark:border-slate-800 dark:bg-slate-900/25",
          isOver && "border-brand-300 bg-brand-50/50 dark:border-brand-500/40 dark:bg-brand-500/10",
        )}
      >
        <SortableContext items={tasks.map((item) => item.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              project={projectMap.get(task.projectId)}
              assignee={task.assigneeId ? userMap.get(task.assigneeId) : undefined}
              onOpen={onOpenTask}
            />
          ))}
        </SortableContext>
      </div>
    </div>
  );
};

export const KanbanBoard = ({
  tasks,
  projects,
  users,
  onOpenTask,
  onUpdateTaskStatus,
}: {
  tasks: Task[];
  projects: Project[];
  users: AppUser[];
  onOpenTask: (task: Task) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => Promise<void>;
}) => {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const [activeId, setActiveId] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = {
      backlog: [],
      todo: [],
      in_progress: [],
      in_review: [],
      done: [],
    };
    tasks.forEach((task) => {
      map[task.status].push(task);
    });

    (Object.keys(map) as TaskStatus[]).forEach((status) => {
      map[status].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    });

    return map;
  }, [tasks]);

  const onDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeTaskId = String(active.id);
    const overId = String(over.id);

    const task = tasks.find((item) => item.id === activeTaskId);
    if (!task) return;

    const columnStatus = statusFromId(overId);
    const overTask = tasks.find((item) => item.id === overId);
    const targetStatus = columnStatus ?? overTask?.status ?? null;

    if (!targetStatus || targetStatus === task.status) return;
    await onUpdateTaskStatus(task.id, targetStatus);
  };

  const activeTask = activeId ? tasks.find((task) => task.id === activeId) ?? null : null;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(event) => setActiveId(String(event.active.id))}
      onDragCancel={() => setActiveId(null)}
      onDragEnd={onDragEnd}
    >
      <div className="grid gap-4 lg:grid-cols-5">
        {columns.map((column) => (
          <KanbanColumn
            key={column.id}
            status={column.id}
            label={column.label}
            tasks={grouped[column.id] ?? []}
            projects={projects}
            users={users}
            onOpenTask={onOpenTask}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? (
          <div className="w-[320px]">
            <TaskCard
              task={activeTask}
              project={projects.find((project) => project.id === activeTask.projectId)}
              assignee={activeTask.assigneeId ? users.find((item) => item.id === activeTask.assigneeId) : undefined}
              onOpen={onOpenTask}
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};
