import { cn } from "@/lib/utils";

function Shimmer({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-lg bg-sand/60 shimmer", className)} />
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="rounded-xl border border-sand bg-white overflow-hidden">
      <Shimmer className="h-48 rounded-none" />
      <div className="p-3 space-y-2">
        <Shimmer className="h-4 w-3/4" />
        <Shimmer className="h-3 w-1/2" />
        <Shimmer className="h-8 w-full" />
        <div className="flex gap-1">
          <Shimmer className="h-5 w-14" />
          <Shimmer className="h-5 w-14" />
          <Shimmer className="h-5 w-14" />
        </div>
      </div>
    </div>
  );
}

export function IntentCardSkeleton() {
  return (
    <div className="rounded-xl border border-sand bg-white p-4 space-y-3">
      <div className="flex justify-between">
        <Shimmer className="h-4 w-24" />
        <Shimmer className="h-4 w-20" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Shimmer className="h-10" />
        <Shimmer className="h-10" />
        <Shimmer className="h-10" />
        <Shimmer className="h-10" />
      </div>
    </div>
  );
}

export function MapSkeleton() {
  return <Shimmer className="h-[300px] w-full rounded-xl" />;
}
