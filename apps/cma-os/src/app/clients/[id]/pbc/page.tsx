"use client";
import Link from "next/link";
import React from "react";
import { getPBCRequests, createPBCRequest } from "@/lib/pbc";
import { DOC_CATEGORY_LABELS } from "@/lib/pbc";

const FY_OPTIONS = ["2024-25", "2025-26", "2026-27", "2027-28"];

export default function PBCPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [clientId, setClientId] = React.useState<string>("");
  const [requests, setRequests] = React.useState<PBCRequestView[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [newFy, setNewFy] = React.useState<string>("2026-27");
  const [newCategory, setNewCategory] = React.useState<string>("TRIAL_BALANCE");
  const [message, setMessage] = React.useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      const id = (await params).id;
      setClientId(id);
      const rows = await getPBCRequests(id);
      if (!cancelled) {
        setRequests(rows);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId) {
      setMessage({ kind: "error", text: "Client ID not available" });
      return;
    }
    try {
      await createPBCRequest({
        client_id: clientId,
        fy: newFy,
        doc_category: newCategory,
      });
      const rows = await getPBCRequests(clientId);
      setRequests(rows);
      setMessage({
        kind: "success",
        text: "PBC request created. Share the magic link with your client.",
      });
    } catch (err) {
      setMessage({
        kind: "error",
        text: err instanceof Error ? err.message : "Failed to create request",
      });
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-slate-900">PBC Document Portal</h1>
        <p className="text-slate-600 mt-2">Loading requests&hellip;</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">PBC Document Portal</h1>
          <p className="text-slate-600 mt-1">
            Request documents from clients via magic-link upload. Zero-login for clients.
          </p>
        </div>
        <Link
          href={`/clients/${clientId}`}
          className="text-sm font-medium text-emerald-700 hover:underline"
        >
          ← Back to Client
        </Link>
      </div>

      {message && (
        <div
          className={`p-4 rounded-lg text-sm font-medium ${
            message.kind === "success"
              ? "bg-[#f0fdf4] border border-[#bbf7d0] text-[#166534]"
              : "bg-[#fef2f2] border border-[#fecaca] text-[#991b1b]"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="col-span-full md:col-span-3 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <select
              value={newFy}
              onChange={(e) => setNewFy(e.target.value)}
              className="px-3 py-2 rounded-md border border-slate-200 bg-slate-50 text-sm focus:border-emerald-500 focus:outline-none"
            >
              {FY_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  FY {f}
                </option>
              ))}
            </select>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="px-3 py-2 rounded-md border border-slate-200 bg-slate-50 text-sm focus:border-emerald-500 focus:outline-none"
            >
              {Object.entries(DOC_CATEGORY_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#1c1917] text-white font-medium hover:bg-[#332e2a]"
            >
              Create Request
            </button>
          </form>
        </div>
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-sm">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider">
                FY
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider">
                Document
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {requests.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/50">
                <td className="px-4 py-4 text-slate-600">FY {r.fy}</td>
                <td className="px-4 py-4 text-slate-600">
                  {DOC_CATEGORY_LABELS[r.doc_category] || r.doc_category}
                </td>
                <td className="px-4 py-4">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${
                    r.status === "UPLOADED"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : r.status === "VERIFIED"
                        ? "border-emerald-200 bg-emerald-100 text-emerald-900"
                        : r.status === "REJECTED"
                          ? "border-rose-200 bg-rose-50 text-rose-800"
                          : "border-slate-200 bg-slate-100 text-slate-600"
                  }`}>
                    {r.status}
                  </span>
                </td>
                <td className="px-4 py-4 text-right">
                  {r.status === "REQUESTED" && (
                    <button
                      onClick={() => copyLink(r.magic_token)}
                      className="text-xs font-medium text-emerald-700 hover:underline"
                    >
                      Copy Magic Link
                    </button>
                  )}
                  {r.file_url && (
                    <a
                      href={r.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-emerald-700 hover:underline"
                    >
                      View File
                    </a>
                  )}
                </td>
              </tr>
            ))}
            {requests.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  No PBC requests yet. Create one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-500 mt-4">
        Magic links are zero-login: clients can upload without creating an account.
        Files are stored encrypted in the India region (S3 ap-south-1) in production.
      </p>
    </div>
  );
}

type PBCRequestView = {
  id: string;
  tenant_id: string;
  client_id: string;
  fy: string;
  doc_category: string;
  magic_token: string;
  file_url: string | null;
  status: string;
  last_reminded_at: string | null;
  created_at: string;
  updated_at: string;
};

function copyLink(token: string) {
  const link = `${window.location.origin}/pbc/upload/${token}`;
  navigator.clipboard.writeText(link).then(() => {
    alert("Magic link copied: " + link);
  });
}
