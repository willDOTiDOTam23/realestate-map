import type { Feature, Point } from 'geojson';
import config from '../../config/app.config.json';
import type { PoiCategory, PoiCollection, PoiFeatureProperties, PropertyFeature } from '../types';

const cachePrefix = 'overpass-cache:';

function isLocalStorageAvailable() {
  try {
    const testKey = '__storage_test__overpass';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch (error) {
    console.warn('LocalStorage unavailable for Overpass caching', error);
    return false;
  }
}

const canUseStorage = isLocalStorageAvailable();

type CacheRecord = {
  storedAt: number;
  data: PoiCollection;
};

function cacheKey(propertyId: string, categoryId: string) {
  return `${cachePrefix}${propertyId}:${categoryId}`;
}

function isExpired(timestamp: number, ttlDays: number) {
  const ttlMs = ttlDays * 24 * 60 * 60 * 1000;
  return Date.now() - timestamp > ttlMs;
}

function readCache(propertyId: string, categoryId: string, ttlDays: number): PoiCollection | null {
  if (!canUseStorage) return null;
  const raw = window.localStorage.getItem(cacheKey(propertyId, categoryId));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as CacheRecord;
    if (isExpired(parsed.storedAt, ttlDays)) {
      window.localStorage.removeItem(cacheKey(propertyId, categoryId));
      return null;
    }
    return parsed.data;
  } catch (error) {
    console.warn('Failed to parse cached Overpass entry', error);
    return null;
  }
}

function writeCache(propertyId: string, categoryId: string, data: PoiCollection) {
  if (!canUseStorage) return;
  const record: CacheRecord = { storedAt: Date.now(), data };
  window.localStorage.setItem(cacheKey(propertyId, categoryId), JSON.stringify(record));
}

function buildQuery(lat: number, lon: number, radius: number, filters: PoiCategory['osmFilters']) {
  const filterClauses = filters
    .map((filter) => `(${['node', 'way', 'relation'].map((type) => `${type}["${filter.key}"="${filter.value}"](around:${radius},${lat},${lon});`).join('')})`)
    .join('');

  return `[out:json];${filterClauses}out center;`;
}

function mapElementsToFeatures(elements: any[], category: PoiCategory): Feature<Point, PoiFeatureProperties>[] {
  return elements
    .map((el) => {
      const coords: [number, number] | null = el.lon && el.lat
        ? [el.lon, el.lat]
        : el.center
          ? [el.center.lon, el.center.lat]
          : null;

      if (!coords) return null;

      const properties: PoiFeatureProperties = {
        categoryId: category.id,
        categoryLabel: category.label,
        name: el.tags?.name,
        address: el.tags?.['addr:full'] || el.tags?.['addr:street'],
      };

      return {
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: coords,
        },
        properties,
      } satisfies Feature<Point, PoiFeatureProperties>;
    })
    .filter(Boolean) as Feature<Point, PoiFeatureProperties>[];
}

export async function fetchPoisForCategory(
  property: PropertyFeature,
  category: PoiCategory,
): Promise<PoiCollection | null> {
  const { cacheTtlDays } = config.overpass;
  const cached = readCache(property.properties.id, category.id, cacheTtlDays);
  if (cached) {
    return cached;
  }

  const [lon, lat] = property.geometry.coordinates;
  const query = buildQuery(lat, lon, category.radiusMeters, category.osmFilters);

  try {
    const response = await fetch(config.overpass.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(query)}`,
    });

    if (!response.ok) {
      console.warn('Overpass request failed', response.statusText);
      return null;
    }

    const payload = await response.json();
    const features = mapElementsToFeatures(payload.elements ?? [], category);

    const collection: PoiCollection = {
      type: 'FeatureCollection',
      features,
    };

    writeCache(property.properties.id, category.id, collection);
    return collection;
  } catch (error) {
    console.error('Error fetching POIs', error);
    return null;
  }
}
