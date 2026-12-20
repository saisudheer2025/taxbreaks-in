"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Alert } from "@/components/ui/alert";
import { PageHeader, PageShell } from "@/components/ui/page-header";
import { getPBCRequests } from "@/lib/pbc";
import { DOC_CATEGORY_LABELS } from "@/lib/pbc";
import { useEffect, useState } from "react";

const STATUS_VARIANT: Record<string, "default" | "secondary" | "success" | "warn" | "danger"> = {
  REQUESTED: "default",
  UPLOADED: "success",
  VERIFIED: "success",
  REJECTED: "danger",
};

export default function PortalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [clientId, setClientId] = useState<string>("");
  const [requests, setRequests] = useState<Array<{
    id: string;
    fy: string;
    doc_category: string;
    magic_token: string;
    file_url: string | null;
    status: string;
    last_reminded_at: string | null;
    created_at: string;
  }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const id = (await params).id;
      setClientId(id);
      try {
        setLoading(true);
        const rows = await getPBCRequests(id);
        if (!cancelled) {
          setRequests(rows);
        }
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Failed to load portal");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params]);

  if (loading) {
    return (
      <PageShell>
        <PageHeader title="Client Portal" description="Loading&hellip;" />
      </PageShell>
    );
  }

  if (error) {
    return (
      <PageShell>
        <PageHeader title="Client Portal" description="Unable to load" />
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cma-danger-light flex items-center justify-center text-cma-danger">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-cma-ink">Unable to load portal</h3>
              <p className="text-sm text-cma-muted">{error}</p>
            </div>
          </div>
        </Card>
      </PageShell>
    );
  }

  const pendingCount = requests.filter((r) => r.status === "REQUESTED").length;
  const uploadedCount = requests.filter(
    (r) => r.status === "UPLOADED" || r.status === "VERIFIED",
  ).length;

  const uploadLink = (token: string) =>
    `${window.location.origin}/pbc/upload/${token}`;

  return (
    <PageShell>
      <PageHeader
        title="Client Portal"
        description="Your document requests, deadlines, and upload status."
        action="Back to Client"
        href={`/clients/${clientId}`}
      />

      {error && <Alert variant="danger">{error}</Alert>}

      {/* KPI strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-cma-muted uppercase tracking-wider">
                Pending Requests
              </p>
              <p className="text-2xl font-bold text-cma-ink">{pendingCount}</p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cma-warn-light text-cma-warn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
              </svg>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-cma-muted uppercase tracking-wider">
                Uploaded
              </p>
              <p className="text-2xl font-bold text-cma-ink">{uploadedCount}</p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cma-success-light text-cma-success">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" /></svg>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-cma-muted uppercase tracking-wider">
                Total Requests
              </p>
              <p className="text-2xl font-bold text-cma-ink">{requests.length}</p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cma-surface-soft text-cma-ink-soft">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1" /><circle cx="18" cy="18" r="1" /></svg>
            </div>
          </div>
        </Card>
      </div>

      {/* PBC to-do list */}
      <Card>
        <div className="p-6 border-b border-cma-border/50 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-cma-ink">Document Requests</h3>
            <p className="text-sm text-cma-muted">
              Upload documents for each request using your zero-login magic link.
            </p>
          </div>
          <Link
            href="/clients/new"
            className="text-sm font-medium text-cma-primary hover:underline"
          >
            Manage all clients &rarr;
          </Link>
        </div>

        {requests.length === 0 ? (
          <EmptyState
            title="No document requests yet"
            description="Your Cost Accountant will send you document requests via magic link."
            action={
              <Button variant="outline" size="sm">
                Contact your CA
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto border border-cma-border rounded-lg">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-cma-border/50 bg-cma-surface-soft">
                  <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs">Request</th>
                  <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-center w-20">FY</th>
                  <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-center w-24">Status</th>
                  <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-right w-24">Your Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cma-border/50">
                {requests.map((r) => {
                  const isUploaded =
                    r.status === "UPLOADED" || r.status === "VERIFIED";
                  return (
                    <tr
                      key={r.id}
                      className="hover:bg-cma-surface-soft transition-colors"
                    >
                      <td className="px-4 py-4">
                        <div className="font-medium text-cma-ink">
                          {DOC_CATEGORY_LABELS[r.doc_category] || r.doc_category}
                        </div>
                        <div className="text-xs text-cma-muted">
                          FY {r.fy}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center tabular-nums text-cma-ink-soft">
                        {r.fy}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Badge variant={STATUS_VARIANT[r.status] || "default"}>
                          {r.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 text-right">
                        {isUploaded ? (
                          <Link
                            href={r.file_url || "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-medium text-cma-success hover:underline"
                          >
                            View File
                          </Link>
                        ) : (
                          <Link
                            href={uploadLink(r.magic_token)}
                            className="text-sm font-medium text-cma-primary hover:underline"
                          >
                            Upload Document
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Quick actions */}
      <Card className="mt-6 p-6">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-2 h-2 rounded-full bg-cma-accent" />
          <h3 className="text-lg font-bold text-cma-ink">Quick Actions</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/clients/new"
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-cma-border bg-cma-surface text-cma-ink-soft font-medium hover:bg-cma-surface-soft"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
            </svg>
            All Clients
          </Link>
          {requests.length > 0 && (
            <Link
              href={uploadLink(requests[0].magic_token)}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-cma-ink text-cma-surface font-medium hover:bg-cma-ink-soft shadow-sm"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Upload Document
            </Link>
          )}
          <Link
            href="/calendar"
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-cma-border bg-cma-surface text-cma-ink-soft font-medium hover:bg-cma-surface-soft"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            Statutory Calendar
          </Link>
        </div>
      </Card>
    </PageShell>
  );
}
