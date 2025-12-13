import type { Property, PropertyFeature, PropertyFeatureCollection, AppConfig } from '../types';
import { readCache, writeCache } from './storage';

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
}

const CACHE_PREFIX = 'geocode-v1:';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function buildQuery(address: string, config: AppConfig): string {
  const params = new URLSearchParams({
    format: config.nominatim.format,
    q: address,
    limit: String(config.nominatim.limit),
  });

  return `${config.nominatim.endpoint}?${params.toString()}`;
}

function cacheKey(property: Property): string {
  return `${CACHE_PREFIX}${property.id}:${property.address}`;
}

function toFeature(property: Property, lat: number, lon: number): PropertyFeature {
  return {
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [lon, lat],
    },
    properties: {
      property,
      address: property.address,
    },
  };
}

export async function geocodeProperties(
  properties: Property[],
  config: AppConfig,
  setStatus?: (message: string) => void,
): Promise<PropertyFeatureCollection> {
  const features: PropertyFeature[] = [];

  for (const property of properties) {
    const cached = readCache<{ lat: number; lon: number }>(cacheKey(property));
    if (cached) {
      features.push(toFeature(property, cached.lat, cached.lon));
      continue;
    }

    const query = buildQuery(
      `${property.address}, ${property.city}, ${property.state} ${property.zip}`,
      config,
    );

    try {
      if (setStatus) {
        setStatus(`Geocoding ${property.name}...`);
      }

      const response = await fetch(query, {
        headers: {
          'User-Agent': 'affordable-housing-map-demo/1.0 (contact: demo@example.com)',
          'Accept-Language': 'en',
        },
      });

      if (!response.ok) {
        throw new Error(`Nominatim error (${response.status})`);
      }

      const results = (await response.json()) as NominatimResult[];
      if (results.length === 0) {
        console.warn('No geocode result for', property.address);
        continue;
      }

      const { lat, lon } = results[0];
      const latNum = Number(lat);
      const lonNum = Number(lon);
      features.push(toFeature(property, latNum, lonNum));
      writeCache(cacheKey(property), { lat: latNum, lon: lonNum });
    } catch (error) {
      console.error('Geocoding failed', error);
    }

    if (config.nominatim.throttleMs > 0) {
      // Gentle throttle to respect Nominatim usage guidance
      // eslint-disable-next-line no-await-in-loop
      await delay(config.nominatim.throttleMs);
    }
  }

  if (setStatus) {
    setStatus('Geocoding complete');
  }

  return {
    type: 'FeatureCollection',
    features,
  };
}
