"use client";

import React, { useEffect, useState, useMemo } from "react";
import * as XLSX from "xlsx";
import { SECTORS } from "@/lib/divisionData";
import {
  Download,
  Search,
  CheckCircle2,
  Clock,
  RefreshCw,
} from "lucide-react";

interface Councilor {
  id: string;
  name: string;
  mobile: string;
  membershipId: string | null;
  sector: string;
  unit: string;
  position: string;
  isCheckedIn: boolean;
  checkedInAt: string | null;
  createdAt: string;
}

export default function RegisteredDelegatesPage() {
  const [councilors, setCouncilors] = useState<Councilor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sectorFilter, setSectorFilter] = useState("ALL");
  const [checkinFilter, setCheckinFilter] = useState<
    "ALL" | "CHECKED_IN" | "PENDING"
  >("ALL");

  const fetchCouncilors = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/councilors");
      if (res.ok) {
        const data = await res.json();
        setCouncilors(data.councilors || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCouncilors();
  }, []);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return councilors.filter((c) => {
      if (sectorFilter !== "ALL" && c.sector !== sectorFilter) return false;
      if (checkinFilter === "CHECKED_IN" && !c.isCheckedIn) return false;
      if (checkinFilter === "PENDING" && c.isCheckedIn) return false;

      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.mobile.includes(q) ||
        c.sector.toLowerCase().includes(q) ||
        c.unit.toLowerCase().includes(q) ||
        c.position.toLowerCase().includes(q)
      );
    });
  }, [councilors, searchQuery, sectorFilter, checkinFilter]);

  const handleExportExcel = () => {
    const exportRows = filteredList.map((c, index) => ({
      "Sl No.": index + 1,
      Name: c.name,
      "Mobile Number": c.mobile,
      Sector: c.sector,
      Unit: c.unit,
      Position: c.position,
      "Pass ID": c.membershipId || "",
      "Check-in Status": c.isCheckedIn ? "Checked In" : "Pending",
      "Check-in Time": c.checkedInAt
        ? new Date(c.checkedInAt).toLocaleString()
        : "-",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportRows);
    worksheet["!cols"] = [
      { wch: 8 },
      { wch: 24 },
      { wch: 15 },
      { wch: 18 },
      { wch: 18 },
      { wch: 22 },
      { wch: 18 },
      { wch: 16 },
      { wch: 22 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Registered Councilors");
    XLSX.writeFile(workbook, "SSF_Division_Council_Delegates.xlsx");
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Registered Councilors ({filteredList.length})
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Live list of pre-registered councilors and their event check-in
            status
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchCouncilors}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            disabled={filteredList.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-semibold shadow-sm transition cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Export Excel Sheet
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Name, Mobile, Sector, Unit, or Position..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-4 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <select
          value={sectorFilter}
          onChange={(e) => setSectorFilter(e.target.value)}
          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm font-medium focus:border-emerald-600 focus:outline-none"
        >
          <option value="ALL">All Sectors</option>
          {SECTORS.map((sec) => (
            <option key={sec} value={sec}>
              {sec}
            </option>
          ))}
        </select>

        <select
          value={checkinFilter}
          onChange={(e) =>
            setCheckinFilter(
              e.target.value as "ALL" | "CHECKED_IN" | "PENDING"
            )
          }
          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm font-medium focus:border-emerald-600 focus:outline-none"
        >
          <option value="ALL">All Check-in Status</option>
          <option value="CHECKED_IN">Checked In Only</option>
          <option value="PENDING">Pending Only</option>
        </select>
      </div>

      {/* Registered Councilors Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-xs uppercase text-slate-600 dark:text-slate-300">
              <tr>
                <th className="py-3.5 px-4 w-14">Sl No.</th>
                <th className="py-3.5 px-4 min-w-[180px]">Name</th>
                <th className="py-3.5 px-4 min-w-[130px]">Mobile Number</th>
                <th className="py-3.5 px-4 min-w-[140px]">Sector</th>
                <th className="py-3.5 px-4 min-w-[140px]">Unit</th>
                <th className="py-3.5 px-4 min-w-[160px]">Designation</th>
                <th className="py-3.5 px-4 min-w-[140px]">Check-in Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredList.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-slate-400 text-sm"
                  >
                    No registered councilors match your current filter.
                  </td>
                </tr>
              ) : (
                filteredList.map((c, index) => (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3 px-4 font-semibold text-slate-500">
                      {index + 1}
                    </td>
                    <td className="py-3 px-4 font-semibold">{c.name}</td>
                    <td className="py-3 px-4 font-mono text-xs sm:text-sm">
                      {c.mobile}
                    </td>
                    <td className="py-3 px-4 font-medium">{c.sector}</td>
                    <td className="py-3 px-4">{c.unit}</td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {c.position}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {c.isCheckedIn ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-4 w-4" />
                          Checked In
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                          <Clock className="h-3.5 w-3.5" />
                          Pending
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}