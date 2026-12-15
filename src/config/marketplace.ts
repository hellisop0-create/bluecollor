import { LevelThresholds, PlatformSettings, ServiceCategory } from '../types/marketplace';

export const BRAND_NAME = 'Blue Collor';
export const BOOTSTRAP_ADMIN_EMAIL = 'grandszaheer01@gmail.com';

export const CURRENCY_CONFIG = {
  currency: 'EUR',
  locale: 'fr-FR',
  symbol: '€',
} as const;

export const MARKET_CONFIG = {
  defaultCountry: 'France',
  locale: 'fr-FR',
  timezone: 'Europe/Paris',
  distanceUnit: 'km',
  measurementSystem: 'metric',
} as const;

export const SUPPORTED_COUNTRIES = ['France'] as const;

export const GENERATED_MEDIA = {
  heroBanner: '/src/assets/images/hero_blue_collor_1797311884061.jpg',
  electricalWork: '/src/assets/images/service_electrical_1797311883460.jpg',
  carpentryWork: '/src/assets/images/service_carpentry_1797311884514.jpg',
  proAvatar1: '/src/assets/images/pro_avatar_1_1797311884046.jpg',
  proAvatar2: '/src/assets/images/pro_avatar_2_1797311883912.jpg',
  proAvatar3: '/src/assets/images/pro_avatar_3_1797311886396.jpg',
} as const;

export const DEFAULT_LEVEL_THRESHOLDS: LevelThresholds = {
  level1: 80,
  level2: 180,
  level3: 320,
  level4: 500,
};

export const LEVEL_NAMES: Record<number, string> = {
  0: 'Level 0 · Verified Pro',
  1: 'Level 1 · Established Pro',
  2: 'Level 2 · Senior Specialist',
  3: 'Level 3 · Master Craftsman',
  4: 'Level 4 · Premier Partner',
};

export interface FrenchCityPreset {
  name: string;
  department: string;
  region: string;
  postcodePrefix: string;
  lat: number;
  lng: number;
}

export const FRENCH_CITY_PRESETS: FrenchCityPreset[] = [
  { name: 'Paris', department: 'Paris (75)', region: 'Île-de-France', postcodePrefix: '75001', lat: 48.8566, lng: 2.3522 },
  { name: 'Lyon', department: 'Rhône (69)', region: 'Auvergne-Rhône-Alpes', postcodePrefix: '69001', lat: 45.764, lng: 4.8357 },
  { name: 'Marseille', department: 'Bouches-du-Rhône (13)', region: "Provence-Alpes-Côte d'Azur", postcodePrefix: '13001', lat: 43.2965, lng: 5.3698 },
  { name: 'Toulouse', department: 'Haute-Garonne (31)', region: 'Occitanie', postcodePrefix: '31000', lat: 43.6047, lng: 1.4442 },
  { name: 'Nice', department: 'Alpes-Maritimes (06)', region: "Provence-Alpes-Côte d'Azur", postcodePrefix: '06000', lat: 43.7102, lng: 7.262 },
  { name: 'Nantes', department: 'Loire-Atlantique (44)', region: 'Pays de la Loire', postcodePrefix: '44000', lat: 47.2184, lng: -1.5536 },
  { name: 'Strasbourg', department: 'Bas-Rhin (67)', region: 'Grand Est', postcodePrefix: '67000', lat: 48.5734, lng: 7.7521 },
  { name: 'Montpellier', department: 'Hérault (34)', region: 'Occitanie', postcodePrefix: '34000', lat: 43.6108, lng: 3.8767 },
  { name: 'Bordeaux', department: 'Gironde (33)', region: 'Nouvelle-Aquitaine', postcodePrefix: '33000', lat: 44.8378, lng: -0.5792 },
  { name: 'Lille', department: 'Nord (59)', region: 'Hauts-de-France', postcodePrefix: '59000', lat: 50.6292, lng: 3.0573 },
];

export const AREA_COORDINATE_PRESETS = FRENCH_CITY_PRESETS;

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  id: 'marketplace',
  defaultMatchingRadiusKm: 3,
  maxMatchingRadiusKm: 5,
  levelThresholds: DEFAULT_LEVEL_THRESHOLDS,
  supportedAreas: FRENCH_CITY_PRESETS.map((city) => city.name),
  paymentProviderConfigured: false,
};

export const DEFAULT_SERVICE_CATEGORIES: ServiceCategory[] = [
  { id: 'plumbing', name: 'Plumbing', slug: 'plumbing', description: 'Leak diagnostics, fixture upgrades, pipe repair, and water heaters.', iconName: 'Wrench', active: true, popular: true, displayOrder: 1 },
  { id: 'electrical', name: 'Electrical', slug: 'electrical', description: 'Panel upgrades, recessed lighting, EV chargers, and rewiring.', iconName: 'Zap', active: true, popular: true, displayOrder: 2 },
  { id: 'cleaning', name: 'Cleaning', slug: 'cleaning', description: 'Deep home sanitation, move-out detailing, and recurring upkeep.', iconName: 'Sparkles', active: true, popular: true, displayOrder: 3 },
  { id: 'painting', name: 'Painting', slug: 'painting', description: 'Interior walls, exterior siding, cabinetry refinishing, and trim.', iconName: 'Paintbrush', active: true, popular: false, displayOrder: 4 },
  { id: 'carpentry', name: 'Carpentry', slug: 'carpentry', description: 'Custom built-ins, door framing, hardwood trim, and deck repair.', iconName: 'Hammer', active: true, popular: true, displayOrder: 5 },
  { id: 'gardening', name: 'Gardening', slug: 'gardening', description: 'Landscape pruning, turf care, irrigation maintenance, and planting.', iconName: 'Trees', active: true, popular: false, displayOrder: 6 },
  { id: 'air-conditioning', name: 'Air Conditioning', slug: 'air-conditioning', description: 'HVAC servicing, ductless mini-splits, thermostat calibration.', iconName: 'Wind', active: true, popular: true, displayOrder: 7 },
  { id: 'appliance-repair', name: 'Appliance Repair', slug: 'appliance-repair', description: 'Washers, refrigerators, ovens, and dishwasher diagnostics.', iconName: 'Settings', active: true, popular: false, displayOrder: 8 },
  { id: 'roofing', name: 'Roofing', slug: 'roofing', description: 'Shingle replacement, flashing sealing, gutter alignment, inspections.', iconName: 'Home', active: true, popular: false, displayOrder: 9 },
  { id: 'moving-services', name: 'Moving Services', slug: 'moving-services', description: 'Local packing, furniture protection, loading, and assembly.', iconName: 'Truck', active: true, popular: false, displayOrder: 10 },
  { id: 'general-maintenance', name: 'General Maintenance', slug: 'general-maintenance', description: 'Multi-trade handyman repairs, drywall patching, and hardware.', iconName: 'ShieldCheck', active: true, popular: true, displayOrder: 11 },
];
