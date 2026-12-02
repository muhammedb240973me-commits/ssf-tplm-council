"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import PosterRing from "@/components/PosterRing";
import RegistrationForm from "@/components/RegistrationForm";
import {
  Calendar,
  MapPin,
  ArrowDown,
  Smartphone,
  QrCode,
  AlertCircle,
  Loader2,
  UserPlus,
} from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const actionSectionRef = useRef<HTMLElement | null>(null);

  const [portalMode, setPortalMode] = useState<
    "PRE_REGISTRATION" | "EVENT_DAY"
  >("PRE_REGISTRATION");

  // Event day mobile lookup states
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
        // Not registered yet -> redirect to registration form with mobile pre-filled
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
    <div className="min-h-screen bg-[#060608] text-white selection:bg-[#e57347] selection:text-black overflow-x-hidden">
      {/* First Full Viewport: Program Identity */}
      <section className="relative min-h-[100dvh] flex flex-col justify-between px-5 sm:px-8 py-5 max-w-6xl mx-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 opacity-90">
            <img
              src="/samastha-logo.png"
              alt="Samastha Centenary"
              className="h-7 w-7 sm:h-8 sm:w-8 rounded-md object-cover shadow-sm"
            />
            <img
              src="/jeevithamavuka.png"
              alt="Jeevithamaavuka"
              className="h-6 sm:h-7 w-auto object-contain invert brightness-95"
            />
          </div>
        </div>

        <div className="my-auto py-4 flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-6 sm:gap-10">
          <div className="flex items-center justify-center shrink-0">
            <PosterRing className="w-40 h-40 sm:w-56 sm:h-56 lg:w-72 lg:h-72" />
          </div>

          <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
            <span className="font-cooper text-3xl sm:text-4xl lg:text-5xl bg-gradient-to-r from-[#e26d42] via-[#ea9663] to-[#f4ca92] bg-clip-text text-transparent leading-none">
              SSF
            </span>

            <p className="text-lg sm:text-xl lg:text-2xl font-bold tracking-wide text-white/95 mt-1.5">
              Thenhippalam Division
            </p>

            <h1 className="mt-2 flex flex-col leading-[0.95]">
              <span className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight text-white/90">
                Students&apos;
              </span>
              <span className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-wider bg-gradient-to-r from-[#e57347] via-[#f0ad78] to-[#f7d7a8] bg-clip-text text-transparent mt-0.5">
                COUNCIL
              </span>
            </h1>

            <div className="mt-5 space-y-1.5 text-sm sm:text-base text-white/85">
              <div className="flex items-center justify-center lg:justify-start gap-2 font-medium">
                <Calendar className="h-4 w-4 text-[#ea9663] shrink-0" />
                <span>04 December 2026</span>
              </div>

              <div className="flex items-center justify-center lg:justify-start gap-2 font-semibold text-[#f4ca92]">
                <MapPin className="h-4 w-4 text-[#e26d42] shrink-0" />
                <span>Najath, Peruvallur</span>
              </div>
            </div>

            <div className="mt-6 sm:mt-8 w-full sm:w-auto">
              <button
                type="button"
                onClick={scrollToAction}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#e26d42] via-[#ea9663] to-[#f3c48b] hover:brightness-105 active:scale-[0.99] text-[#09090b] font-extrabold text-sm sm:text-base px-7 py-3.5 shadow-[0_0_30px_rgba(229,115,71,0.3)] transition cursor-pointer"
              >
                {portalMode === "PRE_REGISTRATION" ? (
                  <>
                    <UserPlus className="h-5 w-5" />
                    <span>Register Now</span>
                  </>
                ) : (
                  <>
                    <QrCode className="h-5 w-5" />
                    <span>Get Digital Pass</span>
                  </>
                )}
                <ArrowDown className="h-4 w-4 animate-bounce" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={scrollToAction}
            className="text-[11px] uppercase tracking-[0.2em] text-white/40 hover:text-white/75 transition cursor-pointer"
          >
            {portalMode === "PRE_REGISTRATION"
              ? "Scroll to Complete Councilor Registration"
              : "Scroll to Download Check-in Pass"}
          </button>
        </div>
      </section>

      {/* Second Section: Switches Between Pre-Registration Form & Event Day Lookup */}
      <section
        ref={actionSectionRef}
        className="relative px-5 sm:px-8 py-16 sm:py-24 border-t border-white/10 bg-gradient-to-b from-[#060608] via-[#0d0c10] to-[#060608]"
      >
        {portalMode === "PRE_REGISTRATION" ? (
          <RegistrationForm />
        ) : (
          <div className="max-w-md mx-auto rounded-3xl border border-white/15 bg-white/[0.04] backdrop-blur-md p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-center h-12 w-12 rounded-2xl bg-gradient-to-br from-[#e26d42]/20 to-[#f4ca92]/20 border border-[#ea9663]/30 text-[#f4ca92] mx-auto mb-4">
              <Smartphone className="h-6 w-6" />
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-center text-white">
              Delegate Digital Pass
            </h2>
            <p className="text-xs sm:text-sm text-white/60 text-center mt-1.5">
              Enter your registered 10-digit mobile number to open your QR entry
              pass.
            </p>

            <form onSubmit={handleEventDayLookup} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-2">
                  Mobile Number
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
                      if (lookupError) setLookupError("");
                    }}
                    placeholder="Enter 10-digit mobile number"
                    className="w-full rounded-xl border border-white/15 bg-black/50 pl-12 pr-4 py-3.5 text-base font-medium tracking-wider text-white placeholder:text-white/30 placeholder:tracking-normal focus:border-[#ea9663] focus:outline-none"
                  />
                </div>
              </div>

              {lookupError && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs sm:text-sm text-rose-200">
                  <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{lookupError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={lookupLoading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#e26d42] via-[#ea9663] to-[#f3c48b] hover:brightness-105 disabled:opacity-60 text-[#09090b] font-bold py-3.5 text-sm sm:text-base shadow-lg transition cursor-pointer"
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

      <footer className="border-t border-white/10 py-6 px-5 sm:px-8 text-center text-xs text-white/50">
        <span className="font-cooper text-base text-white">SSF</span>{" "}
        <span className="font-bold tracking-wider text-white">
          THENHIPPALAM DIVISION STUDENTS&apos; COUNCIL
        </span>
      </footer>
    </div>
  );
}