import type { Feature, FeatureCollection, Point } from 'geojson';

export interface PropertyBuildingInfo {
  count: number;
  stories: number;
}

export interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  yearBuilt: number;
  buildings: PropertyBuildingInfo;
  units: number;
  rentableSf: number;
  lotAreaAcres: number;
  source?: string;
}

export interface AppConfig {
  appName: string;
  defaultCenter: {
    lng: number;
    lat: number;
  };
  defaultZoom: number;
  nominatim: {
    endpoint: string;
    format: string;
    limit: number;
    throttleMs: number;
    userAgentHint: string;
  };
  overpass: {
    endpoint: string;
    cacheTtlDays: number;
  };
  attribution: {
    osm: string;
    note: string;
  };
}

export interface CategoryFilter {
  key: string;
  value: string;
}

export interface POICategory {
  id: string;
  label: string;
  description: string;
  radiusMeters: number;
  osmFilters: CategoryFilter[];
}

export interface GeocodedPropertyProperties {
  property: Property;
  address: string;
}

export type PropertyFeature = Feature<Point, GeocodedPropertyProperties>;
export type PropertyFeatureCollection = FeatureCollection<Point, GeocodedPropertyProperties>;

export interface OverpassElement {
  id: number;
  lat?: number;
  lon?: number;
  tags?: Record<string, string>;
  type: string;
  center?: {
    lat: number;
    lon: number;
  };
}

export interface POIProperties {
  id: string;
  name?: string;
  categoryId: string;
  address?: string;
  source?: string;
}

export type POIFeature = Feature<Point, POIProperties>;
export type POIFeatureCollection = FeatureCollection<Point, POIProperties>;
