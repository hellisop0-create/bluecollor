import { FRENCH_CITY_PRESETS, FrenchCityPreset } from '../config/marketplace';
import { FRENCH_LOCATIONS, FrenchLocation } from './frenchLocations';
import { calculateDistanceKm } from './geohash';

const MAX_SUPPORTED_LOCATION_DISTANCE_KM = 250;

export interface BrowserLocationResult {
  ok: true;
  lat: number;
  lng: number;
  nearestCity: FrenchLocation & { postcodePrefix: string };
}

export interface BrowserLocationError {
  ok: false;
  reason: 'unsupported' | 'denied' | 'unavailable' | 'timeout' | 'outside_service_area';
  message: string;
}

/**
 * Explicitly triggered by user action only. Never runs silently on page load.
 * The marketplace currently serves France, so distant coordinates must not be
 * mapped to an arbitrary French city just because it is the closest preset.
 */
export function requestBrowserLocation(): Promise<
  BrowserLocationResult | BrowserLocationError
> {
  if (typeof window === 'undefined' || !('geolocation' in navigator)) {
    return Promise.resolve({
      ok: false,
      reason: 'unsupported',
      message: 'Geolocation is not supported by your browser. Please enter your city and postal code manually.',
    });
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(4));
        const lng = Number(position.coords.longitude.toFixed(4));
        const nearestCity = findNearestFrenchCity(lat, lng);
        const distanceKm = calculateDistanceKm(lat, lng, nearestCity.lat, nearestCity.lng);

        if (distanceKm > MAX_SUPPORTED_LOCATION_DISTANCE_KM) {
          resolve({
            ok: false,
            reason: 'outside_service_area',
            message: 'You are not able to use this option outside France.',
          });
          window.dispatchEvent(new CustomEvent('kaarshud:location-error', { detail: 'You are not able to use this option outside France.' }));
          return;
        }

        resolve({
          ok: true,
          lat,
          lng,
          nearestCity,
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          resolve({
            ok: false,
            reason: 'denied',
            message: 'Location permission was declined. Enter your city and 5-digit French postal code manually.',
          });
          return;
        }
        if (error.code === error.TIMEOUT) {
          resolve({
            ok: false,
            reason: 'timeout',
            message: 'Location request timed out. Please enter your city and postal code manually.',
          });
          return;
        }
        resolve({
          ok: false,
          reason: 'unavailable',
          message: 'Unable to detect coordinates right now. Please enter your city and postal code manually.',
        });
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 300000,
      }
    );
  });
}

export function findNearestFrenchCity(
  lat: number,
  lng: number
): FrenchLocation & { postcodePrefix: string } {
  let closest = FRENCH_LOCATIONS[0];
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const location of FRENCH_LOCATIONS) {
    const dist = calculateDistanceKm(lat, lng, location.lat, location.lng);
    if (dist < bestDistance) {
      bestDistance = dist;
      closest = location;
    }
  }
  const preset = FRENCH_CITY_PRESETS.find((city) => city.name === closest.name);
  return { ...closest, postcodePrefix: preset?.postcodePrefix || '' };
}
export function resolveCityCoordinates(
  cityOrArea: string,
  postcode?: string
): { lat: number; lng: number; matchedPreset?: FrenchCityPreset } | null {
  const normalizedCity = cityOrArea.trim().toLowerCase();
  const normalizedPostcode = (postcode || '').trim();

  if (normalizedCity) {
    const byName = FRENCH_LOCATIONS.find((location) => location.name.toLocaleLowerCase('fr') === normalizedCity);
    if (byName) {
      const matchedPreset = FRENCH_CITY_PRESETS.find((city) => city.name === byName.name);
      return { lat: byName.lat, lng: byName.lng, matchedPreset };
    }
  }

  if (normalizedPostcode.length >= 2) {
    const deptPrefix = normalizedPostcode.slice(0, 2);
    const byDept = FRENCH_CITY_PRESETS.find((c) =>
      c.postcodePrefix.startsWith(deptPrefix)
    );
    if (byDept) return { lat: byDept.lat, lng: byDept.lng, matchedPreset: byDept };
  }

  return null;
}
