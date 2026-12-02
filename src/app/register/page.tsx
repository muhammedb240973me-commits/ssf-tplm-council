"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import RegistrationForm from "@/components/RegistrationForm";
import { ArrowLeft } from "lucide-react";

function RegisterContent() {
  const searchParams = useSearchParams();
  const prefillMobile = searchParams.get("mobile") || "";
  const fromEventDay = searchParams.get("from") === "eventday";

  return (
    <RegistrationForm
      initialMobile={prefillMobile}
      redirectNotice={fromEventDay}
    />
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-[#0054A6] via-[#032347] to-[#02142B] text-white flex flex-col justify-between px-4 sm:px-6 py-6">
      <header className="max-w-lg w-full mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-white/80 hover:text-white transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>

        <div className="flex items-baseline gap-1.5">
          <span className="font-cooper text-lg text-white">SSF</span>
          <span className="text-xs font-bold uppercase tracking-wider text-[#C8D82D]">
            Thenhippalam Division
          </span>
        </div>
      </header>

      <main className="my-auto py-8">
        <Suspense
          fallback={
            <div className="text-center text-sm text-white/70">
              Loading form...
            </div>
          }
        >
          <RegisterContent />
        </Suspense>
      </main>

      <footer className="text-center text-[11px] text-white/50">
        <span className="font-cooper text-white/80">SSF</span> Thenhippalam
        Division Students&apos; Council
      </footer>
    </div>
  );
}