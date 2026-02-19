export enum SoilType {
  ALLUVIAL = 'Alluvial Soil',
  BLACK = 'Black Soil',
  RED = 'Red Soil',
  LATERITE = 'Laterite Soil',
  DESERT = 'Desert Soil',
  MOUNTAIN_FOREST = 'Mountain/Forest Soil',
  PEATY_ORGANIC = 'Peaty/Organic Soil',
  TUNDRA = 'Tundra Soil',
  PRAIRIE_CHERNOZEM = 'Prairie/Chernozem Soil',
  VOLCANIC = 'Volcanic Soil',
  SALINE_ALKALINE = 'Saline/Alkaline Soil',
  PODZOL = 'Podzol Soil'
}

export enum SeasonType {
  SPRING = 'Spring',
  SUMMER = 'Summer',
  AUTUMN = 'Autumn',
  WINTER = 'Winter',
  RAINY = 'Rainy Season',
  DRY = 'Dry Season',
  MONSOON = 'Monsoon'
}

export interface CropSuggestion {
  name: string;
  description: string;
  suitabilityReason: string;
  careTip: string;
}

export type Language = 'en' | 'ta';

export interface UserPreferences {
  name: string;
  location: string;
  latitude?: number;
  longitude?: number;
  soil: SoilType;
  season: SeasonType;
  language: Language;
}

export type AppScreen = 'LOGIN' | 'SELECTION' | 'RESULTS';