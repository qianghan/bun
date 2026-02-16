import { MapPin, Home } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-dvh px-4 text-center bg-warm-white">
      <MapPin className="h-16 w-16 text-sand mb-4" />
      <h1 className="text-2xl font-bold text-charcoal mb-2">Page not found</h1>
      <p className="text-sm text-stone mb-6 max-w-[260px]">
        Looks like this page doesn&apos;t exist. Let&apos;s find your World Cup stay instead.
      </p>
      <Link
        href="/"
        className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-moss text-white text-sm font-medium hover:bg-moss/90"
      >
        <Home className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  );
}
