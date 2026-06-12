import { MessageSquare, Send, UserCircle2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge, Button, Card, SkeletonBlock, TextArea } from "@/components/ui/primitives";
import { useAuth } from "@/hooks/useAuth";
import { useWorkspace } from "@/hooks/useWorkspace";
import { useToast } from "@/hooks/useToast";
import type { AppUser, Project, Task, TaskComment, TaskStatus } from "@/types";
import { relativeDate } from "@/utils/format";

const statusLabel: Record<TaskStatus, string> = {
  backlog: "Backlog",
  todo: "A Fazer",
  in_progress: "Em Progresso",
  in_review: "Em Revisão",
  done: "Concluído",
};

const statusTone: Record<TaskStatus, "neutral" | "info" | "warning" | "success"> = {
  backlog: "neutral",
  todo: "info",
  in_progress: "warning",
  in_review: "warning",
  done: "success",
};

const priorityLabel: Record<Task["priority"], string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
  urgent: "Urgente",
};

const priorityTone: Record<Task["priority"], "neutral" | "info" | "warning" | "danger"> = {
  low: "neutral",
  medium: "info",
  high: "warning",
  urgent: "danger",
};

export const TaskDetails = ({
  task,
  project,
  assignee,
  onStatusChange,
}: {
  task: Task;
  project?: Project;
  assignee?: AppUser;
  onStatusChange?: (taskId: string, status: TaskStatus) => void;
}) => {
  const { user } = useAuth();
  const { listCommentsByTask, addTaskComment, updateTaskStatus, database } = useWorkspace();
  const { showToast } = useToast();
  const [comments, setComments] = useState<TaskComment[] | null>(null);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const authorMap = useMemo(
    () => new Map(database.users.map((u) => [u.id, u])),
    [database.users],
  );

  useEffect(() => {
    let mounted = true;
    setComments(null);
    listCommentsByTask(task.id)
      .then((items) => { if (mounted) setComments(items); })
      .catch(() => { if (mounted) setComments([]); });
    return () => { mounted = false; };
  }, [listCommentsByTask, task.id]);

  const canChangeStatus =
    user?.role === "admin" ||
    user?.role === "manager" ||
    user?.id === task.assigneeId;

  const handleStatusChange = async (newStatus: TaskStatus) => {
    if (!canChangeStatus) {
      showToast({ title: "Sem permissão", description: "Apenas o responsável ou gestores podem alterar o estado.", variant: "error" });
      return;
    }
    setUpdatingStatus(true);
    try {
      await updateTaskStatus(task.id, newStatus);
      onStatusChange?.(task.id, newStatus);
      showToast({ title: "Estado actualizado", description: `Tarefa movida para ${statusLabel[newStatus]}.`, variant: "success" });
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-3">
        <div>
          <p className="text-lg font-semibold text-slate-900 dark:text-white">{task.title}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{project?.title ?? "Sem projecto"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone={statusTone[task.status]}>{statusLabel[task.status]}</Badge>
          <Badge tone={priorityTone[task.priority]}>{priorityLabel[task.priority]}</Badge>
          {task.dueDate && <Badge tone="neutral">Prazo: {relativeDate(task.dueDate)}</Badge>}
        </div>
      </div>

      {/* Assignee */}
      <Card className="flex items-center gap-3 py-3">
        <UserCircle2 className="h-5 w-5 flex-shrink-0 text-slate-400" />
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Responsável</p>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {assignee?.name ?? "Sem responsável"}
          </p>
        </div>
        {assignee && (
          <div className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
            {assignee.name.slice(0, 2).toUpperCase()}
          </div>
        )}
      </Card>

      {/* Description */}
      {task.description && (
        <Card className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Descrição</p>
          <p className="text-sm text-slate-600 dark:text-slate-300">{task.description}</p>
        </Card>
      )}

      {/* Change status */}
      {canChangeStatus && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Alterar estado
          </p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(statusLabel) as TaskStatus[]).map((s) => (
              <button
                key={s}
                disabled={task.status === s || updatingStatus}
                onClick={() => handleStatusChange(s)}
                className={[
                  "rounded-xl px-3 py-1.5 text-xs font-semibold transition",
                  task.status === s
                    ? "cursor-default bg-brand-600 text-white opacity-90"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
                ].join(" ")}
              >
                {statusLabel[s]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Comments */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-slate-400" />
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Comentários
            {comments !== null && (
              <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                {comments.length}
              </span>
            )}
          </p>
        </div>

        {comments === null ? (
          <div className="space-y-3">
            <SkeletonBlock className="h-20 w-full" />
            <SkeletonBlock className="h-16 w-full" />
          </div>
        ) : comments.length > 0 ? (
          <div className="space-y-3">
            {comments.map((comment) => {
              const author = authorMap.get(comment.authorId);
              const isOwn = comment.authorId === user?.id;
              return (
                <div
                  key={comment.id}
                  className={[
                    "rounded-2xl border p-4",
                    isOwn
                      ? "border-brand-200 bg-brand-50 dark:border-brand-500/30 dark:bg-brand-500/10"
                      : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950",
                  ].join(" ")}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-100 text-[10px] font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                        {author?.name.slice(0, 2).toUpperCase() ?? "?"}
                      </div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {author?.name ?? comment.authorId}
                        {isOwn && (
                          <span className="ml-1 text-xs font-normal text-slate-400">(você)</span>
                        )}
                      </p>
                    </div>
                    <p className="text-xs text-slate-400">{relativeDate(comment.createdAt)}</p>
                  </div>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    {comment.content}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Sem comentários. Use @Nome para mencionar colegas.
          </p>
        )}

        {/* New comment */}
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
          <TextArea
            label="Novo comentário"
            placeholder="Escreva um comentário... use @Nome para mencionar alguém"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              Membros disponíveis:{" "}
              {database.users
                .slice(0, 3)
                .map((u) => `@${u.name.split(" ")[0]}`)
                .join(", ")}
              {database.users.length > 3 && "..."}
            </p>
            <Button
              type="button"
              size="sm"
              disabled={!content.trim() || submitting || !user}
              onClick={async () => {
                if (!user) return;
                setSubmitting(true);
                try {
                  const created = await addTaskComment(task.id, user.id, content.trim());
                  setComments((prev) => (prev ? [created, ...prev] : [created]));
                  setContent("");
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              <Send className="h-4 w-4" />
              {submitting ? "A enviar..." : "Comentar"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
