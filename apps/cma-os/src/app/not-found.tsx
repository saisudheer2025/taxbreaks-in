import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <h1 className="text-4xl font-bold text-slate-900 mb-2">404 — Not Found</h1>
      <p className="text-slate-600 mb-8">The page you are looking for does not exist.</p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1c1917] text-white font-medium hover:bg-[#332e2a]"
      >
        Return to Home
      </Link>
    </div>
  );
}
