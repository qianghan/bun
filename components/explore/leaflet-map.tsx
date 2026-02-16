"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { NEIGHBORHOODS, STATIONS } from "@/domains/accommodation/seed/data";
import { BC_PLACE } from "@/lib/geo";
import type { AccommodationListing } from "@/domains/accommodation/types";
import type { MatchResult } from "@/kernel/schema/entity";

const NEIGHBORHOOD_COLORS: Record<string, string> = {
  "downtown-yaletown": "#3E7348",
  "mount-pleasant": "#7BA882",
  "commercial-drive": "#C96B3C",
  "gastown-chinatown": "#B87333",
  richmond: "#5B8DB8",
  "burnaby-metrotown": "#8C8378",
  kitsilano: "#A3C9A8",
};

interface LeafletMapProps {
  results?: MatchResult<AccommodationListing>[];
  className?: string;
  height?: string;
  showNeighborhoods?: boolean;
  showStations?: boolean;
  center?: { lat: number; lng: number };
  zoom?: number;
}

export function LeafletMap({
  results,
  className,
  height = "300px",
  showNeighborhoods = true,
  showStations = true,
  center,
  zoom = 12,
}: LeafletMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const map = L.map(mapRef.current, {
      zoomControl: false,
      attributionControl: false,
    }).setView(
      center ? [center.lat, center.lng] : [BC_PLACE.lat, BC_PLACE.lng],
      zoom
    );

    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      maxZoom: 18,
    }).addTo(map);

    L.control.zoom({ position: "topright" }).addTo(map);

    // BC Place marker
    const stadiumIcon = L.divIcon({
      html: '<div style="font-size:24px;text-align:center">🏟️</div>',
      iconSize: [32, 32],
      className: "",
    });
    L.marker([BC_PLACE.lat, BC_PLACE.lng], { icon: stadiumIcon })
      .addTo(map)
      .bindPopup("<b>BC Place</b><br>FIFA World Cup 2026");

    // Neighborhoods
    if (showNeighborhoods) {
      for (const n of NEIGHBORHOODS) {
        const color = NEIGHBORHOOD_COLORS[n.id] || "#7BA882";
        L.polygon(
          n.polygon.coordinates.map((c) => [c.lat, c.lng] as [number, number]),
          {
            color,
            fillColor: color,
            fillOpacity: 0.15,
            weight: 2,
          }
        )
          .addTo(map)
          .bindPopup(`<b>${n.name}</b><br>Avg $${n.avgNightlyRate}/night`);
      }
    }

    // SkyTrain stations
    if (showStations) {
      const stationIcon = L.divIcon({
        html: '<div style="width:8px;height:8px;border-radius:50%;background:#3E7348;border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.3)"></div>',
        iconSize: [12, 12],
        className: "",
      });
      for (const s of STATIONS) {
        L.marker([s.coordinate.lat, s.coordinate.lng], { icon: stationIcon })
          .addTo(map)
          .bindPopup(`<b>${s.name}</b><br>${s.line} Line`);
      }
    }

    mapInstance.current = map;

    return () => {
      map.remove();
      mapInstance.current = null;
    };
  }, [center, zoom, showNeighborhoods, showStations]);

  // Update listing markers when results change
  useEffect(() => {
    const map = mapInstance.current;
    if (!map || !results) return;

    const markersLayer = L.layerGroup().addTo(map);

    for (const r of results) {
      const listing = r.entity;
      const listingIcon = L.divIcon({
        html: `<div style="background:#3E7348;color:white;padding:2px 6px;border-radius:8px;font-size:11px;font-weight:600;white-space:nowrap;box-shadow:0 2px 4px rgba(0,0,0,0.2)">$${listing.pricing.basePrice.value}</div>`,
        className: "",
        iconSize: [60, 24],
      });
      L.marker([listing.location.lat, listing.location.lng], { icon: listingIcon })
        .addTo(markersLayer)
        .bindPopup(`<b>${listing.title}</b><br>$${listing.pricing.basePrice.value}/night · ${r.score.overall}% match`);
    }

    return () => {
      markersLayer.remove();
    };
  }, [results]);

  return (
    <div
      ref={mapRef}
      className={className}
      style={{ height, width: "100%", borderRadius: "var(--radius)" }}
    />
  );
}
