"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SECTORS, SECTOR_UNITS, POSITION_OPTIONS } from "@/lib/divisionData";
import {
  UserPlus,
  QrCode,
  AlertCircle,
  Loader2,
  ArrowRight,
} from "lucide-react";

interface RegistrationFormProps {
  initialMobile?: string;
  redirectNotice?: boolean;
}

export default function RegistrationForm({
  initialMobile = "",
  redirectNotice = false,
}: RegistrationFormProps) {
  const router = useRouter();

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState(
    initialMobile.replace(/\D/g, "").slice(0, 10)
  );
  const [sector, setSector] = useState("");
  const [unit, setUnit] = useState("");
  const [position, setPosition] = useState(POSITION_OPTIONS[0]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [existingPassId, setExistingPassId] = useState<string | null>(null);

  useEffect(() => {
    if (initialMobile) {
      setMobile(initialMobile.replace(/\D/g, "").slice(0, 10));
    }
  }, [initialMobile]);

  const availableUnits = sector ? SECTOR_UNITS[sector] || [] : [];

  const handleSectorChange = (newSector: string) => {
    setSector(newSector);
    setUnit(""); // Reset unit when sector changes
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setExistingPassId(null);

    if (mobile.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, mobile, sector, unit, position }),
      });

      const data = await res.json();

      if (res.ok && data.councilor?.id) {
        router.push(`/pass/${data.councilor.id}`);
      } else if (res.status === 409 && data.existingId) {
        setError(
          `Mobile number ${mobile} is already registered (${data.existingName}).`
        );
        setExistingPassId(data.existingId);
      } else {
        setError(data.error || "Registration failed. Please try again.");
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto rounded-3xl border border-white/15 bg-white/[0.04] backdrop-blur-md p-6 sm:p-8 shadow-2xl">
      <div className="flex items-center justify-center h-12 w-12 rounded-2xl bg-gradient-to-br from-[#e26d42]/20 to-[#f4ca92]/20 border border-[#ea9663]/30 text-[#f4ca92] mx-auto mb-4">
        <UserPlus className="h-6 w-6" />
      </div>

      <h2 className="text-xl sm:text-2xl font-bold text-center text-white">
        Councillor Registration
      </h2>
      <p className="text-xs sm:text-sm text-white/60 text-center mt-1.5">
        {redirectNotice
          ? "This mobile number is not registered yet. Complete your registration below to generate your QR pass."
          : "Register with your details to generate your unique QR entry pass for the Students' Council."}
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {/* Name */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-1.5">
            Full Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your full name"
            className="w-full rounded-xl border border-white/15 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#ea9663] focus:outline-none"
          />
        </div>

        {/* Unique Mobile Number */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-1.5">
            Mobile Number (Unique)
          </label>
          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-sm font-semibold text-white/45 select-none">
              +91
            </span>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              required
              value={mobile}
              onChange={(e) => {
                setMobile(e.target.value.replace(/\D/g, "").slice(0, 10));
                if (error) setError("");
                if (existingPassId) setExistingPassId(null);
              }}
              placeholder="10-digit mobile number"
              className="w-full rounded-xl border border-white/15 bg-black/50 pl-12 pr-4 py-3 text-sm font-medium tracking-wider text-white placeholder:text-white/30 placeholder:tracking-normal focus:border-[#ea9663] focus:outline-none"
            />
          </div>
        </div>

        {/* Sector (10 Sectors) */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-1.5">
            Sector
          </label>
          <select
            required
            value={sector}
            onChange={(e) => handleSectorChange(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#121216] px-4 py-3 text-sm text-white focus:border-[#ea9663] focus:outline-none"
          >
            <option value="" disabled>
              Select your Sector
            </option>
            {SECTORS.map((sec) => (
              <option key={sec} value={sec}>
                {sec}
              </option>
            ))}
          </select>
        </div>

        {/* Unit (Dependent on Selected Sector) */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-1.5">
            Unit
          </label>
          <select
            required
            disabled={!sector}
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#121216] disabled:opacity-50 px-4 py-3 text-sm text-white focus:border-[#ea9663] focus:outline-none"
          >
            <option value="" disabled>
              {sector ? "Select your Unit" : "Select a Sector first"}
            </option>
            {availableUnits.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        {/* Position */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-1.5">
            Designation
          </label>
          <select
            required
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#121216] px-4 py-3 text-sm text-white focus:border-[#ea9663] focus:outline-none"
          >
            <option value="" disabled>
              Select
            </option>
            {POSITION_OPTIONS.map((pos) => (
              <option key={pos} value={pos}>
                {pos}
              </option>
            ))}
          </select>
        </div>

        {/* Error / Existing Pass Redirect */}
        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs sm:text-sm text-rose-200 space-y-2.5">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            {existingPassId && (
              <button
                type="button"
                onClick={() => router.push(`/pass/${existingPassId}`)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/15 hover:bg-white/25 py-2 text-xs font-semibold text-white transition cursor-pointer"
              >
                <span>Open My Existing QR Pass</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#e26d42] via-[#ea9663] to-[#f3c48b] hover:brightness-105 disabled:opacity-60 text-[#09090b] font-bold py-3.5 text-sm sm:text-base shadow-lg transition cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Generating QR Pass...</span>
            </>
          ) : (
            <>
              <QrCode className="h-5 w-5" />
              <span>Register &amp; Get QR Pass</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}