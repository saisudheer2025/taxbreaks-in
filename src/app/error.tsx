"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-xl mx-auto px-4 py-16 sm:py-24 text-center space-y-5">
      <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#fdf2f0] text-[#c23b22] mx-auto">
        <AlertTriangle className="w-5 h-5" />
      </div>
      <h1 className="font-serif-display text-3xl font-medium text-[#141413]">
        Something went wrong loading this view
      </h1>
      <p className="text-sm text-[#57534e]">
        None of your locally stored tax inputs or saved breaks were lost. Try reloading or returning to the home index.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#141413] text-white text-sm font-medium hover:bg-[#2a2a28] cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Try again</span>
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#e3ddd3] bg-white text-sm font-medium text-[#141413] hover:bg-[#efece4]"
        >
          Return home
        </Link>
      </div>
    </div>
  );
}
