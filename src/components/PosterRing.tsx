"use client";

import React from "react";

interface PosterRingProps {
  className?: string;
}

export default function PosterRing({ className = "w-44 h-44" }: PosterRingProps) {
  return (
    <div className={`relative select-none ${className}`} aria-hidden="true">
      {/* Subtle ambient glow */}
      <div className="absolute inset-6 rounded-full bg-[#C8D82D]/20 blur-2xl" />

      <svg viewBox="0 0 320 320" className="w-full h-full overflow-visible">
        {/* Solid Chartreuse/Lime Quote Shape behind the concentric circles */}
        <path
          d="M 148 32 H 242 V 162 C 242 224 205 266 138 286 L 124 252 C 166 236 184 208 186 168 H 148 Z"
          fill="#C8D82D"
          opacity="0.95"
        />

        {/* Static crisp white concentric target rings */}
        <g fill="none" stroke="#FFFFFF" strokeWidth="3.5" opacity="0.92">
          <circle cx="132" cy="146" r="20" />
          <circle cx="132" cy="146" r="36" />
          <circle cx="132" cy="146" r="52" />
          <circle cx="132" cy="146" r="68" />
          <circle cx="132" cy="146" r="84" />
        </g>

        {/* Continuously rotating outer orbital arc (clockwise) */}
        <g className="origin-[132px_146px] animate-[spin_22s_linear_infinite]">
          <circle
            cx="132"
            cy="146"
            r="98"
            fill="none"
            stroke="#C8D82D"
            strokeWidth="3.5"
            strokeDasharray="70 35 20 35"
            strokeLinecap="round"
          />
        </g>

        {/* Counter-rotating inner accent ring */}
        <g className="origin-[132px_146px] animate-[spin_16s_linear_infinite_reverse]">
          <circle
            cx="132"
            cy="146"
            r="60"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeDasharray="28 24"
          />
        </g>

        {/* Pulsing center core dot */}
        <circle
          cx="132"
          cy="146"
          r="7"
          fill="#C8D82D"
          className="animate-pulse"
        />
      </svg>
    </div>
  );
}