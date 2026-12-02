"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { toPng } from "html-to-image";
import PosterRing from "@/components/PosterRing";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  Download,
  Loader2,
  ShieldAlert,
} from "lucide-react";

interface CouncilorPass {
  id: string;
  name: string;
  mobile: string;
  membershipId: string | null;
  sector: string;
  unit: string;
  position: string;
  isCheckedIn: boolean;
  checkedInAt: string | null;
}

export default function DigitalPassPage() {
  const params = useParams<{ id: string }>();
  const ticketRef = useRef<HTMLDivElement | null>(null);

  const [pass, setPass] = useState<CouncilorPass | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!params?.id) return;

    fetch(`/api/pass?id=${encodeURIComponent(params.id)}`)
      .then(async (res) => {
        const data = await res.json();
        if (res.ok && data.councilor) {
          setPass(data.councilor);
        } else {
          setError(data.error || "Digital pass not found.");
        }
      })
      .catch(() => setError("Failed to load digital pass."))
      .finally(() => setLoading(false));
  }, [params?.id]);

  const handleDownloadTicket = async () => {
    if (!ticketRef.current || !pass) return;

    setDownloading(true);
    try {
      const dataUrl = await toPng(ticketRef.current, {
        cacheBust: true,
        pixelRatio: 3,
        backgroundColor: "#021936",
      });

      const safeName = pass.name.trim().replace(/[^a-zA-Z0-9]+/g, "_");
      const link = document.createElement("a");
      link.download = `SSF_Thenhippalam_Pass_${safeName}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Ticket image download failed:", err);
      alert(
        "Unable to generate ticket image. Please take a screenshot or try again."
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-[#0054A6] via-[#032347] to-[#02142B] text-white flex flex-col justify-between px-4 sm:px-6 py-5 selection:bg-[#C8D82D] selection:text-[#041E42]">
      {/* Top Bar */}
      <header className="max-w-md w-full mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-white/80 hover:text-white transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </Link>

        <div className="flex items-center gap-2">
          <img
            src="/samastha-logo.jpg"
            alt="Samastha Centenary"
            className="h-6 w-6 rounded object-cover"
          />
          <img
            src="/jeevithamavuka.png"
            alt="Jeevithamaavuka"
            className="h-5 w-auto object-contain invert brightness-95"
          />
        </div>
      </header>

      {/* Main Pass Content */}
      <main className="my-auto py-6 max-w-md w-full mx-auto">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#C8D82D] border-t-transparent" />
            <p className="text-xs uppercase tracking-widest text-white/70">
              Loading Pass...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-3xl border border-rose-400/40 bg-rose-950/70 p-6 text-center space-y-4">
            <ShieldAlert className="h-10 w-10 text-rose-300 mx-auto" />
            <h1 className="text-lg font-bold">Pass Not Found</h1>
            <p className="text-sm text-white/80">{error}</p>
            <Link
              href="/"
              className="inline-block rounded-xl bg-[#C8D82D] text-[#041E42] font-bold text-sm px-5 py-2.5"
            >
              Go Back
            </Link>
          </div>
        )}

        {!loading && pass && (
          <div className="space-y-4">
            {/* Exportable Single Ticket Card */}
            <div
              ref={ticketRef}
              className="relative rounded-3xl border-2 border-[#C8D82D]/60 bg-gradient-to-b from-[#0054A6] via-[#042A5B] to-[#021936] shadow-[0_20px_60px_rgba(0,0,0,0.65)] overflow-hidden"
            >
              {/* Ticket Header */}
              <div className="relative px-6 pt-6 pb-5 border-b border-dashed border-white/25 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-cooper text-2xl text-white">SSF</span>
                    <span className="text-xs sm:text-sm font-bold text-[#C8D82D]">
                      Thenhippalam Division
                    </span>
                  </div>
                  <p className="text-lg font-black tracking-wide text-white mt-0.5">
                    Students&apos; Council
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#DCEBFA] mt-2">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-[#C8D82D]" />
                      04 Dec 2026, Fri
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[#C8D82D]" />
                      04:00 PM
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#C8D82D] font-bold">
                      <MapPin className="h-3 w-3 text-[#C8D82D]" />
                      Najath, Peruvallur
                    </span>
                  </div>
                </div>

                <PosterRing className="w-16 h-16 shrink-0" />
              </div>

              {/* Ticket Side Cutout Notches */}
              <div
                aria-hidden="true"
                className="relative flex items-center justify-between -mt-3 pointer-events-none"
              >
                <div className="h-6 w-6 -ml-3 rounded-full bg-[#032347] border-r border-[#C8D82D]/60" />
                <div className="h-6 w-6 -mr-3 rounded-full bg-[#032347] border-l border-[#C8D82D]/60" />
              </div>

              {/* QR Code & Delegate Info Section */}
              <div className="px-6 pt-2 pb-6 flex flex-col items-center text-center">
                <div className="p-4 rounded-2xl bg-white shadow-xl">
                  <QRCodeSVG
                    value={pass.id}
                    size={190}
                    level="H"
                    bgColor="#ffffff"
                    fgColor="#041E42"
                  />
                </div>

                <p className="text-[11px] uppercase tracking-[0.2em] text-[#DCEBFA]/70 mt-3">
                  Present this QR at the Check-in Desk
                </p>

                {/* Status Pill */}
                <div className="mt-3">
                  {pass.isCheckedIn ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 px-3.5 py-1 text-xs font-bold text-emerald-200">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Checked In
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C8D82D] px-3.5 py-1 text-xs font-extrabold text-[#041E42]">
                      <Clock className="h-3.5 w-3.5" />
                      Delegate Entry Pass
                    </span>
                  )}
                </div>

                {/* Delegate Details Box */}
                <div className="w-full mt-5 rounded-2xl border border-white/15 bg-[#02142B]/70 p-4 text-left space-y-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#DCEBFA]/60">
                      Delegate Name
                    </p>
                    <p className="text-lg sm:text-xl font-bold text-white leading-snug">
                      {pass.name}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/15">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#DCEBFA]/60">
                        Sector
                      </p>
                      <p className="text-sm font-semibold text-white mt-0.5">
                        {pass.sector}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#DCEBFA]/60">
                        Unit
                      </p>
                      <p className="text-sm font-semibold text-white mt-0.5">
                        {pass.unit}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/15">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#DCEBFA]/60">
                        Designation
                      </p>
                      <p className="text-sm font-bold text-[#C8D82D] mt-0.5">
                        {pass.position}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#DCEBFA]/60">
                        Mobile
                      </p>
                      <p className="text-xs font-mono text-white/90 mt-0.5">
                        {pass.mobile}
                      </p>
                    </div>
                  </div>

                  {pass.membershipId && (
                    <div className="pt-2 border-t border-white/15 flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-wider text-[#DCEBFA]/60">
                        Pass ID
                      </span>
                      <span className="text-xs font-mono text-[#C8D82D]">
                        {pass.membershipId}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Download Ticket Image Button */}
            <button
              type="button"
              onClick={handleDownloadTicket}
              disabled={downloading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#C8D82D] hover:brightness-105 disabled:opacity-60 text-[#041E42] font-extrabold py-3.5 text-sm shadow-lg transition cursor-pointer"
            >
              {downloading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Generating Ticket Image...</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>Download Ticket</span>
                </>
              )}
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-md w-full mx-auto text-center text-[11px] text-white/55">
        <span className="font-cooper text-white/85">SSF</span> Thenhippalam
        Division Students&apos; Council
      </footer>
    </div>
  );
}