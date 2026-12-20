"use client";

import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import { Shield, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { formatTimeAgo } from "@/lib/utils";

export default function AdminPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAdminReports();
  }, []);

  const fetchAdminReports = async () => {
    try {
      const authRes = await fetch("/api/auth/me");
      if (authRes.ok) {
        const authData = await authRes.json();
        setCurrentUser(authData.user);
        if (authData.user?.role !== "ADMIN") {
          setError("Forbidden: Admin privileges required");
          setLoading(false);
          return;
        }
      }

      const res = await fetch("/api/admin/reports");
      if (res.ok) {
        const data = await res.json();
        setReports(data.reports || []);
      } else {
        setError("Failed to fetch reports");
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const updateReportStatus = async (reportId: string, status: "RESOLVED" | "DISMISSED") => {
    try {
      const res = await fetch(`/api/admin/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status } : r)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex">
      <Navigation user={currentUser} />

      <main className="flex-1 md:ml-16 xl:ml-64 pt-16 md:pt-10 pb-20 px-4 flex justify-center">
        <div className="w-full max-w-4xl space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 text-amber-400">
              <Shield className="w-7 h-7" /> Moderation & Reports Dashboard
            </h1>
          </div>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl text-sm font-semibold">
              {error}
            </div>
          )}

          {loading ? (
            <p className="text-zinc-500 text-sm text-center py-20">Loading moderation queue...</p>
          ) : reports.length === 0 ? (
            <div className="text-center py-20 bg-zinc-900 border border-zinc-800 rounded-3xl p-6 text-zinc-500">
              <CheckCircle className="w-12 h-12 mx-auto mb-2 text-emerald-500 opacity-80" />
              <p className="text-sm font-semibold text-white">All clear!</p>
              <p className="text-xs text-zinc-400 mt-1">No pending reports in the queue.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 text-xs font-bold rounded-lg uppercase">
                        {report.targetType}
                      </span>
                      <span className="text-xs text-zinc-400">Reported by @{report.reporter.username}</span>
                      <span className="text-xs text-zinc-600">• {formatTimeAgo(report.createdAt)}</span>
                    </div>
                    <p className="text-sm font-semibold text-white">Reason: "{report.reason}"</p>
                    <p className="text-xs text-zinc-500">Target ID: {report.targetId}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    {report.status === "PENDING" ? (
                      <>
                        <button
                          onClick={() => updateReportStatus(report.id, "RESOLVED")}
                          className="px-4 py-2 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 rounded-xl text-xs font-semibold transition"
                        >
                          Resolve & Remove
                        </button>
                        <button
                          onClick={() => updateReportStatus(report.id, "DISMISSED")}
                          className="px-4 py-2 bg-zinc-800 text-zinc-400 hover:bg-zinc-700 rounded-xl text-xs font-semibold transition"
                        >
                          Dismiss
                        </button>
                      </>
                    ) : (
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-lg ${
                          report.status === "RESOLVED"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-zinc-800 text-zinc-500"
                        }`}
                      >
                        {report.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
