import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DashboardPage } from "@/pages/Dashboard";
import { seedDatabase } from "@/constants/mock-data";

vi.mock("@/hooks/useWorkspace", () => ({
  useWorkspace: () => ({ database: seedDatabase, loading: false }),
}));

describe("DashboardPage", () => {
  it("renderiza KPIs principais", () => {
    render(<DashboardPage />);
    expect(screen.getByText(/dashboard executivo/i)).toBeInTheDocument();
    expect(screen.getByText(/total de projectos/i)).toBeInTheDocument();
    expect(screen.getByText(/total de tarefas/i)).toBeInTheDocument();
  });
});

