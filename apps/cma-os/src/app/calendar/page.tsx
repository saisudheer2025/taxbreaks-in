"use client";
import Link from "next/link";
import React from "react";
import { getComplianceTasks } from "@/lib/calendar";
import {
  STATUS_LABELS,
  STATUS_COLORS,
  TASK_TYPE_LABELS,
} from "@/lib/calendar";

function formatIndiaDate(isoDate: string): string {
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return isoDate;
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const day = Number(m[3]);
  const month = months[Number(m[2]) - 1];
  const year = Number(m[1]);
  return `${day} ${month} ${year}`;
}

const STATUS_ORDER = ["PENDING", "IN_PROGRESS", "REVIEW", "FILED", "BILLED"];

export default function CalendarPage() {
  const [tasks, setTasks] = React.useState<ComplianceTask[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    (async () => {
      const rows = await getComplianceTasks();
      setTasks(rows);
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-slate-900">Statutory Calendar</h1>
        <p className="text-slate-600 mt-2">Loading tasks&hellip;</p>
      </div>
    );
  }

  const overdue = tasks.filter(
    (t) => new Date(t.due_date) < new Date() && t.status !== "FILED",
  );
  const dueIn7 = tasks.filter(
    (t) =>
      new Date(t.due_date) >= new Date() &&
      // eslint-disable-next-line react-hooks/purity
      new Date(t.due_date) <= new Date(Date.now() + 7 * 86400000) &&
      t.status !== "FILED",
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-8">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-600" />
        <h1 className="text-3xl font-bold text-slate-900">Statutory Calendar</h1>
      </div>
      <p className="text-slate-600 mt-1">
        CRA-2/3/4, GST, and DSC tasks auto-computed from client Board meeting dates.
      </p>

      {/* KPI strip */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          label="Total Tasks"
          value={tasks.length.toString()}
          color="text-slate-700"
        />
        <StatCard
          label="Overdue"
          value={overdue.length.toString()}
          color="text-rose-700"
        />
        <StatCard
          label="Due in 7 Days"
          value={dueIn7.length.toString()}
          color="text-amber-700"
        />
        <StatCard
          label="Filed"
          value={tasks.filter((t) => t.status === "FILED").length.toString()}
          color="text-emerald-700"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming tasks list */}
        <section className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 mb-3">
            Upcoming Deadlines
          </h2>
          <div className="space-y-3">
            {tasks
              .filter((t) => t.status !== "FILED")
              .slice(0, 10)
              .map((t) => (
                <TaskCard key={t.id} task={t} />
              ))}
            {tasks.filter((t) => t.status !== "FILED").length === 0 && (
              <div className="p-4 text-center text-slate-500 text-sm">
                No upcoming tasks.
              </div>
            )}
          </div>
        </section>

        {/* Status Kanban mini */}
        <aside className="lg:col-span-1 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 mb-3">
            By Status
          </h2>
          <div className="space-y-3">
            {STATUS_ORDER.map((status) => {
              const count = tasks.filter((t) => t.status === status).length;
              return (
                <div
                  key={status}
                  className={`p-3 rounded-xl border ${STATUS_COLORS[status]}`}
                >
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{STATUS_LABELS[status]}</span>
                    <span className="font-bold">{count}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4">
            <Link
              href="/tasks"
              className="block w-full px-4 py-2.5 rounded-xl border border-slate-200 text-center text-sm font-medium text-emerald-700 hover:bg-emerald-50"
            >
              Open Kanban Board
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className={`p-4 rounded-xl border border-slate-200 bg-white shadow-sm ${color}`}>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
        {label}
      </p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}

function TaskCard({ task }: { task: ComplianceTask }) {
  const isOverdue =
    new Date(task.due_date) < new Date() && task.status !== "FILED";
  return (
    <div
      className={`p-4 rounded-xl border ${
        isOverdue
          ? "border-rose-200 bg-rose-50"
          : "border-slate-200 bg-white"
      } shadow-sm`}
    >
      <div className="flex justify-between items-start mb-2">
        <span className={`text-xs font-bold uppercase tracking-wider ${
          STATUS_COLORS[task.status]
        }`}>
          {STATUS_LABELS[task.status]}
        </span>
        {isOverdue && (
          <span className="text-xs font-bold text-rose-700">OVERDUE</span>
        )}
      </div>
      <div className="mb-2">
        <p className="font-medium text-slate-900 text-sm">
          {TASK_TYPE_LABELS[task.task_type] || task.task_type}
        </p>
        <p className="text-xs text-slate-500">FY {task.fy}</p>
      </div>
      <div className="flex items-center gap-2 text-sm text-slate-600">
        <span className="font-mono">{formatIndiaDate(task.due_date)}</span>
        <Link
          href={`/clients/${task.client_id}`}
          className="ml-auto text-xs font-medium text-emerald-700 hover:underline"
        >
          Open client
        </Link>
      </div>
    </div>
  );
}

type ComplianceTask = {
  id: string;
  tenant_id: string;
  client_id: string;
  fy: string;
  task_type: string;
  due_date: string;
  assignee_id: string | null;
  status: string;
  udin: string | null;
  srn_number: string | null;
  created_at: string;
  updated_at: string;
};
