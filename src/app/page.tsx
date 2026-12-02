"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import PosterRing from "@/components/PosterRing";
import RegistrationForm from "@/components/RegistrationForm";
import {
  Calendar,
  Clock,
  MapPin,
  ArrowDown,
  Smartphone,
  QrCode,
  AlertCircle,
  Loader2,
  UserPlus,
  Mail,
} from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const actionSectionRef = useRef<HTMLElement | null>(null);

  const [portalMode, setPortalMode] = useState<
    "PRE_REGISTRATION" | "EVENT_DAY"
  >("PRE_REGISTRATION");

  const [mobile, setMobile] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");

  useEffect(() => {
    fetch("/api/config")
      .then((res) => res.json())
      .then((data) => {
        if (data.mode === "EVENT_DAY") {
          setPortalMode("EVENT_DAY");
        }
      })
      .catch(() => {});
  }, []);

  const scrollToAction = () => {
    actionSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleEventDayLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError("");

    const cleanMobile = mobile.replace(/\D/g, "");
    if (cleanMobile.length !== 10) {
      setLookupError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setLookupLoading(true);
    try {
      const res = await fetch(
        `/api/pass?mobile=${encodeURIComponent(cleanMobile)}`
      );
      const data = await res.json();

      if (res.ok && data.councilor?.id) {
        router.push(`/pass/${data.councilor.id}`);
      } else if (res.status === 404) {
        router.push(
          `/register?mobile=${encodeURIComponent(cleanMobile)}&from=eventday`
        );
      } else {
        setLookupError(data.error || "Unable to verify mobile number.");
      }
    } catch {
      setLookupError("Network error. Please try again.");
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0054A6] text-white selection:bg-[#C8D82D] selection:text-[#041E42] overflow-x-hidden">
      {/* FIRST COMPLETE VIEW (100dvh Poster-Themed Hero) */}
      <section className="relative min-h-[100dvh] flex flex-col justify-between bg-[#0054A6]">
        {/* Decorative Outlined Opening Quote on Right (from Poster) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 260"
          className="pointer-events-none hidden md:block absolute right-8 top-16 w-48 lg:w-64 h-auto opacity-30"
        >
          <path
            d="M 110 20 H 200 V 140 C 200 198 165 236 102 252 L 90 222 C 128 208 144 182 146 144 H 110 Z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
        </svg>

        {/* Top Bar with Tiny Corner Logos */}
        <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/samastha-logo.jpg"
              alt="Samastha Centenary"
              className="h-7 w-7 sm:h-8 sm:w-8 rounded-md object-cover shadow-sm"
            />
            <img
              src="/jeevithamavuka.png"
              alt="Jeevithamaavuka"
              className="h-6 sm:h-7 w-auto object-contain invert brightness-95"
            />
          </div>

          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C8D82D] bg-[#032347]/50 border border-white/15 px-3 py-1 rounded-full">
            2026 Edition
          </span>
        </div>

        {/* Center Hero Content: Rolling Concentric Rings + Program Details */}
        <div className="relative z-10 my-auto w-full max-w-6xl mx-auto px-5 sm:px-8 py-4 flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-6 sm:gap-10">
          {/* Moving Concentric Rings + Lime Quote Graphic */}
          <div className="flex items-center justify-center shrink-0">
            <PosterRing className="w-40 h-40 sm:w-56 sm:h-56 lg:w-72 lg:h-72" />
          </div>

          {/* Program Identity & Date/Time/Venue */}
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
            <span className="font-cooper text-3xl sm:text-4xl lg:text-5xl text-white drop-shadow-sm leading-none">
              SSF
            </span>

            <p className="text-lg sm:text-xl lg:text-2xl font-bold tracking-wide text-[#C8D82D] mt-1">
              Thenhippalam Division
            </p>

            <h1 className="mt-2 flex flex-col leading-[0.95]">
              <span className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white">
                Students&apos;
              </span>
              <span className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#C8D82D] mt-0.5">
                Council
              </span>
            </h1>

            {/* Date, Time & Venue Pills */}
            <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-2.5 text-xs sm:text-sm">
              <div className="inline-flex items-center gap-2 rounded-xl bg-[#032347]/65 border border-white/20 px-3.5 py-2 font-semibold text-white">
                <Calendar className="h-4 w-4 text-[#C8D82D] shrink-0" />
                <span>04 December 2026, Friday</span>
              </div>

              <div className="inline-flex items-center gap-2 rounded-xl bg-[#032347]/65 border border-white/20 px-3.5 py-2 font-semibold text-white">
                <Clock className="h-4 w-4 text-[#C8D82D] shrink-0" />
                <span>04:00 PM</span>
              </div>

              <div className="inline-flex items-center gap-2 rounded-xl bg-[#032347]/65 border border-white/20 px-3.5 py-2 font-bold text-[#C8D82D]">
                <MapPin className="h-4 w-4 text-[#C8D82D] shrink-0" />
                <span>Najath, Peruvallur</span>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Angled Chartreuse/Lime Horizon Band (Poster Signature) */}
        <div className="relative pt-10 pb-6 px-5 sm:px-8 bg-[#C8D82D] text-[#041E42] [clip-path:polygon(0_22%,55%_0,100%_16%,100%_100%,0_100%)]">
          <div className="max-w-6xl mx-auto flex flex-col items-center justify-center text-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={scrollToAction}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#0054A6] hover:bg-[#004285] active:scale-[0.99] text-white font-extrabold text-sm sm:text-base px-8 py-3.5 shadow-[0_10px_25px_rgba(0,40,85,0.35)] transition cursor-pointer"
            >
              {portalMode === "PRE_REGISTRATION" ? (
                <>
                  <UserPlus className="h-5 w-5 text-[#C8D82D]" />
                  <span>Register Now</span>
                </>
              ) : (
                <>
                  <QrCode className="h-5 w-5 text-[#C8D82D]" />
                  <span>Get Digital Pass</span>
                </>
              )}
              <ArrowDown className="h-4 w-4 text-[#C8D82D] animate-bounce" />
            </button>

            <button
              type="button"
              onClick={scrollToAction}
              className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#041E42]/75 hover:text-[#041E42] transition cursor-pointer"
            >
              {portalMode === "PRE_REGISTRATION"
                ? "Scroll to Complete Councilor Registration"
                : "Scroll to Download Check-in Pass"}
            </button>
          </div>
        </div>
      </section>

      {/* SECOND SECTION: REGISTRATION FORM OR EVENT DAY LOOKUP */}
      <section
        ref={actionSectionRef}
        className="relative px-5 sm:px-8 py-16 sm:py-24 bg-gradient-to-b from-[#032347] via-[#021936] to-[#02142B] border-t border-white/10"
      >
        {portalMode === "PRE_REGISTRATION" ? (
          <RegistrationForm />
        ) : (
          <div className="max-w-md mx-auto rounded-3xl border border-white/15 bg-[#042A5B]/90 backdrop-blur-md p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-center h-12 w-12 rounded-2xl bg-[#C8D82D]/15 border border-[#C8D82D]/40 text-[#C8D82D] mx-auto mb-4">
              <Smartphone className="h-6 w-6" />
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-center text-white">
              Delegate Digital Pass
            </h2>
            <p className="text-xs sm:text-sm text-[#DCEBFA]/75 text-center mt-1.5">
              Enter your registered 10-digit mobile number to open your QR entry
              pass.
            </p>

            <form onSubmit={handleEventDayLookup} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#DCEBFA]/80 mb-2">
                  Mobile Number
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-sm font-semibold text-[#C8D82D] select-none">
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
                      if (lookupError) setLookupError("");
                    }}
                    placeholder="Enter 10-digit mobile number"
                    className="w-full rounded-xl border border-white/20 bg-[#021936] pl-12 pr-4 py-3.5 text-base font-medium tracking-wider text-white placeholder:text-white/35 placeholder:tracking-normal focus:border-[#C8D82D] focus:outline-none"
                  />
                </div>
              </div>

              {lookupError && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-400/40 bg-rose-950/70 p-3 text-xs sm:text-sm text-rose-100">
                  <AlertCircle className="h-4 w-4 text-rose-300 shrink-0 mt-0.5" />
                  <span>{lookupError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={lookupLoading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#C8D82D] hover:brightness-105 disabled:opacity-60 text-[#041E42] font-extrabold py-3.5 text-sm sm:text-base shadow-lg transition cursor-pointer"
              >
                {lookupLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Checking Registration...</span>
                  </>
                ) : (
                  <>
                    <QrCode className="h-5 w-5" />
                    <span>Get My Digital Pass</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </section>

      {/* Footer matching Poster Details */}
      <footer className="border-t border-white/10 bg-[#02142B] py-6 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#DCEBFA]/70">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-cooper text-base text-white">SSF</span>
            <span className="font-bold tracking-wider text-[#C8D82D]">
              THENHIPPALAM DIVISION
            </span>
            <span className="hidden sm:inline">•</span>
            <span>Students&apos; Centre, Padikkal</span>
          </div>

          <a
            href="mailto:ssfthenhippalamdivision@gmail.com"
            className="inline-flex items-center gap-1.5 hover:text-white transition"
          >
            <Mail className="h-3.5 w-3.5 text-[#C8D82D]" />
            <span>ssfthenhippalamdivision@gmail.com</span>
          </a>
        </div>
      </footer>
    </div>
  );
}