export type GamePhase = 'loading' | 'title' | 'playing' | 'paused';

export type TimeOfDay = 'auto' | 'morning' | 'day' | 'dusk' | 'night';

export type CameraMode = 'chase' | 'close' | 'hood' | 'cinematic' | 'aerial';

export type DriveMode =
  | 'foot'
  | 'car'
  | 'train'
  | 'metro'
  | 'oceanMetro'
  | 'oceanTrain'
  | 'tank'
  | 'jet';

export type WeaponType = 'pistol' | 'rifle' | 'shotgun' | 'rpg' | 'blaster';

export type CharacterStyle = 'maverick' | 'commando' | 'ranger' | 'enforcer';

export interface CharacterStyleOption {
  id: CharacterStyle;
  name: string;
  subtitle: string;
  jacketCss: string;
}

export const CHARACTER_STYLES: CharacterStyleOption[] = [
  { id: 'maverick', name: 'Street Maverick', subtitle: 'Crimson Moto Leather', jacketCss: '#991b1b' },
  { id: 'commando', name: 'Spec-Ops Hero', subtitle: 'Stealth Tactical Rig', jacketCss: '#1e293b' },
  { id: 'ranger', name: 'Desert Ranger', subtitle: 'Khaki Field Jacket', jacketCss: '#785a3a' },
  { id: 'enforcer', name: 'Apex Enforcer', subtitle: 'Cobalt Armor Coat', jacketCss: '#1d4ed8' },
];

export type SupercarKind = 'lamborghini' | 'ferrari' | 'hypercar' | 'sport';

export interface GameSettings {
  graphicsQuality: 'high' | 'medium';
  cameraSensitivity: number; // 0.5..1.5
  masterVolume: number; // 0..1
  autoNightMinutes: number; // default 10
  showControlsHint: boolean;
}

export interface CarPaintOption {
  id: string;
  name: string;
  hex: number;
  css: string;
}

export const CAR_PAINTS: CarPaintOption[] = [
  { id: 'crimson', name: 'Ferrari Rosso', hex: 0xd91c24, css: '#d91c24' },
  { id: 'lamboYellow', name: 'Lambo Giallo', hex: 0xf5b700, css: '#f5b700' },
  { id: 'cobalt', name: 'Hyper Cobalt', hex: 0x1d6ff2, css: '#1d6ff2' },
  { id: 'emerald', name: 'Lime Mantis', hex: 0x22c55e, css: '#22c55e' },
  { id: 'pearl', name: 'Pearl White', hex: 0xeef2f6, css: '#eef2f6' },
  { id: 'obsidian', name: 'Stealth Carbon', hex: 0x1e222a, css: '#1e222a' },
];

export interface MinimapVehicle {
  x: number;
  z: number;
}

export type NearbyInteraction =
  | { kind: 'enterCar'; label: string; carId: string }
  | { kind: 'enterTank'; label: string; tankId: string }
  | { kind: 'enterJet'; label: string; jetId: string }
  | { kind: 'elevator'; label: string; liftId: string }
  | { kind: 'garageKeypad'; label: string; isOpen: boolean }
  | { kind: 'boardTrain'; label: string }
  | { kind: 'boardMetro'; label: string }
  | { kind: 'boardOceanMetro'; label: string }
  | { kind: 'boardOceanTrain'; label: string }
  | { kind: 'eatFood'; label: string; shopName: string }
  | { kind: 'robBank'; label: string; stage: 'openVault' | 'lootCash' }
  | null;

export interface HudSnapshot {
  speedKmh: number;
  altitudeM: number;
  gear: string;
  nitro: number; // 0..100
  health: number; // 0..100
  maxHealth: number;
  money: number;
  wantedStars: number; // 0..5
  score: number;
  beaconsCollected: number;
  headlightsOn: boolean;
  isDrifting: boolean;
  driveMode: DriveMode;
  activeVehicleName: string;
  characterStyle: CharacterStyle;
  speedLimitKmh: number;
  roadZoneLabel: string;
  trafficSignalAhead: 'green' | 'yellow' | 'red' | null;
  weaponType: WeaponType;
  ownedWeapons: WeaponType[];
  rpgAmmo: number;
  bankVaultOpen: boolean;
  bankLootRemaining: number;
  inMilitaryBase: boolean;
  cycleClockText: string;
  effectivePhaseLabel: 'Morning' | 'Day' | 'Dusk' | 'Night';
  elevatorFloor: number;
  activeLiftName: string;
  activeLiftFloorNames: string[];
  garageUnlocked: boolean;
  garageDoorOpen: boolean;
  nearbyInteraction: NearbyInteraction;
  flightStatus: string;
  activeBeaconName: string;
  activeBeaconDist: number;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  trainX: number;
  trainZ: number;
  trainYaw: number;
  metroX: number;
  metroZ: number;
  oceanMetroX: number;
  oceanMetroZ: number;
  oceanTrainX: number;
  oceanTrainZ: number;
  planeX: number;
  planeZ: number;
  planeYaw: number;
  beaconX: number;
  beaconZ: number;
  trafficPositions: MinimapVehicle[];
  policePositions: MinimapVehicle[];
  toastMessage: string | null;
}

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
  minY?: number;
  tag?: string;
}

export interface MissionBeaconDef {
  id: string;
  name: string;
  x: number;
  z: number;
}
