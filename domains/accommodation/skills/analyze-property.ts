import type { AccommodationAttributes, PropertyType } from "../schema";
import type { AgentResponse } from "@/kernel/agent/client";

interface HostInput {
  neighborhood: string;
  propertyType: PropertyType;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  amenities: string[];
  basePrice: number;
  photoCount: number;
}

interface GeneratedListing {
  title: string;
  description: string;
  suggestedAmenities: string[];
  suggestedPrice: number;
  attributes: Partial<AccommodationAttributes>;
}

const TITLE_TEMPLATES: Record<PropertyType, string[]> = {
  apartment: [
    "Bright {bed}BR Apartment — {neighborhood}",
    "Modern {bed}BR in {neighborhood}",
    "Stylish {neighborhood} Apartment — World Cup Ready",
  ],
  "private-room": [
    "Cozy Private Room in {neighborhood}",
    "Private Room — {neighborhood} Character Home",
  ],
  "basement-suite": [
    "Spacious Basement Suite — {neighborhood}",
    "Private Basement Suite in {neighborhood}",
  ],
  condo: [
    "Modern {bed}BR Condo — {neighborhood}",
    "Premium {neighborhood} Condo — World Cup Stay",
  ],
  townhouse: [
    "{bed}BR Townhouse — {neighborhood} Gem",
    "Spacious {neighborhood} Townhouse for Groups",
  ],
  studio: [
    "Cozy Studio — Heart of {neighborhood}",
    "Modern {neighborhood} Studio — Walk to Everything",
  ],
};

const DESCRIPTION_TEMPLATES: Record<PropertyType, string> = {
  apartment:
    "Welcome to this beautiful {bed}-bedroom apartment in {neighborhood}. Perfect for World Cup 2026 visitors, you'll be well-connected to BC Place and surrounded by {neighborhood}'s best restaurants and attractions. The space is fully equipped with {amenities}, making your Vancouver stay comfortable and convenient.",
  "private-room":
    "Enjoy a comfortable private room in a friendly {neighborhood} home. Great for solo travelers or couples attending the World Cup. Shared spaces include {amenities}. You'll love the neighborhood's walkability and vibrant character.",
  "basement-suite":
    "This private basement suite in {neighborhood} offers a perfect balance of space and value. With its own entrance, {bed} bedrooms, and {amenities}, it's ideal for groups or families attending World Cup 2026 matches at BC Place.",
  condo:
    "Luxurious {bed}-bedroom condo in the heart of {neighborhood}. Building amenities include {amenities}. Enjoy stunning views and modern finishes while being perfectly positioned for World Cup 2026.",
  townhouse:
    "Spacious {bed}-bedroom townhouse in {neighborhood} — perfect for groups attending the World Cup. Multiple floors mean everyone gets space. Features include {amenities} and easy access to transit.",
  studio:
    "This compact but well-designed studio in {neighborhood} has everything you need for a World Cup stay. Features {amenities} and unbeatable walkability to local attractions.",
};

const NEIGHBORHOOD_NAMES: Record<string, string> = {
  "downtown-yaletown": "Downtown Yaletown",
  "mount-pleasant": "Mount Pleasant",
  "commercial-drive": "Commercial Drive",
  "gastown-chinatown": "Gastown",
  richmond: "Richmond",
  "burnaby-metrotown": "Burnaby Metrotown",
  kitsilano: "Kitsilano",
};

export default async function analyzeProperty(input: HostInput): Promise<AgentResponse<GeneratedListing>> {
  await new Promise((r) => setTimeout(r, 1000 + Math.random() * 500));

  const neighborhoodName = NEIGHBORHOOD_NAMES[input.neighborhood] || input.neighborhood;
  const templates = TITLE_TEMPLATES[input.propertyType] || TITLE_TEMPLATES.apartment;
  const template = templates[Math.floor(Math.random() * templates.length)];

  const title = template
    .replace("{bed}", String(input.bedrooms || ""))
    .replace("{neighborhood}", neighborhoodName)
    .replace(/\s+/g, " ")
    .trim();

  const descTemplate = DESCRIPTION_TEMPLATES[input.propertyType] || DESCRIPTION_TEMPLATES.apartment;
  const description = descTemplate
    .replace("{bed}", String(input.bedrooms))
    .replace(/{neighborhood}/g, neighborhoodName)
    .replace("{amenities}", input.amenities.slice(0, 3).join(", ") || "modern conveniences");

  const suggestedAmenities = [...input.amenities];
  if (!suggestedAmenities.includes("WiFi")) suggestedAmenities.push("WiFi");
  if (!suggestedAmenities.includes("Kitchen") && input.propertyType !== "private-room") {
    suggestedAmenities.push("Kitchen");
  }

  // Suggest a competitive price
  const suggestedPrice = input.basePrice || Math.round(80 + input.bedrooms * 50 + (input.amenities.length * 10));

  return {
    data: {
      title,
      description,
      suggestedAmenities,
      suggestedPrice,
      attributes: {
        propertyType: input.propertyType,
        bedrooms: input.bedrooms,
        bathrooms: input.bathrooms,
        maxGuests: input.maxGuests,
        amenities: suggestedAmenities,
        neighborhood: input.neighborhood,
        houseRules: ["No smoking", "Quiet hours 11pm-7am"],
        instantBook: true,
        superhost: false,
      },
    },
    confidence: 80,
    reasoning: "Generated listing from host input using property templates",
    suggestedRefinements: [
      "Add more photos for higher visibility",
      "Consider offering parking for World Cup guests",
    ],
    latencyMs: 0,
  };
}
