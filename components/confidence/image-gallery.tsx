"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { EntityMedia } from "@/kernel/schema/entity";
import { cn } from "@/lib/utils";

interface ImageGalleryProps {
  media: EntityMedia[];
  propertyType?: string;
}

export function ImageGallery({ media, propertyType }: ImageGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const goNext = () => setCurrentIndex((i) => (i + 1) % Math.max(media.length, 1));
  const goPrev = () => setCurrentIndex((i) => (i - 1 + Math.max(media.length, 1)) % Math.max(media.length, 1));

  return (
    <div className="relative h-64 bg-cream overflow-hidden rounded-xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <div className="text-center text-stone">
            <div className="text-5xl mb-2">🏠</div>
            <p className="text-sm">{media[currentIndex]?.alt || propertyType || "Property photo"}</p>
          </div>
        </motion.div>
      </AnimatePresence>

      {media.length > 1 && (
        <>
          <button
            onClick={(e) => { e.preventDefault(); goPrev(); }}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 backdrop-blur flex items-center justify-center"
            aria-label="Previous photo"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => { e.preventDefault(); goNext(); }}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 backdrop-blur flex items-center justify-center"
            aria-label="Next photo"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Dots */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
            {media.map((_, i) => (
              <button
                key={i}
                onClick={(e) => { e.preventDefault(); setCurrentIndex(i); }}
                className={cn(
                  "w-1.5 h-1.5 rounded-full transition-all",
                  i === currentIndex ? "bg-white w-4" : "bg-white/50"
                )}
                aria-label={`Go to photo ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}

      {/* Counter */}
      <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-black/40 text-white text-[10px]">
        {currentIndex + 1}/{media.length}
      </div>
    </div>
  );
}
