import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Button, Card } from "@/components/ui/primitives";

export const NotFoundPage = () => (
  <div className="flex min-h-[70vh] items-center justify-center">
    <Card className="max-w-lg space-y-4 text-center">
      <p className="text-3xl font-bold text-slate-900 dark:text-white">Página não encontrada</p>
      <p className="text-sm text-slate-500 dark:text-slate-400">O recurso solicitado não existe ou foi movido.</p>
      <Button asChild>
        <Link to="/dashboard">
          <ArrowLeft className="h-4 w-4" />
          Voltar ao dashboard
        </Link>
      </Button>
    </Card>
  </div>
);

