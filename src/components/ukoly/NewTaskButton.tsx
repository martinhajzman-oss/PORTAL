"use client";

import Link from "next/link";

export default function NewTaskButton() {
  return (
    <Link href="/ukoly/novy" className="btn-primary">
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
      </svg>
      Nový úkol
    </Link>
  );
}
