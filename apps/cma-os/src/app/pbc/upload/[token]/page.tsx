"use client";
import Link from "next/link";
import React from "react";
import { getPBCByToken } from "@/lib/pbc";

export default function PBCUploadPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const [request, setRequest] = React.useState<PBCRequestView | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [message, setMessage] = React.useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  React.useEffect(() => {
    (async () => {
      const token = (await params).token;
      const r = await getPBCByToken(token);
      if (!r) {
        setError("Invalid or expired upload link.");
        setLoading(false);
        return;
      }
      setRequest(r);
      setLoading(false);
    })();
  }, [params]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4" />
        <p className="text-slate-600">Preparing your upload portal&hellip;</p>
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="bg-[#fef2f2] border border-[#fecaca] rounded-xl p-6 text-[#991b1b]">
          <h2 className="font-semibold mb-2">{error || "Link not found"}</h2>
          <p className="text-sm mt-2">
            Please request a new upload link from your Cost Accountant.
          </p>
        </div>
      </div>
    );
  }

  const isUploaded =
    request.status === "UPLOADED" || request.status === "VERIFIED";

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">
          Document Upload
        </h1>
        <p className="text-slate-600 mb-1">
          FY {request.fy} &bull; {request.doc_category}
        </p>
        <p className="text-xs text-slate-500 mt-2">
          Zero-login upload — no account needed.
        </p>
      </div>

      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div className="mb-6">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            Select File
          </label>
          <input
            type="file"
            accept=".pdf,.xls,.xlsx,.xml,.csv,.jpg,.png"
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null;
              setSelectedFile(file);
              setMessage(null);
            }}
            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-600 file:text-white hover:file:bg-emerald-700"
          />
        </div>

        {selectedFile && (
          <div className="mb-6 p-4 rounded-xl border border-slate-200 bg-slate-50">
            <p className="text-sm font-medium text-slate-900 mb-1">
              {selectedFile.name}
            </p>
            <p className="text-xs text-slate-500">
              {formatBytes(selectedFile.size)} &bull; {selectedFile.type}
            </p>
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={uploading || !selectedFile}
          className={`w-full py-3 rounded-xl font-medium transition-colors ${
            uploading || !selectedFile
              ? "bg-slate-200 text-slate-500 cursor-not-allowed"
              : "bg-emerald-600 text-white hover:bg-emerald-700"
          }`}
        >
          {uploading ? "Uploading&hellip;" : "Upload Document"}
        </button>

        {message && (
          <div
            className={`mt-4 p-4 rounded-lg text-sm font-medium ${
              message.kind === "success"
                ? "bg-[#f0fdf4] border border-[#bbf7d0] text-[#166534]"
                : "bg-[#fef2f2] border border-[#fecaca] text-[#991b1b]"
            }`}
          >
            {message.text}
          </div>
        )}

        {isUploaded && (
          <div className="mt-6 p-4 rounded-xl border border-emerald-200 bg-emerald-50">
            <p className="text-sm font-medium text-emerald-800 mb-1">
              ✓ Document uploaded successfully
            </p>
            {request.file_url && (
              <p className="text-xs text-emerald-600">
                File: {request.file_url}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 text-center">
        <Link
          href="/"
          className="text-xs font-medium text-emerald-700 hover:underline"
        >
          ← Return to CMA-OS
        </Link>
      </div>
    </div>
  );

  async function handleUpload() {
    if (!selectedFile) return;
    setUploading(true);
    setMessage(null);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const token = (await params).token;
      const res = await fetch(`/api/v1/pbc/upload/${token}`, {
        method: "PUT",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage({ kind: "error", text: data.error || "Upload failed" });
        return;
      }

      setMessage({ kind: "success", text: "Document uploaded successfully!" });
      setUploading(false);
      const updated = await getPBCByToken(token);
      if (updated) setRequest(updated);
    } catch (err) {
      setUploading(false);
      setMessage({
        kind: "error",
        text: err instanceof Error ? err.message : "Upload failed",
      });
    }
  }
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

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Number((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}
