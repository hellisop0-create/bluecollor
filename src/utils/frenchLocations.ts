import locationsRaw from '../data/french-locations.json?raw';

interface RawFrenchLocations {
  features: Array<{
    properties: {
      geoname_id: number;
      name: string;
      country: string;
      region: string;
      population?: number;
    };
    geometry: { coordinates: [number, number] };
  }>;
}

export interface FrenchLocation {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  population: number;
}

const source = JSON.parse(locationsRaw) as RawFrenchLocations;

export const FRENCH_LOCATIONS: FrenchLocation[] = source.features
  .filter((feature) => feature.properties.country === 'France')
  .map((feature) => ({
    id: String(feature.properties.geoname_id),
    name: feature.properties.name,
    region: feature.properties.region,
    lat: feature.geometry.coordinates[1],
    lng: feature.geometry.coordinates[0],
    population: feature.properties.population || 0,
  }))
  .sort((a, b) => b.population - a.population || a.name.localeCompare(b.name, 'fr'));

export function findFrenchLocation(name: string): FrenchLocation | undefined {
  const normalized = name.trim().toLocaleLowerCase('fr');
  return FRENCH_LOCATIONS.find((location) => location.name.toLocaleLowerCase('fr') === normalized);
}