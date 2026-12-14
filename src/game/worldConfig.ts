import * as THREE from 'three';
import { MissionBeaconDef } from './types';

export const WORLD_HALF_SIZE = 2050;
export const PLAYABLE_LIMIT = 1820;

export const ROAD_WIDTH = 15;
export const ROAD_HALF = ROAD_WIDTH / 2;
export const HIGHWAY_WIDTH = 24;
export const HIGHWAY_HALF = HIGHWAY_WIDTH / 2;
export const LANE_OFFSET = 3.8;

// Expanded City, Landmark, Bank & Military Boulevard Road Network (City Sandbox West/Central)
export const NS_ROADS_X = [-235, -180, -120, -45, 30, 205, 295] as const;
export const EW_ROADS_Z = [-290, -205, -145, -90, 0, 90, 145, 290] as const;

// Multi-Lane Superhighways
export const WEST_HIGHWAY_X = -235;
export const SOUTH_HIGHWAY_Z = 208;
// North Superhighway sweeps behind the Twin Landmark Skyscrapers at z = -168
export const NORTH_HIGHWAY_Z = -168;
// Monument Grand Expressway connecting Burj Khalifa, Empire State, India Gate & Eiffel Tower
export const MONUMENT_HIGHWAY_Z = -290;
// South Outer Military & Pyramid Expressway connecting Fort Sandbox Military Base to River Bridge & East Valley
export const MILITARY_HIGHWAY_Z = 290;

// Railway loop X on west city side
export const RAIL_CITY_X = -82;

// Bigger Home Luxury Apartment Tower & Side-by-Side Automatic PIN Garage
export const HOME_APARTMENT_POS = { x: -20, z: -42 };
export const HOME_ELEVATOR_POS = { x: -4.5, z: -42 };
export const HOME_GARAGE_POS = { x: 14, z: -42 };
export const GARAGE_PIN_CODE = '4270';

// Grand National Bank ($20 Billion Reserve) in Midtown Grand Ave Plaza
export const BANK_POS = { x: -8, z: 118 };
export const BANK_VAULT_DOOR_POS = { x: -8, z: 124.2 };
export const BANK_VAULT_LOOT_POS = { x: -8, z: 128.5 };
export const BANK_TOTAL_CASH = 20_000_000_000; // $20 Billion

// Fortified Military Base ("Area-51 Fort Sandbox") in South-West Plain
export const MILITARY_BASE_BOUNDS = {
  minX: -485,
  maxX: -275,
  minZ: 280,
  maxZ: 435,
};
export const MILITARY_BASE_CENTER = { x: -380, z: 358 };

// HUGE OCEAN ("Samudra"), GOLDEN GATE BRIDGE & JAPAN-STYLE HANGING SKY METRO CORRIDOR
export const OCEAN_MIN_X = 465;
export const OCEAN_MAX_X = 1120;
export const GOLDEN_GATE_MIN_X = 445;
export const GOLDEN_GATE_MAX_X = 1140;
export const GOLDEN_GATE_RAMP_WEST_X = 305;
export const GOLDEN_GATE_RAMP_EAST_X = 1255;
export const GOLDEN_GATE_DECK_Y = 22.0;
export const GOLDEN_GATE_HALF_W = 13.8; // Wide 27.6m deck: 4 highway lanes in center + dual Ocean Express rail tracks!
export const HANGING_METRO_BEAM_Y = 16.2; // Runs underneath Golden Gate Bridge (22.0m) over the Ocean!
export const HANGING_METRO_CITY_STN = { x: 342, z: 0 };
export const HANGING_METRO_NYC_STN = { x: 1248, z: 0 };
export const LANDMARK_LIBERTY_POS = { x: 1015, z: -145 };

// FULL NEW YORK CITY ACROSS THE OCEAN (x = 1160..1760, z = -340..340)
export const NYC_NS_ROADS_X = [1260, 1360, 1460, 1560, 1660] as const;
export const NYC_EW_ROADS_Z = [-220, -120, 0, 120, 220] as const;
export const NYC_FREEDOM_POS = { x: 1310, z: -60 };
export const NYC_CHRYSLER_POS = { x: 1410, z: 60 };
export const NYC_TIMES_SQ_POS = { x: 1360, z: 0 };
export const NYC_LUXURY_PLAZA_POS = { x: 1310, z: 58 };
export const NYC_CENTRAL_PARK = { minX: 1474, maxX: 1646, minZ: -106, maxZ: -14 };

export interface NycBlockSpec {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  zone: 'financial' | 'timesSq' | 'centralPark' | 'luxury' | 'midtown';
}

export const NYC_BLOCKS: NycBlockSpec[] = [
  { minX: 1274, maxX: 1346, minZ: -106, maxZ: -14, zone: 'financial' }, // Freedom Tower & Wall St Plaza
  { minX: 1274, maxX: 1346, minZ: 14, maxZ: 106, zone: 'luxury' }, // Manhattan Luxury Motors + Penthouse Towers
  { minX: 1374, maxX: 1446, minZ: -106, maxZ: -14, zone: 'timesSq' }, // Times Square Neon Towers
  { minX: 1374, maxX: 1446, minZ: 14, maxZ: 106, zone: 'midtown' }, // Chrysler Art-Deco Spire Block
  { minX: 1474, maxX: 1646, minZ: -106, maxZ: -14, zone: 'centralPark' }, // Central Park NYC Green Oasis & Lake
  { minX: 1474, maxX: 1546, minZ: 14, maxZ: 106, zone: 'midtown' },
  { minX: 1574, maxX: 1646, minZ: 14, maxZ: 106, zone: 'luxury' },
  { minX: 1274, maxX: 1346, minZ: -206, maxZ: -134, zone: 'timesSq' },
  { minX: 1374, maxX: 1446, minZ: -206, maxZ: -134, zone: 'midtown' },
  { minX: 1474, maxX: 1546, minZ: -206, maxZ: -134, zone: 'luxury' },
  { minX: 1574, maxX: 1646, minZ: -206, maxZ: -134, zone: 'midtown' },
  { minX: 1274, maxX: 1346, minZ: 134, maxZ: 206, zone: 'financial' },
  { minX: 1374, maxX: 1446, minZ: 134, maxZ: 206, zone: 'midtown' },
  { minX: 1474, maxX: 1546, minZ: 134, maxZ: 206, zone: 'luxury' },
  { minX: 1574, maxX: 1646, minZ: 134, maxZ: 206, zone: 'midtown' },
];

// Roadside Food Shops ("Health Bar Diners") where player eats to restore 100 HP
export interface FoodShopDef {
  id: string;
  name: string;
  x: number;
  z: number;
  rotY: number;
}

export const FOOD_SHOPS: FoodShopDef[] = [
  { id: 'diner-downtown', name: 'Metro Burger & Pizza', x: -53, z: -14, rotY: Math.PI / 2 },
  { id: 'diner-bank', name: 'Grand Vault Cafe', x: -53, z: 112, rotY: Math.PI / 2 },
  { id: 'diner-airport', name: 'Runway Grill Diner', x: -256, z: 22, rotY: -Math.PI / 2 },
  { id: 'diner-nyc', name: 'Manhattan Bagel & Grill', x: 1348, z: -12, rotY: 0 },
];

// Enterable World Landmarks Plaza Positions
export const LANDMARK_BURJ_POS = { x: -152, z: -242 };
export const LANDMARK_EMPIRE_POS = { x: -62, z: -242 };
export const LANDMARK_INDIA_GATE_POS = { x: 12, z: -242 };
export const LANDMARK_EIFFEL_POS = { x: 185, z: -242 };
export const LANDMARK_PYRAMID_POS = { x: 268, z: 252 };

// International Airport Zone (West Coast Plateau)
export const AIRPORT_CENTER_X = -355;
export const AIRPORT_RUNWAY_X = -368;
export const AIRPORT_TERMINAL_X = -295;

// Mountain Tunnel Corridor (East Mountain Range at x=238, z=-42..54)
export const TUNNEL_X = 238;
export const TUNNEL_Z_MIN = -42;
export const TUNNEL_Z_MAX = 54;

export function getRiverCenterX(z: number): number {
  return 106 + Math.sin(z * 0.01) * 16;
}

export const RIVER_HALF_WIDTH = 21;
export const WATER_LEVEL = -1.65;

/**
 * Bridge & Train-Bridge & Viaduct surface heights so Supercars & Tanks drive solidly across ALL bridges,
 * including the massive American Golden Gate Bridge across the Ocean!
 */
export function getBridgeHeightAt(x: number, z: number): number | null {
  // 0. AMERICAN GOLDEN GATE BRIDGE + OCEAN TRAIN BRIDGE (z = 0, x = 305..1255)
  if (Math.abs(z) <= GOLDEN_GATE_HALF_W && x >= GOLDEN_GATE_RAMP_WEST_X && x <= GOLDEN_GATE_RAMP_EAST_X) {
    if (x < GOLDEN_GATE_MIN_X) {
      const t = THREE.MathUtils.clamp((x - GOLDEN_GATE_RAMP_WEST_X) / (GOLDEN_GATE_MIN_X - GOLDEN_GATE_RAMP_WEST_X), 0, 1);
      const s = t * t * (3 - 2 * t);
      return 0.08 + s * (GOLDEN_GATE_DECK_Y - 0.08);
    }
    if (x <= GOLDEN_GATE_MAX_X) {
      return GOLDEN_GATE_DECK_Y;
    }
    const t = THREE.MathUtils.clamp(1 - (x - GOLDEN_GATE_MAX_X) / (GOLDEN_GATE_RAMP_EAST_X - GOLDEN_GATE_MAX_X), 0, 1);
    const s = t * t * (3 - 2 * t);
    return 0.08 + s * (GOLDEN_GATE_DECK_Y - 0.08);
  }

  // 1. South Grand Elevated Expressway Viaduct (z = 208)
  if (Math.abs(z - SOUTH_HIGHWAY_Z) <= HIGHWAY_HALF + 0.8 && x >= -235 && x <= 295) {
    if (x < -175) {
      const t = THREE.MathUtils.clamp((x + 225) / 50, 0, 1);
      const s = t * t * (3 - 2 * t);
      return 0.06 + s * 6.74;
    }
    if (x <= 235) return 6.8;
    const t = THREE.MathUtils.clamp(1 - (x - 235) / 50, 0, 1);
    const s = t * t * (3 - 2 * t);
    return 0.06 + s * 6.74;
  }

  // 2. SOLID DRIVABLE TRAIN BRIDGES (South z = 172 & North z = -172)
  if (Math.abs(z - 172) <= 3.4) {
    const rx = getRiverCenterX(172);
    if (Math.abs(x - rx) <= 34) {
      return 5.15;
    }
    if (Math.abs(x - rx) <= 68) {
      const t = THREE.MathUtils.clamp(1 - (Math.abs(x - rx) - 34) / 34, 0, 1);
      const s = t * t * (3 - 2 * t);
      return 0.35 + s * 4.8;
    }
  }
  if (Math.abs(z + 172) <= 3.4) {
    const rx = getRiverCenterX(-172);
    if (Math.abs(x - rx) <= 34) {
      return 4.35;
    }
    if (Math.abs(x - rx) <= 68) {
      const t = THREE.MathUtils.clamp(1 - (Math.abs(x - rx) - 34) / 34, 0, 1);
      const s = t * t * (3 - 2 * t);
      return 0.45 + s * 3.9;
    }
  }

  // 3. North Highway River Bridge (z = -168), Monument Expressway Bridge (z = -290), & South Military Expressway Bridge (z = 290)
  if (
    Math.abs(z - NORTH_HIGHWAY_Z) <= HIGHWAY_HALF + 0.8 ||
    Math.abs(z - MONUMENT_HIGHWAY_Z) <= HIGHWAY_HALF + 0.8 ||
    Math.abs(z - MILITARY_HIGHWAY_Z) <= HIGHWAY_HALF + 0.8
  ) {
    const rx = getRiverCenterX(z);
    const spanHalf = 42;
    const dist = Math.abs(x - rx);
    if (dist <= spanHalf) {
      const t = 1 - dist / spanHalf;
      const arch = 0.5 - 0.5 * Math.cos(Math.PI * t);
      return 0.06 + arch * 4.5;
    }
  }

  // 4. Downtown Suspension Bridge (z = 0) & North Girder Bridge (z = -90)
  const onMainBridgeZ = Math.abs(z - 0) <= ROAD_HALF + 0.8;
  const onNorthBridgeZ = Math.abs(z + 90) <= ROAD_HALF + 0.8;
  if (!onMainBridgeZ && !onNorthBridgeZ) return null;

  const rx = getRiverCenterX(z);
  const spanHalf = 38;
  const dist = Math.abs(x - rx);
  if (dist > spanHalf) return null;

  const t = 1 - dist / spanHalf;
  const arch = 0.5 - 0.5 * Math.cos(Math.PI * t);
  const peak = onMainBridgeZ ? 4.6 : 3.5;
  return 0.05 + arch * peak;
}

export function isOnRoadCorridor(x: number, z: number, margin = 3.5): boolean {
  // Golden Gate Bridge & Hanging Metro Gateway approach corridor
  if (x >= 295 && x <= 1280 && Math.abs(z) <= 28) return true;

  // Full New York City flat grid plateau
  if (x >= 1170 && x <= 1740 && z >= -310 && z <= 310) return true;

  // Airport plateau
  if (x >= -455 && x <= -255 && z >= -260 && z <= 260) return true;

  // Military Base plateau + approach apron
  if (
    x >= MILITARY_BASE_BOUNDS.minX - 18 &&
    x <= MILITARY_BASE_BOUNDS.maxX + 45 &&
    z >= MILITARY_BASE_BOUNDS.minZ - 18 &&
    z <= MILITARY_BASE_BOUNDS.maxZ + 18
  ) {
    return true;
  }

  // Monument & Pyramid Plazas flat
  if (x >= -245 && x <= 345 && z >= -345 && z <= -205) return true;
  if (x >= 200 && x <= 355 && z >= 195 && z <= 345) return true;

  if (Math.abs(x - WEST_HIGHWAY_X) <= HIGHWAY_HALF + margin && z >= -385 && z <= 385) {
    return true;
  }
  if (Math.abs(z - SOUTH_HIGHWAY_Z) <= HIGHWAY_HALF + margin && x >= -245 && x <= 345) {
    return true;
  }
  if (Math.abs(z - NORTH_HIGHWAY_Z) <= HIGHWAY_HALF + margin && x >= -245 && x <= 345) {
    return true;
  }
  if (Math.abs(z - MONUMENT_HIGHWAY_Z) <= HIGHWAY_HALF + margin && x >= -255 && x <= 345) {
    return true;
  }
  if (Math.abs(z - MILITARY_HIGHWAY_Z) <= HIGHWAY_HALF + margin && x >= -485 && x <= 345) {
    return true;
  }

  for (const rz of EW_ROADS_Z) {
    const minX = rz === MILITARY_HIGHWAY_Z ? -280 : -245;
    const maxX = rz === 90 || rz === 145 || rz === -145 ? 42 : 335;
    if (Math.abs(z - rz) <= ROAD_HALF + margin && x >= minX && x <= maxX) {
      return true;
    }
  }
  for (const rx of NS_ROADS_X) {
    if (Math.abs(x - rx) <= ROAD_HALF + margin && z >= -375 && z <= 375) {
      return true;
    }
  }
  return false;
}

function mountainNoise(x: number, z: number): number {
  const n1 = Math.sin(x * 0.018 + z * 0.015) * Math.cos(x * 0.011 - z * 0.02);
  const n2 = Math.sin(x * 0.042 - z * 0.036) * 0.5;
  const n3 = Math.cos(x * 0.082 + z * 0.065) * 0.25;
  return (n1 + n2 + n3) / 1.75;
}

export function getGroundHeight(x: number, z: number): number {
  // Statue of Liberty Harbor Island sitting cleanly out in the Ocean
  const libDist = Math.hypot(x - LANDMARK_LIBERTY_POS.x, z - LANDMARK_LIBERTY_POS.z);
  if (libDist < 34) {
    const t = THREE.MathUtils.smoothstep(libDist, 22, 34);
    return THREE.MathUtils.lerp(0.25, -12.0, t);
  }

  // Deep Ocean Basin ("Samudra") separating City Sandbox (x < 465) and New York City (x > 1120)
  if (x >= OCEAN_MIN_X && x <= OCEAN_MAX_X) {
    return -12.0;
  }
  // West Golden Sand Beach sloping cleanly from City Sandbox Coast (x=420..465) into the Ocean
  if (x > 420 && x < OCEAN_MIN_X) {
    const t = THREE.MathUtils.smoothstep(x, 420, OCEAN_MIN_X);
    return THREE.MathUtils.lerp(0.0, -12.0, t);
  }
  // East Golden Sand Beach rising cleanly from Ocean (x=1120..1168) up onto New York City plateau
  if (x > OCEAN_MAX_X && x < 1168) {
    const t = THREE.MathUtils.smoothstep(x, OCEAN_MAX_X, 1168);
    return THREE.MathUtils.lerp(-12.0, 0.0, t);
  }

  // Flat New York City Island Plateau (x = 1168..1760, z = -340..340)
  if (x >= 1168 && x <= 1760 && z >= -340 && z <= 340) {
    return 0;
  }

  if (x >= -455 && x <= -255 && z >= -260 && z <= 260) {
    return 0;
  }
  if (
    x >= MILITARY_BASE_BOUNDS.minX - 15 &&
    x <= MILITARY_BASE_BOUNDS.maxX + 45 &&
    z >= MILITARY_BASE_BOUNDS.minZ - 15 &&
    z <= MILITARY_BASE_BOUNDS.maxZ + 15
  ) {
    return 0;
  }

  const rx = getRiverCenterX(z);
  const riverDist = Math.abs(x - rx);

  let riverDelta = 0;
  if (riverDist < RIVER_HALF_WIDTH + 10) {
    const t = THREE.MathUtils.clamp(
      1 - (riverDist - RIVER_HALF_WIDTH * 0.55) / (RIVER_HALF_WIDTH * 0.45 + 10),
      0,
      1,
    );
    const smooth = t * t * (3 - 2 * t);
    riverDelta = -5.8 * smooth;
  }

  let mtn = 0;

  // Dramatic Mountain Spur directly OVER the Enclosed Mountain Tunnel (x=238, z=-42..54)
  if (z >= TUNNEL_Z_MIN - 14 && z <= TUNNEL_Z_MAX + 14 && x >= 224 && x <= 300) {
    const zBlend =
      THREE.MathUtils.smoothstep(z, TUNNEL_Z_MIN - 14, TUNNEL_Z_MIN + 8) *
      (1 - THREE.MathUtils.smoothstep(z, TUNNEL_Z_MAX - 8, TUNNEL_Z_MAX + 14));
    const xBlend = THREE.MathUtils.smoothstep(x, 224, 240);
    mtn = Math.max(mtn, zBlend * xBlend * 28);
  }

  // City Sandbox Coastal Ridge (only where away from Golden Gate Gateway z in [-36..36] and beach x > 410)
  if (x > 350 && x <= 420 && Math.abs(z) > 36) {
    const ridgePeak = Math.sin(((x - 350) / 70) * Math.PI);
    const base = Math.max(0, ridgePeak) * 32;
    const ridge = (0.55 + 0.45 * Math.abs(mountainNoise(x, z))) * base;
    mtn = Math.max(mtn, ridge);
  }

  // Far East Mountain Backdrop behind New York City (x > 1800)
  if (x > 1800) {
    const dx = (x - 1800) / 140;
    const base = Math.pow(THREE.MathUtils.clamp(dx, 0, 1.8), 1.35) * 84;
    const ridge = (0.55 + 0.45 * Math.abs(mountainNoise(x, z))) * base;
    mtn = Math.max(mtn, ridge);
  }

  // West Mountain Massif pushed beyond Airport & Military Base (-535)
  if (x < -535) {
    const dx = (-535 - x) / 135;
    const ring = Math.pow(dx, 1.3) * 76 * (0.55 + 0.45 * Math.abs(mountainNoise(x, z)));
    mtn = Math.max(mtn, ring);
  }

  // North & South Perimeter Hills beyond |z| > 475 (keep Ocean open to horizon!)
  const edgeZ = Math.max(0, Math.abs(z) - 475);
  if (edgeZ > 0 && (x < 430 || x > 1150)) {
    const t = THREE.MathUtils.clamp(edgeZ / 155, 0, 1.7);
    const ring =
      Math.pow(t, 1.35) * 82 * (0.52 + 0.48 * Math.abs(mountainNoise(x + 40, z - 30)));
    mtn = Math.max(mtn, ring);
  }

  if (isOnRoadCorridor(x, z, 6) && riverDist > RIVER_HALF_WIDTH + 4) {
    mtn *= 0.02;
  }

  const insideMountainTunnel = x >= 225 && x <= 265 && z >= TUNNEL_Z_MIN - 2 && z <= TUNNEL_Z_MAX + 2;
  if (!insideMountainTunnel && Math.abs(x - RAIL_CITY_X) < 12 && Math.abs(z) < 190) {
    mtn *= 0.04;
  }
  if (!insideMountainTunnel && Math.abs(x - TUNNEL_X) < 12 && Math.abs(z) < 170) {
    mtn *= 0.04;
  }

  if (riverDelta < -0.1) {
    return riverDelta;
  }
  return mtn;
}

export function getDrivableHeight(x: number, z: number): number {
  const bridgeY = getBridgeHeightAt(x, z);
  if (bridgeY !== null) return bridgeY;

  if (Math.abs(x - TUNNEL_X) <= 6.5 && z >= TUNNEL_Z_MIN - 14 && z <= TUNNEL_Z_MAX + 14) {
    return 0.65;
  }

  const g = getGroundHeight(x, z);
  return Math.max(g, -12);
}

export function createRailwayCurve(): THREE.CatmullRomCurve3 {
  const pts = [
    new THREE.Vector3(RAIL_CITY_X, 0.35, -155),
    new THREE.Vector3(RAIL_CITY_X, 0.35, -60),
    new THREE.Vector3(RAIL_CITY_X, 0.35, 60),
    new THREE.Vector3(RAIL_CITY_X, 0.35, 152),
    new THREE.Vector3(-42, 0.55, 172),
    new THREE.Vector3(48, 2.5, 172),
    new THREE.Vector3(106, 5.2, 172),
    new THREE.Vector3(166, 2.5, 172),
    new THREE.Vector3(234, 0.65, 152),
    new THREE.Vector3(TUNNEL_X, 0.65, 72),
    new THREE.Vector3(TUNNEL_X, 0.65, 6),
    new THREE.Vector3(TUNNEL_X, 0.65, -60),
    new THREE.Vector3(238, 0.65, -152),
    new THREE.Vector3(170, 2.2, -172),
    new THREE.Vector3(106, 4.4, -172),
    new THREE.Vector3(42, 2.2, -172),
    new THREE.Vector3(-44, 0.45, -172),
  ];
  return new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.18);
}

export function createMetroCurve(): THREE.CatmullRomCurve3 {
  const y = 9.6;
  const pts = [
    new THREE.Vector3(-150, y, -58),
    new THREE.Vector3(-15, y, -58),
    new THREE.Vector3(22, y, -58),
    new THREE.Vector3(22, y, 54),
    new THREE.Vector3(-150, y, 54),
  ];
  return new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.16);
}

/**
 * Japan-Style Hanging Suspended Ocean Metro ("Chiba / Shonan Monorail") running *beneath*
 * the Golden Gate Bridge (beam y = 16.2m, car body hanging down to y = 12.2m) connecting
 * City Sandbox Ocean Terminal (x = 342) <-> New York City Grand Terminal (x = 1248).
 */
export function createHangingMetroCurve(): THREE.CatmullRomCurve3 {
  const y = HANGING_METRO_BEAM_Y;
  const pts = [
    new THREE.Vector3(342, y, -4.4),
    new THREE.Vector3(460, y, -4.4),
    new THREE.Vector3(792, y, -4.4),
    new THREE.Vector3(1130, y, -4.4),
    new THREE.Vector3(1248, y, -4.4),
    new THREE.Vector3(1285, y, 0),
    new THREE.Vector3(1248, y, 4.4),
    new THREE.Vector3(1130, y, 4.4),
    new THREE.Vector3(792, y, 4.4),
    new THREE.Vector3(460, y, 4.4),
    new THREE.Vector3(342, y, 4.4),
    new THREE.Vector3(308, y, 0),
  ];
  return new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.14);
}

/**
 * Golden Gate Ocean Express Train running right across the Golden Gate Bridge rail tracks
 * (Eastbound z = -10.8, Westbound z = +10.8) between City Sandbox East Terminal and NYC!
 */
export function createOceanTrainCurve(): THREE.CatmullRomCurve3 {
  const sampleH = (x: number) => (getBridgeHeightAt(x, 0) ?? 0.2) + 0.25;
  const pts = [
    new THREE.Vector3(325, sampleH(325), -10.8),
    new THREE.Vector3(445, GOLDEN_GATE_DECK_Y + 0.25, -10.8),
    new THREE.Vector3(792, GOLDEN_GATE_DECK_Y + 0.25, -10.8),
    new THREE.Vector3(1140, GOLDEN_GATE_DECK_Y + 0.25, -10.8),
    new THREE.Vector3(1255, sampleH(1255), -10.8),
    new THREE.Vector3(1292, 0.35, 0),
    new THREE.Vector3(1255, sampleH(1255), 10.8),
    new THREE.Vector3(1140, GOLDEN_GATE_DECK_Y + 0.25, 10.8),
    new THREE.Vector3(792, GOLDEN_GATE_DECK_Y + 0.25, 10.8),
    new THREE.Vector3(445, GOLDEN_GATE_DECK_Y + 0.25, 10.8),
    new THREE.Vector3(325, sampleH(325), 10.8),
    new THREE.Vector3(290, 0.35, 0),
  ];
  return new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.14);
}

export const MISSION_BEACONS: MissionBeaconDef[] = [
  { id: 'home', name: 'Home Penthouse & Garage', x: 14, z: -22 },
  { id: 'goldengate', name: 'Golden Gate Ocean Bridge', x: 792, z: 0 },
  { id: 'oceanmetro', name: 'Hanging Ocean Metro Terminal', x: HANGING_METRO_CITY_STN.x, z: -18 },
  { id: 'liberty', name: 'Statue of Liberty Island', x: LANDMARK_LIBERTY_POS.x, z: LANDMARK_LIBERTY_POS.z + 24 },
  { id: 'nyc-times', name: 'New York Times Square', x: NYC_TIMES_SQ_POS.x, z: NYC_TIMES_SQ_POS.z },
  { id: 'nyc-freedom', name: 'NYC One World Trade Tower', x: NYC_FREEDOM_POS.x, z: NYC_FREEDOM_POS.z + 28 },
  { id: 'nyc-luxury', name: 'Manhattan Luxury Supercars', x: NYC_LUXURY_PLAZA_POS.x, z: NYC_LUXURY_PLAZA_POS.z - 16 },
  { id: 'bank', name: 'Grand National Bank ($20B)', x: BANK_POS.x, z: BANK_POS.z - 22 },
  { id: 'military', name: 'Fort Sandbox Military Base', x: -265, z: 345 },
  { id: 'burj', name: 'Burj Khalifa', x: LANDMARK_BURJ_POS.x, z: LANDMARK_BURJ_POS.z + 24 },
  { id: 'empire', name: 'Empire State Bldg', x: LANDMARK_EMPIRE_POS.x, z: LANDMARK_EMPIRE_POS.z + 22 },
  { id: 'indiagate', name: 'India Gate Arch', x: LANDMARK_INDIA_GATE_POS.x, z: LANDMARK_INDIA_GATE_POS.z },
  { id: 'eiffel', name: 'Eiffel Tower', x: LANDMARK_EIFFEL_POS.x, z: LANDMARK_EIFFEL_POS.z },
  { id: 'pyramid', name: 'Great Pyramid', x: LANDMARK_PYRAMID_POS.x, z: LANDMARK_PYRAMID_POS.z - 28 },
  { id: 'airport', name: 'City Sandbox Airport', x: -280, z: 0 },
  { id: 'trainbridge', name: 'Steel Arch Train Bridge', x: 106, z: 172 },
  { id: 'tunnel', name: 'Mountain Tunnel Pass', x: 238, z: -64 },
];

export interface CityBlockSpec {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  district: 'skyline' | 'midtown' | 'industrial' | 'residential' | 'home' | 'bank';
}

export const CITY_BLOCKS: CityBlockSpec[] = [
  // Expanded Home Penthouse + Lift + PIN Garage Block
  { minX: -36, maxX: 23, minZ: -80, maxZ: -12, district: 'home' },
  // Central Skyline Core (Metro elevated line passes cleanly through tunnels!)
  { minX: -34, maxX: 19, minZ: 12, maxZ: 78, district: 'skyline' },
  // Midtown West (split cleanly around rail x=-82)
  { minX: -109, maxX: -94, minZ: -78, maxZ: -12, district: 'midtown' },
  { minX: -70, maxX: -56, minZ: -78, maxZ: -12, district: 'midtown' },
  { minX: -109, maxX: -94, minZ: 12, maxZ: 78, district: 'industrial' },
  { minX: -70, maxX: -56, minZ: 12, maxZ: 78, district: 'midtown' },
  // Grand National Bank ($20 Billion Reserve) Plaza
  { minX: -34, maxX: 19, minZ: 102, maxZ: 133, district: 'bank' },
  { minX: -109, maxX: -94, minZ: -133, maxZ: -102, district: 'residential' },
  { minX: -70, maxX: -56, minZ: -133, maxZ: -102, district: 'midtown' },
  // West Expanded District (Metro passes cleanly through skyscraper tunnels!)
  { minX: -168, maxX: -132, minZ: -78, maxZ: -12, district: 'skyline' },
  { minX: -168, maxX: -132, minZ: 12, maxZ: 78, district: 'midtown' },
  { minX: -168, maxX: -132, minZ: -133, maxZ: -102, district: 'residential' },
  { minX: -168, maxX: -132, minZ: 102, maxZ: 133, district: 'residential' },
  // Outer West near Airport
  { minX: -216, maxX: -192, minZ: -78, maxZ: -12, district: 'midtown' },
  { minX: -216, maxX: -192, minZ: 12, maxZ: 78, district: 'residential' },
  { minX: -216, maxX: -192, minZ: -133, maxZ: -102, district: 'residential' },
  // East Valley Skyline Towers along East Parkway (x=218..282)
  { minX: 218, maxX: 282, minZ: -132, maxZ: -102, district: 'skyline' },
  { minX: 218, maxX: 282, minZ: 102, maxZ: 132, district: 'midtown' },
];
