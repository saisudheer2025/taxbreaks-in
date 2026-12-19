"use client";
import Link from "next/link";
import React from "react";
import { getComplianceTasks, updateTaskStatus } from "@/lib/calendar";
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

export default function TasksPage() {
  const [tasks, setTasks] = React.useState<TaskItem[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    (async () => {
      const rows = await getComplianceTasks();
      setTasks(
        rows.map((r) => ({
          id: r.id,
          client_id: r.client_id,
          fy: r.fy,
          task_type: r.task_type,
          due_date: r.due_date,
          status: r.status,
          assignee_id: r.assignee_id,
          udin: r.udin,
          srn_number: r.srn_number,
          created_at: r.created_at,
        })),
      );
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-slate-900">Task Board</h1>
        <p className="text-slate-600 mt-2">Loading tasks&hellip;</p>
      </div>
    );
  }

  const columns = STATUS_ORDER.map((status) => ({
    key: status,
    title: STATUS_LABELS[status],
    color: STATUS_COLORS[status],
    items: tasks.filter((t) => t.status === status),
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Task Board</h1>
          <p className="text-slate-600 mt-1">
            Maker-checker workflow: Pending → In Progress → Review → Filed → Billed.
          </p>
        </div>
        <Link
          href="/clients/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1c1917] text-white font-medium hover:bg-[#332e2a]"
        >
          <span>+ Add Client & Task</span>
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 overflow-x-auto pb-4">
        {columns.map((col) => (
          <div
            key={col.key}
            className={`flex-none w-80 space-y-3 min-w-[260px]`}
          >
            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${col.color} mb-2`}>
              <h2 className="text-sm font-bold">{col.title}</h2>
              <span className="ml-auto text-xs font-bold opacity-60">
                {col.items.length}
              </span>
            </div>
            <div className="min-h-[200px] space-y-2" data-status={col.key}>
              {col.items.map((item) => (
                <TaskCard
                  key={item.id}
                  item={item}
                  status={col.key}
                  onStatusChange={handleStatusChange}
                />
              ))}
              {col.items.length === 0 && (
                <div className="p-3 text-xs text-slate-400 text-center italic">
                  Empty
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  async function handleStatusChange(
    id: string,
    fromStatus: string,
    toStatus: string,
  ) {
    try {
      await updateTaskStatus(id, toStatus);
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, status: toStatus } : t,
        ),
      );
    } catch {
      alert("Failed to update task status");
    }
  }
}

type TaskItem = {
  id: string;
  client_id: string;
  fy: string;
  task_type: string;
  due_date: string;
  status: string;
  assignee_id: string | null;
  udin: string | null;
  srn_number: string | null;
  created_at: string;
};

function TaskCard({
  item,
  status,
  onStatusChange,
}: {
  item: TaskItem;
  status: string;
  onStatusChange: (id: string, from: string, to: string) => void;
}) {
  const nextStatus = nextInPipeline(status);
  const isOverdue =
    new Date(item.due_date) < new Date() && item.status !== "FILED";
  return (
    <div
      className={`p-4 rounded-xl border ${
        isOverdue
          ? "border-rose-200 bg-rose-50"
          : "border-slate-200 bg-white shadow-sm"
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <p className="font-medium text-slate-900 text-sm leading-snug">
          {TASK_TYPE_LABELS[item.task_type] || item.task_type}
        </p>
        {isOverdue && (
          <span className="text-xs font-bold text-rose-700">OVERDUE</span>
        )}
      </div>
      <div className="mb-2">
        <p className="text-xs text-slate-500">FY {item.fy}</p>
        <p className="text-xs text-slate-500">
          {formatIndiaDate(item.due_date)}
        </p>
      </div>
      {nextStatus && (
        <button
          onClick={() => onStatusChange(item.id, status, nextStatus)}
          className="w-full px-3 py-2 rounded-md border border-slate-200 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
        >
          Move to {STATUS_LABELS[nextStatus]}
        </button>
      )}
    </div>
  );
}

function nextInPipeline(status: string): string | null {
  const idx = STATUS_ORDER.indexOf(status);
  if (idx === -1 || idx >= STATUS_ORDER.length - 1) return null;
  return STATUS_ORDER[idx + 1];
}
