import { Bell, Check } from "lucide-react";
import { useMemo } from "react";
import { Badge, Button, Card, EmptyState, PageHeader } from "@/components/ui/primitives";
import { useAuth } from "@/hooks/useAuth";
import { useWorkspace } from "@/hooks/useWorkspace";
import { relativeDate } from "@/utils/format";

export const NotificationsPage = () => {
  const { user } = useAuth();
  const { database, markNotificationsRead } = useWorkspace();

  const notifications = useMemo(
    () => database.notifications.filter((item) => (user ? item.userId === user.id : true)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [database.notifications, user],
  );

  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Notificações"
        description="Central de alertas para tarefas vencidas, comentários e alterações de estado."
        action={
          <Button
            variant="secondary"
            disabled={!user || !unreadCount}
            onClick={async () => {
              if (!user) return;
              await markNotificationsRead(user.id);
            }}
          >
            <Check className="h-4 w-4" />
            Marcar como lidas
          </Button>
        }
      />

      {notifications.length ? (
        <div className="space-y-4">
          {notifications.map((item) => (
            <Card key={item.id} className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100">
                  <Bell className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                    {!item.read ? <Badge tone="warning">Novo</Badge> : <Badge tone="neutral">Lido</Badge>}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{item.description}</p>
                </div>
              </div>
              <p className="text-xs text-slate-400">{relativeDate(item.createdAt)}</p>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState title="Sem notificações" description="Os alertas do workspace aparecerão aqui assim que houver actividade." />
      )}
    </div>
  );
};

