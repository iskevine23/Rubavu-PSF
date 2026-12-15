import React from "react";

export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Rubavu JADF and PSF Emblem"
    >
      <rect width="40" height="40" rx="11" fill="#0F4C5C" />
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="10.25" stroke="#DDA828" strokeOpacity="0.45" strokeWidth="1.5" />
      {/* Stylized Lake Kivu waves */}
      <path
        d="M7 26.5C11 23.8 14.5 23.8 18.5 26.5C22.5 29.2 26 29.2 33 25"
        stroke="#5CC3D2"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M7 31C11 28.5 14.5 28.5 18.5 31C22.5 33.5 26 33.5 33 29.5"
        stroke="#229B70"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Virunga peak & rising sun rays */}
      <path
        d="M11 21L18.5 11.5L23.5 17.8L26.8 14.2L31 21"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="27.5" cy="9.5" r="2.6" fill="#DDA828" />
    </svg>
  );
}
