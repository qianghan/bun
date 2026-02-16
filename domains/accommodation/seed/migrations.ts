import { executeRaw } from "@/kernel/runtime/db";

export function runMigrations() {
  executeRaw(`
    CREATE TABLE IF NOT EXISTS neighborhoods (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      vibe TEXT NOT NULL, -- JSON array
      walk_score INTEGER NOT NULL,
      polygon TEXT NOT NULL, -- JSON GeoPolygon
      center_lat REAL NOT NULL,
      center_lng REAL NOT NULL,
      avg_nightly_rate REAL NOT NULL,
      highlights TEXT NOT NULL -- JSON array
    );

    CREATE TABLE IF NOT EXISTS matches (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      team_a TEXT NOT NULL,
      team_b TEXT NOT NULL,
      stage TEXT NOT NULL,
      venue TEXT NOT NULL,
      venue_lat REAL NOT NULL,
      venue_lng REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transit_stations (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      line TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS listings (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      media TEXT NOT NULL, -- JSON array of EntityMedia
      base_price REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'CAD',
      cleaning_fee REAL DEFAULT 0,
      service_fee REAL DEFAULT 0,
      provider_id TEXT NOT NULL,
      provider_name TEXT NOT NULL,
      provider_avatar TEXT,
      provider_rating REAL,
      provider_response_rate REAL,
      property_type TEXT NOT NULL,
      bedrooms INTEGER NOT NULL,
      bathrooms INTEGER NOT NULL,
      max_guests INTEGER NOT NULL,
      amenities TEXT NOT NULL, -- JSON array
      neighborhood_id TEXT NOT NULL,
      nearest_stations TEXT NOT NULL, -- JSON array of TransitInfo
      venue_distances TEXT NOT NULL, -- JSON array of VenueDistance
      match_day_pricing TEXT NOT NULL, -- JSON array of MatchDayPrice
      house_rules TEXT NOT NULL, -- JSON array
      instant_book INTEGER NOT NULL DEFAULT 0,
      superhost INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (neighborhood_id) REFERENCES neighborhoods(id)
    );

    CREATE TABLE IF NOT EXISTS listing_transit (
      listing_id TEXT NOT NULL,
      station_id TEXT NOT NULL,
      walk_minutes INTEGER NOT NULL,
      PRIMARY KEY (listing_id, station_id),
      FOREIGN KEY (listing_id) REFERENCES listings(id),
      FOREIGN KEY (station_id) REFERENCES transit_stations(id)
    );
  `);
}
