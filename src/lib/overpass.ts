import type {
  POICategory,
  POIFeature,
  POIFeatureCollection,
  OverpassElement,
  AppConfig,
} from '../types';
import { readCache, writeCache } from './storage';

interface OverpassResponse {
  elements: OverpassElement[];
}

const CACHE_PREFIX = 'overpass-v1:';

function cacheKey(propertyId: string, categoryId: string): string {
  return `${CACHE_PREFIX}${propertyId}:${categoryId}`;
}

function formatQuery(category: POICategory, lat: number, lon: number): string {
  const filters = category.osmFilters
    .map((filter) => {
      const clause = `[${filter.key}="${filter.value}"]`;
      return `node${clause}(around:${category.radiusMeters},${lat},${lon});way${clause}(around:${category.radiusMeters},${lat},${lon});relation${clause}(around:${category.radiusMeters},${lat},${lon});`;
    })
    .join('');

  return `[out:json];(${filters});out center;`;
}

function toFeature(element: OverpassElement, categoryId: string): POIFeature | null {
  const tags = element.tags ?? {};
  const lat = element.lat ?? element.center?.lat;
  const lon = element.lon ?? element.center?.lon;

  if (lat === undefined || lon === undefined) {
    return null;
  }

  const name = tags.name;
  const address = [tags['addr:housenumber'], tags['addr:street'], tags['addr:city']]
    .filter(Boolean)
    .join(' ');

  return {
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [lon, lat],
    },
    properties: {
      id: `${element.type}-${element.id}`,
      name,
      categoryId,
      address: address || undefined,
      source: 'OpenStreetMap Overpass',
    },
  };
}

export async function fetchPOIs(
  propertyId: string,
  category: POICategory,
  location: { lat: number; lon: number },
  config: AppConfig,
  setStatus?: (message: string) => void,
): Promise<POIFeatureCollection | null> {
  const ttlMs = config.overpass.cacheTtlDays * 24 * 60 * 60 * 1000;
  const cached = readCache<POIFeatureCollection>(cacheKey(propertyId, category.id), ttlMs);

  if (cached) {
    return cached;
  }

  const query = formatQuery(category, location.lat, location.lon);

  if (setStatus) {
    setStatus(`Loading ${category.label} near selected property...`);
  }

  try {
    const response = await fetch(config.overpass.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `data=${encodeURIComponent(query)}`,
    });

    if (!response.ok) {
      throw new Error(`Overpass error (${response.status})`);
    }

    const data = (await response.json()) as OverpassResponse;
    const features: POIFeature[] = [];

    for (const element of data.elements) {
      const feature = toFeature(element, category.id);
      if (feature) {
        features.push(feature);
      }
    }

    const collection: POIFeatureCollection = {
      type: 'FeatureCollection',
      features,
    };

    writeCache(cacheKey(propertyId, category.id), collection);
    return collection;
  } catch (error) {
    console.error('Overpass request failed', error);
    return null;
  }
}
