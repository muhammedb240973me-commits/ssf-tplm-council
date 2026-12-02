"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Users,
  UserCheck,
  Clock,
  Percent,
  Table,
  Share2,
  RefreshCw,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";

interface Councilor {
  id: string;
  name: string;
  mobile: string;
  sector: string;
  unit: string;
  position: string;
  isCheckedIn: boolean;
  checkedInAt: string | null;
}

export default function AdminAnalyticsPage() {
  const [councilors, setCouncilors] = useState<Councilor[]>([]);
  const [loading, setLoading] = useState(true);
  const [portalMode, setPortalMode] = useState<
    "PRE_REGISTRATION" | "EVENT_DAY"
  >("PRE_REGISTRATION");
  const [updatingMode, setUpdatingMode] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cRes, cfgRes] = await Promise.all([
        fetch("/api/admin/councilors"),
        fetch("/api/config"),
      ]);
      if (cRes.ok) {
        const cData = await cRes.json();
        setCouncilors(cData.councilors || []);
      }
      if (cfgRes.ok) {
        const cfgData = await cfgRes.json();
        if (cfgData.mode) setPortalMode(cfgData.mode);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleTogglePortalMode = async () => {
    const nextMode =
      portalMode === "PRE_REGISTRATION" ? "EVENT_DAY" : "PRE_REGISTRATION";
    setUpdatingMode(true);
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: nextMode }),
      });
      if (res.ok) {
        setPortalMode(nextMode);
      }
    } finally {
      setUpdatingMode(false);
    }
  };

  const stats = useMemo(() => {
    const total = councilors.length;
    const checkedIn = councilors.filter((c) => c.isCheckedIn).length;
    const pending = total - checkedIn;
    const percentage = total > 0 ? Math.round((checkedIn / total) * 100) : 0;

    // Group by Sector
    const sectorMap: Record<
      string,
      { sector: string; total: number; checkedIn: number; pending: number }
    > = {};

    councilors.forEach((c) => {
      const s = c.sector || "Unassigned";
      if (!sectorMap[s]) {
        sectorMap[s] = { sector: s, total: 0, checkedIn: 0, pending: 0 };
      }
      sectorMap[s].total += 1;
      if (c.isCheckedIn) sectorMap[s].checkedIn += 1;
      else sectorMap[s].pending += 1;
    });

    const sectorData = Object.values(sectorMap).sort((a, b) =>
      a.sector.localeCompare(b.sector, undefined, { numeric: true })
    );

    // Group by Position
    const posMap: Record<
      string,
      { position: string; checkedIn: number; pending: number }
    > = {};

    councilors.forEach((c) => {
      const p = c.position || "Councilor";
      if (!posMap[p]) {
        posMap[p] = { position: p, checkedIn: 0, pending: 0 };
      }
      if (c.isCheckedIn) posMap[p].checkedIn += 1;
      else posMap[p].pending += 1;
    });

    const positionData = Object.values(posMap);

    return { total, checkedIn, pending, percentage, sectorData, positionData };
  }, [councilors]);

  // WhatsApp Share 1: Pre-Registration Status
  const handleShareRegistrationWhatsApp = () => {
    const sectorLines =
      stats.sectorData.length > 0
        ? stats.sectorData
            .map((s) => `• *${s.sector}*: ${s.total} Registered`)
            .join("\n")
        : "• No registrations recorded yet.";

    const message = [
      `*SSF Thenhippalam Division*`,
      `*Students' Council*`,
      `📝 *Registration Status Update*`,
      ``,
      `👥 *Total Registered:* ${stats.total}`,
      ``,
      `*Sector-wise Registrations:*`,
      sectorLines,
      ``,
      ``,
      `© SSF Thenhippalam Division`,
    ].join("\n");

    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // WhatsApp Share 2: Event Day Check-in Status
  const handleShareCheckinWhatsApp = () => {
    const sectorLines =
      stats.sectorData.length > 0
        ? stats.sectorData
            .map(
              (s) =>
                `• *${s.sector}*: ${s.checkedIn}/${s.total} Checked In (${
                  s.total > 0 ? Math.round((s.checkedIn / s.total) * 100) : 0
                }%)`
            )
            .join("\n")
        : "• No records available yet.";

    const message = [
      `*SSF Thenhippalam Division*`,
      `*Students' Council*`,
      `📊 *Live Check-in Statistics*`,
      ``,
      `✅ *Total Checked In:* ${stats.checkedIn} / ${stats.total} (${stats.percentage}%)`,
      `⏳ *Pending:* ${stats.pending}`,
      ``,
      `*Sector-wise Check-in Status:*`,
      sectorLines,
      ``,
      ``,
      `© SSF Thenhippalam Division`,
    ].join("\n");

    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const pieData = [
    { name: "Checked In", value: stats.checkedIn, color: "#10b981" },
    { name: "Pending", value: stats.pending, color: "#f59e0b" },
  ];

  return (
    <div className="space-y-6">
      {/* Portal Mode Switcher Banner */}
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Active Public Homepage Mode
          </p>
          <p className="text-sm font-semibold mt-0.5">
            {portalMode === "PRE_REGISTRATION"
              ? "Pre-Registration Mode (Homepage shows the Registration Form)"
              : "Event Day Mode (Homepage shows Mobile Pass Lookup + Auto-Register)"}
          </p>
        </div>

        <button
          type="button"
          disabled={updatingMode}
          onClick={handleTogglePortalMode}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-semibold shadow-sm hover:opacity-90 transition cursor-pointer shrink-0"
        >
          {portalMode === "PRE_REGISTRATION" ? (
            <>
              <ToggleLeft className="h-5 w-5 text-amber-400" />
              <span>Switch to Event Day Mode</span>
            </>
          ) : (
            <>
              <ToggleRight className="h-5 w-5 text-emerald-500" />
              <span>Switch to Pre-Registration Mode</span>
            </>
          )}
        </button>
      </div>

      {/* Header & Action Buttons */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Registration &amp; Check-in Analytics
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Live overview across all 10 sectors and council positions
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={fetchData}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <Link
            href="/admin/delegates"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <Table className="h-4 w-4 text-emerald-600" />
            Registered Delegates
          </Link>

          <button
            type="button"
            onClick={handleShareRegistrationWhatsApp}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer"
          >
            <Share2 className="h-4 w-4" />
            Share Registration Status
          </button>

          <button
            type="button"
            onClick={handleShareCheckinWhatsApp}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer"
          >
            <Share2 className="h-4 w-4" />
            Share Check-in Status
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>TOTAL REGISTERED</span>
            <Users className="h-4 w-4 text-blue-500" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold">{stats.total}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>CHECKED IN</span>
            <UserCheck className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            {stats.checkedIn}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>PENDING CHECK-IN</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-amber-600 dark:text-amber-400">
            {stats.pending}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>TURNOUT RATE</span>
            <Percent className="h-4 w-4 text-purple-500" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold">
            {stats.percentage}%
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h2 className="text-base font-semibold mb-4">
            Check-in vs Pending
          </h2>
          <div className="h-64 w-full">
            {stats.total === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                No registrations yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                  >
                    {pieData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h2 className="text-base font-semibold mb-4">
            Sector-wise Registration &amp; Check-in
          </h2>
          <div className="h-64 w-full">
            {stats.sectorData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                Waiting for councilor registrations
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.sectorData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="sector" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="checkedIn"
                    name="Checked In"
                    fill="#10b981"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="pending"
                    name="Not Checked In"
                    fill="#3b82f6"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Sector Summary Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 overflow-x-auto">
        <h2 className="text-base font-semibold mb-4">
          Sector-wise Status Summary
        </h2>
        <table className="w-full text-sm text-left">
          <thead className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-2.5 pr-4">Sector</th>
              <th className="py-2.5 px-3 text-center">Registered</th>
              <th className="py-2.5 px-3 text-center">Checked In</th>
              <th className="py-2.5 px-3 text-center">Pending</th>
              <th className="py-2.5 pl-3 text-right">Turnout</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {stats.sectorData.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-400">
                  No registrations found yet.
                </td>
              </tr>
            ) : (
              stats.sectorData.map((s) => {
                const pct =
                  s.total > 0 ? Math.round((s.checkedIn / s.total) * 100) : 0;
                return (
                  <tr key={s.sector}>
                    <td className="py-2.5 pr-4 font-semibold">{s.sector}</td>
                    <td className="py-2.5 px-3 text-center font-medium">
                      {s.total}
                    </td>
                    <td className="py-2.5 px-3 text-center text-emerald-600 dark:text-emerald-400 font-semibold">
                      {s.checkedIn}
                    </td>
                    <td className="py-2.5 px-3 text-center text-amber-600 dark:text-amber-400">
                      {s.pending}
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                        {pct}%
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}