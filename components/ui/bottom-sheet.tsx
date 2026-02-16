"use client";

import { motion, useDragControls, useMotionValue, useTransform, AnimatePresence } from "framer-motion";
import { useCallback, useRef } from "react";
import { cn } from "@/lib/utils";

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  snapPoints?: number[];
  className?: string;
  title?: string;
}

export function BottomSheet({
  isOpen,
  onClose,
  children,
  snapPoints = [0.5, 0.9],
  className,
  title,
}: BottomSheetProps) {
  const dragControls = useDragControls();
  const y = useMotionValue(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const overlayOpacity = useTransform(y, [0, 300], [0.5, 0]);

  const handleDragEnd = useCallback(
    (_: unknown, info: { velocity: { y: number }; offset: { y: number } }) => {
      if (info.velocity.y > 300 || info.offset.y > 200) {
        onClose();
      }
    },
    [onClose]
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ opacity: overlayOpacity }}
            className="fixed inset-0 bg-black z-50"
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            ref={sheetRef}
            initial={{ y: "100%" }}
            animate={{ y: `${(1 - snapPoints[0]) * 100}%` }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            drag="y"
            dragControls={dragControls}
            dragConstraints={{ top: 0 }}
            dragElastic={0.2}
            onDragEnd={handleDragEnd}
            style={{ y }}
            className={cn(
              "fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white rounded-t-2xl z-50 shadow-xl",
              className
            )}
            role="dialog"
            aria-modal="true"
            aria-label={title || "Bottom sheet"}
          >
            <div className="flex justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing">
              <div className="w-10 h-1 rounded-full bg-sand" />
            </div>
            {title && (
              <div className="px-4 pb-3 border-b border-border">
                <h2 className="text-base font-semibold">{title}</h2>
              </div>
            )}
            <div className="overflow-y-auto max-h-[80dvh] px-4 pb-8">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
