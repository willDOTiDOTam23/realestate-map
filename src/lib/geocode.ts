import type { Property, PropertyCollection, PropertyFeature } from '../types';
import config from '../../config/app.config.json';

const cachePrefix = 'geocode-cache:';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function isLocalStorageAvailable() {
  try {
    const testKey = '__storage_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch (error) {
    console.warn('LocalStorage unavailable; geocode caching disabled', error);
    return false;
  }
}

const canUseStorage = isLocalStorageAvailable();

function buildCacheKey(property: Property) {
  return `${cachePrefix}${property.id}:${property.address}`;
}

function readCachedFeature(property: Property): PropertyFeature | null {
  if (!canUseStorage) return null;
  const raw = window.localStorage.getItem(buildCacheKey(property));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PropertyFeature;
  } catch (error) {
    console.warn('Failed to parse cached geocode entry', error);
    return null;
  }
}

function writeCachedFeature(property: Property, feature: PropertyFeature) {
  if (!canUseStorage) return;
  window.localStorage.setItem(buildCacheKey(property), JSON.stringify(feature));
}

async function geocodeProperty(property: Property): Promise<PropertyFeature | null> {
  const cached = readCachedFeature(property);
  if (cached) {
    return cached;
  }

  const params = new URLSearchParams({
    format: config.nominatim.format,
    q: property.address,
    limit: String(config.nominatim.limit ?? 1),
  });

  const url = `${config.nominatim.endpoint}?${params.toString()}`;

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': config.nominatim.userAgentHint,
        Accept: 'application/json',
        Referer: window.location.href,
      },
    });

    if (!response.ok) {
      console.warn('Nominatim request failed', response.statusText);
      return null;
    }

    const payload = (await response.json()) as Array<{ lat: string; lon: string }>;
    const hit = payload.at(0);
    if (!hit) {
      return null;
    }

    const feature: PropertyFeature = {
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [parseFloat(hit.lon), parseFloat(hit.lat)],
      },
      properties: property,
    };

    writeCachedFeature(property, feature);
    return feature;
  } catch (error) {
    console.error('Error geocoding property', property.id, error);
    return null;
  }
}

export async function geocodeProperties(properties: Property[]): Promise<{
  collection: PropertyCollection | null;
  successes: number;
  failures: number;
}> {
  const features: PropertyFeature[] = [];
  let failures = 0;

  for (const property of properties) {
    const result = await geocodeProperty(property);
    if (result) {
      features.push(result);
    } else {
      failures += 1;
    }
    await delay(config.nominatim.throttleMs ?? 1000);
  }

  if (!features.length) {
    return { collection: null, successes: 0, failures };
  }

  return {
    collection: {
      type: 'FeatureCollection',
      features,
    },
    successes: features.length,
    failures,
  };
}
