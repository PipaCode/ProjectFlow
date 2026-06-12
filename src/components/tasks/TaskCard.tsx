import { CalendarDays, MessageSquare, Paperclip, User2 } from "lucide-react";
import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import type { Task, AppUser, Project } from "@/types";
import { Badge, Button } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import { relativeDate } from "@/utils/format";

const priorityTone = (priority: Task["priority"]) => {
  if (priority === "urgent") return "danger";
  if (priority === "high") return "warning";
  if (priority === "medium") return "info";
  return "neutral";
};

const priorityLabel: Record<Task["priority"], string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
  urgent: "Urgente",
};

export const TaskCard = ({
  task,
  project,
  assignee,
  onOpen,
}: {
  task: Task;
  project?: Project;
  assignee?: AppUser;
  onOpen: (task: Task) => void;
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "group rounded-3xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-300 dark:border-slate-800 dark:bg-slate-950",
        isDragging && "opacity-60 shadow-xl",
      )}
      {...attributes}
      {...listeners}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="font-semibold text-slate-900 dark:text-white">{task.title}</p>
          {project ? <p className="text-xs text-slate-500 dark:text-slate-400">{project.title}</p> : null}
        </div>
        <Badge tone={priorityTone(task.priority)}>{priorityLabel[task.priority]}</Badge>
      </div>

      <p className="mt-3 max-h-[4.5rem] overflow-hidden text-sm text-slate-600 dark:text-slate-300">{task.description}</p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-3">
          {task.dueDate ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 dark:bg-slate-800">
              <CalendarDays className="h-3.5 w-3.5" />
              {relativeDate(task.dueDate)}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1">
            <MessageSquare className="h-3.5 w-3.5" />
            {task.commentCount}
          </span>
          <span className="inline-flex items-center gap-1">
            <Paperclip className="h-3.5 w-3.5" />
            {task.attachmentsCount}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-brand-50 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-100">
            {assignee?.name ? assignee.name.slice(0, 2).toUpperCase() : <User2 className="h-4 w-4" />}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="opacity-0 transition group-hover:opacity-100"
            onClick={(event) => {
              event.stopPropagation();
              onOpen(task);
            }}
          >
            Abrir
          </Button>
        </div>
      </div>
    </div>
  );
};
