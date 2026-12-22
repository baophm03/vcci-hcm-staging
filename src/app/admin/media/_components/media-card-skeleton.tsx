export function MediaCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#063e8e]/15 bg-white shadow-sm">
      <div className="aspect-square animate-pulse bg-[#063e8e]/10" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-2/3 animate-pulse rounded-full bg-[#063e8e]/10" />
        <div className="h-3 w-full animate-pulse rounded-full bg-[#063e8e]/10" />
        <div className="h-3 w-1/2 animate-pulse rounded-full bg-[#063e8e]/10" />
      </div>
    </div>
  );
}
