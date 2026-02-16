"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { AccommodationListing } from "@/domains/accommodation/types";
import { formatCurrency, nightsBetween } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface PriceBreakdownProps {
  listing: AccommodationListing;
  checkIn?: string;
  checkOut?: string;
}

export function PriceBreakdown({ listing, checkIn, checkOut }: PriceBreakdownProps) {
  const [expanded, setExpanded] = useState(false);
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 1;
  const baseTotal = listing.pricing.basePrice.value * nights;
  const cleaning = listing.pricing.cleaningFee?.value ?? 0;
  const service = listing.pricing.serviceFee?.value ?? 0;
  const total = baseTotal + cleaning + service;

  return (
    <div className="space-y-2">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center justify-between w-full text-sm"
        aria-expanded={expanded}
      >
        <span className="font-semibold text-charcoal">
          {formatCurrency(total)} total
        </span>
        <ChevronDown
          className={cn("h-4 w-4 text-stone transition-transform", expanded && "rotate-180")}
        />
      </button>

      {expanded && (
        <div className="space-y-1 text-sm text-charcoal-light">
          <div className="flex justify-between">
            <span>
              {formatCurrency(listing.pricing.basePrice.value)} x {nights} night{nights > 1 ? "s" : ""}
            </span>
            <span>{formatCurrency(baseTotal)}</span>
          </div>
          {cleaning > 0 && (
            <div className="flex justify-between">
              <span>Cleaning fee</span>
              <span>{formatCurrency(cleaning)}</span>
            </div>
          )}
          {service > 0 && (
            <div className="flex justify-between">
              <span>Service fee</span>
              <span>{formatCurrency(service)}</span>
            </div>
          )}
          <div className="flex justify-between pt-1 border-t border-sand font-semibold text-charcoal">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
