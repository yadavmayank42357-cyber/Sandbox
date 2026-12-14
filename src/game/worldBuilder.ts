import * as THREE from 'three';
import {
  AIRPORT_RUNWAY_X,
  AIRPORT_TERMINAL_X,
  BANK_POS,
  CITY_BLOCKS,
  EW_ROADS_Z,
  FOOD_SHOPS,
  getBridgeHeightAt,
  getGroundHeight,
  getRiverCenterX,
  GOLDEN_GATE_DECK_Y,
  GOLDEN_GATE_MAX_X,
  GOLDEN_GATE_MIN_X,
  GOLDEN_GATE_RAMP_EAST_X,
  GOLDEN_GATE_RAMP_WEST_X,
  HANGING_METRO_BEAM_Y,
  HANGING_METRO_CITY_STN,
  HANGING_METRO_NYC_STN,
  HIGHWAY_WIDTH,
  HOME_APARTMENT_POS,
  HOME_GARAGE_POS,
  LANDMARK_BURJ_POS,
  LANDMARK_EIFFEL_POS,
  LANDMARK_EMPIRE_POS,
  LANDMARK_INDIA_GATE_POS,
  LANDMARK_LIBERTY_POS,
  LANDMARK_PYRAMID_POS,
  MILITARY_BASE_BOUNDS,
  MILITARY_HIGHWAY_Z,
  MONUMENT_HIGHWAY_Z,
  NORTH_HIGHWAY_Z,
  NS_ROADS_X,
  NYC_BLOCKS,
  NYC_CENTRAL_PARK,
  NYC_CHRYSLER_POS,
  NYC_EW_ROADS_Z,
  NYC_FREEDOM_POS,
  NYC_LUXURY_PLAZA_POS,
  NYC_NS_ROADS_X,
  NYC_TIMES_SQ_POS,
  OCEAN_MAX_X,
  OCEAN_MIN_X,
  RAIL_CITY_X,
  RIVER_HALF_WIDTH,
  ROAD_WIDTH,
  SOUTH_HIGHWAY_Z,
  TUNNEL_X,
  TUNNEL_Z_MAX,
  TUNNEL_Z_MIN,
  WATER_LEVEL,
  WEST_HIGHWAY_X,
  WORLD_HALF_SIZE,
} from './worldConfig';
import {
  createBuildingGlassLift,
  createBuildingModel,
  createBurjKhalifa,
  createCrocodileModel,
  createEiffelTower,
  createEmpireState,
  createExplosiveBarrelModel,
  createFoodDiner,
  createGirderBridge,
  createGoldenGateBridge,
  createGrandNationalBank,
  createGreatPyramid,
  createHangingMetroConsist,
  createHomeGarage,
  createHomeResidence,
  createIndiaGate,
  createMetroConsist,
  createMilitaryBaseStructures,
  createNycChryslerTower,
  createNycFreedomTower,
  createOceanExpressTrain,
  createPassengerJet,
  createRoadVideoBillboard,
  createSharkModel,
  createStatueOfLiberty,
  createSuspensionBridge,
  createTrafficRuleSignPost,
  createTunnelBuildingModel,
} from './models';
import {
  createBillboardVariantTexture,
  createGrassTerrainTexture,
  createHighwaySignTexture,
  createHighwayTexture,
  createNycTimesSquareTexture,
  createRailTrackTexture,
  createRoadTexture,
  createRunwayTexture,
  createSidewalkPaverTexture,
  createSignPlaqueTexture,
} from './textures';
import { ColliderBox } from './types';

export interface CrosswalkZone {
  id: string;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  axis: 'ns' | 'ew';
  signalX?: number;
  signalZ?: number;
}

export interface SpeedRadarSpot {
  x: number;
  z: number;
  limitKmh: number;
}

export interface TrafficLightGroup {
  x: number;
  z: number;
  nsRed: THREE.MeshStandardMaterial;
  nsYellow: THREE.MeshStandardMaterial;
  nsGreen: THREE.MeshStandardMaterial;
  ewRed: THREE.MeshStandardMaterial;
  ewYellow: THREE.MeshStandardMaterial;
  ewGreen: THREE.MeshStandardMaterial;
}

export interface CrossingGateUnit {
  z: number;
  arms: THREE.Group[];
  lampMat: THREE.MeshStandardMaterial;
}

export interface ExplosiveTarget {
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
  alive: boolean;
  respawnTimer: number;
}

export interface BoardingPassenger {
  mesh: THREE.Group;
  phaseOffset: number;
}

export interface WorldLift {
  id: string;
  buildingName: string;
  shaftX: number;
  shaftZ: number;
  baseY: number;
  cabin: THREE.Group;
  floors: number[];
  floorNames: string[];
  currentFloor: number;
  currentY: number;
  targetY: number;
  speedMetersPerSec: number;
  roofBounds?: { minX: number; maxX: number; minZ: number; maxZ: number; y: number };
}

export interface OceanCreatureAgent {
  kind: 'shark' | 'crocodile';
  group: THREE.Group;
  tailPivot: THREE.Group;
  centerX: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  angularSpeed: number;
  phase: number;
}

export interface OceanMetroPassenger {
  mesh: THREE.Group;
  station: 'city' | 'nyc';
  baseX: number;
  baseZ: number;
  phase: number;
}

export interface BuiltWorld {
  colliders: ColliderBox[];
  garageDoorCollider: ColliderBox;
  garageShutter: THREE.Mesh;
  garageKeypadMat: THREE.MeshStandardMaterial;
  bankVaultDoorPivot: THREE.Group;
  bankCashPallets: THREE.Group;
  bankAlarmMat: THREE.MeshStandardMaterial;
  militaryRadar: THREE.Group;
  lifts: WorldLift[];
  videoTextureUpdate: (elapsed: number) => void;
  passengerJet: THREE.Group;
  jetStrobeMat: THREE.MeshStandardMaterial;
  boardingPassengers: BoardingPassenger[];
  atcRadar: THREE.Group;
  metroCars: THREE.Group[];
  oceanMetroCars: THREE.Group[];
  oceanTrainCars: THREE.Group[];
  oceanMetroPassengers: OceanMetroPassenger[];
  oceanCreatures: OceanCreatureAgent[];
  buildingEmissiveMats: THREE.MeshStandardMaterial[];
  streetLampBulbMat: THREE.MeshStandardMaterial;
  trafficLights: TrafficLightGroup[];
  crossingGates: CrossingGateUnit[];
  crosswalkZones: CrosswalkZone[];
  speedRadarSpots: SpeedRadarSpot[];
  explosiveTargets: ExplosiveTarget[];
  waterUniforms: { uTime: { value: number } };
  beaconMesh: THREE.Group;
  lampPositions: Array<{ x: number; z: number }>;
  starsPoints: THREE.Points;
}

function addRoadStrip(
  parent: THREE.Group,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  baseTex: THREE.CanvasTexture,
  width: number,
  isEastWest: boolean,
  yOffset = 0.05,
): void {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const tex = baseTex.clone();
  tex.needsUpdate = true;
  tex.repeat.set(1, Math.max(1, Math.round(len / 20)));

  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.85,
    metalness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const geo = new THREE.PlaneGeometry(width, len);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  if (isEastWest) {
    mesh.rotation.z = Math.PI / 2;
  }
  mesh.position.set((x1 + x2) / 2, yOffset, (z1 + z2) / 2);
  mesh.receiveShadow = true;
  parent.add(mesh);
}

export function buildOpenWorld(
  scene: THREE.Scene,
  railwayCurve: THREE.CatmullRomCurve3,
  metroCurve: THREE.CatmullRomCurve3,
  hangingMetroCurve: THREE.CatmullRomCurve3,
  oceanTrainCurve: THREE.CatmullRomCurve3,
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): BuiltWorld {
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const colliders: ColliderBox[] = [];
  const lifts: WorldLift[] = [];
  const buildingEmissiveMats: THREE.MeshStandardMaterial[] = [];
  const trafficLights: TrafficLightGroup[] = [];
  const crossingGates: CrossingGateUnit[] = [];
  const crosswalkZones: CrosswalkZone[] = [];
  const speedRadarSpots: SpeedRadarSpot[] = [];
  const explosiveTargets: ExplosiveTarget[] = [];
  const lampPositions: Array<{ x: number; z: number }> = [];
  const dummy = new THREE.Object3D();

  // 4 Distinct Live Animated "CITY SANDBOX" 3D LED Video Channels + Times Square NYC Jumbotron
  const videoFeed0 = createBillboardVariantTexture(maxAnisotropy, 0);
  const videoFeed1 = createBillboardVariantTexture(maxAnisotropy, 1);
  const videoFeed2 = createBillboardVariantTexture(maxAnisotropy, 2);
  const videoFeed3 = createBillboardVariantTexture(maxAnisotropy, 3);
  const nycFeed = createNycTimesSquareTexture(maxAnisotropy);
  const videoScreenMats = [
    new THREE.MeshBasicMaterial({ map: videoFeed0.texture, toneMapped: false }),
    new THREE.MeshBasicMaterial({ map: videoFeed1.texture, toneMapped: false }),
    new THREE.MeshBasicMaterial({ map: videoFeed2.texture, toneMapped: false }),
    new THREE.MeshBasicMaterial({ map: videoFeed3.texture, toneMapped: false }),
  ];
  const nycBillboardMat = new THREE.MeshBasicMaterial({ map: nycFeed.texture, toneMapped: false });
  const videoTextureUpdate = (elapsed: number) => {
    videoFeed0.update(elapsed);
    videoFeed1.update(elapsed);
    videoFeed2.update(elapsed);
    videoFeed3.update(elapsed);
    nycFeed.update(elapsed);
  };

  // 0. NIGHT SKY STARFIELD
  const starCount = 720;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.44;
    const r = 1350;
    starPos[i * 3] = Math.cos(theta) * Math.sin(phi) * r + 450;
    starPos[i * 3 + 1] = Math.cos(phi) * r + 20;
    starPos[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xf8fafc,
    size: 3.2,
    transparent: true,
    opacity: 0.0,
    fog: false,
  });
  const starsPoints = new THREE.Points(starGeo, starMat);
  worldGroup.add(starsPoints);

  // 1. EXPANDED DUAL-CITY TERRAIN, SANDY OCEAN SHORES & MOUNTAINS (4100m x 4100m)
  const terrainSize = WORLD_HALF_SIZE * 2;
  const segs = 210;
  const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);

  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cGrass = new THREE.Color(0x4b7447);
  const cDryGrass = new THREE.Color(0x6d824b);
  const cSand = new THREE.Color(0xb6a47d);
  const cRock = new THREE.Color(0x5d646e);
  const cSnow = new THREE.Color(0xf1f5f9);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    const vy = getGroundHeight(vx, vz);
    pos.setY(i, vy);

    if (vy < -0.5) {
      tmpColor.copy(cSand).lerp(cRock, THREE.MathUtils.clamp((-vy - 0.5) / 4.5, 0, 1));
    } else if (vy < 7) {
      const n = 0.5 + 0.5 * Math.sin(vx * 0.06 + vz * 0.05);
      tmpColor.copy(cGrass).lerp(cDryGrass, n * 0.65);
    } else if (vy < 29) {
      const t = THREE.MathUtils.smoothstep(vy, 7, 27);
      tmpColor.copy(cDryGrass).lerp(cRock, t);
    } else {
      const t = THREE.MathUtils.smoothstep(vy, 29, 44);
      tmpColor.copy(cRock).lerp(cSnow, t);
    }

    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainGrassTex = createGrassTerrainTexture(maxAnisotropy);
  const terrainMat = new THREE.MeshStandardMaterial({
    map: terrainGrassTex,
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.02,
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  worldGroup.add(terrainMesh);

  // 2. ANIMATED RIVER WATER SURFACE
  const waterUniforms = { uTime: { value: 0 } };
  const riverSegments = 130;
  const riverGeo = new THREE.PlaneGeometry(RIVER_HALF_WIDTH * 2.4, terrainSize, 14, riverSegments);
  riverGeo.rotateX(-Math.PI / 2);
  const wPos = riverGeo.attributes.position;
  for (let i = 0; i < wPos.count; i++) {
    const lx = wPos.getX(i);
    const lz = wPos.getZ(i);
    wPos.setX(i, lx + getRiverCenterX(lz));
    wPos.setY(i, WATER_LEVEL);
  }
  riverGeo.computeVertexNormals();

  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x0e6e8c,
    roughness: 0.14,
    metalness: 0.12,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: isSoftwareGl ? 0.88 : 0.84,
  });

  waterMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = waterUniforms.uTime;
    shader.vertexShader =
      'uniform float uTime;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float wave1 = sin(position.z * 0.22 + uTime * 2.2) * 0.12;
         float wave2 = cos(position.x * 0.35 - uTime * 1.7) * 0.08;
         transformed.y += wave1 + wave2;`,
      );
  };

  const riverMesh = new THREE.Mesh(riverGeo, waterMat);
  riverMesh.receiveShadow = true;
  worldGroup.add(riverMesh);

  // 2B. HUGE REALISTIC OCEAN ("SAMUDRA") BETWEEN CITY SANDBOX (x=420) & NEW YORK CITY (x=1170)
  const oceanWidth = 755;
  const oceanCenterX = 795;
  const oceanGeo = new THREE.PlaneGeometry(oceanWidth, terrainSize, 64, 150);
  oceanGeo.rotateX(-Math.PI / 2);
  const oPos = oceanGeo.attributes.position;
  const oColors = new Float32Array(oPos.count * 3);
  const cShoreTurq = new THREE.Color(0x0ea5e9);
  const cMidOcean = new THREE.Color(0x0369a1);
  const cDeepOcean = new THREE.Color(0x082f49);
  const oTmpCol = new THREE.Color();

  for (let i = 0; i < oPos.count; i++) {
    const wx = oPos.getX(i) + oceanCenterX;
    oPos.setX(i, wx);
    oPos.setY(i, WATER_LEVEL);
    const distFromShore = Math.min(Math.max(0, wx - OCEAN_MIN_X + 30), Math.max(0, OCEAN_MAX_X - wx + 30));
    const depthFactor = THREE.MathUtils.clamp(distFromShore / 180, 0, 1);
    if (depthFactor < 0.35) {
      oTmpCol.copy(cShoreTurq).lerp(cMidOcean, depthFactor / 0.35);
    } else {
      oTmpCol.copy(cMidOcean).lerp(cDeepOcean, (depthFactor - 0.35) / 0.65);
    }
    oColors[i * 3] = oTmpCol.r;
    oColors[i * 3 + 1] = oTmpCol.g;
    oColors[i * 3 + 2] = oTmpCol.b;
  }
  oceanGeo.setAttribute('color', new THREE.BufferAttribute(oColors, 3));
  oceanGeo.computeVertexNormals();

  const oceanMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.12,
    metalness: 0.16,
    clearcoat: 0.95,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: isSoftwareGl ? 0.92 : 0.88,
  });
  oceanMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = waterUniforms.uTime;
    shader.vertexShader =
      'uniform float uTime;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float swell1 = sin(position.z * 0.08 + position.x * 0.05 + uTime * 1.8) * 0.34;
         float swell2 = cos(position.x * 0.12 - position.z * 0.09 + uTime * 2.3) * 0.22;
         transformed.y += swell1 + swell2;`,
      );
  };
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.receiveShadow = true;
  worldGroup.add(oceanMesh);

  // Coastal White Surf Foam Strips along City Sandbox East Beach & NYC West Beach
  const foamMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55 });
  [446, 1142].forEach((fx) => {
    const foam = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 1900), foamMat);
    foam.rotation.x = -Math.PI / 2;
    foam.position.set(fx, WATER_LEVEL + 0.18, 0);
    worldGroup.add(foam);
  });

  // 2C. SWIMMING OCEAN SHARKS ("SHAHRUKH") & SALTWATER CROCODILES ("MAGARMACCH")
  const oceanCreatures: OceanCreatureAgent[] = [];
  const sharkSpots: Array<[number, number, number, number, number]> = [
    [595, -90, 48, 36, 0.26],
    [680, 120, 62, 44, -0.21],
    [795, -65, 58, 34, 0.28],
    [840, 145, 70, 52, -0.22],
    [930, -95, 52, 40, 0.24],
    [995, 75, 48, 42, -0.25],
    [715, -240, 75, 55, 0.19],
    [885, 250, 72, 48, -0.2],
    [620, 260, 55, 42, 0.22],
    [1045, -260, 45, 38, -0.24],
  ];
  sharkSpots.forEach(([cx, cz, rx, rz, spd], idx) => {
    const { group, tailPivot } = createSharkModel();
    group.position.set(cx + rx, WATER_LEVEL - 0.15, cz);
    worldGroup.add(group);
    oceanCreatures.push({
      kind: 'shark',
      group,
      tailPivot,
      centerX: cx,
      centerZ: cz,
      radiusX: rx,
      radiusZ: rz,
      angularSpeed: spd,
      phase: idx * 1.1,
    });
  });

  const crocSpots: Array<[number, number, number, number, number]> = [
    [478, -68, 16, 26, 0.22],
    [482, 95, 18, 28, -0.19],
    [474, -210, 16, 24, 0.21],
    [485, 225, 18, 26, -0.23],
    [1105, -75, 16, 26, 0.2],
    [1102, 85, 17, 25, -0.22],
    [106, 62, 7, 22, 0.26], // River Crocodile near downtown river!
    [108, -125, 7, 22, -0.24],
  ];
  crocSpots.forEach(([cx, cz, rx, rz, spd], idx) => {
    const { group, tailPivot } = createCrocodileModel();
    group.position.set(cx + rx, WATER_LEVEL + 0.04, cz);
    worldGroup.add(group);
    oceanCreatures.push({
      kind: 'crocodile',
      group,
      tailPivot,
      centerX: cx,
      centerZ: cz,
      radiusX: rx,
      radiusZ: rz,
      angularSpeed: spd,
      phase: idx * 1.4,
    });
  });

  // 2D. AMERICAN GOLDEN GATE OCEAN BRIDGE + OCEAN RAIL BRIDGE (z=0, x=305..1255)
  worldGroup.add(
    createGoldenGateBridge(
      GOLDEN_GATE_RAMP_WEST_X,
      GOLDEN_GATE_MIN_X,
      GOLDEN_GATE_MAX_X,
      GOLDEN_GATE_RAMP_EAST_X,
      GOLDEN_GATE_DECK_Y,
      getBridgeHeightAt,
    ),
  );

  // 3. CITY ROADS, INTERSECTIONS & RIVER BRIDGES
  const roadTex = createRoadTexture(maxAnisotropy);
  const hwyTex = createHighwayTexture(maxAnisotropy);

  // Connect City Sandbox East Parkway (x=295) smoothly into Golden Gate West Ramp (x=305)
  addRoadStrip(worldGroup, 290, 0, 312, 0, hwyTex, HIGHWAY_WIDTH, true, 0.06);
  const intersectionMat = new THREE.MeshStandardMaterial({
    color: 0x242830,
    roughness: 0.86,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  for (const rx of NS_ROADS_X) {
    if (rx === WEST_HIGHWAY_X) continue;
    addRoadStrip(worldGroup, rx, -315, rx, 315, roadTex, ROAD_WIDTH, false);
  }

  const rxAt0 = getRiverCenterX(0);
  const rxAtNeg90 = getRiverCenterX(-90);
  const rxAtMon = getRiverCenterX(MONUMENT_HIGHWAY_Z);
  const rxAtSouth290 = getRiverCenterX(MILITARY_HIGHWAY_Z);

  // Connect Airport Entrance road from x=-295 cleanly to x=-235 at z=0
  addRoadStrip(worldGroup, -295, 0, rxAt0 - 37.5, 0, roadTex, ROAD_WIDTH, true);
  addRoadStrip(worldGroup, rxAt0 + 37.5, 0, 305, 0, roadTex, ROAD_WIDTH, true);

  addRoadStrip(worldGroup, -235, -90, rxAtNeg90 - 37.5, -90, roadTex, ROAD_WIDTH, true);
  addRoadStrip(worldGroup, rxAtNeg90 + 37.5, -90, 305, -90, roadTex, ROAD_WIDTH, true);

  addRoadStrip(worldGroup, -235, -145, 42, -145, roadTex, ROAD_WIDTH, true);
  addRoadStrip(worldGroup, -235, 90, 42, 90, roadTex, ROAD_WIDTH, true);
  addRoadStrip(worldGroup, -235, 145, 42, 145, roadTex, ROAD_WIDTH, true);
  addRoadStrip(worldGroup, -242, -205, 305, -205, roadTex, ROAD_WIDTH, true);

  // Monument Grand 4-Lane Expressway (z = -290) & South Military 4-Lane Expressway (z = 290)
  addRoadStrip(worldGroup, -246, MONUMENT_HIGHWAY_Z, rxAtMon - 41.5, MONUMENT_HIGHWAY_Z, hwyTex, HIGHWAY_WIDTH, true, 0.055);
  addRoadStrip(worldGroup, rxAtMon + 41.5, MONUMENT_HIGHWAY_Z, 315, MONUMENT_HIGHWAY_Z, hwyTex, HIGHWAY_WIDTH, true, 0.055);

  addRoadStrip(worldGroup, -274, MILITARY_HIGHWAY_Z, rxAtSouth290 - 41.5, MILITARY_HIGHWAY_Z, hwyTex, HIGHWAY_WIDTH, true, 0.055);
  addRoadStrip(worldGroup, rxAtSouth290 + 41.5, MILITARY_HIGHWAY_Z, 315, MILITARY_HIGHWAY_Z, hwyTex, HIGHWAY_WIDTH, true, 0.055);

  // Fort Sandbox Military Base East Gate Approach Expressway Spur (x=-278..-235 at z=345)
  addRoadStrip(worldGroup, -278, 345, WEST_HIGHWAY_X + 6, 345, hwyTex, HIGHWAY_WIDTH, true, 0.055);

  const crosswalkMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });
  const stopLineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const zebraStripeNSGeo = new THREE.PlaneGeometry(0.88, 2.8);
  const zebraStripeEWGeo = new THREE.PlaneGeometry(2.8, 0.88);
  const stopLineNSGeo = new THREE.PlaneGeometry(4.8, 0.42);
  const stopLineEWGeo = new THREE.PlaneGeometry(0.42, 4.8);

  const signalIntersections = new Set([
    '-180,-90', '-120,-90', '-45,-90', '30,-90',
    '-180,0', '-120,0', '-45,0', '30,0',
    '-120,90', '-45,90', '30,90',
  ]);

  for (const rx of NS_ROADS_X) {
    for (const rz of EW_ROADS_Z) {
      if ((rx === 205 || rx === 295) && (rz === -145 || rz === 90 || rz === 145)) continue;
      const isHwyX = rx === WEST_HIGHWAY_X || rz === MONUMENT_HIGHWAY_Z || rz === MILITARY_HIGHWAY_Z;
      const padW = rx === WEST_HIGHWAY_X ? HIGHWAY_WIDTH + 0.8 : ROAD_WIDTH + 0.6;
      const padD = rz === MONUMENT_HIGHWAY_Z || rz === MILITARY_HIGHWAY_Z ? HIGHWAY_WIDTH + 0.8 : ROAD_WIDTH + 0.6;
      const pad = new THREE.Mesh(
        new THREE.PlaneGeometry(padW, padD),
        intersectionMat,
      );
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(rx, isHwyX ? 0.062 : 0.06, rz);
      pad.receiveShadow = true;
      worldGroup.add(pad);

      if (rx < 200 && rx !== WEST_HIGHWAY_X && Math.abs(rz) <= 150) {
        const hasSignal = signalIntersections.has(`${rx},${rz}`);
        const sigX = hasSignal ? rx : undefined;
        const sigZ = hasSignal ? rz : undefined;

        // North & South Zebra Crossings (pedestrians walk E-W across the N-S road)
        for (let s = -4.2; s <= 4.21; s += 1.68) {
          const barN = new THREE.Mesh(zebraStripeNSGeo, crosswalkMat);
          barN.rotation.x = -Math.PI / 2;
          barN.position.set(rx + s, 0.075, rz - 8.6);
          worldGroup.add(barN);

          const barS = new THREE.Mesh(zebraStripeNSGeo, crosswalkMat);
          barS.rotation.x = -Math.PI / 2;
          barS.position.set(rx + s, 0.075, rz + 8.6);
          worldGroup.add(barS);
        }

        // East & West Zebra Crossings (pedestrians walk N-S across the E-W road)
        for (let s = -4.2; s <= 4.21; s += 1.68) {
          const barW = new THREE.Mesh(zebraStripeEWGeo, crosswalkMat);
          barW.rotation.x = -Math.PI / 2;
          barW.position.set(rx - 8.6, 0.075, rz + s);
          worldGroup.add(barW);

          const barE = new THREE.Mesh(zebraStripeEWGeo, crosswalkMat);
          barE.rotation.x = -Math.PI / 2;
          barE.position.set(rx + 8.6, 0.075, rz + s);
          worldGroup.add(barE);
        }

        // Crisp White Stop Lines before each Zebra Crossing (right-hand driving lanes)
        const stopN = new THREE.Mesh(stopLineNSGeo, stopLineMat);
        stopN.rotation.x = -Math.PI / 2;
        stopN.position.set(rx - 2.6, 0.076, rz - 10.9);
        worldGroup.add(stopN);

        const stopS = new THREE.Mesh(stopLineNSGeo, stopLineMat);
        stopS.rotation.x = -Math.PI / 2;
        stopS.position.set(rx + 2.6, 0.076, rz + 10.9);
        worldGroup.add(stopS);

        const stopW = new THREE.Mesh(stopLineEWGeo, stopLineMat);
        stopW.rotation.x = -Math.PI / 2;
        stopW.position.set(rx - 10.9, 0.076, rz + 2.6);
        worldGroup.add(stopW);

        const stopE = new THREE.Mesh(stopLineEWGeo, stopLineMat);
        stopE.rotation.x = -Math.PI / 2;
        stopE.position.set(rx + 10.9, 0.076, rz - 2.6);
        worldGroup.add(stopE);

        // Register all 4 intersection crosswalks for real pedestrian crossing & AI car yielding
        crosswalkZones.push(
          { id: `cw-${rx}-${rz}-n`, x1: rx - 7.0, z1: rz - 8.6, x2: rx + 7.0, z2: rz - 8.6, axis: 'ew', signalX: sigX, signalZ: sigZ },
          { id: `cw-${rx}-${rz}-s`, x1: rx + 7.0, z1: rz + 8.6, x2: rx - 7.0, z2: rz + 8.6, axis: 'ew', signalX: sigX, signalZ: sigZ },
          { id: `cw-${rx}-${rz}-w`, x1: rx - 8.6, z1: rz - 7.0, x2: rx - 8.6, z2: rz + 7.0, axis: 'ns', signalX: sigX, signalZ: sigZ },
          { id: `cw-${rx}-${rz}-e`, x1: rx + 8.6, z1: rz + 7.0, x2: rx + 8.6, z2: rz - 7.0, axis: 'ns', signalX: sigX, signalZ: sigZ },
        );
      }
    }
  }

  // Dedicated Midblock Pedestrian Zebra Crossings (Home, Bank, Midtown & Monument Plaza) with Amber Beacons!
  const midblockCrossings: Array<{ id: string; x: number; z: number }> = [
    { id: 'mid-home', x: -10, z: 0 },
    { id: 'mid-bank', x: -8, z: 90 },
    { id: 'mid-diner', x: -64, z: 0 },
    { id: 'mid-plaza', x: 0, z: -205 },
  ];
  for (const mc of midblockCrossings) {
    for (let s = -3.4; s <= 3.41; s += 1.36) {
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 3.4), crosswalkMat);
      bar.rotation.x = -Math.PI / 2;
      bar.position.set(mc.x + s, 0.075, mc.z);
      worldGroup.add(bar);
    }
    const stopL = new THREE.Mesh(stopLineEWGeo, stopLineMat);
    stopL.rotation.x = -Math.PI / 2;
    stopL.position.set(mc.x - 5.2, 0.076, mc.z + 2.6);
    worldGroup.add(stopL);
    const stopR = new THREE.Mesh(stopLineEWGeo, stopLineMat);
    stopR.rotation.x = -Math.PI / 2;
    stopR.position.set(mc.x + 5.2, 0.076, mc.z - 2.6);
    worldGroup.add(stopR);

    const signN = createTrafficRuleSignPost('zebra', maxAnisotropy);
    signN.position.set(mc.x - 4.2, 0.08, mc.z - 7.8);
    worldGroup.add(signN);

    const signS = createTrafficRuleSignPost('zebra', maxAnisotropy);
    signS.position.set(mc.x + 4.2, 0.08, mc.z + 7.8);
    signS.rotation.y = Math.PI;
    worldGroup.add(signS);

    crosswalkZones.push({
      id: mc.id,
      x1: mc.x,
      z1: mc.z - 7.2,
      x2: mc.x,
      z2: mc.z + 7.2,
      axis: 'ns',
    });
  }

  worldGroup.add(createSuspensionBridge(rxAt0));
  worldGroup.add(createGirderBridge(rxAtNeg90));

  // 4. BIG 4-LANE SUPERHIGHWAYS (Extended West Express, Twin-Tower North Bypass, Monument & Military Expressways, South Viaduct)
  addRoadStrip(worldGroup, WEST_HIGHWAY_X, -375, WEST_HIGHWAY_X, 375, hwyTex, HIGHWAY_WIDTH, false, 0.055);
  const barrierMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.78 });
  const hwySteelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.4 });
  const concretePierMat = new THREE.MeshStandardMaterial({ color: 0x7c8591, roughness: 0.85 });

  for (let bz = -345; bz <= 360; bz += 32) {
    if (
      Math.abs(bz) < 18 ||
      Math.abs(bz + 90) < 18 ||
      Math.abs(bz - 90) < 18 ||
      Math.abs(bz + 168) < 18 ||
      Math.abs(bz + 205) < 18 ||
      Math.abs(bz + 290) < 18 ||
      Math.abs(bz - 208) < 18 ||
      Math.abs(bz - 290) < 18 ||
      Math.abs(bz - 345) < 18
    ) {
      continue;
    }
    const med = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.72, 22), barrierMat);
    med.position.set(WEST_HIGHWAY_X, 0.38, bz);
    worldGroup.add(med);
  }

  // North Superhighway passing right behind Twin Landmark Towers (z = -168)
  const rxAtNorthHwy = getRiverCenterX(NORTH_HIGHWAY_Z);
  addRoadStrip(worldGroup, -242, NORTH_HIGHWAY_Z, rxAtNorthHwy - 41.5, NORTH_HIGHWAY_Z, hwyTex, HIGHWAY_WIDTH, true, 0.055);
  addRoadStrip(worldGroup, rxAtNorthHwy + 41.5, NORTH_HIGHWAY_Z, 315, NORTH_HIGHWAY_Z, hwyTex, HIGHWAY_WIDTH, true, 0.055);

  const buildArchBridgeDeck = (zCenter: number, deckWidth: number) => {
    const rx = getRiverCenterX(zCenter);
    const nBridgeSegs = 20;
    const nSpanHalf = 42;
    const nStep = (nSpanHalf * 2) / nBridgeSegs;
    for (let i = 0; i < nBridgeSegs; i++) {
      const x0 = rx - nSpanHalf + i * nStep;
      const x1 = x0 + nStep;
      const xm = (x0 + x1) / 2;
      const h0 = getBridgeHeightAt(x0, zCenter) ?? 0.06;
      const h1 = getBridgeHeightAt(x1, zCenter) ?? 0.06;
      const hm = (h0 + h1) / 2;
      const slope = Math.atan2(h1 - h0, nStep);
      const segLen = Math.hypot(nStep, h1 - h0) + 0.2;

      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(segLen, 0.8, deckWidth + 0.6),
        new THREE.MeshStandardMaterial({ color: 0x262c36, roughness: 0.85 }),
      );
      deck.position.set(xm, hm - 0.38, zCenter);
      deck.rotation.z = slope;
      deck.receiveShadow = true;
      worldGroup.add(deck);

      [-deckWidth / 2, deckWidth / 2].forEach((gz) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.8, 0.4), barrierMat);
        rail.position.set(xm, hm + 0.4, zCenter + gz);
        rail.rotation.z = slope;
        worldGroup.add(rail);
      });
    }
  };
  buildArchBridgeDeck(NORTH_HIGHWAY_Z, HIGHWAY_WIDTH);
  buildArchBridgeDeck(MONUMENT_HIGHWAY_Z, HIGHWAY_WIDTH);
  buildArchBridgeDeck(MILITARY_HIGHWAY_Z, HIGHWAY_WIDTH);

  // South Grand Elevated Expressway Viaduct (z = 208, extended to x=295 near Pyramid!)
  const viaductSegs = 80;
  const vStart = -235;
  const vEnd = 295;
  const vStep = (vEnd - vStart) / viaductSegs;
  for (let i = 0; i < viaductSegs; i++) {
    const x0 = vStart + i * vStep;
    const x1 = x0 + vStep;
    const xm = (x0 + x1) / 2;
    const h0 = getBridgeHeightAt(x0, SOUTH_HIGHWAY_Z) ?? 0.06;
    const h1 = getBridgeHeightAt(x1, SOUTH_HIGHWAY_Z) ?? 0.06;
    const hm = (h0 + h1) / 2;
    const slope = Math.atan2(h1 - h0, vStep);
    const segLen = Math.hypot(vStep, h1 - h0) + 0.25;

    const topTex = hwyTex.clone();
    topTex.needsUpdate = true;
    topTex.repeat.set(1, 0.4);
    const slabMat = [
      concretePierMat,
      concretePierMat,
      new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.85 }),
      concretePierMat,
      concretePierMat,
      concretePierMat,
    ];
    const deck = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.95, HIGHWAY_WIDTH), slabMat);
    deck.position.set(xm, hm - 0.46, SOUTH_HIGHWAY_Z);
    deck.rotation.z = slope;
    deck.receiveShadow = true;
    deck.castShadow = true;
    worldGroup.add(deck);

    [-HIGHWAY_WIDTH / 2 + 0.2, 0, HIGHWAY_WIDTH / 2 - 0.2].forEach((gz, idx) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(segLen, idx === 1 ? 0.65 : 0.85, 0.42), barrierMat);
      b.position.set(xm, hm + 0.36, SOUTH_HIGHWAY_Z + gz);
      b.rotation.z = slope;
      worldGroup.add(b);
    });

    if (hm > 2.2 && i % 4 === 0) {
      [-6.5, 6.5].forEach((pz) => {
        const pierH = hm + 4.5;
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, pierH, 10), concretePierMat);
        pier.position.set(xm, hm - pierH / 2 - 0.4, SOUTH_HIGHWAY_Z + pz);
        worldGroup.add(pier);
      });
    }
  }

  const addHighwayGantry = (gx: number, gz: number, rotY: number, topTxt: string, botTxt: string, baseY = 0) => {
    const g = new THREE.Group();
    const span = HIGHWAY_WIDTH + 2.5;
    [-span / 2, span / 2].forEach((sx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 8.2, 10), hwySteelMat);
      post.position.set(sx, 4.1, 0);
      g.add(post);
    });
    const truss = new THREE.Mesh(new THREE.BoxGeometry(span + 0.6, 0.6, 0.6), hwySteelMat);
    truss.position.set(0, 8.1, 0);
    g.add(truss);

    const signTex = createHighwaySignTexture(maxAnisotropy, topTxt, botTxt);
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 3.6, 0.25),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }),
    );
    signBoard.position.set(0, 7.6, 0);
    g.add(signBoard);

    g.position.set(gx, baseY, gz);
    g.rotation.y = rotY;
    worldGroup.add(g);
  };

  addHighwayGantry(WEST_HIGHWAY_X, -118, 0, 'AIRPORT EXPRESSWAY', 'INTL TERMINAL  ←', 0);
  addHighwayGantry(WEST_HIGHWAY_X, 118, 0, 'CITY SANDBOX HWY', 'ELEVATED VIADUCT  ↓', 0);
  addHighwayGantry(WEST_HIGHWAY_X, 255, 0, 'FORT SANDBOX BASE', 'RESTRICTED ZONE  ↓', 0);
  addHighwayGantry(-90, SOUTH_HIGHWAY_Z, Math.PI / 2, 'GRAND RIVER VIADUCT', 'TRAIN BRIDGE  ·  EAST', 6.8);
  addHighwayGantry(-8, NORTH_HIGHWAY_Z, Math.PI / 2, 'TWIN TOWERS BYPASS', 'ALPINE TUNNEL  →', 0);
  addHighwayGantry(-90, MILITARY_HIGHWAY_Z, Math.PI / 2, 'MILITARY EXPRESSWAY', 'TANK CORRIDOR  ·  BANK ↑', 0);

  // REAL HIGHWAY RULES: Steel W-Beam Guardrails, Cat's-Eye Reflective Road Studs, Speed Limit & Radar Camera Posts
  const guardrailBeamMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.72, roughness: 0.34 });
  const guardrailSegments: Array<{ x: number; y: number; z: number; rotY: number }> = [];
  const skipHighwayZ = (z: number) =>
    EW_ROADS_Z.some((rz) => Math.abs(z - rz) < 16) || Math.abs(z - 345) < 16;
  const skipHighwayX = (x: number) =>
    NS_ROADS_X.some((rx) => Math.abs(x - rx) < 16) || Math.abs(x - getRiverCenterX(0)) < 44;

  for (let gz = -360; gz <= 360; gz += 12) {
    if (skipHighwayZ(gz)) continue;
    guardrailSegments.push({ x: WEST_HIGHWAY_X - HIGHWAY_WIDTH / 2 - 0.55, y: 0.45, z: gz, rotY: 0 });
    guardrailSegments.push({ x: WEST_HIGHWAY_X + HIGHWAY_WIDTH / 2 + 0.55, y: 0.45, z: gz, rotY: 0 });
  }
  for (const hwyZ of [NORTH_HIGHWAY_Z, MONUMENT_HIGHWAY_Z, MILITARY_HIGHWAY_Z]) {
    for (let gx = -225; gx <= 290; gx += 12) {
      if (skipHighwayX(gx) || Math.abs(gx - getRiverCenterX(hwyZ)) < 45) continue;
      guardrailSegments.push({ x: gx, y: 0.45, z: hwyZ - HIGHWAY_WIDTH / 2 - 0.55, rotY: Math.PI / 2 });
      guardrailSegments.push({ x: gx, y: 0.45, z: hwyZ + HIGHWAY_WIDTH / 2 + 0.55, rotY: Math.PI / 2 });
    }
  }
  if (guardrailSegments.length > 0) {
    const grBeamGeo = new THREE.BoxGeometry(0.16, 0.32, 11.4);
    const grPostGeo = new THREE.BoxGeometry(0.18, 0.78, 0.18);
    const grBeamInst = new THREE.InstancedMesh(grBeamGeo, guardrailBeamMat, guardrailSegments.length);
    const grPostInst = new THREE.InstancedMesh(grPostGeo, hwySteelMat, guardrailSegments.length);
    guardrailSegments.forEach((seg, idx) => {
      dummy.position.set(seg.x, seg.y + 0.18, seg.z);
      dummy.rotation.set(0, seg.rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      grBeamInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(seg.x, seg.y - 0.04, seg.z);
      dummy.updateMatrix();
      grPostInst.setMatrixAt(idx, dummy.matrix);
    });
    grBeamInst.instanceMatrix.needsUpdate = true;
    grPostInst.instanceMatrix.needsUpdate = true;
    grBeamInst.computeBoundingSphere();
    grPostInst.computeBoundingSphere();
    worldGroup.add(grBeamInst, grPostInst);
  }

  // Reflective Highway Cat's-Eye Studs along Expressways
  const studList: Array<{ x: number; y: number; z: number }> = [];
  for (let sz = -360; sz <= 360; sz += 14) {
    if (skipHighwayZ(sz)) continue;
    studList.push({ x: WEST_HIGHWAY_X - 4.4, y: 0.08, z: sz });
    studList.push({ x: WEST_HIGHWAY_X + 4.4, y: 0.08, z: sz });
  }
  for (const hwyZ of [NORTH_HIGHWAY_Z, MONUMENT_HIGHWAY_Z, MILITARY_HIGHWAY_Z]) {
    for (let sx = -230; sx <= 295; sx += 14) {
      if (Math.abs(sx - getRiverCenterX(hwyZ)) < 43) continue;
      studList.push({ x: sx, y: 0.08, z: hwyZ - 4.4 });
      studList.push({ x: sx, y: 0.08, z: hwyZ + 4.4 });
    }
  }
  if (studList.length > 0) {
    const studGeo = new THREE.BoxGeometry(0.24, 0.06, 0.24);
    const studMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    const studsInst = new THREE.InstancedMesh(studGeo, studMat, studList.length);
    studList.forEach((st, idx) => {
      dummy.position.set(st.x, st.y, st.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      studsInst.setMatrixAt(idx, dummy.matrix);
    });
    studsInst.instanceMatrix.needsUpdate = true;
    studsInst.computeBoundingSphere();
    worldGroup.add(studsInst);
  }

  // Speed Limit Signs (120 KM/H Highway / 60 KM/H City), Yield Signs & Speed Radar Cameras
  const placeRuleSign = (
    variant: 'speed120' | 'speed60' | 'zebra' | 'radar' | 'yield',
    x: number,
    z: number,
    rotY: number,
    yBase = 0.06,
    radarLimit?: number,
  ) => {
    const post = createTrafficRuleSignPost(variant, maxAnisotropy);
    post.position.set(x, yBase, z);
    post.rotation.y = rotY;
    worldGroup.add(post);
    if (variant === 'radar' && radarLimit) {
      speedRadarSpots.push({ x, z, limitKmh: radarLimit });
    }
  };

  // West Expressway (Speed Limit 120 + Speed Radars)
  placeRuleSign('speed120', WEST_HIGHWAY_X + 10.6, -245, 0);
  placeRuleSign('speed120', WEST_HIGHWAY_X - 10.6, -42, Math.PI);
  placeRuleSign('speed120', WEST_HIGHWAY_X + 10.6, 130, 0);
  placeRuleSign('radar', WEST_HIGHWAY_X + 10.8, -85, 0, 0.06, 120);
  placeRuleSign('radar', WEST_HIGHWAY_X - 10.8, 65, Math.PI, 0.06, 120);
  placeRuleSign('radar', WEST_HIGHWAY_X + 10.8, 235, 0, 0.06, 120);

  // North, Monument & Military Expressways (Speed Limit 120 + Radars + Yield at Exits)
  placeRuleSign('speed120', -155, NORTH_HIGHWAY_Z + 10.6, Math.PI / 2);
  placeRuleSign('radar', -55, NORTH_HIGHWAY_Z - 10.6, -Math.PI / 2, 0.06, 120);
  placeRuleSign('speed120', -140, MONUMENT_HIGHWAY_Z + 10.6, Math.PI / 2);
  placeRuleSign('radar', 110, MONUMENT_HIGHWAY_Z - 10.6, -Math.PI / 2, 0.06, 120);
  placeRuleSign('speed120', -160, MILITARY_HIGHWAY_Z + 10.6, Math.PI / 2);
  placeRuleSign('radar', 75, MILITARY_HIGHWAY_Z - 10.6, -Math.PI / 2, 0.06, 120);
  placeRuleSign('radar', -110, SOUTH_HIGHWAY_Z + 9.2, Math.PI / 2, 6.8, 120);

  // City Street Speed Limit 60 & Yield Signs at Key City Entry Points
  placeRuleSign('speed60', -165, -7.8, Math.PI / 2);
  placeRuleSign('speed60', -68, -82, 0);
  placeRuleSign('speed60', 16, 82, Math.PI);
  placeRuleSign('yield', -215, 8.2, Math.PI / 2);
  placeRuleSign('yield', -188, -76, 0);

  // Cleanly spaced, non-clipping 4-Channel 3D Video Billboards along Highway Shoulders, Plazas & Overhead Gantries
  const addVideoBillboard = (
    x: number,
    z: number,
    rotY: number,
    variantIdx: number,
    isGantry = false,
    baseY = 0,
  ) => {
    const bb = createRoadVideoBillboard(videoScreenMats[variantIdx % videoScreenMats.length], isGantry);
    bb.position.set(x, baseY, z);
    bb.rotation.y = rotY;
    worldGroup.add(bb);
  };

  // Roadside Highway Shoulders & Open Plazas (zero building intersection!)
  addVideoBillboard(-254, -120, Math.PI / 2, 0);
  addVideoBillboard(-254, 48, Math.PI / 2, 1);
  addVideoBillboard(-254, 152, Math.PI / 2, 2);
  addVideoBillboard(-254, 260, Math.PI / 2, 3);
  addVideoBillboard(-38, 92, 0.35, 1);
  addVideoBillboard(28, 92, -0.35, 0);
  addVideoBillboard(-110, -214, 0, 2);
  addVideoBillboard(96, -214, 0, 0);
  addVideoBillboard(62, -186, 0, 3);
  addVideoBillboard(190, -118, -Math.PI / 2, 1);
  addVideoBillboard(190, 118, -Math.PI / 2, 2);
  addVideoBillboard(312, -118, -Math.PI / 2, 0);
  addVideoBillboard(312, 118, -Math.PI / 2, 3);
  addVideoBillboard(216, 224, 0.55, 1);
  addVideoBillboard(-218, 224, -0.55, 2);

  // Overhead Superhighway 3D Video Gantries (different channels!)
  addVideoBillboard(WEST_HIGHWAY_X, -48, 0, 0, true, 0);
  addVideoBillboard(WEST_HIGHWAY_X, 58, 0, 3, true, 0);
  addVideoBillboard(-88, NORTH_HIGHWAY_Z, Math.PI / 2, 1, true, 0);
  addVideoBillboard(-14, MONUMENT_HIGHWAY_Z, Math.PI / 2, 2, true, 0);
  addVideoBillboard(18, SOUTH_HIGHWAY_Z, Math.PI / 2, 0, true, 6.8);
  addVideoBillboard(-150, MILITARY_HIGHWAY_Z, Math.PI / 2, 2, true, 0);

  // 5. RAILWAY PATARI, DUAL STEEL RAILS, SOLID DRIVABLE TRAIN BRIDGES & ENCLOSED MOUNTAIN TUNNEL
  const railTex = createRailTrackTexture(maxAnisotropy);
  const railBedMat = new THREE.MeshStandardMaterial({
    map: railTex,
    roughness: 0.85,
    metalness: 0.15,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const railSamples = 360;
  const railPoints = railwayCurve.getSpacedPoints(railSamples);
  const railPositions: number[] = [];
  const railUvs: number[] = [];
  const railIndices: number[] = [];
  const halfTrackW = 2.6;
  const leftRailPts: THREE.Vector3[] = [];
  const rightRailPts: THREE.Vector3[] = [];

  for (let i = 0; i <= railSamples; i++) {
    const p = railPoints[i % railSamples];
    const next = railPoints[(i + 1) % railSamples];
    const dir = new THREE.Vector3().subVectors(next, p).normalize();
    const right = new THREE.Vector3(-dir.z, 0, dir.x).normalize();

    const leftPt = p.clone().addScaledVector(right, -halfTrackW);
    const rightPt = p.clone().addScaledVector(right, halfTrackW);
    railPositions.push(leftPt.x, p.y + 0.06, leftPt.z, rightPt.x, p.y + 0.06, rightPt.z);
    railUvs.push(0, i * 0.45, 1, i * 0.45);

    if (i < railSamples) {
      leftRailPts.push(p.clone().addScaledVector(right, -0.92).add(new THREE.Vector3(0, 0.24, 0)));
      rightRailPts.push(p.clone().addScaledVector(right, 0.92).add(new THREE.Vector3(0, 0.24, 0)));
      const a = i * 2;
      const b = i * 2 + 1;
      const c = (i + 1) * 2;
      const d = (i + 1) * 2 + 1;
      railIndices.push(a, b, c, b, d, c);
    }
  }

  const railBedGeo = new THREE.BufferGeometry();
  railBedGeo.setAttribute('position', new THREE.Float32BufferAttribute(railPositions, 3));
  railBedGeo.setAttribute('uv', new THREE.Float32BufferAttribute(railUvs, 2));
  railBedGeo.setIndex(railIndices);
  railBedGeo.computeVertexNormals();
  const railBedMesh = new THREE.Mesh(railBedGeo, railBedMat);
  railBedMesh.receiveShadow = true;
  worldGroup.add(railBedMesh);

  const steelRailMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.9, roughness: 0.22 });
  const leftRailMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leftRailPts, true), 420, 0.09, 6, true), steelRailMat);
  const rightRailMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rightRailPts, true), 420, 0.09, 6, true), steelRailMat);
  worldGroup.add(leftRailMesh, rightRailMesh);

  const sleeperCount = 720;
  const sleeperGeo = new THREE.BoxGeometry(3.2, 0.14, 0.44);
  const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.9 });
  const sleepersInst = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCount);
  const tmpPt = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();
  const lookPt = new THREE.Vector3();

  for (let i = 0; i < sleeperCount; i++) {
    const u = i / sleeperCount;
    railwayCurve.getPointAt(u, tmpPt);
    railwayCurve.getTangentAt(u, tmpTan);
    dummy.position.set(tmpPt.x, tmpPt.y + 0.12, tmpPt.z);
    lookPt.copy(dummy.position).add(tmpTan);
    dummy.lookAt(lookPt);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    sleepersInst.setMatrixAt(i, dummy.matrix);
  }
  sleepersInst.instanceMatrix.needsUpdate = true;
  sleepersInst.computeBoundingSphere();
  worldGroup.add(sleepersInst);

  // SOLID DRIVABLE STEEL ARCH TRAIN BRIDGES (with concrete approach ramps for supercars!)
  const trussMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.72 });
  const archSteelMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.38, metalness: 0.55 });
  const deckAsphaltMat = new THREE.MeshStandardMaterial({ color: 0x2a2f3a, roughness: 0.85 });

  const buildDrivableTrainBridge = (zCenter: number, deckY: number) => {
    const rx = getRiverCenterX(zCenter);
    const span = 68;
    const g = new THREE.Group();

    // Solid wide drivable bridge deck (6.6m wide!)
    const deck = new THREE.Mesh(new THREE.BoxGeometry(span, 0.85, 6.6), deckAsphaltMat);
    deck.position.set(rx, deckY - 0.38, zCenter);
    deck.receiveShadow = true;
    g.add(deck);

    // Approach ramps on both West and East ends so Supercars drive smoothly onto the Train Bridge!
    [-1, 1].forEach((side) => {
      const segs = 10;
      const rampLen = 34;
      const step = rampLen / segs;
      const startX = rx + side * 34;
      for (let s = 0; s < segs; s++) {
        const x0 = startX + side * s * step;
        const x1 = x0 + side * step;
        const xm = (x0 + x1) / 2;
        const h0 = getBridgeHeightAt(x0, zCenter) ?? 0.4;
        const h1 = getBridgeHeightAt(x1, zCenter) ?? 0.4;
        const hm = (h0 + h1) / 2;
        const slope = Math.atan2(h1 - h0, x1 - x0);
        const rSlab = new THREE.Mesh(new THREE.BoxGeometry(step + 0.25, 0.75, 6.6), deckAsphaltMat);
        rSlab.position.set(xm, hm - 0.36, zCenter);
        rSlab.rotation.z = slope;
        rSlab.receiveShadow = true;
        g.add(rSlab);
      }
    });

    [-3.15, 3.15].forEach((sideZ) => {
      const topChord = new THREE.Mesh(new THREE.BoxGeometry(span - 4, 0.4, 0.4), trussMat);
      topChord.position.set(rx, deckY + 6.2, zCenter + sideZ);
      g.add(topChord);

      const sideGuard = new THREE.Mesh(new THREE.BoxGeometry(span, 0.85, 0.32), trussMat);
      sideGuard.position.set(rx, deckY + 0.4, zCenter + sideZ);
      g.add(sideGuard);

      for (let bx = -span / 2 + 4; bx <= span / 2 - 4; bx += 7) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.36, 6.2, 0.36), trussMat);
        post.position.set(rx + bx, deckY + 3.0, zCenter + sideZ);
        g.add(post);
      }

      const archPts = [
        new THREE.Vector3(rx - span / 2 + 2, deckY + 0.2, zCenter + sideZ),
        new THREE.Vector3(rx - span / 4, deckY + 9.2, zCenter + sideZ),
        new THREE.Vector3(rx, deckY + 13.4, zCenter + sideZ),
        new THREE.Vector3(rx + span / 4, deckY + 9.2, zCenter + sideZ),
        new THREE.Vector3(rx + span / 2 - 2, deckY + 0.2, zCenter + sideZ),
      ];
      const archMesh = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPts), 28, 0.42, 8, false),
        archSteelMat,
      );
      archMesh.castShadow = true;
      g.add(archMesh);
    });

    for (let bx = -20; bx <= 20; bx += 10) {
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 6.6), trussMat);
      cross.position.set(rx + bx, deckY + 6.2, zCenter);
      g.add(cross);
    }

    [-22, 0, 22].forEach((px) => {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(2.8, 12, 6.8), concretePierMat);
      pier.position.set(rx + px, deckY - 6.2, zCenter);
      g.add(pier);
    });
    worldGroup.add(g);
  };
  buildDrivableTrainBridge(172, 5.15);
  buildDrivableTrainBridge(-172, 4.35);

  // HUGE ENCLOSED MOUNTAIN TUNNEL ("Bahut Bada Tunnel" under the Mountain Ridge at x=238, z=-42..54!)
  const tunnelLen = TUNNEL_Z_MAX - TUNNEL_Z_MIN;
  const tunnelMidZ = (TUNNEL_Z_MIN + TUNNEL_Z_MAX) / 2;
  const tunnelGroup = new THREE.Group();
  const tunnelMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.88,
    side: THREE.DoubleSide,
  });

  // Outer arched concrete tunnel shell inside the mountain
  const tunnelShell = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 5.6, tunnelLen, 20, 1, true, 0, Math.PI),
    tunnelMat,
  );
  tunnelShell.rotation.z = Math.PI / 2;
  tunnelShell.rotation.y = Math.PI / 2;
  tunnelShell.position.set(TUNNEL_X, 0.65, tunnelMidZ);
  tunnelGroup.add(tunnelShell);

  // Solid tunnel road/rail floor inside mountain
  const tunnelFloor = new THREE.Mesh(
    new THREE.BoxGeometry(11.2, 0.6, tunnelLen + 4),
    deckAsphaltMat,
  );
  tunnelFloor.position.set(TUNNEL_X, 0.35, tunnelMidZ);
  tunnelGroup.add(tunnelFloor);

  // Concrete Portals at North & South entrances + glowing warm tunnel lights!
  const portalMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.82 });
  const tLampMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 2.4,
  });
  [TUNNEL_Z_MIN, TUNNEL_Z_MAX].forEach((pz) => {
    const headwall = new THREE.Mesh(new THREE.BoxGeometry(14.5, 4.2, 2.2), portalMat);
    headwall.position.set(TUNNEL_X, 7.2, pz);
    tunnelGroup.add(headwall);

    [-6.2, 6.2].forEach((sx) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(2.2, 7.5, 2.2), portalMat);
      col.position.set(TUNNEL_X + sx, 3.8, pz);
      tunnelGroup.add(col);
    });
  });

  for (let lz = TUNNEL_Z_MIN + 8; lz <= TUNNEL_Z_MAX - 8; lz += 16) {
    const tLamp = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.25, 0.6), tLampMat);
    tLamp.position.set(TUNNEL_X, 5.9, lz);
    tunnelGroup.add(tLamp);
  }
  worldGroup.add(tunnelGroup);

  // Level Crossing Gates at x = -82
  const gateStripeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
  const gateWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const crossingPostMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 });

  for (const cz of EW_ROADS_Z) {
    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xff2222,
      emissive: 0xff1111,
      emissiveIntensity: 0.1,
    });
    const arms: THREE.Group[] = [];

    [
      [RAIL_CITY_X - 4.2, cz - 7.8, 1],
      [RAIL_CITY_X + 4.2, cz + 7.8, -1],
    ].forEach(([px, pz, dir]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 8), crossingPostMat);
      post.position.set(px, 1.6, pz);
      worldGroup.add(post);

      const flasher = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), lampMat);
      flasher.position.set(px, 3.25, pz);
      worldGroup.add(flasher);

      const armPivot = new THREE.Group();
      armPivot.position.set(px, 1.15, pz);
      for (let s = 0; s < 5; s++) {
        const seg = new THREE.Mesh(
          new THREE.BoxGeometry(0.12, 0.14, 1.4),
          s % 2 === 0 ? gateStripeMat : gateWhiteMat,
        );
        seg.position.set(0, 0, dir * (0.8 + s * 1.4));
        armPivot.add(seg);
      }
      worldGroup.add(armPivot);
      arms.push(armPivot);
    });

    crossingGates.push({ z: cz, arms, lampMat });
  }

  // 6. CITY BLOCKS, HOME PENTHOUSE + LIFT, PIN-CODE GARAGE, TWIN LANDMARK TOWERS & SKYSCRAPERS
  const sidewalkTex = createSidewalkPaverTexture(maxAnisotropy);
  sidewalkTex.repeat.set(9, 9);
  const sidewalkMat = new THREE.MeshStandardMaterial({ map: sidewalkTex, color: 0xd1d5db, roughness: 0.9 });
  const glassAccents = ['#38bdf8', '#94a3b8', '#f59e0b', '#60a5fa', '#a78bfa'];

  // Huge Enterable Home Residence + Express Glass Lift + Side-by-Side Automatic PIN Garage
  const { group: homeResGroup, liftCabin: homeLiftCabin, localColliders: homeColliders } = createHomeResidence(
    buildingEmissiveMats,
    maxAnisotropy,
  );
  homeResGroup.position.set(HOME_APARTMENT_POS.x, 0.08, HOME_APARTMENT_POS.z);
  worldGroup.add(homeResGroup);
  for (const hc of homeColliders) {
    colliders.push({
      minX: HOME_APARTMENT_POS.x + hc.minX,
      maxX: HOME_APARTMENT_POS.x + hc.maxX,
      minZ: HOME_APARTMENT_POS.z + hc.minZ,
      maxZ: HOME_APARTMENT_POS.z + hc.maxZ,
      minY: hc.minY,
      height: hc.height,
      tag: hc.tag,
    });
  }

  lifts.push({
    id: 'home-lift',
    buildingName: 'Grand Penthouse',
    shaftX: HOME_APARTMENT_POS.x + 15.5,
    shaftZ: HOME_APARTMENT_POS.z,
    baseY: 0.08,
    cabin: homeLiftCabin,
    floors: [0.25, 16.0, 36.0],
    floorNames: ['Lobby', 'Sky Lounge', 'Penthouse'],
    currentFloor: 0,
    currentY: 0.25,
    targetY: 0.25,
    speedMetersPerSec: 4.5,
    roofBounds: {
      minX: HOME_APARTMENT_POS.x - 12.2,
      maxX: HOME_APARTMENT_POS.x + 12.2,
      minZ: HOME_APARTMENT_POS.z - 9.2,
      maxZ: HOME_APARTMENT_POS.z + 9.2,
      y: 36.35,
    },
  });

  const { group: garageGroup, shutterDoor: garageShutter, keypadMat: garageKeypadMat } =
    createHomeGarage(maxAnisotropy);
  garageGroup.position.set(HOME_GARAGE_POS.x, 0.22, HOME_GARAGE_POS.z);
  worldGroup.add(garageGroup);

  // Garage back/side wall colliders + automatic lockable shutter door collider
  colliders.push(
    {
      minX: HOME_GARAGE_POS.x - 8.1,
      maxX: HOME_GARAGE_POS.x + 8.1,
      minZ: HOME_GARAGE_POS.z - 6.1,
      maxZ: HOME_GARAGE_POS.z - 5.4,
      height: 5.5,
      tag: 'garage-wall',
    },
    {
      minX: HOME_GARAGE_POS.x - 8.1,
      maxX: HOME_GARAGE_POS.x - 7.5,
      minZ: HOME_GARAGE_POS.z - 6.0,
      maxZ: HOME_GARAGE_POS.z + 6.0,
      height: 5.5,
      tag: 'garage-wall',
    },
    {
      minX: HOME_GARAGE_POS.x + 7.5,
      maxX: HOME_GARAGE_POS.x + 8.1,
      minZ: HOME_GARAGE_POS.z - 6.0,
      maxZ: HOME_GARAGE_POS.z + 6.0,
      height: 5.5,
      tag: 'garage-wall',
    },
  );

  const garageDoorCollider: ColliderBox = {
    minX: HOME_GARAGE_POS.x - 7.5,
    maxX: HOME_GARAGE_POS.x + 7.5,
    minZ: HOME_GARAGE_POS.z + 5.5,
    maxZ: HOME_GARAGE_POS.z + 6.2,
    height: 4.8,
    tag: 'garage-door',
  };
  colliders.push(garageDoorCollider);

  // 5 ENTERABLE WORLD LANDMARKS (Burj Khalifa, Empire State, India Gate, Eiffel Tower, Great Pyramid!)
  const landmarkPlazaMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.78 });
  const desertSandMat = new THREE.MeshStandardMaterial({ color: 0xd9b982, roughness: 0.92 });

  const northPlaza = new THREE.Mesh(new THREE.BoxGeometry(440, 0.16, 72), landmarkPlazaMat);
  northPlaza.position.set(10, 0.08, -242);
  northPlaza.receiveShadow = true;
  worldGroup.add(northPlaza);

  const pyramidPlaza = new THREE.Mesh(new THREE.BoxGeometry(105, 0.18, 105), desertSandMat);
  pyramidPlaza.position.set(LANDMARK_PYRAMID_POS.x, 0.09, LANDMARK_PYRAMID_POS.z);
  pyramidPlaza.receiveShadow = true;
  worldGroup.add(pyramidPlaza);

  const mountLandmark = (
    built: { group: THREE.Group; localColliders: ColliderBox[] },
    pos: { x: number; z: number },
  ) => {
    built.group.position.set(pos.x, 0.16, pos.z);
    worldGroup.add(built.group);
    for (const lc of built.localColliders) {
      colliders.push({
        minX: pos.x + lc.minX,
        maxX: pos.x + lc.maxX,
        minZ: pos.z + lc.minZ,
        maxZ: pos.z + lc.maxZ,
        minY: lc.minY,
        height: lc.height,
        tag: lc.tag,
      });
    }
  };

  mountLandmark(createBurjKhalifa(buildingEmissiveMats, maxAnisotropy), LANDMARK_BURJ_POS);
  mountLandmark(createEmpireState(buildingEmissiveMats, maxAnisotropy), LANDMARK_EMPIRE_POS);
  mountLandmark(createIndiaGate(maxAnisotropy), LANDMARK_INDIA_GATE_POS);
  mountLandmark(createEiffelTower(), LANDMARK_EIFFEL_POS);
  mountLandmark(createGreatPyramid(), LANDMARK_PYRAMID_POS);

  // Exterior Panoramic Glass Sky Lifts + Observation Decks for Burj Khalifa & Empire State!
  const burjLiftBuilt = createBuildingGlassLift(118, maxAnisotropy, 'BURJ SKY LIFT', 3.6, 116.0);
  burjLiftBuilt.group.position.set(LANDMARK_BURJ_POS.x + 15.0, 0.16, LANDMARK_BURJ_POS.z);
  worldGroup.add(burjLiftBuilt.group);
  lifts.push({
    id: 'burj-lift',
    buildingName: 'Burj Khalifa',
    shaftX: LANDMARK_BURJ_POS.x + 15.0,
    shaftZ: LANDMARK_BURJ_POS.z,
    baseY: 0.16,
    cabin: burjLiftBuilt.liftCabin,
    floors: [0.25, 48.0, 116.0],
    floorNames: ['Atrium', 'Tier 48m', 'Sky Deck'],
    currentFloor: 0,
    currentY: 0.25,
    targetY: 0.25,
    speedMetersPerSec: 11.5,
    roofBounds: {
      minX: LANDMARK_BURJ_POS.x - 4.0,
      maxX: LANDMARK_BURJ_POS.x + 13.5,
      minZ: LANDMARK_BURJ_POS.z - 7.0,
      maxZ: LANDMARK_BURJ_POS.z + 7.0,
      y: 116.2,
    },
  });

  const empireLiftBuilt = createBuildingGlassLift(100, maxAnisotropy, 'EMPIRE SKY LIFT', 3.6, 98.0);
  empireLiftBuilt.group.position.set(LANDMARK_EMPIRE_POS.x + 14.0, 0.16, LANDMARK_EMPIRE_POS.z);
  worldGroup.add(empireLiftBuilt.group);
  lifts.push({
    id: 'empire-lift',
    buildingName: 'Empire State',
    shaftX: LANDMARK_EMPIRE_POS.x + 14.0,
    shaftZ: LANDMARK_EMPIRE_POS.z,
    baseY: 0.16,
    cabin: empireLiftBuilt.liftCabin,
    floors: [0.25, 48.0, 98.0],
    floorNames: ['Lobby', 'Mid 48m', 'Observatory'],
    currentFloor: 0,
    currentY: 0.25,
    targetY: 0.25,
    speedMetersPerSec: 10.5,
    roofBounds: {
      minX: LANDMARK_EMPIRE_POS.x - 4.0,
      maxX: LANDMARK_EMPIRE_POS.x + 12.5,
      minZ: LANDMARK_EMPIRE_POS.z - 7.0,
      maxZ: LANDMARK_EMPIRE_POS.z + 7.0,
      y: 98.2,
    },
  });

  // TWIN LANDMARK SKYSCRAPERS Side-by-Side at (-20, -118) and (8, -118) with Glass Sky Lifts!
  [
    [-20, -118, 86, '#38bdf8', 'Twin Tower West'],
    [8, -118, 86, '#f59e0b', 'Twin Tower East'],
  ].forEach(([txRaw, tzRaw, thRaw, acc, title], tIdx) => {
    const tx = txRaw as number;
    const tz = tzRaw as number;
    const th = thRaw as number;
    const twin = createBuildingModel(
      20,
      20,
      th,
      'glass',
      acc as string,
      buildingEmissiveMats,
      maxAnisotropy,
    );
    twin.position.set(tx, 0.22, tz);
    worldGroup.add(twin);
    colliders.push({
      minX: tx - 10,
      maxX: tx + 10,
      minZ: tz - 10,
      maxZ: tz + 10,
      height: th,
      tag: 'twin-tower',
    });

    const tLift = createBuildingGlassLift(th, maxAnisotropy, title as string, 5.2);
    tLift.group.position.set(tx + 12.1, 0.22, tz);
    worldGroup.add(tLift.group);
    lifts.push({
      id: `twin-lift-${tIdx}`,
      buildingName: title as string,
      shaftX: tx + 12.1,
      shaftZ: tz,
      baseY: 0.22,
      cabin: tLift.liftCabin,
      floors: [0.25, 43.0, th],
      floorNames: ['Lobby', 'Mid 43m', `Roof ${th}m`],
      currentFloor: 0,
      currentY: 0.25,
      targetY: 0.25,
      speedMetersPerSec: 9.5,
      roofBounds: {
        minX: tx - 9.5,
        maxX: tx + 10.5,
        minZ: tz - 9.5,
        maxZ: tz + 9.5,
        y: th + 0.24,
      },
    });
  });

  // Populate remaining City Blocks, Grand National Bank ($20B), & Metro Through-Tunnels
  let bankVaultDoorPivot!: THREE.Group;
  let bankCashPallets!: THREE.Group;
  let bankAlarmMat!: THREE.MeshStandardMaterial;

  let towerIdx = 0;
  for (const block of CITY_BLOCKS) {
    const bw = block.maxX - block.minX;
    const bd = block.maxZ - block.minZ;
    const cx = (block.minX + block.maxX) / 2;
    const cz = (block.minZ + block.maxZ) / 2;

    const pad = new THREE.Mesh(new THREE.BoxGeometry(bw + 4.2, 0.22, bd + 4.2), sidewalkMat);
    pad.position.set(cx, 0.11, cz);
    pad.receiveShadow = true;
    worldGroup.add(pad);

    if (block.district === 'home') continue; // Home apartment & garage occupy this block!

    if (block.district === 'bank') {
      const bankBuilt = createGrandNationalBank(maxAnisotropy);
      bankBuilt.group.position.set(BANK_POS.x, 0.22, BANK_POS.z);
      worldGroup.add(bankBuilt.group);
      bankVaultDoorPivot = bankBuilt.vaultDoorPivot;
      bankCashPallets = bankBuilt.cashPalletsGroup;
      bankAlarmMat = bankBuilt.alarmBeaconMat;
      for (const lc of bankBuilt.localColliders) {
        colliders.push({
          minX: BANK_POS.x + lc.minX,
          maxX: BANK_POS.x + lc.maxX,
          minZ: BANK_POS.z + lc.minZ,
          maxZ: BANK_POS.z + lc.maxZ,
          minY: lc.minY,
          height: lc.height,
          tag: lc.tag,
        });
      }
      continue;
    }

    const cols = bw > 34 ? 2 : 1;
    const rows = bd > 42 ? 2 : 1;
    const cellW = (bw - 4) / cols;
    const cellD = (bd - 4) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const bx = block.minX + 2 + cellW * (c + 0.5);
        const bz = block.minZ + 2 + cellD * (r + 0.5);
        const w = Math.min(cellW - 3.2, 19);
        const d = Math.min(cellD - 3.2, 22);

        let h = 18;
        let style: 'glass' | 'concrete' | 'brick' = 'concrete';
        if (block.district === 'skyline') {
          h = 54 + ((Math.abs(Math.sin(bx * 0.37 + bz * 0.23)) * 46) | 0);
          style = 'glass';
        } else if (block.district === 'midtown') {
          h = 26 + ((Math.abs(Math.cos(bx * 0.41 - bz * 0.19)) * 24) | 0);
          style = Math.random() > 0.4 ? 'glass' : 'concrete';
        } else if (block.district === 'industrial') {
          h = 12 + ((Math.abs(Math.sin(bx + bz)) * 10) | 0);
          style = 'concrete';
        } else {
          h = 15 + ((Math.abs(Math.sin(bx * 0.7 + bz * 0.5)) * 15) | 0);
          style = 'brick';
        }

        const accent = glassAccents[Math.abs(Math.round(bx + bz)) % glassAccents.length];

        // Check if elevated Metro Curve (y=9.6, x in [-150..22], z in [-58..54]) passes through this building!
        let tunnelAxis: 'x' | 'z' | null = null;
        let localTunnelOffset = 0;
        if (bx > -166 && bx < 36 && h >= 15) {
          if (Math.abs(bz - 54) < d / 2 + 2.8) {
            tunnelAxis = 'x';
            localTunnelOffset = 54 - bz;
          } else if (Math.abs(bz + 58) < d / 2 + 2.8) {
            tunnelAxis = 'x';
            localTunnelOffset = -58 - bz;
          } else if (Math.abs(bx + 150) < w / 2 + 2.8 && bz > -64 && bz < 60) {
            tunnelAxis = 'z';
            localTunnelOffset = -150 - bx;
          } else if (Math.abs(bx - 22) < w / 2 + 2.8 && bz > -64 && bz < 60) {
            tunnelAxis = 'z';
            localTunnelOffset = 22 - bx;
          }
        }

        if (tunnelAxis) {
          const tBuilt = createTunnelBuildingModel(
            w,
            d,
            h,
            style,
            accent,
            buildingEmissiveMats,
            maxAnisotropy,
            tunnelAxis,
            localTunnelOffset,
          );
          tBuilt.group.position.set(bx, 0.22, bz);
          worldGroup.add(tBuilt.group);
          for (const lc of tBuilt.localColliders) {
            colliders.push({
              minX: bx + lc.minX,
              maxX: bx + lc.maxX,
              minZ: bz + lc.minZ,
              maxZ: bz + lc.maxZ,
              minY: lc.minY,
              height: lc.height,
              tag: lc.tag,
            });
          }
        } else {
          const bMesh = createBuildingModel(w, d, h, style, accent, buildingEmissiveMats, maxAnisotropy);
          bMesh.position.set(bx, 0.22, bz);
          worldGroup.add(bMesh);

          colliders.push({
            minX: bx - w / 2,
            maxX: bx + w / 2,
            minZ: bz - d / 2,
            maxZ: bz + d / 2,
            height: h,
            tag: 'building',
          });
        }

        // Attach exterior panoramic glass lift beside Skyline & Tall Midtown Towers (avoid blocking Metro!)
        if (block.district === 'skyline' || (block.district === 'midtown' && h >= 32)) {
          const isMetroBlock = (sx: number, sz: number) =>
            ((Math.abs(sz - 54) < 4.2 || Math.abs(sz + 58) < 4.2) && sx > -154 && sx < 26) ||
            ((Math.abs(sx - 22) < 4.2 || Math.abs(sx + 150) < 4.2) && sz > -62 && sz < 58);

          let mountLeftSide = cols === 2 && c === 0;
          let sideSign = mountLeftSide ? -1 : 1;
          let shaftX = bx + sideSign * (w / 2 + 2.1);
          const shaftZ = bz;

          if (isMetroBlock(shaftX, shaftZ)) {
            mountLeftSide = !mountLeftSide;
            sideSign = mountLeftSide ? -1 : 1;
            shaftX = bx + sideSign * (w / 2 + 2.1);
          }

          if (!isMetroBlock(shaftX, shaftZ)) {
            towerIdx++;
            const bName = `Tower #${towerIdx}`;
            const bLift = createBuildingGlassLift(
              h,
              maxAnisotropy,
              bName,
              Math.max(3.6, w * 0.24 + 2.4),
            );
            bLift.group.position.set(shaftX, 0.22, shaftZ);
            if (mountLeftSide) {
              bLift.group.rotation.y = Math.PI;
            }
            worldGroup.add(bLift.group);

            lifts.push({
              id: `tower-lift-${towerIdx}`,
              buildingName: bName,
              shaftX,
              shaftZ,
              baseY: 0.22,
              cabin: bLift.liftCabin,
              floors: [0.25, Math.round(h * 0.5), h],
              floorNames: ['Lobby', `Mid ${Math.round(h * 0.5)}m`, `Roof ${h}m`],
              currentFloor: 0,
              currentY: 0.25,
              targetY: 0.25,
              speedMetersPerSec: Math.min(9.5, Math.max(5.5, h * 0.11)),
              roofBounds: {
                minX: bx - w / 2,
                maxX: bx + w / 2,
                minZ: bz - d / 2,
                maxZ: bz + d / 2,
                y: h + 0.24,
              },
            });
          }
        }
      }
    }
  }

  // FORTIFIED MILITARY BASE ("Area-51 Fort Sandbox") + 3 ROADSIDE FOOD DINERS ("Health Bar Shops")
  const milBuilt = createMilitaryBaseStructures(MILITARY_BASE_BOUNDS, maxAnisotropy);
  worldGroup.add(milBuilt.group);
  for (const mc of milBuilt.colliders) {
    colliders.push(mc);
  }
  const militaryRadar = milBuilt.radarDish;

  for (const shop of FOOD_SHOPS) {
    const diner = createFoodDiner(shop.name, maxAnisotropy);
    diner.position.set(shop.x, 0.08, shop.z);
    diner.rotation.y = shop.rotY;
    worldGroup.add(diner);
    colliders.push({
      minX: shop.x - 2.3,
      maxX: shop.x + 2.3,
      minZ: shop.z - 3.5,
      maxZ: shop.z + 3.5,
      height: 4.5,
      tag: 'food-diner',
    });
  }

  // Metro Central Freight & Passenger Train Station Canopy (x=-75, z=45)
  const stationGroup = new THREE.Group();
  const stPlat = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 0.45, 34),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 }),
  );
  stPlat.position.set(-75.5, 0.22, 45);
  stPlat.receiveShadow = true;
  stationGroup.add(stPlat);

  const stRoof = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.3, 32),
    new THREE.MeshStandardMaterial({ color: 0x1e3a5f, metalness: 0.5, roughness: 0.35 }),
  );
  stRoof.position.set(-75.5, 5.2, 45);
  stRoof.castShadow = true;
  stationGroup.add(stRoof);
  [-12, 0, 12].forEach((sz) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 4.9, 8), crossingPostMat);
    col.position.set(-75.5, 2.65, 45 + sz);
    stationGroup.add(col);
  });
  worldGroup.add(stationGroup);

  // 7. HUGE CITY SANDBOX INTERNATIONAL AIRPORT (x=-415..-260, z=-220..220)
  const airportGroup = new THREE.Group();
  const tarmacMat = new THREE.MeshStandardMaterial({ color: 0x2b303a, roughness: 0.88 });
  const tarmacApron = new THREE.Mesh(new THREE.PlaneGeometry(155, 430), tarmacMat);
  tarmacApron.rotation.x = -Math.PI / 2;
  tarmacApron.position.set(-342, 0.03, 0);
  tarmacApron.receiveShadow = true;
  airportGroup.add(tarmacApron);

  // 390m Runway Strip
  const runwayTex = createRunwayTexture(maxAnisotropy);
  const runwayMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 390),
    new THREE.MeshStandardMaterial({
      map: runwayTex,
      roughness: 0.82,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  runwayMesh.rotation.x = -Math.PI / 2;
  runwayMesh.position.set(AIRPORT_RUNWAY_X, 0.05, 0);
  runwayMesh.receiveShadow = true;
  airportGroup.add(runwayMesh);

  // Glowing Runway Edge Lights (Instanced)
  const rwyLightMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 2.2,
  });
  const rwyLightGeo = new THREE.SphereGeometry(0.32, 8, 8);
  const rwyLights = new THREE.InstancedMesh(rwyLightGeo, rwyLightMat, 44);
  let rlIdx = 0;
  for (let lz = -190; lz <= 190; lz += 18) {
    dummy.position.set(AIRPORT_RUNWAY_X - 17.5, 0.3, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    if (rlIdx < 44) rwyLights.setMatrixAt(rlIdx++, dummy.matrix);
    dummy.position.set(AIRPORT_RUNWAY_X + 17.5, 0.3, lz);
    dummy.updateMatrix();
    if (rlIdx < 44) rwyLights.setMatrixAt(rlIdx++, dummy.matrix);
  }
  rwyLights.count = rlIdx;
  rwyLights.instanceMatrix.needsUpdate = true;
  rwyLights.computeBoundingSphere();
  airportGroup.add(rwyLights);

  // Airport Grand Terminal Concourse Building
  const termMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.45, metalness: 0.25 });
  const termGlass = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    roughness: 0.1,
    metalness: 0.4,
    transparent: true,
    opacity: 0.72,
  });
  const terminal = new THREE.Mesh(new THREE.BoxGeometry(22, 10, 74), termMat);
  terminal.position.set(AIRPORT_TERMINAL_X, 5, 0);
  terminal.castShadow = true;
  terminal.receiveShadow = true;
  airportGroup.add(terminal);

  const termFacade = new THREE.Mesh(new THREE.BoxGeometry(22.4, 6.2, 68), termGlass);
  termFacade.position.set(AIRPORT_TERMINAL_X, 5.2, 0);
  airportGroup.add(termFacade);

  const airportSignTex = createSignPlaqueTexture(
    maxAnisotropy,
    '#0f172a',
    '#38bdf8',
    'CITY SANDBOX AIRPORT',
    'INTL TERMINAL · GATE A1',
  );
  const aSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 3.2, 18),
    new THREE.MeshStandardMaterial({ map: airportSignTex, emissive: 0xffffff, emissiveMap: airportSignTex, emissiveIntensity: 0.55 }),
  );
  aSign.position.set(AIRPORT_TERMINAL_X + 11.4, 11.2, 0);
  airportGroup.add(aSign);

  colliders.push({
    minX: AIRPORT_TERMINAL_X - 11.2,
    maxX: AIRPORT_TERMINAL_X + 11.2,
    minZ: -37.2,
    maxZ: 37.2,
    height: 11,
    tag: 'airport-terminal',
  });

  // Air Traffic Control (ATC) Tower + Rotating Radar
  const atcBase = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.4, 24, 12), termMat);
  atcBase.position.set(-286, 12, -52);
  atcBase.castShadow = true;
  airportGroup.add(atcBase);

  const atcCab = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 3.6, 4.2, 12), termGlass);
  atcCab.position.set(-286, 25.5, -52);
  airportGroup.add(atcCab);

  const atcRoof = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.8, 12), termMat);
  atcRoof.position.set(-286, 28, -52);
  airportGroup.add(atcRoof);

  const atcRadar = new THREE.Group();
  atcRadar.position.set(-286, 29.8, -52);
  const dish = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.2, 0.5), hwySteelMat);
  atcRadar.add(dish);
  airportGroup.add(atcRadar);

  colliders.push({ minX: -289.5, maxX: -282.5, minZ: -55.5, maxZ: -48.5, height: 28, tag: 'atc-tower' });

  // Aircraft Hangars (South Apron)
  [-110, -150].forEach((hz) => {
    const hangar = new THREE.Mesh(
      new THREE.CylinderGeometry(14, 14, 28, 16, 1, false, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55, metalness: 0.45, side: THREE.DoubleSide }),
    );
    hangar.rotation.z = Math.PI / 2;
    hangar.position.set(-296, 0, hz);
    airportGroup.add(hangar);
    colliders.push({ minX: -310, maxX: -282, minZ: hz - 14, maxZ: hz + 14, height: 14, tag: 'hangar' });
  });

  // Passenger Boarding Jetbridge & Queue Walkway from Terminal (-303, 0) to Gate (-324, 0)
  const jetBridge = new THREE.Mesh(new THREE.BoxGeometry(22, 2.2, 3.2), termMat);
  jetBridge.position.set(-313, 3.5, -8);
  airportGroup.add(jetBridge);

  // 10 Animated 3D Passengers lining up cleanly in a queue at Gate A1!
  const boardingPassengers: BoardingPassenger[] = [];
  const pCoatColors = [0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981, 0x8b5cf6, 0xf43f5e];
  for (let i = 0; i < 10; i++) {
    const pg = new THREE.Group();
    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.72, 0.28),
      new THREE.MeshStandardMaterial({ color: pCoatColors[i % pCoatColors.length] }),
    );
    torso.position.y = 0.96;
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.28, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xf1c27d }),
    );
    head.position.y = 1.48;
    const legs = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.6, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x1e293b }),
    );
    legs.position.y = 0.3;
    pg.add(torso, head, legs);
    pg.position.set(-304 - i * 1.8, 0.04, -8);
    airportGroup.add(pg);
    boardingPassengers.push({ mesh: pg, phaseOffset: i / 10 });
  }

  // Main Autonomous Commercial Passenger Jetliner + Parked Second Jet at Hangar
  const { group: passengerJet, strobeMat: jetStrobeMat } = createPassengerJet();
  passengerJet.position.set(-325, 0, 12);
  airportGroup.add(passengerJet);

  const { group: parkedJet } = createPassengerJet();
  parkedJet.position.set(-322, 0, -130);
  parkedJet.rotation.y = Math.PI / 2;
  airportGroup.add(parkedJet);

  worldGroup.add(airportGroup);

  // 8. ELEVATED CITY METRO RAIL VIADUCT + 2 ELEVATED METRO STATIONS + 3-CAR METRO TRAIN
  const metroGroup = new THREE.Group();
  const metroBeamMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.75 });
  const metroSamples = 180;
  const metroPts = metroCurve.getSpacedPoints(metroSamples);

  for (let i = 0; i < metroSamples; i++) {
    const p0 = metroPts[i];
    const p1 = metroPts[(i + 1) % metroSamples];
    const len = p0.distanceTo(p1);
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, len + 0.15), metroBeamMat);
    beam.position.set(mid.x, mid.y - 0.5, mid.z);
    beam.lookAt(p1.x, p1.y - 0.5, p1.z);
    metroGroup.add(beam);

    if (i % 10 === 0) {
      const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 9.2, 8), concretePierMat);
      pier.position.set(p0.x, 4.6, p0.z);
      metroGroup.add(pier);
    }
  }

  // 2 Elevated Metro Stations (Skyline South x=-15, z=52 & Midtown North x=-110, z=-52)
  const metroSignTex = createSignPlaqueTexture(maxAnisotropy, '#083344', '#22d3ee', 'CITY METRO', 'RAPID TRANSIT [Y]');
  [
    [-15, 52],
    [-110, -52],
  ].forEach(([mx, mz]) => {
    const plat = new THREE.Mesh(new THREE.BoxGeometry(24, 0.5, 7.6), metroBeamMat);
    plat.position.set(mx, 9.4, mz);
    metroGroup.add(plat);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.3, 6.8),
      new THREE.MeshStandardMaterial({ color: 0x0e7490, metalness: 0.5, roughness: 0.35 }),
    );
    roof.position.set(mx, 13.4, mz);
    metroGroup.add(roof);

    const mSign = new THREE.Mesh(
      new THREE.BoxGeometry(8, 1.8, 0.3),
      new THREE.MeshStandardMaterial({ map: metroSignTex, emissive: 0xffffff, emissiveMap: metroSignTex, emissiveIntensity: 0.5 }),
    );
    mSign.position.set(mx, 14.3, mz + 3.5);
    metroGroup.add(mSign);
  });

  const metroCars = createMetroConsist();
  metroCars.forEach((mc) => worldGroup.add(mc));
  worldGroup.add(metroGroup);

  // Destructible Explosive Barrels
  const barrelSpots: Array<[number, number]> = [
    [-70, 22], [-70, 24], [-68, 23],
    [-92, -32], [-92, -30],
    [42, 74], [44, 74], [43, 76],
    [42, -35], [44, -35],
    [-198, 45], [-198, 47],
    [188, -28], [188, -26],
  ];
  for (const [tx, tz] of barrelSpots) {
    const ty = getGroundHeight(tx, tz);
    const barrel = createExplosiveBarrelModel();
    barrel.position.set(tx, ty, tz);
    worldGroup.add(barrel);
    explosiveTargets.push({ mesh: barrel, x: tx, y: ty, z: tz, alive: true, respawnTimer: 0 });
  }

  // 9. STREETLIGHTS & HIGHWAY LIGHTS
  const streetLampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e1,
    emissive: 0xffd27d,
    emissiveIntensity: 0.2,
    roughness: 0.2,
  });

  for (const rz of EW_ROADS_Z) {
    const maxX = rz === 90 || rz === 145 || rz === -145 ? 36 : 195;
    for (let lx = -215; lx <= maxX; lx += 38) {
      if (NS_ROADS_X.some((rx) => Math.abs(lx - rx) < 11) || Math.abs(lx - RAIL_CITY_X) < 9) {
        continue;
      }
      lampPositions.push({ x: lx, z: rz - 8.2 });
      lampPositions.push({ x: lx + 18, z: rz + 8.2 });
    }
  }

  for (let lz = -340; lz <= 355; lz += 44) {
    if (EW_ROADS_Z.some((rz) => Math.abs(lz - rz) < 14) || Math.abs(lz - 345) < 14) continue;
    lampPositions.push({ x: WEST_HIGHWAY_X - 12.2, z: lz });
    lampPositions.push({ x: WEST_HIGHWAY_X + 12.2, z: lz + 21 });
  }
  for (let lx = -205; lx <= 195; lx += 42) {
    lampPositions.push({ x: lx, z: SOUTH_HIGHWAY_Z - 11.2 });
    lampPositions.push({ x: lx + 20, z: SOUTH_HIGHWAY_Z + 11.2 });
  }
  for (let lx = -210; lx <= 290; lx += 48) {
    if (NS_ROADS_X.some((rx) => Math.abs(lx - rx) < 12)) continue;
    lampPositions.push({ x: lx, z: MILITARY_HIGHWAY_Z - 12.2 });
    lampPositions.push({ x: lx + 24, z: MILITARY_HIGHWAY_Z + 12.2 });
    lampPositions.push({ x: lx, z: MONUMENT_HIGHWAY_Z - 12.2 });
  }

  const poleGeo = new THREE.CylinderGeometry(0.11, 0.16, 7.2, 8);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });
  const bulbGeo = new THREE.BoxGeometry(0.85, 0.22, 0.42);

  const polesInst = new THREE.InstancedMesh(poleGeo, poleMat, lampPositions.length);
  const bulbsInst = new THREE.InstancedMesh(bulbGeo, streetLampBulbMat, lampPositions.length);

  lampPositions.forEach((lp, idx) => {
    const bY = getBridgeHeightAt(lp.x, lp.z);
    const baseY = bY !== null ? bY : Math.max(0.15, getGroundHeight(lp.x, lp.z));

    dummy.position.set(lp.x, baseY + 3.6, lp.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    polesInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(lp.x, baseY + 7.25, lp.z);
    dummy.updateMatrix();
    bulbsInst.setMatrixAt(idx, dummy.matrix);
  });

  polesInst.instanceMatrix.needsUpdate = true;
  bulbsInst.instanceMatrix.needsUpdate = true;
  polesInst.computeBoundingSphere();
  bulbsInst.computeBoundingSphere();
  worldGroup.add(polesInst, bulbsInst);

  // 10. TRAFFIC SIGNALS
  const signalCoords: Array<[number, number]> = [
    [-180, -90], [-120, -90], [-45, -90], [30, -90],
    [-180, 0], [-120, 0], [-45, 0], [30, 0],
    [-120, 90], [-45, 90], [30, 90],
  ];

  const sigPoleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.4 });
  const lensGeo = new THREE.SphereGeometry(0.22, 8, 8);

  for (const [sx, sz] of signalCoords) {
    const nsRed = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.1 });
    const nsYellow = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.1 });
    const nsGreen = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.8 });

    const ewRed = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.8 });
    const ewYellow = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.1 });
    const ewGreen = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.1 });

    const buildSignalBox = (
      px: number,
      pz: number,
      rMat: THREE.MeshStandardMaterial,
      yMat: THREE.MeshStandardMaterial,
      gMat: THREE.MeshStandardMaterial,
    ) => {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 5.6, 8), sigPoleMat);
      mast.position.set(px, 2.8, pz);
      worldGroup.add(mast);

      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.75, 0.62), sigPoleMat);
      housing.position.set(px, 5.1, pz);
      worldGroup.add(housing);

      const rBulb = new THREE.Mesh(lensGeo, rMat);
      rBulb.position.set(px, 5.58, pz);
      const yBulb = new THREE.Mesh(lensGeo, yMat);
      yBulb.position.set(px, 5.1, pz);
      const gBulb = new THREE.Mesh(lensGeo, gMat);
      gBulb.position.set(px, 4.62, pz);
      worldGroup.add(rBulb, yBulb, gBulb);
    };

    buildSignalBox(sx + 8.4, sz - 8.4, nsRed, nsYellow, nsGreen);
    buildSignalBox(sx - 8.4, sz + 8.4, ewRed, ewYellow, ewGreen);

    trafficLights.push({ x: sx, z: sz, nsRed, nsYellow, nsGreen, ewRed, ewYellow, ewGreen });
  }

  // 11. INSTANCED MULTI-TIER PINE FOREST & BOULEVARD TREES
  const treeCount = 480;
  const trunkGeo = new THREE.CylinderGeometry(0.24, 0.38, 2.5, 7);
  trunkGeo.translate(0, 1.25, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.92 });

  const crownGeo = new THREE.ConeGeometry(2.2, 5.2, 8);
  crownGeo.translate(0, 4.4, 0);
  const crownTopGeo = new THREE.ConeGeometry(1.55, 4.2, 8);
  crownTopGeo.translate(0, 7.1, 0);
  const crownMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86 });

  const trunksInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const crownsInst = new THREE.InstancedMesh(crownGeo, crownMat, treeCount);
  const crownTopInst = new THREE.InstancedMesh(crownTopGeo, crownMat, treeCount);
  crownsInst.castShadow = true;
  crownTopInst.castShadow = true;

  let placedTrees = 0;
  let attempt = 0;
  const pinePalette = [new THREE.Color(0x285437), new THREE.Color(0x356842), new THREE.Color(0x1f452d), new THREE.Color(0x3f7044)];

  while (placedTrees < treeCount && attempt < 5000) {
    attempt++;
    const tx = (Math.random() - 0.5) * 1240;
    const tz = (Math.random() - 0.5) * 960;

    if (tx >= -445 && tx <= -250 && tz >= -255 && tz <= 255) continue; // Keep Airport clear!
    if (
      tx >= MILITARY_BASE_BOUNDS.minX - 16 &&
      tx <= MILITARY_BASE_BOUNDS.maxX + 46 &&
      tz >= MILITARY_BASE_BOUNDS.minZ - 16 &&
      tz <= MILITARY_BASE_BOUNDS.maxZ + 16
    ) {
      continue; // Keep Fort Sandbox Military Base & East Gate highway clear!
    }
    if (tx > -245 && tx < 315 && tz > -315 && tz < -195) continue; // Keep North Monument Boulevard & Landmarks clear!
    if (tx > 205 && tx < 340 && tz > 195 && tz < 325) continue; // Keep Great Pyramid Desert Plaza clear!
    const rx = getRiverCenterX(tz);
    if (Math.abs(tx - rx) < RIVER_HALF_WIDTH + 10) continue;
    if (tx > -250 && tx < 45 && tz > -224 && tz < 224) continue;
    if (tx > 212 && tx < 306 && tz > -145 && tz < 145) continue;
    if (Math.abs(tx - WEST_HIGHWAY_X) < 18 && tz > -390 && tz < 390) continue;
    if (Math.abs(tx - 205) < 16 && tz > -325 && tz < 325) continue;
    if (Math.abs(tx - 295) < 16 && tz > -325 && tz < 325) continue;
    if (Math.abs(tz) < 16 || Math.abs(tz + 90) < 16 || Math.abs(tz - 208) < 18 || Math.abs(tz + 168) < 18) continue;
    if (Math.abs(tz - 290) < 18 || Math.abs(tz + 290) < 18) continue;
    if (Math.abs(tz - 172) < 11 || Math.abs(tz + 172) < 11) continue;
    if (Math.abs(tx - 238) < 12) continue;

    const ty = getGroundHeight(tx, tz);
    if (ty < 0.0 || ty > 27) continue;

    const s = 0.82 + Math.random() * 0.52;
    dummy.position.set(tx, ty - 0.15, tz);
    dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
    dummy.scale.set(s, s * (0.9 + Math.random() * 0.34), s);
    dummy.updateMatrix();

    trunksInst.setMatrixAt(placedTrees, dummy.matrix);
    crownsInst.setMatrixAt(placedTrees, dummy.matrix);
    crownTopInst.setMatrixAt(placedTrees, dummy.matrix);
    const col = pinePalette[placedTrees % pinePalette.length];
    crownsInst.setColorAt(placedTrees, col);
    crownTopInst.setColorAt(placedTrees, col);
    placedTrees++;
  }

  trunksInst.count = placedTrees;
  crownsInst.count = placedTrees;
  crownTopInst.count = placedTrees;
  trunksInst.instanceMatrix.needsUpdate = true;
  crownsInst.instanceMatrix.needsUpdate = true;
  crownTopInst.instanceMatrix.needsUpdate = true;
  if (crownsInst.instanceColor) crownsInst.instanceColor.needsUpdate = true;
  if (crownTopInst.instanceColor) crownTopInst.instanceColor.needsUpdate = true;
  trunksInst.computeBoundingSphere();
  crownsInst.computeBoundingSphere();
  crownTopInst.computeBoundingSphere();
  worldGroup.add(trunksInst, crownsInst, crownTopInst);

  // 12. MISSION CHECKPOINT BEACON
  const beaconMesh = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.22, 10, 32), ringMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.35;
  beaconMesh.add(baseRing);

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beamCyl = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.6, 26, 20, 1, true), beamMat);
  beamCyl.position.y = 13;
  beaconMesh.add(beamCyl);

  const diamond = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.1, 0),
    new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
  );
  diamond.position.y = 3.2;
  beaconMesh.add(diamond);
  worldGroup.add(beaconMesh);

  // 13. JAPAN-STYLE HANGING OCEAN METRO VIADUCT, 2 SKY STATIONS, OCEAN TRAIN & BOARDING PASSENGERS
  const hangingMetroGroup = new THREE.Group();
  const hBeamMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.32 });
  const hPierMat = new THREE.MeshStandardMaterial({ color: 0xc0392b, metalness: 0.45, roughness: 0.42 });
  const hmSamples = 220;
  const hmPts = hangingMetroCurve.getSpacedPoints(hmSamples);

  for (let i = 0; i < hmSamples; i++) {
    const p0 = hmPts[i];
    const p1 = hmPts[(i + 1) % hmSamples];
    const len = p0.distanceTo(p1);
    const mid = p0.clone().add(p1).multiplyScalar(0.5);

    const railBeam = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.95, len + 0.18), hBeamMat);
    railBeam.position.set(mid.x, mid.y, mid.z);
    railBeam.lookAt(p1.x, p1.y, p1.z);
    hangingMetroGroup.add(railBeam);

    // Inverted L-cantilever pylons holding the hanging rail beam cleanly under Golden Gate!
    if (i % 9 === 0 && Math.abs(p0.z) > 2.0) {
      const sideSign = p0.z >= 0 ? 1 : -1;
      const colZ = p0.z + sideSign * 2.4;
      const colH = HANGING_METRO_BEAM_Y + 13.5;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, colH, 8), hPierMat);
      col.position.set(p0.x, HANGING_METRO_BEAM_Y - colH / 2 + 0.6, colZ);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.7, 2.8), hBeamMat);
      arm.position.set(p0.x, HANGING_METRO_BEAM_Y + 0.35, p0.z + sideSign * 1.2);
      hangingMetroGroup.add(col, arm);
    }
  }

  // Build 2 Elevated Hanging Ocean Metro Terminals (City Sandbox Coast + New York Grand Terminal) with Glass Lifts!
  const oceanMetroSignTex = createSignPlaqueTexture(
    maxAnisotropy,
    '#0c4a6e',
    '#fde047',
    'HANGING OCEAN METRO',
    'CITY <-> NEW YORK [U]',
  );
  const oceanMetroPassengers: OceanMetroPassenger[] = [];
  const hmCoatColors = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0xec4899, 0x22d3ee];

  (
    [
      { key: 'city' as const, name: 'City Ocean Metro', x: HANGING_METRO_CITY_STN.x, zOffset: -18.5 },
      { key: 'nyc' as const, name: 'NYC Grand Metro', x: HANGING_METRO_NYC_STN.x, zOffset: -18.5 },
    ] as const
  ).forEach((stn) => {
    const platY = 11.8;
    const plat = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.65, 7.5),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.78 }),
    );
    plat.position.set(stn.x, platY, stn.zOffset);
    plat.receiveShadow = true;
    hangingMetroGroup.add(plat);

    // Connecting sky-walkway right up beside the hanging monorail cabin doors
    const catwalk = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.45, 8.8),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.75 }),
    );
    catwalk.position.set(stn.x, platY - 0.1, -11.2);
    hangingMetroGroup.add(catwalk);

    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(26, 0.35, 8.2),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.5, roughness: 0.35 }),
    );
    canopy.position.set(stn.x, platY + 5.2, stn.zOffset + 1.5);
    hangingMetroGroup.add(canopy);

    const stnSign = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 2.2, 0.32),
      new THREE.MeshStandardMaterial({
        map: oceanMetroSignTex,
        emissive: 0xffffff,
        emissiveMap: oceanMetroSignTex,
        emissiveIntensity: 0.6,
      }),
    );
    stnSign.position.set(stn.x, platY + 6.4, stn.zOffset - 2.6);
    stnSign.rotation.y = Math.PI;
    hangingMetroGroup.add(stnSign);

    // Exterior Panoramic Glass Sky Lift from ground up to Hanging Metro Platform!
    const stnLift = createBuildingGlassLift(14, maxAnisotropy, stn.name, 4.4, platY);
    stnLift.group.position.set(stn.x + 15.8, 0.08, stn.zOffset);
    stnLift.group.rotation.y = Math.PI;
    worldGroup.add(stnLift.group);
    lifts.push({
      id: `ocean-metro-lift-${stn.key}`,
      buildingName: stn.name,
      shaftX: stn.x + 15.8,
      shaftZ: stn.zOffset,
      baseY: 0.08,
      cabin: stnLift.liftCabin,
      floors: [0.25, platY],
      floorNames: ['Street', 'Sky Metro'],
      currentFloor: 0,
      currentY: 0.25,
      targetY: 0.25,
      speedMetersPerSec: 6.5,
      roofBounds: {
        minX: stn.x - 14,
        maxX: stn.x + 14,
        minZ: stn.zOffset - 3.6,
        maxZ: stn.zOffset + 3.6,
        y: platY + 0.35,
      },
    });

    // Spawn 6 Waiting/Boarding 3D Passengers on each Ocean Metro Station Platform!
    for (let p = 0; p < 6; p++) {
      const pg = new THREE.Group();
      const torso = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.72, 0.28),
        new THREE.MeshStandardMaterial({ color: hmCoatColors[(p + (stn.key === 'nyc' ? 2 : 0)) % hmCoatColors.length] }),
      );
      torso.position.y = 0.96;
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.17, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xf1c27d }),
      );
      head.position.y = 1.5;
      const legs = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.6, 0.24),
        new THREE.MeshStandardMaterial({ color: 0x1e293b }),
      );
      legs.position.y = 0.3;
      pg.add(torso, head, legs);

      const bx = stn.x - 9 + p * 3.6;
      const bz = -9.6;
      pg.position.set(bx, platY + 0.32, bz);
      hangingMetroGroup.add(pg);
      oceanMetroPassengers.push({
        mesh: pg,
        station: stn.key,
        baseX: bx,
        baseZ: bz,
        phase: p * 0.9,
      });
    }
  });

  const oceanMetroCars = createHangingMetroConsist();
  oceanMetroCars.forEach((mc) => hangingMetroGroup.add(mc));
  worldGroup.add(hangingMetroGroup);

  // Golden Gate Ocean Bullet Express Train
  const oceanTrainCars = createOceanExpressTrain(maxAnisotropy);
  oceanTrainCars.forEach((tc) => worldGroup.add(tc));

  // Suppress unused variable check for oceanTrainCurve if rail bed already visible on bridge
  void oceanTrainCurve;

  // 14. STATUE OF LIBERTY ISLAND IN THE OCEAN (x=1015, z=-145)
  const libertyBuilt = createStatueOfLiberty(maxAnisotropy);
  libertyBuilt.group.position.set(LANDMARK_LIBERTY_POS.x, 0.2, LANDMARK_LIBERTY_POS.z);
  worldGroup.add(libertyBuilt.group);
  for (const lc of libertyBuilt.localColliders) {
    colliders.push({
      minX: LANDMARK_LIBERTY_POS.x + lc.minX,
      maxX: LANDMARK_LIBERTY_POS.x + lc.maxX,
      minZ: LANDMARK_LIBERTY_POS.z + lc.minZ,
      maxZ: LANDMARK_LIBERTY_POS.z + lc.maxZ,
      minY: lc.minY,
      height: lc.height,
      tag: lc.tag,
    });
  }

  // 15. FULL NEW YORK CITY ACROSS THE OCEAN (x = 1220..1710, z = -260..260)
  const nycGroup = new THREE.Group();
  worldGroup.add(nycGroup);

  // NYC Manhattan Road Grid
  for (const rx of NYC_NS_ROADS_X) {
    addRoadStrip(nycGroup, rx, -270, rx, 270, roadTex, ROAD_WIDTH, false, 0.055);
  }
  for (const rz of NYC_EW_ROADS_Z) {
    addRoadStrip(nycGroup, 1245, rz, 1705, rz, roadTex, ROAD_WIDTH, true, 0.055);
  }
  // NYC Intersections & Zebra Crossings
  const nycSigCoords: Array<[number, number]> = [
    [1360, -120],
    [1360, 0],
    [1360, 120],
    [1460, 0],
    [1460, -120],
    [1260, 0],
  ];
  const nycSigSet = new Set(nycSigCoords.map(([x, z]) => `${x},${z}`));

  for (const rx of NYC_NS_ROADS_X) {
    for (const rz of NYC_EW_ROADS_Z) {
      const pad = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH + 0.6, ROAD_WIDTH + 0.6), intersectionMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(rx, 0.062, rz);
      pad.receiveShadow = true;
      nycGroup.add(pad);

      if (Math.abs(rz) <= 130 && rx >= 1260 && rx <= 1560) {
        const hasSig = nycSigSet.has(`${rx},${rz}`);
        const sigX = hasSig ? rx : undefined;
        const sigZ = hasSig ? rz : undefined;

        for (let s = -4.2; s <= 4.21; s += 1.68) {
          const bN = new THREE.Mesh(zebraStripeNSGeo, crosswalkMat);
          bN.rotation.x = -Math.PI / 2;
          bN.position.set(rx + s, 0.076, rz - 8.6);
          const bS = new THREE.Mesh(zebraStripeNSGeo, crosswalkMat);
          bS.rotation.x = -Math.PI / 2;
          bS.position.set(rx + s, 0.076, rz + 8.6);
          const bW = new THREE.Mesh(zebraStripeEWGeo, crosswalkMat);
          bW.rotation.x = -Math.PI / 2;
          bW.position.set(rx - 8.6, 0.076, rz + s);
          const bE = new THREE.Mesh(zebraStripeEWGeo, crosswalkMat);
          bE.rotation.x = -Math.PI / 2;
          bE.position.set(rx + 8.6, 0.076, rz + s);
          nycGroup.add(bN, bS, bW, bE);
        }

        crosswalkZones.push(
          { id: `nyc-cw-${rx}-${rz}-n`, x1: rx - 7, z1: rz - 8.6, x2: rx + 7, z2: rz - 8.6, axis: 'ew', signalX: sigX, signalZ: sigZ },
          { id: `nyc-cw-${rx}-${rz}-e`, x1: rx + 8.6, z1: rz + 7, x2: rx + 8.6, z2: rz - 7, axis: 'ns', signalX: sigX, signalZ: sigZ },
        );
      }
    }
  }

  for (const [sx, sz] of nycSigCoords) {
    const nsRed = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.1 });
    const nsYellow = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.1 });
    const nsGreen = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.8 });
    const ewRed = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.8 });
    const ewYellow = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.1 });
    const ewGreen = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.1 });

    [
      [sx + 8.4, sz - 8.4, nsRed, nsYellow, nsGreen],
      [sx - 8.4, sz + 8.4, ewRed, ewYellow, ewGreen],
    ].forEach(([pxRaw, pzRaw, rMat, yMat, gMat]) => {
      const px = pxRaw as number;
      const pz = pzRaw as number;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 5.6, 8), sigPoleMat);
      mast.position.set(px, 2.8, pz);
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.75, 0.62), sigPoleMat);
      housing.position.set(px, 5.1, pz);
      const rB = new THREE.Mesh(lensGeo, rMat as THREE.MeshStandardMaterial);
      rB.position.set(px, 5.58, pz);
      const yB = new THREE.Mesh(lensGeo, yMat as THREE.MeshStandardMaterial);
      yB.position.set(px, 5.1, pz);
      const gB = new THREE.Mesh(lensGeo, gMat as THREE.MeshStandardMaterial);
      gB.position.set(px, 4.62, pz);
      nycGroup.add(mast, housing, rB, yB, gB);
    });
    trafficLights.push({ x: sx, z: sz, nsRed, nsYellow, nsGreen, ewRed, ewYellow, ewGreen });
  }

  // NYC Iconic Landmarks: Freedom Tower (1 WTC) & Chrysler Art-Deco Spire Tower + Glass Sky Lifts!
  const freedomBuilt = createNycFreedomTower(buildingEmissiveMats, maxAnisotropy);
  freedomBuilt.group.position.set(NYC_FREEDOM_POS.x, 0.22, NYC_FREEDOM_POS.z);
  nycGroup.add(freedomBuilt.group);
  for (const lc of freedomBuilt.localColliders) {
    colliders.push({
      minX: NYC_FREEDOM_POS.x + lc.minX,
      maxX: NYC_FREEDOM_POS.x + lc.maxX,
      minZ: NYC_FREEDOM_POS.z + lc.minZ,
      maxZ: NYC_FREEDOM_POS.z + lc.maxZ,
      height: lc.height,
      tag: lc.tag,
    });
  }
  const freedomLift = createBuildingGlassLift(134, maxAnisotropy, 'FREEDOM TOWER LIFT', 5.2, 130);
  freedomLift.group.position.set(NYC_FREEDOM_POS.x + 17.5, 0.22, NYC_FREEDOM_POS.z);
  nycGroup.add(freedomLift.group);
  lifts.push({
    id: 'nyc-freedom-lift',
    buildingName: 'One World Trade NYC',
    shaftX: NYC_FREEDOM_POS.x + 17.5,
    shaftZ: NYC_FREEDOM_POS.z,
    baseY: 0.22,
    cabin: freedomLift.liftCabin,
    floors: [0.25, 65, 130],
    floorNames: ['Lobby', 'Sky 65m', 'Observatory'],
    currentFloor: 0,
    currentY: 0.25,
    targetY: 0.25,
    speedMetersPerSec: 12.5,
    roofBounds: {
      minX: NYC_FREEDOM_POS.x - 10,
      maxX: NYC_FREEDOM_POS.x + 14,
      minZ: NYC_FREEDOM_POS.z - 10,
      maxZ: NYC_FREEDOM_POS.z + 10,
      y: 130.3,
    },
  });

  const chryslerBuilt = createNycChryslerTower(buildingEmissiveMats, maxAnisotropy);
  chryslerBuilt.group.position.set(NYC_CHRYSLER_POS.x, 0.22, NYC_CHRYSLER_POS.z);
  nycGroup.add(chryslerBuilt.group);
  for (const lc of chryslerBuilt.localColliders) {
    colliders.push({
      minX: NYC_CHRYSLER_POS.x + lc.minX,
      maxX: NYC_CHRYSLER_POS.x + lc.maxX,
      minZ: NYC_CHRYSLER_POS.z + lc.minZ,
      maxZ: NYC_CHRYSLER_POS.z + lc.maxZ,
      height: lc.height,
      tag: lc.tag,
    });
  }

  // NYC Times Square Giant Neon Broadway Billboards around (1360, 0)
  [
    { x: NYC_TIMES_SQ_POS.x + 14, z: -18, rotY: -Math.PI / 4 },
    { x: NYC_TIMES_SQ_POS.x + 14, z: 18, rotY: (-3 * Math.PI) / 4 },
    { x: NYC_TIMES_SQ_POS.x - 14, z: -18, rotY: Math.PI / 4 },
  ].forEach((ts) => {
    const bb = createRoadVideoBillboard(nycBillboardMat, false);
    bb.position.set(ts.x, 0.22, ts.z);
    bb.rotation.y = ts.rotY;
    nycGroup.add(bb);
  });

  // Manhattan Luxury Motors Plaza Signage (at NYC_LUXURY_PLAZA_POS = 1310, 58)
  const luxSignTex = createSignPlaqueTexture(
    maxAnisotropy,
    '#090d14',
    '#facc15',
    'MANHATTAN LUXURY MOTORS',
    'BUGATTI · ROLLS-ROYCE · McLAREN [E]',
  );
  const luxPlazaPad = new THREE.Mesh(
    new THREE.BoxGeometry(52, 0.26, 42),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.3 }),
  );
  luxPlazaPad.position.set(NYC_LUXURY_PLAZA_POS.x, 0.14, NYC_LUXURY_PLAZA_POS.z);
  luxPlazaPad.receiveShadow = true;
  const luxArch = new THREE.Mesh(
    new THREE.BoxGeometry(20, 3.2, 0.4),
    new THREE.MeshStandardMaterial({ map: luxSignTex, emissive: 0xffffff, emissiveMap: luxSignTex, emissiveIntensity: 0.65 }),
  );
  luxArch.position.set(NYC_LUXURY_PLAZA_POS.x, 7.2, NYC_LUXURY_PLAZA_POS.z - 22);
  luxArch.rotation.y = Math.PI;
  nycGroup.add(luxPlazaPad, luxArch);

  // NYC Skyline Skyscrapers & Central Park Green Lawn + Boating Pond
  let nycTowerIdx = 0;
  for (const nb of NYC_BLOCKS) {
    const bw = nb.maxX - nb.minX;
    const bd = nb.maxZ - nb.minZ;
    const cx = (nb.minX + nb.maxX) / 2;
    const cz = (nb.minZ + nb.maxZ) / 2;

    if (nb.zone === 'centralPark') {
      const lawn = new THREE.Mesh(
        new THREE.BoxGeometry(bw + 4, 0.24, bd + 4),
        new THREE.MeshStandardMaterial({ color: 0x3f7044, roughness: 0.9 }),
      );
      lawn.position.set(cx, 0.12, cz);
      lawn.receiveShadow = true;
      const lake = new THREE.Mesh(
        new THREE.CylinderGeometry(28, 28, 0.12, 24),
        new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.12, clearcoat: 0.8 }),
      );
      lake.scale.set(1.8, 1, 0.9);
      lake.position.set(cx, 0.21, cz);
      nycGroup.add(lawn, lake);

      // Park perimeter trees
      for (let tx = NYC_CENTRAL_PARK.minX + 10; tx <= NYC_CENTRAL_PARK.maxX - 10; tx += 18) {
        [-96, -24].forEach((tz) => {
          const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.4, 2.4, 6), trunkMat);
          tr.position.set(tx, 1.3, tz);
          const cr = new THREE.Mesh(new THREE.ConeGeometry(2.4, 5.8, 8), new THREE.MeshStandardMaterial({ color: 0x2f633d, roughness: 0.85 }));
          cr.position.set(tx, 4.8, tz);
          nycGroup.add(tr, cr);
        });
      }
      continue;
    }

    const pad = new THREE.Mesh(new THREE.BoxGeometry(bw + 4.2, 0.22, bd + 4.2), sidewalkMat);
    pad.position.set(cx, 0.11, cz);
    pad.receiveShadow = true;
    nycGroup.add(pad);

    // Skip blocks occupied by Freedom Tower, Chrysler Tower, or Luxury Motors Plaza
    if (
      (nb.minX === 1274 && nb.minZ === -106) ||
      (nb.minX === 1374 && nb.minZ === 14) ||
      (nb.minX === 1274 && nb.minZ === 14)
    ) {
      continue;
    }

    const cols = 2;
    const rows = 2;
    const cellW = (bw - 4) / cols;
    const cellD = (bd - 4) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const bx = nb.minX + 2 + cellW * (c + 0.5);
        const bz = nb.minZ + 2 + cellD * (r + 0.5);
        const w = Math.min(cellW - 3.6, 22);
        const d = Math.min(cellD - 3.6, 24);
        const h =
          nb.zone === 'timesSq' || nb.zone === 'financial'
            ? 62 + ((Math.abs(Math.sin(bx * 0.21 + bz * 0.17)) * 52) | 0)
            : 36 + ((Math.abs(Math.cos(bx * 0.31 - bz * 0.23)) * 38) | 0);
        const style: 'glass' | 'concrete' = (r + c) % 2 === 0 ? 'glass' : 'concrete';
        const accent = glassAccents[Math.abs(Math.round(bx + bz)) % glassAccents.length];

        const bMesh = createBuildingModel(w, d, h, style, accent, buildingEmissiveMats, maxAnisotropy);
        bMesh.position.set(bx, 0.22, bz);
        nycGroup.add(bMesh);
        colliders.push({ minX: bx - w / 2, maxX: bx + w / 2, minZ: bz - d / 2, maxZ: bz + d / 2, height: h, tag: 'nyc-bldg' });

        if (r === 0 && c === 0 && h >= 68) {
          nycTowerIdx++;
          const liftName = `Manhattan #${nycTowerIdx}`;
          const bLift = createBuildingGlassLift(h, maxAnisotropy, liftName, 4.2);
          bLift.group.position.set(bx + w / 2 + 2.1, 0.22, bz);
          nycGroup.add(bLift.group);
          lifts.push({
            id: `nyc-lift-${nycTowerIdx}`,
            buildingName: liftName,
            shaftX: bx + w / 2 + 2.1,
            shaftZ: bz,
            baseY: 0.22,
            cabin: bLift.liftCabin,
            floors: [0.25, Math.round(h * 0.5), h],
            floorNames: ['Lobby', `Mid ${Math.round(h * 0.5)}m`, `Roof ${h}m`],
            currentFloor: 0,
            currentY: 0.25,
            targetY: 0.25,
            speedMetersPerSec: 9.5,
            roofBounds: { minX: bx - w / 2, maxX: bx + w / 2, minZ: bz - d / 2, maxZ: bz + d / 2, y: h + 0.24 },
          });
        }
      }
    }
  }

  // NYC Streetlights (Instanced)
  const nycLampPositions: Array<{ x: number; z: number }> = [];
  for (const rz of NYC_EW_ROADS_Z) {
    for (let lx = 1275; lx <= 1685; lx += 44) {
      if (NYC_NS_ROADS_X.some((rx) => Math.abs(lx - rx) < 12)) continue;
      nycLampPositions.push({ x: lx, z: rz - 8.2 });
    }
  }
  if (nycLampPositions.length > 0) {
    const nycPoles = new THREE.InstancedMesh(poleGeo, poleMat, nycLampPositions.length);
    const nycBulbs = new THREE.InstancedMesh(bulbGeo, streetLampBulbMat, nycLampPositions.length);
    nycLampPositions.forEach((lp, idx) => {
      dummy.position.set(lp.x, 3.8, lp.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      nycPoles.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(lp.x, 7.45, lp.z);
      dummy.updateMatrix();
      nycBulbs.setMatrixAt(idx, dummy.matrix);
      lampPositions.push(lp);
    });
    nycPoles.instanceMatrix.needsUpdate = true;
    nycBulbs.instanceMatrix.needsUpdate = true;
    nycPoles.computeBoundingSphere();
    nycBulbs.computeBoundingSphere();
    nycGroup.add(nycPoles, nycBulbs);
  }

  return {
    colliders,
    garageDoorCollider,
    garageShutter,
    garageKeypadMat,
    bankVaultDoorPivot,
    bankCashPallets,
    bankAlarmMat,
    militaryRadar,
    lifts,
    videoTextureUpdate,
    passengerJet,
    jetStrobeMat,
    boardingPassengers,
    atcRadar,
    metroCars,
    oceanMetroCars,
    oceanTrainCars,
    oceanMetroPassengers,
    oceanCreatures,
    buildingEmissiveMats,
    streetLampBulbMat,
    trafficLights,
    crossingGates,
    crosswalkZones,
    speedRadarSpots,
    explosiveTargets,
    waterUniforms,
    beaconMesh,
    lampPositions,
    starsPoints,
  };
}
