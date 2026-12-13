export default function Loading() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12 animate-pulse">
      <div className="h-9 w-80 bg-[#e4dccf] rounded mb-4" />
      <div className="h-4 w-full max-w-2xl bg-[#ede6da] rounded mb-8" />
      <div className="h-40 w-full bg-white border border-[#e4dccf] rounded-lg mb-6" />
      <div className="h-80 w-full bg-white border border-[#e4dccf] rounded-lg" />
    </div>
  );
}
