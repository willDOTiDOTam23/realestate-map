import type { Feature, FeatureCollection, Point } from 'geojson';

export type Property = {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  yearBuilt: number;
  buildings: {
    count: number;
    stories: number;
  };
  units: number;
  rentableSf: number;
  lotAreaAcres: number;
  source: string;
};

export type PropertyFeature = Feature<Point, Property>;
export type PropertyCollection = FeatureCollection<Point, Property>;

export type PoiFilter = {
  key: string;
  value: string;
};

export type PoiCategory = {
  id: string;
  label: string;
  description: string;
  radiusMeters: number;
  osmFilters: PoiFilter[];
};

export type PoiFeatureProperties = {
  categoryId: string;
  categoryLabel: string;
  name?: string;
  address?: string;
};

export type PoiFeature = Feature<Point, PoiFeatureProperties>;
export type PoiCollection = FeatureCollection<Point, PoiFeatureProperties>;

export type CategoryToggleState = Record<string, boolean>;
