import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SoundEngine } from './audio';
import {
  createFighterJetRig,
  createHumanoidAgentRig,
  createMilitaryTankRig,
  createPlayerCharacter,
  createPoliceCarRig,
  createRpgRocketModel,
  createSupercar,
  createTrafficVehicle,
  createTrainConsist,
  FighterJetRig,
  HumanoidAgentRig,
  MilitaryTankRig,
  PlayerCarRig,
  PlayerCharacterRig,
  PoliceCarRig,
  TrafficVehicleKind,
  TrainConsist,
} from './models';
import { createContactShadowTexture } from './textures';
import {
  CameraMode,
  CAR_PAINTS,
  CHARACTER_STYLES,
  CharacterStyle,
  DriveMode,
  GamePhase,
  GameSettings,
  HudSnapshot,
  NearbyInteraction,
  TimeOfDay,
  WeaponType,
} from './types';
import { buildOpenWorld, BuiltWorld, CrosswalkZone, WorldLift } from './worldBuilder';
import {
  AIRPORT_RUNWAY_X,
  BANK_POS,
  BANK_TOTAL_CASH,
  BANK_VAULT_DOOR_POS,
  BANK_VAULT_LOOT_POS,
  createHangingMetroCurve,
  createMetroCurve,
  createOceanTrainCurve,
  createRailwayCurve,
  FOOD_SHOPS,
  GARAGE_PIN_CODE,
  getBridgeHeightAt,
  getDrivableHeight,
  getGroundHeight,
  getRiverCenterX,
  GOLDEN_GATE_MAX_X,
  GOLDEN_GATE_MIN_X,
  HANGING_METRO_CITY_STN,
  HANGING_METRO_NYC_STN,
  HOME_APARTMENT_POS,
  HOME_GARAGE_POS,
  LANDMARK_LIBERTY_POS,
  LANE_OFFSET,
  MILITARY_BASE_BOUNDS,
  MILITARY_BASE_CENTER,
  MILITARY_HIGHWAY_Z,
  MISSION_BEACONS,
  MONUMENT_HIGHWAY_Z,
  NORTH_HIGHWAY_Z,
  NYC_CENTRAL_PARK,
  NYC_LUXURY_PLAZA_POS,
  NYC_TIMES_SQ_POS,
  OCEAN_MAX_X,
  OCEAN_MIN_X,
  PLAYABLE_LIMIT,
  RAIL_CITY_X,
  RIVER_HALF_WIDTH,
  SOUTH_HIGHWAY_Z,
  TUNNEL_X,
  TUNNEL_Z_MAX,
  TUNNEL_Z_MIN,
  WATER_LEVEL,
  WEST_HIGHWAY_X,
} from './worldConfig';

const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _camDesired = new THREE.Vector3();
const _muzzleWorld = new THREE.Vector3();
const _skyTmp = new THREE.Color();
const _fogTmp = new THREE.Color();
const _sunColTmp = new THREE.Color();
const _hemiSkyTmp = new THREE.Color();
const _hemiGndTmp = new THREE.Color();

interface TrafficRoutePoint {
  x: number;
  z: number;
}

interface TrafficAgent {
  mesh: THREE.Group;
  wheels: THREE.Mesh[];
  headlightMat: THREE.MeshStandardMaterial;
  route: TrafficRoutePoint[];
  segIndex: number;
  segProgress: number;
  speed: number;
  maxSpeed: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  stunTimer: number;
  spinVel: number;
  knockVx: number;
  knockVz: number;
}

interface PlayerCarState {
  rig: PlayerCarRig;
  x: number;
  y: number;
  z: number;
  yaw: number;
  speed: number;
  driftSlip: number;
  steerAngle: number;
}

interface MilitaryTankState {
  rig: MilitaryTankRig;
  x: number;
  y: number;
  z: number;
  yaw: number;
  turretYaw: number;
  speed: number;
}

interface FighterJetState {
  rig: FighterJetRig;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  roll: number;
  speed: number;
}

interface HumanoidNpcAgent {
  rig: HumanoidAgentRig;
  role: 'civilian' | 'police' | 'security' | 'military';
  x: number;
  y: number;
  z: number;
  homeX: number;
  homeZ: number;
  yaw: number;
  walkPhase: number;
  hp: number;
  alive: boolean;
  respawnTimer: number;
  fireCooldown: number;
  patrolRadius: number;
  targetOffsetX: number;
  targetOffsetZ: number;
  wanderTimer: number;
  crosswalk?: CrosswalkZone;
  crossState?: 'waitStart' | 'crossingToEnd' | 'waitEnd' | 'crossingToStart';
  crossWaitTimer?: number;
  crossProgress?: number;
  isCrossing?: boolean;
}

interface PoliceCarAgent {
  rig: PoliceCarRig;
  x: number;
  y: number;
  z: number;
  yaw: number;
  speed: number;
  homeX: number;
  homeZ: number;
}

interface EnemyBulletUnit {
  mesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  damage: number;
}

interface ParticleUnit {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  grow: number;
}

interface ProjectileUnit {
  mesh: THREE.Group | THREE.Mesh;
  kind: 'rpg' | 'shell' | 'blaster' | 'bullet';
  damage: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
}

interface ExplosionFlash {
  fireball: THREE.Mesh;
  ring: THREE.Mesh;
  life: number;
  maxLife: number;
}

const ATMOSPHERE_PRESETS = {
  morning: {
    sky: new THREE.Color(0xfbbf89),
    fog: new THREE.Color(0xf6cba2),
    sunColor: new THREE.Color(0xffe0b2),
    sunIntensity: 1.95,
    sunPos: new THREE.Vector3(160, 52, -70),
    hemiSky: new THREE.Color(0xfde68a),
    hemiGround: new THREE.Color(0x52614b),
    hemiIntensity: 0.85,
    buildingEmissive: 0.25,
    lampEmissive: 0.55,
    poolLightIntensity: 4.0,
    starOpacity: 0.08,
  },
  day: {
    sky: new THREE.Color(0x8bc8f2),
    fog: new THREE.Color(0xaad6f5),
    sunColor: new THREE.Color(0xfff4d6),
    sunIntensity: 2.3,
    sunPos: new THREE.Vector3(110, 155, 85),
    hemiSky: new THREE.Color(0x9bd6ff),
    hemiGround: new THREE.Color(0x4a5d42),
    hemiIntensity: 0.9,
    buildingEmissive: 0.08,
    lampEmissive: 0.15,
    poolLightIntensity: 0.0,
    starOpacity: 0.0,
  },
  dusk: {
    sky: new THREE.Color(0xd97652),
    fog: new THREE.Color(0xc96c5a),
    sunColor: new THREE.Color(0xff9b54),
    sunIntensity: 1.75,
    sunPos: new THREE.Vector3(-150, 42, 65),
    hemiSky: new THREE.Color(0xff9e7d),
    hemiGround: new THREE.Color(0x30293d),
    hemiIntensity: 0.72,
    buildingEmissive: 0.95,
    lampEmissive: 2.0,
    poolLightIntensity: 14,
    starOpacity: 0.28,
  },
  night: {
    sky: new THREE.Color(0x091124),
    fog: new THREE.Color(0x0c162d),
    sunColor: new THREE.Color(0x8cb4ff),
    sunIntensity: 0.58,
    sunPos: new THREE.Vector3(-85, 115, -75),
    hemiSky: new THREE.Color(0x284273),
    hemiGround: new THREE.Color(0x10141f),
    hemiIntensity: 0.48,
    buildingEmissive: 1.65,
    lampEmissive: 3.1,
    poolLightIntensity: 26,
    starOpacity: 0.92,
  },
};

const GARAGE_KEYPAD_X = HOME_GARAGE_POS.x - 8.4; // 5.6
const GARAGE_KEYPAD_Z = HOME_GARAGE_POS.z + 6.4; // -35.6

export class OpenWorldSimulation {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;

  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private world: BuiltWorld;

  private railwayCurve: THREE.CatmullRomCurve3;
  private railLength: number;
  private train: TrainConsist;
  private trainDistance = 60;
  private trainSpeed = 19.5;
  private trainYaw = 0;

  private metroCurve: THREE.CatmullRomCurve3;
  private metroLength: number;
  private metroDistance = 20;
  private metroSpeed = 22;
  private metroYaw = 0;
  private metroStationPause = 0;

  private hangingMetroCurve: THREE.CatmullRomCurve3;
  private hangingMetroLength: number;
  private oceanMetroDistance = 35;
  private oceanMetroSpeed = 28;
  private oceanMetroYaw = 0;
  private oceanMetroPause = 0;
  private oceanMetroStopLock = 0;

  private oceanTrainCurve: THREE.CatmullRomCurve3;
  private oceanTrainLength: number;
  private oceanTrainDistance = 20;
  private oceanTrainSpeed = 32;
  private oceanTrainYaw = 0;

  private flightCruiseCurve: THREE.CatmullRomCurve3;
  private flightClock = 0;
  private planeX = -327;
  private planeY = 0;
  private planeZ = -4;
  private planeYaw = 0;
  private flightStatus = 'Boarding at Gate A1';

  private character: PlayerCharacterRig;
  private characterStyle: CharacterStyle = 'maverick';
  private charX = -10.5;
  private charY = 0.22;
  private charZ = -26.5;
  private charYaw = 0;
  private charSpeed = 0;
  private charVy = 0;
  private charGrounded = true;
  private walkAnimTime = 0;

  private contactShadowTex!: THREE.Texture;
  private cars: PlayerCarState[] = [];
  private activeCarIndex = 3; // Street GT outside driveway as quick car, plus 3 in garage!
  private tanks: MilitaryTankState[] = [];
  private activeTankIndex = 0;
  private jets: FighterJetState[] = [];
  private activeJetIndex = 0;
  private jetPitchInput = 0;
  private npcs: HumanoidNpcAgent[] = [];
  private policeCars: PoliceCarAgent[] = [];
  private enemyBullets: EnemyBulletUnit[] = [];
  private sound = new SoundEngine();

  private activeLiftId = 'home-lift';
  private lastVideoUpdate = 0;
  private garageUnlocked = false;
  private garageDoorOpen = false;
  private garageManualHold = false;
  private garageShutterY = 2.2;
  private nearbyInteraction: NearbyInteraction = null;

  private nitro = 100;
  private health = 100;
  private maxHealth = 100;
  private money = 5000;
  private wantedStars = 0;
  private wantedDecayTimer = 0;
  private sirenTimer = 0;
  private bankVaultOpen = false;
  private bankVaultAngle = 0;
  private bankLootRemaining = BANK_TOTAL_CASH;
  private inMilitaryBase = false;
  private bankHeistAlert = false;

  private headlightsOn = true;
  private score = 0;
  private beaconsCollected = 0;
  private activeBeaconIdx = 0;

  private driveMode: DriveMode = 'foot';
  private weaponType: WeaponType = 'rpg';
  private ownedWeapons = new Set<WeaponType>(['pistol', 'rpg', 'blaster']);
  private rpgAmmo = 24;
  private rpgCooldown = 0;
  private blasterCooldown = 0;
  private gunCooldown = 0;
  private projectiles: ProjectileUnit[] = [];
  private explosions: ExplosionFlash[] = [];

  private phase: GamePhase = 'loading';
  private timeOfDay: TimeOfDay = 'auto';
  private cycleClockSeconds = 185; // Start in crisp Morning / Golden Daylight
  private fullCycleSeconds = 600; // 10 minutes full cycle
  private cameraMode: CameraMode = 'chase';
  private cameraSensitivity = 1.0;

  private heldKeys = new Set<string>();
  private touchControls = { throttle: 0, brake: 0, steer: 0, nitro: false, drift: false };
  private joystickControls = { steer: 0, throttle: 0 };

  private orbitYawOffset = 0;
  private orbitPitchOffset = 0;
  private isDraggingCamera = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragLastX = 0;
  private dragLastY = 0;
  private dragMoved = false;

  private trafficAgents: TrafficAgent[] = [];
  private streetPoolLights: THREE.PointLight[] = [];
  private particles: ParticleUnit[] = [];
  private particleCursor = 0;

  private hitstopTimer = 0;
  private shakeIntensity = 0;
  private trafficClock = 0;
  private speedLimitKmh = 60;
  private roadZoneLabel = 'CITY AVE';
  private trafficSignalAhead: 'green' | 'yellow' | 'red' | null = null;
  private trafficFineCooldown = 0;
  private safeDriverCooldown = 0;
  private elapsed = 0;
  private toastMessage: string | null = null;
  private toastTimer = 0;
  private lastHudEmit = 0;
  private onHudUpdate: (snap: HudSnapshot) => void;
  private onOpenGarageKeypad?: () => void;

  private frameId = 0;
  private lastTickTime = performance.now();
  private disposed = false;

  private currentSky = new THREE.Color().copy(ATMOSPHERE_PRESETS.dusk.sky);
  private currentFog = new THREE.Color().copy(ATMOSPHERE_PRESETS.dusk.fog);

  constructor(
    container: HTMLElement,
    onHudUpdate: (snap: HudSnapshot) => void,
    onOpenGarageKeypad?: () => void,
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.onOpenGarageKeypad = onOpenGarageKeypad;

    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight,
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.touchAction = 'none';
    container.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = this.currentSky;
    this.scene.fog = new THREE.FogExp2(this.currentFog.getHex(), 0.00085);

    const aspect =
      (container.clientWidth || window.innerWidth) /
      (container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(62, aspect, 0.3, 2600);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.hemiLight = new THREE.HemisphereLight(0xff9e7d, 0x30293d, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xff9b54, 1.75);
    this.sunLight.position.set(-150, 42, 65);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 420;
    const d = 128;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.railwayCurve = createRailwayCurve();
    this.railLength = this.railwayCurve.getLength();
    this.metroCurve = createMetroCurve();
    this.metroLength = this.metroCurve.getLength();
    this.hangingMetroCurve = createHangingMetroCurve();
    this.hangingMetroLength = this.hangingMetroCurve.getLength();
    this.oceanTrainCurve = createOceanTrainCurve();
    this.oceanTrainLength = this.oceanTrainCurve.getLength();

    // Smooth Airborne Cruise Loop starting right from Runway North takeoff (-362, 32, -175) back to Final Approach (-362, 36, -265)
    this.flightCruiseCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(AIRPORT_RUNWAY_X, 32, -175),
        new THREE.Vector3(-250, 74, -225),
        new THREE.Vector3(-40, 92, -160),
        new THREE.Vector3(140, 96, -25),
        new THREE.Vector3(120, 92, 145),
        new THREE.Vector3(-110, 82, 205),
        new THREE.Vector3(-310, 56, 175),
        new THREE.Vector3(-410, 44, -60),
        new THREE.Vector3(AIRPORT_RUNWAY_X, 36, -265),
      ],
      false,
      'catmullrom',
      0.35,
    );

    this.world = buildOpenWorld(
      this.scene,
      this.railwayCurve,
      this.metroCurve,
      this.hangingMetroCurve,
      this.oceanTrainCurve,
      maxAniso,
      this.isSoftwareGl,
    );

    this.train = createTrainConsist(maxAniso, this.isSoftwareGl);
    this.train.cars.forEach((c) => this.scene.add(c.group));

    // Walkable Player Character spawned outside Home Apartment & Garage
    this.character = createPlayerCharacter(this.characterStyle);
    this.character.setWeapon(this.weaponType);
    this.character.root.position.set(this.charX, this.charY, this.charZ);
    this.scene.add(this.character.root);

    const contactTex = createContactShadowTexture();
    this.contactShadowTex = contactTex;
    this.spawnSupercarFleet(contactTex);
    this.spawnMilitaryTanks(contactTex);
    this.spawnFighterJets();
    this.spawnPoliceFleet(contactTex);
    this.spawnNpcs();
    this.spawnTrafficFleet(contactTex);
    this.initPooledStreetLights();
    this.initParticlePool();
    this.positionActiveBeacon();
    this.updateTrainAlongCurve(0);
    this.updateMetroAlongCurve(0);
    this.updateHangingOceanMetro(0);
    this.updateOceanTrain(0);
    this.updateOceanCreatures(0);
    this.updateAirportCycle(0);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.startLoop();
  }

  private spawnSupercarFleet(contactTex: THREE.Texture): void {
    const specs: Array<{
      id: string;
      name: string;
      kind: 'lamborghini' | 'ferrari' | 'hypercar' | 'sport';
      hex: number;
      x: number;
      z: number;
      yaw: number;
    }> = [
      {
        id: 'lambo',
        name: 'Lamborghini Aventador',
        kind: 'lamborghini',
        hex: 0xf5b700,
        x: HOME_GARAGE_POS.x - 4.8,
        z: HOME_GARAGE_POS.z,
        yaw: Math.PI,
      },
      {
        id: 'ferrari',
        name: 'Ferrari SF90 Stradale',
        kind: 'ferrari',
        hex: 0xd91c24,
        x: HOME_GARAGE_POS.x,
        z: HOME_GARAGE_POS.z,
        yaw: Math.PI,
      },
      {
        id: 'hyper',
        name: 'Apex Hypercar GT',
        kind: 'hypercar',
        hex: 0x1d6ff2,
        x: HOME_GARAGE_POS.x + 4.8,
        z: HOME_GARAGE_POS.z,
        yaw: Math.PI,
      },
      {
        id: 'sport',
        name: 'Mantis Street Coupe',
        kind: 'sport',
        hex: 0x22c55e,
        x: HOME_APARTMENT_POS.x - 4,
        z: HOME_APARTMENT_POS.z + 18,
        yaw: -Math.PI / 2,
      },
      {
        id: 'nyc-bugatti',
        name: 'Bugatti Chiron NYC',
        kind: 'hypercar',
        hex: 0x0ea5e9,
        x: NYC_LUXURY_PLAZA_POS.x - 10,
        z: NYC_LUXURY_PLAZA_POS.z - 6,
        yaw: Math.PI,
      },
      {
        id: 'nyc-rolls',
        name: 'Manhattan Gold Phantom',
        kind: 'sport',
        hex: 0xf5b700,
        x: NYC_LUXURY_PLAZA_POS.x,
        z: NYC_LUXURY_PLAZA_POS.z - 6,
        yaw: Math.PI,
      },
      {
        id: 'nyc-ferrari',
        name: 'Ferrari LaFerrari NYC',
        kind: 'ferrari',
        hex: 0xd91c24,
        x: NYC_LUXURY_PLAZA_POS.x + 10,
        z: NYC_LUXURY_PLAZA_POS.z - 6,
        yaw: Math.PI,
      },
    ];

    for (const sp of specs) {
      const rig = createSupercar(sp.id, sp.name, sp.kind, sp.hex, contactTex, this.isSoftwareGl, true);
      const y = getDrivableHeight(sp.x, sp.z);
      rig.root.position.set(sp.x, y, sp.z);
      rig.root.rotation.y = sp.yaw;
      rig.headlightLeft.intensity = 0;
      rig.headlightRight.intensity = 0;
      this.scene.add(rig.root);
      this.cars.push({
        rig,
        x: sp.x,
        y,
        z: sp.z,
        yaw: sp.yaw,
        speed: 0,
        driftSlip: 0,
        steerAngle: 0,
      });
    }
  }

  private get activeCar(): PlayerCarState {
    return this.cars[this.activeCarIndex] || this.cars[0];
  }

  private get activeTank(): MilitaryTankState {
    return this.tanks[this.activeTankIndex] || this.tanks[0];
  }

  private get activeJet(): FighterJetState {
    return this.jets[this.activeJetIndex] || this.jets[0];
  }

  private spawnMilitaryTanks(contactTex: THREE.Texture): void {
    const spots = [
      { id: 'tank-base-1', name: 'M1A2 Abrams Tank', x: -340, z: 325, yaw: Math.PI / 2 },
      { id: 'tank-base-2', name: 'Armored Rhino Tank', x: -310, z: 378, yaw: 0 },
      { id: 'tank-gate-3', name: 'Highway Patrol Tank', x: -258, z: 328, yaw: -Math.PI / 2 },
    ];
    for (const s of spots) {
      const rig = createMilitaryTankRig(s.id, s.name, contactTex);
      const y = getDrivableHeight(s.x, s.z);
      rig.root.position.set(s.x, y, s.z);
      rig.root.rotation.y = s.yaw;
      this.scene.add(rig.root);
      this.tanks.push({ rig, x: s.x, y, z: s.z, yaw: s.yaw, turretYaw: s.yaw, speed: 0 });
    }
  }

  private spawnFighterJets(): void {
    const spots = [
      { id: 'jet-mil-1', name: 'F-22 Raptor Jet', x: -432, z: 318, yaw: -Math.PI / 2 },
      { id: 'jet-mil-2', name: 'Sukhoi Strike Jet', x: -432, z: 385, yaw: -Math.PI / 2 },
      { id: 'jet-mil-3', name: 'Apex Stealth Fighter', x: -362, z: 405, yaw: 0 },
      { id: 'jet-ap-4', name: 'Airport Interceptor Jet', x: -325, z: 118, yaw: 0 },
    ];
    for (const s of spots) {
      const rig = createFighterJetRig(s.id, s.name, this.isSoftwareGl);
      const y = getDrivableHeight(s.x, s.z);
      rig.root.position.set(s.x, y, s.z);
      rig.root.rotation.y = s.yaw;
      this.scene.add(rig.root);
      this.jets.push({ rig, x: s.x, y, z: s.z, yaw: s.yaw, pitch: 0, roll: 0, speed: 0 });
    }
  }

  private spawnPoliceFleet(contactTex: THREE.Texture): void {
    const spots = [
      { x: -120, z: 0 },
      { x: -45, z: 82 },
      { x: 30, z: -90 },
      { x: 1360, z: 0 },
      { x: 1460, z: -120 },
    ];
    for (const s of spots) {
      const rig = createPoliceCarRig(contactTex);
      const y = getDrivableHeight(s.x, s.z);
      rig.group.position.set(s.x, y, s.z);
      this.scene.add(rig.group);
      this.policeCars.push({
        rig,
        x: s.x,
        y,
        z: s.z,
        yaw: 0,
        speed: 0,
        homeX: s.x,
        homeZ: s.z,
      });
    }
  }

  private spawnNpcs(): void {
    const coatHexes = [0x3b82f6, 0xef4444, 0xf59e0b, 0x10b981, 0x8b5cf6, 0xec4899, 0x06b6d4];
    const addNpc = (
      role: HumanoidNpcAgent['role'],
      x: number,
      z: number,
      patrolRadius: number,
      coatIdx = 0,
    ) => {
      const rig = createHumanoidAgentRig(role, coatHexes[coatIdx % coatHexes.length]);
      const y = getDrivableHeight(x, z);
      rig.root.position.set(x, y, z);
      this.scene.add(rig.root);
      this.npcs.push({
        rig,
        role,
        x,
        y,
        z,
        homeX: x,
        homeZ: z,
        yaw: Math.random() * Math.PI * 2,
        walkPhase: Math.random() * 10,
        hp: role === 'civilian' ? 40 : role === 'military' ? 110 : 80,
        alive: true,
        respawnTimer: 0,
        fireCooldown: 0.8 + Math.random() * 1.2,
        patrolRadius,
        targetOffsetX: (Math.random() - 0.5) * patrolRadius,
        targetOffsetZ: (Math.random() - 0.5) * patrolRadius,
        wanderTimer: 2 + Math.random() * 3,
      });
    };

    // 22 Walking City Civilians across sidewalks & plazas
    const civSpots: Array<[number, number]> = [
      [-15, -14], [-35, -10], [22, -10], [-36, 40], [20, 42],
      [-55, -25], [-55, 25], [-72, -14], [-96, 18], [-112, -18],
      [-128, 30], [-145, -14], [-172, 22], [-185, -18], [-32, 92],
      [14, 92], [-50, 108], [-148, -214], [-60, -214], [12, -214],
      [182, -214], [218, -14],
      [1310, 40], [1345, -12], [1360, -18], [1375, 18], [1410, 42],
      [1460, -10], [1510, -40], [1560, -60], [1310, -35], [1460, 80],
    ];
    civSpots.forEach(([x, z], idx) => addNpc('civilian', x, z, 14, idx));

    // 18 Dedicated Zebra-Crossing Pedestrians across City Sandbox & New York City!
    const preferredIds = [
      'mid-home', 'mid-bank', 'mid-diner', 'mid-plaza',
      'cw--45-0-n', 'cw--45-0-e', 'cw--120-0-s', 'cw--120-0-w',
      'cw-30-0-n', 'cw--45--90-s', 'cw--45-90-w', 'cw--120--90-e',
      'cw-30--90-w', 'cw-30-90-n',
      'nyc-cw-1360-0-n', 'nyc-cw-1360-0-e', 'nyc-cw-1460-0-n', 'nyc-cw-1360--120-n',
    ];
    let cwIdx = 0;
    for (const pid of preferredIds) {
      const cw = this.world.crosswalkZones.find((z) => z.id === pid);
      if (!cw) continue;
      const rig = createHumanoidAgentRig('civilian', coatHexes[(cwIdx + 2) % coatHexes.length]);
      const y = getDrivableHeight(cw.x1, cw.z1);
      rig.root.position.set(cw.x1, y, cw.z1);
      this.scene.add(rig.root);
      this.npcs.push({
        rig,
        role: 'civilian',
        x: cw.x1,
        y,
        z: cw.z1,
        homeX: cw.x1,
        homeZ: cw.z1,
        yaw: Math.atan2(-(cw.x2 - cw.x1), -(cw.z2 - cw.z1)),
        walkPhase: cwIdx * 1.3,
        hp: 45,
        alive: true,
        respawnTimer: 0,
        fireCooldown: 1,
        patrolRadius: 2,
        targetOffsetX: 0,
        targetOffsetZ: 0,
        wanderTimer: 2,
        crosswalk: cw,
        crossState: cwIdx % 2 === 0 ? 'waitStart' : 'crossingToEnd',
        crossWaitTimer: 0.4 + (cwIdx % 4) * 0.55,
        crossProgress: cwIdx % 2 === 0 ? 0 : (cwIdx * 0.19) % 0.8,
        isCrossing: cwIdx % 2 !== 0,
      });
      cwIdx++;
    }

    // 3 Armed Bank Security Guards protecting Grand National Bank ($20B)
    addNpc('security', BANK_POS.x - 6, BANK_POS.z - 16, 5, 0);
    addNpc('security', BANK_POS.x + 6, BANK_POS.z - 16, 5, 0);
    addNpc('security', BANK_POS.x, BANK_POS.z + 1.5, 4, 0);

    // 6 Hostile Military Soldiers guarding Fort Sandbox Military Base
    const milSpots: Array<[number, number]> = [
      [-292, 345], [-325, 315], [-330, 385],
      [-375, 345], [-405, 318], [-405, 392],
    ];
    milSpots.forEach(([x, z]) => addNpc('military', x, z, 12));

    // Armed Police Officers patrolling Midtown & New York City
    [
      [-38, 12],
      [28, -25],
      [-114, 8],
      [-48, 86],
      [1352, 14],
      [1408, -14],
    ].forEach(([x, z]) => addNpc('police', x, z, 14));
  }

  private initPooledStreetLights(): void {
    for (let i = 0; i < 6; i++) {
      const pl = new THREE.PointLight(0xffcb77, 14, 46, 1.5);
      pl.position.set(0, 7.5, 0);
      this.scene.add(pl);
      this.streetPoolLights.push(pl);
    }
  }

  private initParticlePool(): void {
    const geo = new THREE.BoxGeometry(0.32, 0.32, 0.32);
    for (let i = 0; i < 72; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xe2e8f0,
        transparent: true,
        opacity: 0.85,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.particles.push({ mesh, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.5, grow: 1.4 });
    }
  }

  private spawnParticle(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    colorHex: number,
    maxLife: number,
    grow = 1.4,
  ): void {
    const p = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % this.particles.length;
    p.mesh.position.set(x, y, z);
    p.mesh.scale.setScalar(1);
    (p.mesh.material as THREE.MeshBasicMaterial).color.setHex(colorHex);
    (p.mesh.material as THREE.MeshBasicMaterial).opacity = 0.9;
    p.mesh.visible = true;
    p.vx = vx;
    p.vy = vy;
    p.vz = vz;
    p.life = maxLife;
    p.maxLife = maxLife;
    p.grow = grow;
  }

  private spawnTrafficFleet(contactTex: THREE.Texture): void {
    const downtownLoop: TrafficRoutePoint[] = [
      { x: -45 + LANE_OFFSET, z: 90 - LANE_OFFSET },
      { x: -45 + LANE_OFFSET, z: -90 - LANE_OFFSET },
      { x: 30 + LANE_OFFSET, z: -90 - LANE_OFFSET },
      { x: 30 + LANE_OFFSET, z: 90 - LANE_OFFSET },
    ];

    const bridgeLoop: TrafficRoutePoint[] = [
      { x: -120 + LANE_OFFSET, z: 0 + LANE_OFFSET },
      { x: 205 - LANE_OFFSET, z: 0 + LANE_OFFSET },
      { x: 205 - LANE_OFFSET, z: -90 - LANE_OFFSET },
      { x: -120 + LANE_OFFSET, z: -90 - LANE_OFFSET },
    ];

    const highwayLoop: TrafficRoutePoint[] = [
      { x: -235 + LANE_OFFSET * 1.4, z: 208 - LANE_OFFSET * 1.4 },
      { x: -235 + LANE_OFFSET * 1.4, z: -168 + LANE_OFFSET * 1.4 },
      { x: 205 - LANE_OFFSET * 1.4, z: -168 + LANE_OFFSET * 1.4 },
      { x: 205 - LANE_OFFSET * 1.4, z: 208 - LANE_OFFSET * 1.4 },
    ];

    const monumentLoop: TrafficRoutePoint[] = [
      { x: -235 + LANE_OFFSET * 1.4, z: -290 + LANE_OFFSET * 1.4 },
      { x: 295 - LANE_OFFSET * 1.4, z: -290 + LANE_OFFSET * 1.4 },
      { x: 295 - LANE_OFFSET * 1.4, z: 290 - LANE_OFFSET * 1.4 },
      { x: -235 + LANE_OFFSET * 1.4, z: 290 - LANE_OFFSET * 1.4 },
    ];

    const goldenGateLoop: TrafficRoutePoint[] = [
      { x: 295, z: 3.4 },
      { x: 1260, z: 3.4 },
      { x: 1260, z: -3.4 },
      { x: 295, z: -3.4 },
    ];

    const nycLoop: TrafficRoutePoint[] = [
      { x: 1260 + LANE_OFFSET, z: 120 - LANE_OFFSET },
      { x: 1260 + LANE_OFFSET, z: -120 - LANE_OFFSET },
      { x: 1560 + LANE_OFFSET, z: -120 - LANE_OFFSET },
      { x: 1560 + LANE_OFFSET, z: 120 - LANE_OFFSET },
    ];

    const routes = [downtownLoop, bridgeLoop, highwayLoop, monumentLoop, goldenGateLoop, nycLoop];
    const kinds: TrafficVehicleKind[] = ['sedan', 'taxi', 'suv', 'truck', 'sedan', 'taxi'];
    const colors = [0x3b82f6, 0xfacc15, 0x10b981, 0xe2e8f0, 0xef4444, 0x8b5cf6, 0x64748b];

    for (let i = 0; i < 46; i++) {
      const route = routes[i % routes.length];
      const kind = route === nycLoop && i % 2 === 0 ? 'taxi' : kinds[i % kinds.length];
      const colorHex = kind === 'taxi' ? 0xf5b700 : colors[i % colors.length];
      const { group, wheels, headlightMat } = createTrafficVehicle(kind, colorHex, contactTex);

      const segIndex = i % route.length;
      const segProgress = ((i / 46) * 0.9 + 0.04) % 1;
      const p0 = route[segIndex];
      const p1 = route[(segIndex + 1) % route.length];
      const x = THREE.MathUtils.lerp(p0.x, p1.x, segProgress);
      const z = THREE.MathUtils.lerp(p0.z, p1.z, segProgress);
      const yaw = Math.atan2(-(p1.x - p0.x), -(p1.z - p0.z));
      const y = getDrivableHeight(x, z);

      group.position.set(x, y, z);
      group.rotation.y = yaw;
      this.scene.add(group);

      this.trafficAgents.push({
        mesh: group,
        wheels,
        headlightMat,
        route,
        segIndex,
        segProgress,
        speed: 12,
        maxSpeed:
          route === highwayLoop || route === monumentLoop || route === goldenGateLoop
            ? 23.0
            : kind === 'truck'
              ? 11.5
              : 15.0 + (i % 3) * 1.5,
        x,
        y,
        z,
        yaw,
        stunTimer: 0,
        spinVel: 0,
        knockVx: 0,
        knockVz: 0,
      });
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleWindowBlur);
    this.renderer.domElement.addEventListener('pointerdown', this.handleCanvasPointerDown);
    window.addEventListener('pointermove', this.handleCanvasPointerMove);
    window.addEventListener('pointerup', this.handleCanvasPointerUp);
  }

  private handleCanvasPointerDown = (e: PointerEvent): void => {
    if (this.phase !== 'playing') return;
    this.isDraggingCamera = true;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragLastX = e.clientX;
    this.dragLastY = e.clientY;
    this.dragMoved = false;
  };

  private handleCanvasPointerMove = (e: PointerEvent): void => {
    if (!this.isDraggingCamera || this.phase !== 'playing') return;
    const dx = e.clientX - this.dragLastX;
    const dy = e.clientY - this.dragLastY;
    this.dragLastX = e.clientX;
    this.dragLastY = e.clientY;
    if (Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY) > 4) {
      this.dragMoved = true;
    }
    if (this.dragMoved) {
      if (this.driveMode === 'foot') {
        // Direct screen swipe smoothly turns the character and look direction!
        this.charYaw -= dx * 0.009 * this.cameraSensitivity;
        this.orbitPitchOffset = THREE.MathUtils.clamp(
          this.orbitPitchOffset + dy * 0.005 * this.cameraSensitivity,
          -0.45,
          0.75,
        );
      } else {
        this.orbitYawOffset -= dx * 0.007 * this.cameraSensitivity;
        this.orbitPitchOffset = THREE.MathUtils.clamp(
          this.orbitPitchOffset + dy * 0.005 * this.cameraSensitivity,
          -0.35,
          0.75,
        );
      }
    }
  };

  private handleCanvasPointerUp = (e: PointerEvent): void => {
    if (!this.isDraggingCamera) return;
    this.isDraggingCamera = false;
    if (this.phase === 'playing' && e.button === 0 && !this.dragMoved) {
      this.fireWeapon();
    }
  };

  private handleResize = (): void => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleWindowBlur = (): void => {
    this.heldKeys.clear();
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    this.heldKeys.add(e.code);

    if (e.repeat) return;

    if (this.phase !== 'playing') return;

    if (e.code === 'Space') {
      if (this.driveMode === 'foot') {
        this.jump();
      }
    } else if (e.code === 'KeyE') {
      this.interactNearby();
    } else if (e.code === 'KeyL') {
      this.toggleHeadlights();
    } else if (e.code === 'KeyC') {
      this.cycleCameraMode();
    } else if (e.code === 'KeyH') {
      this.honk();
    } else if (e.code === 'KeyR') {
      this.resetToHome();
    } else if (e.code === 'KeyT') {
      this.toggleTrainMode();
    } else if (e.code === 'KeyY') {
      this.toggleMetroMode();
    } else if (e.code === 'KeyU') {
      this.toggleOceanMetroMode();
    } else if (e.code === 'KeyF') {
      this.fireWeapon();
    } else if (e.code === 'Digit1') {
      this.setWeaponType('pistol');
    } else if (e.code === 'Digit2') {
      this.setWeaponType('rifle');
    } else if (e.code === 'Digit3') {
      this.setWeaponType('shotgun');
    } else if (e.code === 'Digit4') {
      this.setWeaponType('rpg');
    } else if (e.code === 'Digit5') {
      this.setWeaponType('blaster');
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.heldKeys.delete(e.code);
  };

  public startGame(): void {
    this.sound.init();
    this.setPhase('playing');
    this.showToast('Welcome Home! Walk to Lift [E], Unlock Garage (PIN 4270), or Enter Supercar!');
  }

  public setPhase(next: GamePhase): void {
    this.phase = next;
    if (next !== 'playing') {
      this.heldKeys.clear();
      this.sound.updateEngine(0, 0, false, false, false);
    } else {
      this.sound.init();
    }
  }

  public applySettings(settings: GameSettings): void {
    this.sound.setMasterVolume(settings.masterVolume);
    this.cameraSensitivity = settings.cameraSensitivity;
    this.fullCycleSeconds = Math.max(60, settings.autoNightMinutes * 60);
    if (!this.isSoftwareGl) {
      const targetRatio =
        settings.graphicsQuality === 'high' ? Math.min(window.devicePixelRatio, 2) : 1;
      this.renderer.setPixelRatio(targetRatio);
      this.renderer.shadowMap.enabled = settings.graphicsQuality === 'high';
      this.sunLight.castShadow = settings.graphicsQuality === 'high';
    }
  }

  public setTimeOfDay(tod: TimeOfDay): void {
    this.timeOfDay = tod;
    if (tod === 'night' || tod === 'dusk') {
      this.headlightsOn = true;
    } else if (tod === 'day' || tod === 'morning') {
      this.headlightsOn = false;
    }
  }

  public setCameraMode(mode: CameraMode): void {
    this.cameraMode = mode;
    this.orbitYawOffset = 0;
    this.orbitPitchOffset = 0;
  }

  public cycleCameraMode(): CameraMode {
    const order: CameraMode[] = ['chase', 'close', 'hood', 'cinematic', 'aerial'];
    const next = order[(order.indexOf(this.cameraMode) + 1) % order.length];
    this.setCameraMode(next);
    return next;
  }

  public setCarPaint(hex: number): void {
    this.activeCar.rig.paintMaterial.color.setHex(hex);
  }

  public setCharacterStyle(style: CharacterStyle): void {
    this.characterStyle = style;
    this.character.setStyle(style);
    const meta = CHARACTER_STYLES.find((c) => c.id === style);
    this.sound.playKeypadBeep('ok');
    this.showToast(`Hero Character: ${meta ? meta.name : style}`);
  }

  public cycleCharacterStyle(): CharacterStyle {
    const idx = CHARACTER_STYLES.findIndex((c) => c.id === this.characterStyle);
    const next = CHARACTER_STYLES[(idx + 1) % CHARACTER_STYLES.length].id;
    this.setCharacterStyle(next);
    return next;
  }

  public toggleHeadlights(): boolean {
    this.headlightsOn = !this.headlightsOn;
    return this.headlightsOn;
  }

  public unlockGarageWithPin(pin: string): boolean {
    this.sound.init();
    if (pin === GARAGE_PIN_CODE) {
      this.garageUnlocked = true;
      this.garageDoorOpen = true;
      this.sound.playKeypadBeep('ok');
      this.world.garageKeypadMat.color.setHex(0x22c55e);
      this.world.garageKeypadMat.emissive.setHex(0x22c55e);
      this.showToast('Garage Unlocked! Shutter opens & closes automatically as you enter/exit!');
      return true;
    }
    this.sound.playKeypadBeep('err');
    return false;
  }

  public toggleGarageDoorManual(): boolean {
    this.sound.init();
    if (!this.garageUnlocked) {
      this.garageUnlocked = true;
      this.world.garageKeypadMat.color.setHex(0x22c55e);
      this.world.garageKeypadMat.emissive.setHex(0x22c55e);
      this.garageManualHold = true;
      this.garageDoorOpen = true;
      this.sound.playKeypadBeep('ok');
      this.showToast('Garage Unlocked & Opened Remotely!');
      return true;
    }
    this.garageManualHold = !this.garageManualHold;
    this.garageDoorOpen = this.garageManualHold;
    this.sound.playKeypadBeep('key');
    this.showToast(this.garageManualHold ? 'Garage Shutter Held Open' : 'Garage Shutter Auto Mode');
    return this.garageDoorOpen;
  }

  public spawnCheatSupercar(kind: 'lamborghini' | 'ferrari' | 'hypercar' | 'sport'): void {
    this.sound.init();
    const defs = {
      lamborghini: { name: 'Lamborghini Aventador', hex: 0xf5b700 },
      ferrari: { name: 'Ferrari SF90 Stradale', hex: 0xd91c24 },
      hypercar: { name: 'Apex Hypercar GT', hex: 0x1d6ff2 },
      sport: { name: 'Mantis Street Coupe', hex: 0x22c55e },
    } as const;
    const d = defs[kind];
    const focus = this.getActiveFocusPosition();
    const yaw =
      this.driveMode === 'car'
        ? this.activeCar.yaw
        : this.driveMode === 'foot'
          ? this.charYaw
          : 0;
    const fwdX = -Math.sin(yaw);
    const fwdZ = -Math.cos(yaw);
    const sx = THREE.MathUtils.clamp(focus.x + fwdX * 6.5, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
    const sz = THREE.MathUtils.clamp(focus.z + fwdZ * 6.5, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
    const sy = getDrivableHeight(sx, sz);

    // Keep fleet bounded at max 15 cars (recycle oldest cheat car after the 7 starter cars)
    if (this.cars.length >= 15) {
      const removed = this.cars.splice(7, 1)[0];
      if (removed) {
        this.scene.remove(removed.rig.root);
      }
      if (this.activeCarIndex >= this.cars.length) {
        this.activeCarIndex = 0;
      }
    }

    const rig = createSupercar(
      `cheat-${kind}-${Date.now()}`,
      d.name,
      kind,
      d.hex,
      this.contactShadowTex,
      this.isSoftwareGl,
      true,
    );
    rig.root.position.set(sx, sy, sz);
    rig.root.rotation.y = yaw;
    rig.headlightLeft.intensity = 0;
    rig.headlightRight.intensity = 0;
    this.scene.add(rig.root);

    this.cars.push({
      rig,
      x: sx,
      y: sy,
      z: sz,
      yaw,
      speed: 0,
      driftSlip: 0,
      steerAngle: 0,
    });

    for (let k = 0; k < 14; k++) {
      this.spawnParticle(
        sx + (Math.random() - 0.5) * 2,
        sy + 1.0,
        sz + (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 8,
        2 + Math.random() * 5,
        (Math.random() - 0.5) * 8,
        0x38bdf8,
        0.65,
      );
    }
    this.sound.playBeaconChime();
    this.showToast(`Cheat Activated: ${d.name} spawned ahead! Press E to drive`);
  }

  public jump(): void {
    if (this.phase !== 'playing' || this.driveMode !== 'foot') return;
    this.sound.init();
    if (this.charGrounded) {
      this.charVy = 11.4;
      this.charGrounded = false;
      this.sound.playJump();
    }
  }

  public setJetPitchInput(dir: number): void {
    this.jetPitchInput = THREE.MathUtils.clamp(dir, -1, 1);
  }

  public buyWeapon(w: WeaponType): { ok: boolean; msg: string } {
    this.sound.init();
    if (this.ownedWeapons.has(w)) {
      this.weaponType = w;
      this.character.setWeapon(w);
      this.showToast(`Equipped ${w.toUpperCase()}!`);
      return { ok: true, msg: `Equipped ${w.toUpperCase()}!` };
    }
    const prices: Record<WeaponType, number> = {
      pistol: 0,
      rpg: 0,
      blaster: 0,
      rifle: 2500,
      shotgun: 4000,
    };
    const cost = prices[w];
    if (this.money < cost) {
      this.sound.playKeypadBeep('err');
      return { ok: false, msg: `Need $${cost.toLocaleString()}!` };
    }
    this.money -= cost;
    this.ownedWeapons.add(w);
    this.weaponType = w;
    this.character.setWeapon(w);
    this.sound.playCashPickup();
    this.showToast(`Purchased & Equipped ${w.toUpperCase()}!`);
    return { ok: true, msg: `Bought ${w.toUpperCase()} for $${cost.toLocaleString()}!` };
  }

  public buyMedkit(): { ok: boolean; msg: string } {
    this.sound.init();
    if (this.health >= this.maxHealth) {
      return { ok: false, msg: 'Health is already 100 HP!' };
    }
    if (this.money < 500) {
      this.sound.playKeypadBeep('err');
      return { ok: false, msg: 'Need $500 (or eat at a Food Diner!)' };
    }
    this.money -= 500;
    this.health = this.maxHealth;
    this.sound.playHealChime();
    this.showToast('Medkit Used! Health Restored to 100 HP');
    return { ok: true, msg: 'Restored 100 HP!' };
  }

  public bribePolice(): { ok: boolean; msg: string } {
    this.sound.init();
    if (this.wantedStars === 0) {
      return { ok: false, msg: 'No Wanted Stars active!' };
    }
    if (this.money < 5000) {
      this.sound.playKeypadBeep('err');
      return { ok: false, msg: 'Need $5,000 to clear Wanted Stars!' };
    }
    this.money -= 5000;
    this.wantedStars = 0;
    this.bankHeistAlert = false;
    this.sound.playCashPickup();
    this.showToast('Wanted Level Cleared!');
    return { ok: true, msg: 'Police Bribed · 0 Wanted Stars!' };
  }

  public spawnCheatTank(): void {
    this.sound.init();
    const focus = this.getActiveFocusPosition();
    const yaw = this.driveMode === 'foot' ? this.charYaw : this.driveMode === 'car' ? this.activeCar.yaw : 0;
    const sx = THREE.MathUtils.clamp(focus.x - Math.sin(yaw) * 8, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
    const sz = THREE.MathUtils.clamp(focus.z - Math.cos(yaw) * 8, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
    const sy = getDrivableHeight(sx, sz);
    const tank = this.tanks[this.tanks.length - 1];
    tank.x = sx;
    tank.y = sy;
    tank.z = sz;
    tank.yaw = yaw;
    tank.turretYaw = yaw;
    tank.speed = 0;
    tank.rig.root.position.set(sx, sy, sz);
    tank.rig.root.rotation.y = yaw;
    this.sound.playBeaconChime();
    this.showToast('Cheat Activated: Heavy Battle Tank delivered ahead! Press E to drive');
  }

  public spawnCheatJet(): void {
    this.sound.init();
    const focus = this.getActiveFocusPosition();
    const yaw = this.driveMode === 'foot' ? this.charYaw : this.driveMode === 'car' ? this.activeCar.yaw : 0;
    const sx = THREE.MathUtils.clamp(focus.x - Math.sin(yaw) * 11, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
    const sz = THREE.MathUtils.clamp(focus.z - Math.cos(yaw) * 11, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
    const sy = getDrivableHeight(sx, sz);
    const jet = this.jets[this.jets.length - 1];
    jet.x = sx;
    jet.y = sy;
    jet.z = sz;
    jet.yaw = yaw;
    jet.pitch = 0;
    jet.roll = 0;
    jet.speed = 0;
    jet.rig.root.position.set(sx, sy, sz);
    jet.rig.root.rotation.set(0, yaw, 0);
    this.sound.playBeaconChime();
    this.showToast('Cheat Activated: Fighter Jet landed ahead! Press E to fly');
  }

  public applyCheatCode(rawCode: string): { ok: boolean; msg: string } {
    const code = rawCode.trim().toUpperCase();
    if (code === '1111' || code === 'LAMBO' || code === 'LAMBORGHINI') {
      this.spawnCheatSupercar('lamborghini');
      return { ok: true, msg: 'Spawned Lamborghini Aventador!' };
    }
    if (code === '2222' || code === 'FERRARI') {
      this.spawnCheatSupercar('ferrari');
      return { ok: true, msg: 'Spawned Ferrari SF90!' };
    }
    if (code === '3333' || code === 'HYPER' || code === 'HYPERCAR') {
      this.spawnCheatSupercar('hypercar');
      return { ok: true, msg: 'Spawned Apex Hypercar GT!' };
    }
    if (code === '4444' || code === 'MANTIS' || code === 'GT' || code === 'SPORT') {
      this.spawnCheatSupercar('sport');
      return { ok: true, msg: 'Spawned Mantis Street Coupe!' };
    }
    if (code === '5555' || code === 'TANK') {
      this.spawnCheatTank();
      return { ok: true, msg: 'Spawned Heavy Battle Tank!' };
    }
    if (code === '6666' || code === 'JET' || code === 'FIGHTER') {
      this.spawnCheatJet();
      return { ok: true, msg: 'Spawned Fighter Jet!' };
    }
    if (code === '7777' || code === 'MONEY' || code === 'CASH') {
      this.money += 1_000_000_000;
      this.sound.playCashPickup();
      this.showToast('Cheat Activated: +$1,000,000,000 Added!');
      return { ok: true, msg: '+$1 Billion Cash Added!' };
    }
    if (code === '0000' || code === 'CLEAR' || code === 'POLICE') {
      this.wantedStars = 0;
      this.bankHeistAlert = false;
      this.health = this.maxHealth;
      this.sound.playHealChime();
      this.showToast('Wanted Stars Cleared & 100 HP Restored!');
      return { ok: true, msg: 'Wanted Cleared + Full Health!' };
    }
    if (code === '9999' || code === 'RPG' || code === 'AMMO') {
      this.rpgAmmo = 40;
      this.nitro = 100;
      this.ownedWeapons.add('rifle');
      this.ownedWeapons.add('shotgun');
      this.sound.playBeaconChime();
      this.showToast('Cheat Activated: All 5 Weapons Unlocked + Max RPG & Nitro!');
      return { ok: true, msg: 'All Weapons + Max Ammo!' };
    }
    if (code === GARAGE_PIN_CODE || code === 'GARAGE') {
      this.unlockGarageWithPin(GARAGE_PIN_CODE);
      return { ok: true, msg: 'Garage Unlocked & Auto-Shutter Active!' };
    }
    if (code === 'MORNING') {
      this.setTimeOfDay('morning');
      return { ok: true, msg: 'Time set to Morning Sunrise!' };
    }
    if (code === 'DAY') {
      this.setTimeOfDay('day');
      return { ok: true, msg: 'Time set to Midday!' };
    }
    if (code === 'NIGHT') {
      this.setTimeOfDay('night');
      return { ok: true, msg: 'Time set to Midnight!' };
    }
    this.sound.playKeypadBeep('err');
    return { ok: false, msg: 'Try 1111..4444, 5555 Tank, 6666 Jet, 7777 Cash, 9999 Guns, 0000 Clear' };
  }

  public setJoystickInput(steer: number, throttle: number): void {
    this.joystickControls.steer = THREE.MathUtils.clamp(steer, -1, 1);
    this.joystickControls.throttle = THREE.MathUtils.clamp(throttle, -1, 1);
  }

  private getActiveLift(): WorldLift {
    return (
      this.world.lifts.find((l) => l.id === this.activeLiftId) || this.world.lifts[0]
    );
  }

  public setElevatorFloor(floor: number): void {
    this.sound.init();
    const lift = this.getActiveLift();
    const clamped = THREE.MathUtils.clamp(Math.round(floor), 0, lift.floors.length - 1);
    lift.currentFloor = clamped;
    lift.targetY = lift.floors[clamped];
    this.sound.playLiftChime();
    this.showToast(`${lift.buildingName} Lift gliding to ${lift.floorNames[clamped]}`);
  }

  public interactNearby(): void {
    this.sound.init();

    // If inside any vehicle, Exit onto Foot cleanly!
    if (this.driveMode === 'car') {
      const car = this.activeCar;
      const sideX = Math.cos(car.yaw) * 2.4;
      const sideZ = -Math.sin(car.yaw) * 2.4;
      this.charX = THREE.MathUtils.clamp(car.x + sideX, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
      this.charZ = THREE.MathUtils.clamp(car.z + sideZ, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
      this.charY = getDrivableHeight(this.charX, this.charZ);
      this.charYaw = car.yaw;
      this.charSpeed = 0;
      car.speed = 0;
      this.driveMode = 'foot';
      this.character.root.visible = true;
      this.character.root.position.set(this.charX, this.charY, this.charZ);
      this.sound.updateEngine(0, 0, false, false, false);
      this.showToast(`Exited ${car.rig.name} (On Foot)`);
      return;
    }

    if (this.driveMode === 'tank') {
      const tank = this.activeTank;
      const sideX = Math.cos(tank.yaw) * 3.2;
      const sideZ = -Math.sin(tank.yaw) * 3.2;
      this.charX = THREE.MathUtils.clamp(tank.x + sideX, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
      this.charZ = THREE.MathUtils.clamp(tank.z + sideZ, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
      this.charY = getDrivableHeight(this.charX, this.charZ);
      this.charYaw = tank.yaw;
      this.charSpeed = 0;
      tank.speed = 0;
      this.driveMode = 'foot';
      this.character.root.visible = true;
      this.character.root.position.set(this.charX, this.charY, this.charZ);
      this.sound.updateEngine(0, 0, false, false, false);
      this.showToast(`Exited ${tank.rig.name}`);
      return;
    }

    if (this.driveMode === 'jet') {
      const jet = this.activeJet;
      const groundY = getDrivableHeight(jet.x, jet.z);
      const alt = Math.max(0, jet.y - groundY);
      this.charX = THREE.MathUtils.clamp(jet.x + Math.cos(jet.yaw) * 5.2, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
      this.charZ = THREE.MathUtils.clamp(jet.z - Math.sin(jet.yaw) * 5.2, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
      this.charY = getDrivableHeight(this.charX, this.charZ);
      this.charYaw = jet.yaw;
      this.charSpeed = 0;
      this.charVy = 0;
      this.charGrounded = true;
      if (alt < 4.5) {
        jet.speed = 0;
        jet.pitch = 0;
        jet.roll = 0;
      } else {
        // Safely park jet back on its base ground if ejected mid-air
        jet.speed = 0;
        jet.y = groundY;
        jet.pitch = 0;
        jet.roll = 0;
        jet.rig.root.position.set(jet.x, jet.y, jet.z);
        jet.rig.root.rotation.set(0, jet.yaw, 0);
      }
      jet.rig.afterburners.forEach((f) => (f.visible = false));
      this.driveMode = 'foot';
      this.character.root.visible = true;
      this.character.root.position.set(this.charX, this.charY, this.charZ);
      this.sound.updateEngine(0, 0, false, false, false);
      this.showToast(alt > 4.5 ? `Parachuted safely from ${jet.rig.name}!` : `Exited ${jet.rig.name}`);
      return;
    }

    if (this.driveMode === 'train') {
      this.toggleTrainMode();
      return;
    }

    if (this.driveMode === 'metro') {
      this.toggleMetroMode();
      return;
    }

    if (this.driveMode === 'oceanMetro') {
      this.toggleOceanMetroMode();
      return;
    }

    if (this.driveMode === 'oceanTrain') {
      this.toggleOceanTrainMode();
      return;
    }

    // On Foot: execute closest nearby interaction
    this.computeNearbyInteraction();
    const nb = this.nearbyInteraction;
    if (!nb) {
      this.showToast('Walk near a Supercar, Tank, Jet, Bank Vault, Diner, or Lift [E]');
      return;
    }

    if (nb.kind === 'enterCar') {
      const idx = this.cars.findIndex((c) => c.rig.id === nb.carId);
      if (idx >= 0) {
        this.activeCarIndex = idx;
        this.driveMode = 'car';
        this.character.root.visible = false;
        this.showToast(`Driving ${this.cars[idx].rig.name}! Press E to Exit`);
      }
    } else if (nb.kind === 'enterTank') {
      const idx = this.tanks.findIndex((t) => t.rig.id === nb.tankId);
      if (idx >= 0) {
        this.activeTankIndex = idx;
        this.driveMode = 'tank';
        this.character.root.visible = false;
        this.showToast(`Driving ${this.tanks[idx].rig.name}! [F] Fires 120mm Cannon`);
      }
    } else if (nb.kind === 'enterJet') {
      const idx = this.jets.findIndex((j) => j.rig.id === nb.jetId);
      if (idx >= 0) {
        this.activeJetIndex = idx;
        this.driveMode = 'jet';
        this.character.root.visible = false;
        this.showToast(`Piloting ${this.jets[idx].rig.name}! Hold W to Takeoff · Space/Q Climb · Z Dive`);
      }
    } else if (nb.kind === 'eatFood') {
      const mealCost = 25;
      if (this.money >= mealCost) this.money -= mealCost;
      this.health = this.maxHealth;
      this.sound.playHealChime();
      this.showToast(`Ate hot meal at ${nb.shopName}! Health 100 HP`);
    } else if (nb.kind === 'robBank') {
      if (nb.stage === 'openVault') {
        this.bankVaultOpen = true;
        this.bankHeistAlert = true;
        this.wantedStars = Math.max(this.wantedStars, 3);
        this.wantedDecayTimer = 25;
        this.sound.playExplosion();
        this.showToast('BANK ALARM! Titanium Vault Opening! Walk inside to grab $20 BILLION!');
      } else {
        if (this.bankLootRemaining > 0) {
          this.money += this.bankLootRemaining;
          this.score += 5000;
          this.bankLootRemaining = 0;
          this.world.bankCashPallets.visible = false;
          this.wantedStars = Math.max(this.wantedStars, 4);
          this.wantedDecayTimer = 30;
          this.sound.playCashPickup();
          this.showToast('HEIST COMPLETE! +$20,000,000,000 ($20B) Stolen! Escape the Police!');
        }
      }
    } else if (nb.kind === 'garageKeypad') {
      if (this.garageUnlocked) {
        this.showToast('Garage is already open — walk inside and press E by any Supercar!');
      } else {
        this.sound.playKeypadBeep('key');
        this.onOpenGarageKeypad?.();
      }
    } else if (nb.kind === 'elevator') {
      this.activeLiftId = nb.liftId;
      const lift = this.getActiveLift();
      const nextFloor = (lift.currentFloor + 1) % lift.floors.length;
      this.setElevatorFloor(nextFloor);
    } else if (nb.kind === 'boardTrain') {
      this.toggleTrainMode();
    } else if (nb.kind === 'boardMetro') {
      this.toggleMetroMode();
    } else if (nb.kind === 'boardOceanMetro') {
      this.toggleOceanMetroMode();
    } else if (nb.kind === 'boardOceanTrain') {
      this.toggleOceanTrainMode();
    }
  }

  public toggleTrainMode(): DriveMode {
    this.sound.init();
    if (this.driveMode === 'train') {
      this.driveMode = 'foot';
      this.trainSpeed = 19.5;
      const loco = this.train.cars[0].group.position;
      this.charX = THREE.MathUtils.clamp(loco.x + 3.8, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
      this.charZ = THREE.MathUtils.clamp(loco.z, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
      this.charY = getDrivableHeight(this.charX, this.charZ);
      this.character.root.visible = true;
      this.character.root.position.set(this.charX, this.charY, this.charZ);
      this.showToast('Exited Freight Train (On Foot)');
    } else {
      this.driveMode = 'train';
      this.activeCar.speed = 0;
      this.character.root.visible = false;
      this.sound.playTrainHorn(10, true);
      this.showToast('Driving Freight & Car-Book Train! W/S Throttle · H Horn · E/T Exit');
    }
    return this.driveMode;
  }

  public toggleMetroMode(): DriveMode {
    this.sound.init();
    if (this.driveMode === 'metro') {
      this.driveMode = 'foot';
      this.metroSpeed = 22;
      this.charX = -15;
      this.charZ = 44;
      this.charY = getDrivableHeight(this.charX, this.charZ);
      this.character.root.visible = true;
      this.character.root.position.set(this.charX, this.charY, this.charZ);
      this.showToast('Exited City Metro at Skyline Plaza');
    } else {
      this.driveMode = 'metro';
      this.activeCar.speed = 0;
      this.character.root.visible = false;
      this.sound.playLiftChime();
      this.showToast('Driving Elevated City Metro! W/S Throttle · E/Y Exit');
    }
    return this.driveMode;
  }

  public toggleOceanMetroMode(): DriveMode {
    this.sound.init();
    if (this.driveMode === 'oceanMetro') {
      this.driveMode = 'foot';
      this.oceanMetroSpeed = 28;
      const lead = this.world.oceanMetroCars[0].position;
      const atNyc = lead.x >= 792;
      this.charX = atNyc ? HANGING_METRO_NYC_STN.x : HANGING_METRO_CITY_STN.x;
      this.charZ = -18;
      this.charY = getDrivableHeight(this.charX, this.charZ);
      this.character.root.visible = true;
      this.character.root.position.set(this.charX, this.charY, this.charZ);
      this.showToast(
        atNyc ? 'Arrived & Exited at New York City Terminal!' : 'Exited at City Sandbox Ocean Terminal!',
      );
    } else {
      this.driveMode = 'oceanMetro';
      this.activeCar.speed = 0;
      this.character.root.visible = false;
      this.sound.playLiftChime();
      this.showToast('Riding Japan Hanging Ocean Metro! W/S Throttle · H Chime · E/U Exit');
    }
    return this.driveMode;
  }

  public toggleOceanTrainMode(): DriveMode {
    this.sound.init();
    if (this.driveMode === 'oceanTrain') {
      this.driveMode = 'foot';
      this.oceanTrainSpeed = 32;
      const lead = this.world.oceanTrainCars[0].position;
      const atNyc = lead.x >= 792;
      this.charX = atNyc ? 1272 : 302;
      this.charZ = -18;
      this.charY = getDrivableHeight(this.charX, this.charZ);
      this.character.root.visible = true;
      this.character.root.position.set(this.charX, this.charY, this.charZ);
      this.showToast('Exited Golden Gate Express Train');
    } else {
      this.driveMode = 'oceanTrain';
      this.activeCar.speed = 0;
      this.character.root.visible = false;
      this.sound.playTrainHorn(10, true);
      this.showToast('Driving Golden Gate Ocean Express! W/S Throttle · H Horn · E Exit');
    }
    return this.driveMode;
  }

  public setWeaponType(w: WeaponType): void {
    if (!this.ownedWeapons.has(w)) {
      this.showToast(`Unlock ${w.toUpperCase()} in Phone Gun Shop (or Cheat 9999)!`);
      return;
    }
    this.weaponType = w;
    this.character.setWeapon(w);
    const labels: Record<WeaponType, string> = {
      pistol: 'Tactical 9mm Pistol Equipped',
      rifle: 'M4 Assault Rifle Equipped',
      shotgun: 'Combat 12-Gauge Shotgun Equipped',
      rpg: 'Heavy RPG-7 Launcher Equipped',
      blaster: 'Rapid Pulse Blaster Equipped',
    };
    this.showToast(labels[w]);
  }

  public fireWeapon(): void {
    if (this.phase !== 'playing') return;
    this.sound.init();

    // Tank 120mm Main Cannon
    if (this.driveMode === 'tank') {
      if (this.rpgCooldown > 0) return;
      this.rpgCooldown = 0.9;
      const tank = this.activeTank;
      tank.rig.muzzlePoint.getWorldPosition(_muzzleWorld);
      const yaw = tank.turretYaw;
      const fwdX = -Math.sin(yaw);
      const fwdZ = -Math.cos(yaw);

      this.sound.playTankCannon();
      this.shakeIntensity = Math.max(this.shakeIntensity, 0.55);

      const shell = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
      );
      shell.position.copy(_muzzleWorld);
      this.scene.add(shell);
      this.projectiles.push({
        mesh: shell,
        kind: 'shell',
        damage: 140,
        x: _muzzleWorld.x,
        y: _muzzleWorld.y,
        z: _muzzleWorld.z,
        vx: fwdX * 118,
        vy: 1.5,
        vz: fwdZ * 118,
        life: 3.2,
      });
      return;
    }

    // Fighter Jet Twin Wing Missiles
    if (this.driveMode === 'jet') {
      if (this.blasterCooldown > 0) return;
      this.blasterCooldown = 0.24;
      const jet = this.activeJet;
      const fwdX = -Math.sin(jet.yaw) * Math.cos(jet.pitch);
      const fwdY = Math.sin(jet.pitch);
      const fwdZ = -Math.cos(jet.yaw) * Math.cos(jet.pitch);

      this.sound.playRpgLaunch();
      [jet.rig.muzzleLeft, jet.rig.muzzleRight].forEach((mz) => {
        mz.getWorldPosition(_muzzleWorld);
        const rocket = createRpgRocketModel();
        rocket.position.copy(_muzzleWorld);
        rocket.rotation.y = jet.yaw;
        this.scene.add(rocket);
        this.projectiles.push({
          mesh: rocket,
          kind: 'rpg',
          damage: 120,
          x: _muzzleWorld.x,
          y: _muzzleWorld.y,
          z: _muzzleWorld.z,
          vx: fwdX * 155,
          vy: fwdY * 155 - 1.2,
          vz: fwdZ * 155,
          life: 3.0,
        });
      });
      return;
    }

    let originX = this.charX;
    let originY = this.charY + 1.5;
    let originZ = this.charZ;
    let yaw = this.charYaw;

    if (this.driveMode === 'train') {
      const loco = this.train.cars[0].group;
      originX = loco.position.x;
      originY = loco.position.y + 4.2;
      originZ = loco.position.z;
      yaw = this.trainYaw;
    } else if (this.driveMode === 'metro') {
      const lead = this.world.metroCars[0];
      originX = lead.position.x;
      originY = lead.position.y + 3.2;
      originZ = lead.position.z;
      yaw = this.metroYaw;
    } else if (this.driveMode === 'oceanMetro') {
      const lead = this.world.oceanMetroCars[0];
      originX = lead.position.x;
      originY = lead.position.y - 2.6;
      originZ = lead.position.z;
      yaw = this.oceanMetroYaw;
    } else if (this.driveMode === 'oceanTrain') {
      const lead = this.world.oceanTrainCars[0];
      originX = lead.position.x;
      originY = lead.position.y + 3.2;
      originZ = lead.position.z;
      yaw = this.oceanTrainYaw;
    } else if (this.driveMode === 'car') {
      const car = this.activeCar;
      car.rig.muzzlePoint.getWorldPosition(_muzzleWorld);
      originX = _muzzleWorld.x;
      originY = _muzzleWorld.y;
      originZ = _muzzleWorld.z;
      yaw = car.yaw;
    }

    const fwdX = -Math.sin(yaw);
    const fwdZ = -Math.cos(yaw);

    if (this.weaponType === 'rpg') {
      if (this.rpgCooldown > 0) return;
      if (this.rpgAmmo <= 0) {
        this.rpgAmmo = 24;
        this.showToast('RPG Ammo Reloaded!');
      }
      this.rpgAmmo--;
      this.rpgCooldown = 0.85;
      this.sound.playRpgLaunch();
      this.shakeIntensity = Math.max(this.shakeIntensity, 0.25);

      const rocket = createRpgRocketModel();
      rocket.position.set(originX + fwdX * 1.4, originY + 0.15, originZ + fwdZ * 1.4);
      rocket.rotation.y = yaw;
      this.scene.add(rocket);

      const rocketSpeed = 94;
      this.projectiles.push({
        mesh: rocket,
        kind: 'rpg',
        damage: 120,
        x: rocket.position.x,
        y: rocket.position.y,
        z: rocket.position.z,
        vx: fwdX * rocketSpeed,
        vy: 0.8,
        vz: fwdZ * rocketSpeed,
        life: 3.4,
      });
    } else if (this.weaponType === 'blaster') {
      if (this.blasterCooldown > 0) return;
      this.blasterCooldown = 0.14;
      this.sound.playBlasterShot();

      const bolt = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
      );
      bolt.position.set(originX + fwdX * 1.4, originY, originZ + fwdZ * 1.4);
      this.scene.add(bolt);

      const boltSpeed = 128;
      this.projectiles.push({
        mesh: bolt,
        kind: 'blaster',
        damage: 45,
        x: bolt.position.x,
        y: bolt.position.y,
        z: bolt.position.z,
        vx: fwdX * boltSpeed,
        vy: -0.5,
        vz: fwdZ * boltSpeed,
        life: 1.6,
      });
    } else if (this.weaponType === 'shotgun') {
      if (this.gunCooldown > 0) return;
      this.gunCooldown = 0.52;
      this.sound.playGunshot('shotgun');
      this.shakeIntensity = Math.max(this.shakeIntensity, 0.18);
      for (let p = -2; p <= 2; p++) {
        const spreadYaw = yaw + p * 0.055;
        const px = -Math.sin(spreadYaw);
        const pz = -Math.cos(spreadYaw);
        const pellet = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 6, 6),
          new THREE.MeshBasicMaterial({ color: 0xfde047 }),
        );
        pellet.position.set(originX + px * 1.2, originY, originZ + pz * 1.2);
        this.scene.add(pellet);
        this.projectiles.push({
          mesh: pellet,
          kind: 'bullet',
          damage: 28,
          x: pellet.position.x,
          y: pellet.position.y,
          z: pellet.position.z,
          vx: px * 120,
          vy: (Math.random() - 0.5) * 1.5,
          vz: pz * 120,
          life: 0.75,
        });
      }
    } else {
      if (this.gunCooldown > 0) return;
      const isRifle = this.weaponType === 'rifle';
      this.gunCooldown = isRifle ? 0.11 : 0.22;
      this.sound.playGunshot(isRifle ? 'rifle' : 'pistol');
      const bullet = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 6, 6),
        new THREE.MeshBasicMaterial({ color: isRifle ? 0xfb923c : 0xfef08a }),
      );
      bullet.position.set(originX + fwdX * 1.2, originY, originZ + fwdZ * 1.2);
      this.scene.add(bullet);
      const bSpeed = isRifle ? 155 : 135;
      this.projectiles.push({
        mesh: bullet,
        kind: 'bullet',
        damage: isRifle ? 32 : 38,
        x: bullet.position.x,
        y: bullet.position.y,
        z: bullet.position.z,
        vx: fwdX * bSpeed,
        vy: -0.2,
        vz: fwdZ * bSpeed,
        life: 1.3,
      });
    }
  }

  public teleportCarTo(x: number, z: number): void {
    const clampedX = THREE.MathUtils.clamp(x, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
    const clampedZ = THREE.MathUtils.clamp(z, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
    const targetY = getDrivableHeight(clampedX, clampedZ);

    if (this.driveMode === 'foot') {
      this.charX = clampedX;
      this.charZ = clampedZ;
      this.charY = targetY;
      this.character.root.position.set(this.charX, this.charY, this.charZ);
    } else {
      this.driveMode = 'car';
      this.character.root.visible = false;
      const car = this.activeCar;
      car.x = clampedX;
      car.z = clampedZ;
      car.y = targetY;
      car.speed = 0;
      car.driftSlip = 0;
      car.rig.root.position.set(car.x, car.y, car.z);
    }
    this.showToast('Warped to selected map location!');
  }

  public setMuted(muted: boolean): void {
    this.sound.setMuted(muted);
  }

  public setTouchInput(partial: Partial<typeof this.touchControls>): void {
    Object.assign(this.touchControls, partial);
  }

  public honk(): void {
    this.sound.init();
    if (this.driveMode === 'train' || this.driveMode === 'oceanTrain') {
      this.sound.playTrainHorn(10, true);
    } else if (this.driveMode === 'metro' || this.driveMode === 'oceanMetro') {
      this.sound.playLiftChime();
    } else {
      this.sound.playHorn();
    }
  }

  public resetToHome(): void {
    this.driveMode = 'foot';
    this.activeLiftId = 'home-lift';
    const homeLift = this.getActiveLift();
    homeLift.currentFloor = 0;
    homeLift.targetY = homeLift.floors[0];
    this.charX = -10.5;
    this.charZ = -26.5;
    this.charY = 0.22;
    this.charYaw = 0;
    this.charSpeed = 0;
    this.character.root.visible = true;
    this.character.root.position.set(this.charX, this.charY, this.charZ);
    this.showToast('Returned Home (Grand Penthouse & Auto Garage)');
  }

  private showToast(msg: string): void {
    this.toastMessage = msg;
    this.toastTimer = 3.6;
  }

  private positionActiveBeacon(): void {
    const b = MISSION_BEACONS[this.activeBeaconIdx];
    const by = getDrivableHeight(b.x, b.z);
    this.world.beaconMesh.position.set(b.x, by, b.z);
  }

  private getEffectiveCycleInfo(): {
    phaseLabel: 'Morning' | 'Day' | 'Dusk' | 'Night';
    clockText: string;
    blendA: typeof ATMOSPHERE_PRESETS.day;
    blendB: typeof ATMOSPHERE_PRESETS.day;
    t: number;
  } {
    if (this.timeOfDay === 'morning') {
      return { phaseLabel: 'Morning', clockText: '07:15', blendA: ATMOSPHERE_PRESETS.morning, blendB: ATMOSPHERE_PRESETS.morning, t: 0 };
    }
    if (this.timeOfDay === 'day') {
      return { phaseLabel: 'Day', clockText: '12:00', blendA: ATMOSPHERE_PRESETS.day, blendB: ATMOSPHERE_PRESETS.day, t: 0 };
    }
    if (this.timeOfDay === 'dusk') {
      return { phaseLabel: 'Dusk', clockText: '18:30', blendA: ATMOSPHERE_PRESETS.dusk, blendB: ATMOSPHERE_PRESETS.dusk, t: 0 };
    }
    if (this.timeOfDay === 'night') {
      return { phaseLabel: 'Night', clockText: '23:00', blendA: ATMOSPHERE_PRESETS.night, blendB: ATMOSPHERE_PRESETS.night, t: 0 };
    }

    const frac = (this.cycleClockSeconds % this.fullCycleSeconds) / this.fullCycleSeconds;
    const totalMinutes = Math.floor(frac * 24 * 60);
    const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
    const mm = String(totalMinutes % 60).padStart(2, '0');
    const clockText = `${hh}:${mm}`;

    if (frac < 0.21 || frac >= 0.84) {
      return { phaseLabel: 'Night', clockText, blendA: ATMOSPHERE_PRESETS.night, blendB: ATMOSPHERE_PRESETS.night, t: 0 };
    }
    if (frac < 0.26) {
      return {
        phaseLabel: 'Morning',
        clockText,
        blendA: ATMOSPHERE_PRESETS.night,
        blendB: ATMOSPHERE_PRESETS.morning,
        t: (frac - 0.21) / 0.05,
      };
    }
    if (frac < 0.34) {
      return {
        phaseLabel: 'Morning',
        clockText,
        blendA: ATMOSPHERE_PRESETS.morning,
        blendB: ATMOSPHERE_PRESETS.day,
        t: (frac - 0.26) / 0.08,
      };
    }
    if (frac < 0.71) {
      return { phaseLabel: 'Day', clockText, blendA: ATMOSPHERE_PRESETS.day, blendB: ATMOSPHERE_PRESETS.day, t: 0 };
    }
    if (frac < 0.78) {
      return {
        phaseLabel: 'Dusk',
        clockText,
        blendA: ATMOSPHERE_PRESETS.day,
        blendB: ATMOSPHERE_PRESETS.dusk,
        t: (frac - 0.71) / 0.07,
      };
    }
    return {
      phaseLabel: 'Dusk',
      clockText,
      blendA: ATMOSPHERE_PRESETS.dusk,
      blendB: ATMOSPHERE_PRESETS.night,
      t: (frac - 0.78) / 0.06,
    };
  }

  private getActiveFocusPosition(): { x: number; y: number; z: number } {
    if (this.driveMode === 'train') {
      const p = this.train.cars[0].group.position;
      return { x: p.x, y: p.y, z: p.z };
    }
    if (this.driveMode === 'metro') {
      const p = this.world.metroCars[0].position;
      return { x: p.x, y: p.y, z: p.z };
    }
    if (this.driveMode === 'oceanMetro') {
      const p = this.world.oceanMetroCars[0].position;
      return { x: p.x, y: p.y - 2.6, z: p.z };
    }
    if (this.driveMode === 'oceanTrain') {
      const p = this.world.oceanTrainCars[0].position;
      return { x: p.x, y: p.y, z: p.z };
    }
    if (this.driveMode === 'tank') {
      const t = this.activeTank;
      return { x: t.x, y: t.y, z: t.z };
    }
    if (this.driveMode === 'jet') {
      const j = this.activeJet;
      return { x: j.x, y: j.y, z: j.z };
    }
    if (this.driveMode === 'car') {
      const car = this.activeCar;
      return { x: car.x, y: car.y, z: car.z };
    }
    return { x: this.charX, y: this.charY, z: this.charZ };
  }

  private updateAtmosphere(dt: number): void {
    const info = this.getEffectiveCycleInfo();
    const { blendA, blendB, t } = info;

    _skyTmp.copy(blendA.sky).lerp(blendB.sky, t);
    _fogTmp.copy(blendA.fog).lerp(blendB.fog, t);
    _sunColTmp.copy(blendA.sunColor).lerp(blendB.sunColor, t);
    _hemiSkyTmp.copy(blendA.hemiSky).lerp(blendB.hemiSky, t);
    _hemiGndTmp.copy(blendA.hemiGround).lerp(blendB.hemiGround, t);

    const sunInt = THREE.MathUtils.lerp(blendA.sunIntensity, blendB.sunIntensity, t);
    const hemiInt = THREE.MathUtils.lerp(blendA.hemiIntensity, blendB.hemiIntensity, t);
    const bEmissive = THREE.MathUtils.lerp(blendA.buildingEmissive, blendB.buildingEmissive, t);
    const lEmissive = THREE.MathUtils.lerp(blendA.lampEmissive, blendB.lampEmissive, t);
    const poolInt = THREE.MathUtils.lerp(blendA.poolLightIntensity, blendB.poolLightIntensity, t);
    const starOp = THREE.MathUtils.lerp(blendA.starOpacity, blendB.starOpacity, t);

    const alpha = 1 - Math.exp(-3.5 * dt);
    this.currentSky.lerp(_skyTmp, alpha);
    this.currentFog.lerp(_fogTmp, alpha);
    (this.scene.fog as THREE.FogExp2).color.copy(this.currentFog);

    this.sunLight.color.lerp(_sunColTmp, alpha);
    this.sunLight.intensity = THREE.MathUtils.damp(this.sunLight.intensity, sunInt, 3.5, dt);

    const focus = this.getActiveFocusPosition();

    this.sunLight.target.position.set(focus.x, 0, focus.z);
    this.sunLight.position.set(
      focus.x + THREE.MathUtils.lerp(blendA.sunPos.x, blendB.sunPos.x, t),
      THREE.MathUtils.lerp(blendA.sunPos.y, blendB.sunPos.y, t),
      focus.z + THREE.MathUtils.lerp(blendA.sunPos.z, blendB.sunPos.z, t),
    );

    this.hemiLight.color.lerp(_hemiSkyTmp, alpha);
    this.hemiLight.groundColor.lerp(_hemiGndTmp, alpha);
    this.hemiLight.intensity = THREE.MathUtils.damp(this.hemiLight.intensity, hemiInt, 3.5, dt);

    this.world.streetLampBulbMat.emissiveIntensity = THREE.MathUtils.damp(
      this.world.streetLampBulbMat.emissiveIntensity,
      lEmissive,
      3.5,
      dt,
    );

    this.world.buildingEmissiveMats.forEach((m) => {
      m.emissiveIntensity = THREE.MathUtils.damp(m.emissiveIntensity, bEmissive, 3.5, dt);
    });

    (this.world.starsPoints.material as THREE.PointsMaterial).opacity = THREE.MathUtils.damp(
      (this.world.starsPoints.material as THREE.PointsMaterial).opacity,
      starOp,
      3.0,
      dt,
    );

    if (this.timeOfDay === 'auto') {
      this.headlightsOn = info.phaseLabel !== 'Day' && info.phaseLabel !== 'Morning';
    }

    if (poolInt > 0.2) {
      const lamps = this.world.lampPositions;
      for (let slot = 0; slot < this.streetPoolLights.length; slot++) {
        this.streetPoolLights[slot].intensity = poolInt;
      }
      let sIdx = 0;
      for (let i = 0; i < lamps.length && sIdx < this.streetPoolLights.length; i++) {
        const lp = lamps[i];
        const dx = lp.x - focus.x;
        const dz = lp.z - focus.z;
        if (dx * dx + dz * dz < 75 * 75) {
          const pl = this.streetPoolLights[sIdx++];
          const ly = (getBridgeHeightAt(lp.x, lp.z) ?? 0.2) + 7.0;
          pl.position.set(lp.x, ly, lp.z);
        }
      }
    } else {
      for (let slot = 0; slot < this.streetPoolLights.length; slot++) {
        this.streetPoolLights[slot].intensity = 0;
      }
    }
  }

  private getTrafficSignalState(): {
    nsState: 'green' | 'yellow' | 'red';
    ewState: 'green' | 'yellow' | 'red';
  } {
    const t = this.trafficClock % 16;
    if (t < 6.5) return { nsState: 'green', ewState: 'red' };
    if (t < 8.0) return { nsState: 'yellow', ewState: 'red' };
    if (t < 14.5) return { nsState: 'red', ewState: 'green' };
    return { nsState: 'red', ewState: 'yellow' };
  }

  private updateTrafficLights(): void {
    const { nsState, ewState } = this.getTrafficSignalState();
    for (const tl of this.world.trafficLights) {
      tl.nsRed.emissiveIntensity = nsState === 'red' ? 2.2 : 0.08;
      tl.nsYellow.emissiveIntensity = nsState === 'yellow' ? 2.2 : 0.08;
      tl.nsGreen.emissiveIntensity = nsState === 'green' ? 2.2 : 0.08;

      tl.ewRed.emissiveIntensity = ewState === 'red' ? 2.2 : 0.08;
      tl.ewYellow.emissiveIntensity = ewState === 'yellow' ? 2.2 : 0.08;
      tl.ewGreen.emissiveIntensity = ewState === 'green' ? 2.2 : 0.08;
    }
  }

  private updateTrafficAgents(dt: number): void {
    const { nsState, ewState } = this.getTrafficSignalState();
    const info = this.getEffectiveCycleInfo();
    const headGlow = info.phaseLabel === 'Day' ? 0.45 : 1.9;
    const focus = this.getActiveFocusPosition();

    for (let i = 0; i < this.trafficAgents.length; i++) {
      const ag = this.trafficAgents[i];
      ag.headlightMat.emissiveIntensity = headGlow;

      if (ag.stunTimer > 0) {
        ag.stunTimer -= dt;
        ag.x += ag.knockVx * dt;
        ag.z += ag.knockVz * dt;
        ag.knockVx *= Math.exp(-3 * dt);
        ag.knockVz *= Math.exp(-3 * dt);
        ag.yaw += ag.spinVel * dt;
        ag.spinVel *= Math.exp(-2.5 * dt);
        ag.y = getDrivableHeight(ag.x, ag.z) + Math.max(0, ag.stunTimer * 0.6);
        ag.mesh.position.set(ag.x, ag.y, ag.z);
        ag.mesh.rotation.y = ag.yaw;

        if (ag.stunTimer <= 0) {
          const p0 = ag.route[ag.segIndex];
          const p1 = ag.route[(ag.segIndex + 1) % ag.route.length];
          ag.x = THREE.MathUtils.lerp(p0.x, p1.x, ag.segProgress);
          ag.z = THREE.MathUtils.lerp(p0.z, p1.z, ag.segProgress);
          ag.y = getDrivableHeight(ag.x, ag.z);
          ag.speed = 0;
        }
        continue;
      }

      const p0 = ag.route[ag.segIndex];
      const p1 = ag.route[(ag.segIndex + 1) % ag.route.length];
      const segDx = p1.x - p0.x;
      const segDz = p1.z - p0.z;
      const segLen = Math.hypot(segDx, segDz);
      const dirX = segDx / segLen;
      const dirZ = segDz / segLen;
      const isMovingNS = Math.abs(dirZ) > Math.abs(dirX);

      let targetSpeed = ag.maxSpeed;

      for (const tl of this.world.trafficLights) {
        const toSigX = tl.x - ag.x;
        const toSigZ = tl.z - ag.z;
        const forwardDist = toSigX * dirX + toSigZ * dirZ;
        const perpDist = Math.abs(-toSigX * dirZ + toSigZ * dirX);
        if (perpDist < 8 && forwardDist > 9 && forwardDist < 22) {
          const state = isMovingNS ? nsState : ewState;
          if (state !== 'green') targetSpeed = 0;
        }
      }

      // Yield before Zebra Crossings whenever pedestrians are actively crossing!
      for (const npc of this.npcs) {
        if (!npc.alive || !npc.isCrossing) continue;
        const dx = npc.x - ag.x;
        const dz = npc.z - ag.z;
        const fDist = dx * dirX + dz * dirZ;
        const pDist = Math.abs(-dx * dirZ + dz * dirX);
        if (pDist < 5.2 && fDist > 3.2 && fDist < 17.5) {
          targetSpeed = 0;
          break;
        }
      }

      const locoPos = this.train.cars[0].group.position;
      if (Math.abs(locoPos.x - RAIL_CITY_X) < 16 && Math.abs(ag.z) < 155) {
        const toRail = (RAIL_CITY_X - ag.x) * dirX;
        if (!isMovingNS && toRail > 6 && toRail < 22) {
          targetSpeed = 0;
        }
      }

      for (let j = 0; j < this.trafficAgents.length; j++) {
        if (i === j) continue;
        const other = this.trafficAgents[j];
        if (other.stunTimer > 0) continue;
        const dx = other.x - ag.x;
        const dz = other.z - ag.z;
        const fDist = dx * dirX + dz * dirZ;
        const pDist = Math.abs(-dx * dirZ + dz * dirX);
        if (pDist < 2.6 && fDist > 0 && fDist < 12) {
          targetSpeed = 0;
        }
      }

      const pdx = focus.x - ag.x;
      const pdz = focus.z - ag.z;
      const pFwd = pdx * dirX + pdz * dirZ;
      const pPerp = Math.abs(-pdx * dirZ + pdz * dirX);
      if (pPerp < 2.8 && pFwd > 0 && pFwd < 12) {
        targetSpeed = 0;
      }

      ag.speed = THREE.MathUtils.damp(ag.speed, targetSpeed, 5.0, dt);
      ag.segProgress += (ag.speed * dt) / segLen;

      if (ag.segProgress >= 1) {
        ag.segProgress -= 1;
        ag.segIndex = (ag.segIndex + 1) % ag.route.length;
      }

      const curP0 = ag.route[ag.segIndex];
      const curP1 = ag.route[(ag.segIndex + 1) % ag.route.length];
      ag.x = THREE.MathUtils.lerp(curP0.x, curP1.x, ag.segProgress);
      ag.z = THREE.MathUtils.lerp(curP0.z, curP1.z, ag.segProgress);
      ag.y = getDrivableHeight(ag.x, ag.z);

      const desiredYaw = Math.atan2(-(curP1.x - curP0.x), -(curP1.z - curP0.z));
      let diff = desiredYaw - ag.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      ag.yaw += diff * Math.min(1, dt * 8);

      ag.mesh.position.set(ag.x, ag.y, ag.z);
      ag.mesh.rotation.y = ag.yaw;

      const wheelSpin = ag.speed * dt * 2.6;
      for (const w of ag.wheels) {
        w.rotation.x -= wheelSpin;
      }
    }
  }

  private updateTrainAlongCurve(dt: number): void {
    if (this.phase === 'playing' && this.driveMode === 'train') {
      const fwdInput =
        (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') ? 1 : 0) +
        this.touchControls.throttle -
        ((this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') ? 1 : 0) +
          this.touchControls.brake) +
        this.joystickControls.throttle;

      const handbrake = this.heldKeys.has('Space') || this.touchControls.drift;
      const boost = this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight') || this.touchControls.nitro;

      const maxTrainFwd = boost ? 38 : 28;
      if (fwdInput > 0) {
        this.trainSpeed += (boost ? 18 : 11) * dt;
      } else if (fwdInput < 0) {
        this.trainSpeed -= 14 * dt;
      } else {
        this.trainSpeed *= Math.exp(-0.55 * dt);
      }
      if (handbrake) {
        this.trainSpeed *= Math.exp(-3.2 * dt);
      }
      this.trainSpeed = THREE.MathUtils.clamp(this.trainSpeed, -16, maxTrainFwd);
      this.sound.updateEngine(Math.abs(this.trainSpeed) / 36, fwdInput, false, boost, true, true);
    } else {
      this.trainSpeed = THREE.MathUtils.damp(this.trainSpeed, 19.5, 1.5, dt);
    }

    this.trainDistance =
      (this.trainDistance + this.trainSpeed * dt + this.railLength * 2) % this.railLength;

    let offset = 0;
    for (let i = 0; i < this.train.cars.length; i++) {
      const car = this.train.cars[i];
      if (i > 0) {
        offset += (this.train.cars[i - 1].length + car.length) * 0.5 + 1.0;
      }
      const d = (this.trainDistance - offset + this.railLength * 2) % this.railLength;
      const u = d / this.railLength;

      this.railwayCurve.getPointAt(u, _vecA);
      this.railwayCurve.getTangentAt(u, _vecB);

      car.group.position.copy(_vecA);
      _lookTarget.copy(_vecA).sub(_vecB);
      car.group.lookAt(_lookTarget);

      if (i === 0) {
        this.trainYaw = Math.atan2(-_vecB.x, -_vecB.z);
      }
    }

    const locoPos = this.train.cars[0].group.position;
    const info = this.getEffectiveCycleInfo();
    const trainLightsActive = this.driveMode === 'train' ? this.headlightsOn : info.phaseLabel !== 'Day';
    this.train.headlight.intensity = trainLightsActive ? 14 : 1.5;
    this.train.headlightMat.emissiveIntensity = trainLightsActive ? 2.6 : 0.35;

    const focus = this.getActiveFocusPosition();
    const distToPlayer = Math.hypot(locoPos.x - focus.x, locoPos.z - focus.z);

    const trainNearCityRail = Math.abs(locoPos.x - RAIL_CITY_X) < 12;
    const trainTailZ = this.train.cars[this.train.cars.length - 1].group.position.z;
    const minTrainZ = Math.min(locoPos.z, trainTailZ);
    const maxTrainZ = Math.max(locoPos.z, trainTailZ);

    const flash = Math.sin(this.elapsed * 12) > 0 ? 2.6 : 0.15;
    for (const gate of this.world.crossingGates) {
      const trainApproaching =
        trainNearCityRail && gate.z >= minTrainZ - 28 && gate.z <= maxTrainZ + 28;
      const targetArmAngle = trainApproaching ? 0 : Math.PI * 0.44;

      gate.lampMat.emissiveIntensity = trainApproaching ? flash : 0.1;
      for (const arm of gate.arms) {
        arm.rotation.x = THREE.MathUtils.damp(arm.rotation.x, targetArmAngle, 5.5, dt);
      }

      if (trainApproaching && this.phase === 'playing' && this.driveMode === 'car' && distToPlayer < 120) {
        this.sound.playTrainHorn(distToPlayer);
      }
    }
  }

  private updateMetroAlongCurve(dt: number): void {
    if (this.phase === 'playing' && this.driveMode === 'metro') {
      const fwdInput =
        (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') ? 1 : 0) +
        this.touchControls.throttle -
        ((this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') ? 1 : 0) +
          this.touchControls.brake) +
        this.joystickControls.throttle;

      const boost = this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight') || this.touchControls.nitro;
      const maxMetro = boost ? 36 : 26;
      if (fwdInput > 0) this.metroSpeed += 14 * dt;
      else if (fwdInput < 0) this.metroSpeed -= 16 * dt;
      else this.metroSpeed *= Math.exp(-0.9 * dt);
      this.metroSpeed = THREE.MathUtils.clamp(this.metroSpeed, -14, maxMetro);
      this.sound.updateEngine(Math.abs(this.metroSpeed) / 34, fwdInput, false, boost, true, true);
    } else {
      if (this.metroStationPause > 0) {
        this.metroStationPause -= dt;
        this.metroSpeed = THREE.MathUtils.damp(this.metroSpeed, 0, 6, dt);
      } else {
        this.metroSpeed = THREE.MathUtils.damp(this.metroSpeed, 21, 2.5, dt);
      }
    }

    const prevLead = this.world.metroCars[0].position;
    this.metroDistance =
      (this.metroDistance + this.metroSpeed * dt + this.metroLength * 2) % this.metroLength;

    for (let i = 0; i < this.world.metroCars.length; i++) {
      const car = this.world.metroCars[i];
      const d = (this.metroDistance - i * 13.4 + this.metroLength * 2) % this.metroLength;
      const u = d / this.metroLength;

      this.metroCurve.getPointAt(u, _vecA);
      this.metroCurve.getTangentAt(u, _vecB);

      car.position.copy(_vecA);
      _lookTarget.copy(_vecA).sub(_vecB);
      car.lookAt(_lookTarget);

      if (i === 0) {
        this.metroYaw = Math.atan2(-_vecB.x, -_vecB.z);
      }
    }

    // Brief automatic dwell at Elevated Metro Stations when in auto-cruise
    if (this.driveMode !== 'metro' && this.metroStationPause <= 0) {
      const lead = this.world.metroCars[0].position;
      const nearSouthStn = Math.hypot(lead.x + 15, lead.z - 52) < 1.2 && Math.hypot(prevLead.x + 15, prevLead.z - 52) >= 1.2;
      const nearNorthStn = Math.hypot(lead.x + 110, lead.z + 52) < 1.2 && Math.hypot(prevLead.x + 110, prevLead.z + 52) >= 1.2;
      if (nearSouthStn || nearNorthStn) {
        this.metroStationPause = 2.2;
      }
    }
  }

  private updateHangingOceanMetro(dt: number): void {
    if (this.oceanMetroStopLock > 0) this.oceanMetroStopLock = Math.max(0, this.oceanMetroStopLock - dt);

    if (this.phase === 'playing' && this.driveMode === 'oceanMetro') {
      const fwdInput =
        (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') ? 1 : 0) +
        this.touchControls.throttle -
        ((this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') ? 1 : 0) +
          this.touchControls.brake) +
        this.joystickControls.throttle;
      const boost = this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight') || this.touchControls.nitro;
      const maxSpd = boost ? 48 : 34;
      if (fwdInput > 0) this.oceanMetroSpeed += 18 * dt;
      else if (fwdInput < 0) this.oceanMetroSpeed -= 18 * dt;
      else this.oceanMetroSpeed *= Math.exp(-0.9 * dt);
      this.oceanMetroSpeed = THREE.MathUtils.clamp(this.oceanMetroSpeed, -18, maxSpd);
      this.sound.updateEngine(Math.abs(this.oceanMetroSpeed) / 42, fwdInput, false, boost, true, true);
    } else {
      if (this.oceanMetroPause > 0) {
        this.oceanMetroPause -= dt;
        this.oceanMetroSpeed = THREE.MathUtils.damp(this.oceanMetroSpeed, 0, 7, dt);
      } else {
        this.oceanMetroSpeed = THREE.MathUtils.damp(this.oceanMetroSpeed, 29, 2.8, dt);
      }
    }

    this.oceanMetroDistance =
      (this.oceanMetroDistance + this.oceanMetroSpeed * dt + this.hangingMetroLength * 2) %
      this.hangingMetroLength;

    for (let i = 0; i < this.world.oceanMetroCars.length; i++) {
      const car = this.world.oceanMetroCars[i];
      const d =
        (this.oceanMetroDistance - i * 12.6 + this.hangingMetroLength * 2) %
        this.hangingMetroLength;
      const u = d / this.hangingMetroLength;
      this.hangingMetroCurve.getPointAt(u, _vecA);
      this.hangingMetroCurve.getTangentAt(u, _vecB);

      car.position.copy(_vecA);
      _lookTarget.copy(_vecA).sub(_vecB);
      car.lookAt(_lookTarget);
      if (i === 0) {
        this.oceanMetroYaw = Math.atan2(-_vecB.x, -_vecB.z);
      }
    }

    const lead = this.world.oceanMetroCars[0].position;
    const atCityStn = Math.abs(lead.x - HANGING_METRO_CITY_STN.x) < 4.5 && Math.abs(lead.z) < 6;
    const atNycStn = Math.abs(lead.x - HANGING_METRO_NYC_STN.x) < 4.5 && Math.abs(lead.z) < 6;

    if (this.driveMode !== 'oceanMetro' && this.oceanMetroPause <= 0 && this.oceanMetroStopLock <= 0) {
      if (atCityStn || atNycStn) {
        this.oceanMetroPause = 3.4;
        this.oceanMetroStopLock = 11.0;
      }
    }

    // Animate Passengers on City & NYC Hanging Ocean Metro Station Platforms boarding/alighting!
    const boardingCity = atCityStn && (this.oceanMetroPause > 0 || Math.abs(this.oceanMetroSpeed) < 3);
    const boardingNyc = atNycStn && (this.oceanMetroPause > 0 || Math.abs(this.oceanMetroSpeed) < 3);
    for (const p of this.world.oceanMetroPassengers) {
      const activeBoard = p.station === 'city' ? boardingCity : boardingNyc;
      const targetZ = activeBoard ? (p.baseZ > 0 ? 7.6 : -7.6) : p.baseZ;
      const curZ = p.mesh.position.z;
      const dz = targetZ - curZ;
      if (Math.abs(dz) > 0.08) {
        p.mesh.position.z = THREE.MathUtils.damp(curZ, targetZ, 3.2, dt);
        p.mesh.position.y = 12.15 + Math.abs(Math.sin(this.elapsed * 9 + p.phase)) * 0.08;
        p.mesh.rotation.y = dz > 0 ? Math.PI : 0;
      } else {
        p.mesh.position.y = 12.15;
      }
    }
  }

  private updateOceanTrain(dt: number): void {
    if (this.phase === 'playing' && this.driveMode === 'oceanTrain') {
      const fwdInput =
        (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') ? 1 : 0) +
        this.touchControls.throttle -
        ((this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') ? 1 : 0) +
          this.touchControls.brake) +
        this.joystickControls.throttle;
      const boost = this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight') || this.touchControls.nitro;
      const maxSpd = boost ? 54 : 38;
      if (fwdInput > 0) this.oceanTrainSpeed += 18 * dt;
      else if (fwdInput < 0) this.oceanTrainSpeed -= 18 * dt;
      else this.oceanTrainSpeed *= Math.exp(-0.7 * dt);
      this.oceanTrainSpeed = THREE.MathUtils.clamp(this.oceanTrainSpeed, -18, maxSpd);
      this.sound.updateEngine(Math.abs(this.oceanTrainSpeed) / 48, fwdInput, false, boost, true, true);
    } else {
      this.oceanTrainSpeed = THREE.MathUtils.damp(this.oceanTrainSpeed, 32, 1.8, dt);
    }

    this.oceanTrainDistance =
      (this.oceanTrainDistance + this.oceanTrainSpeed * dt + this.oceanTrainLength * 2) %
      this.oceanTrainLength;

    for (let i = 0; i < this.world.oceanTrainCars.length; i++) {
      const car = this.world.oceanTrainCars[i];
      const d =
        (this.oceanTrainDistance - i * 15.2 + this.oceanTrainLength * 2) % this.oceanTrainLength;
      const u = d / this.oceanTrainLength;
      this.oceanTrainCurve.getPointAt(u, _vecA);
      this.oceanTrainCurve.getTangentAt(u, _vecB);

      car.position.copy(_vecA);
      _lookTarget.copy(_vecA).sub(_vecB);
      car.lookAt(_lookTarget);
      if (i === 0) {
        this.oceanTrainYaw = Math.atan2(-_vecB.x, -_vecB.z);
      }
    }
  }

  private updateOceanCreatures(dt: number): void {
    const t = this.elapsed;
    for (const c of this.world.oceanCreatures) {
      const ang = t * c.angularSpeed + c.phase;
      const nextX = c.centerX + Math.cos(ang) * c.radiusX;
      const nextZ = c.centerZ + Math.sin(ang) * c.radiusZ;
      const vx = -Math.sin(ang) * c.radiusX * c.angularSpeed;
      const vz = Math.cos(ang) * c.radiusZ * c.angularSpeed;
      const yaw = Math.atan2(-vx, -vz);

      const waveY =
        c.kind === 'shark'
          ? WATER_LEVEL - 0.18 + Math.sin(t * 2.2 + c.phase) * 0.14
          : WATER_LEVEL - 0.05 + Math.sin(t * 1.6 + c.phase) * 0.07;

      c.group.position.set(nextX, waveY, nextZ);
      c.group.rotation.y = yaw;
      c.group.rotation.z = Math.sin(t * 2.4 + c.phase) * 0.06;
      c.tailPivot.rotation.y = Math.sin(t * (c.kind === 'shark' ? 6.5 : 4.2) + c.phase) * 0.42;
      void dt;
    }
  }

  private updateAirportCycle(dt: number): void {
    this.world.atcRadar.rotation.y += dt * 1.4;
    this.world.jetStrobeMat.emissiveIntensity = Math.sin(this.elapsed * 9) > 0.35 ? 3.2 : 0.15;

    this.flightClock = (this.flightClock + dt) % 52;
    const t = this.flightClock;

    const jet = this.world.passengerJet;
    let pitch = 0;
    let roll = 0;

    if (t < 12) {
      // Phase 1: Boarding Passengers at Gate A1 (-327, 0, -4)
      this.flightStatus = 'Boarding Gate A1';
      this.planeX = -327;
      this.planeY = 0;
      this.planeZ = -4;
      this.planeYaw = 0;

      const boardProg = t / 12;
      for (const p of this.world.boardingPassengers) {
        const localProg = (boardProg * 1.4 - p.phaseOffset * 0.55);
        if (localProg < 0) {
          p.mesh.visible = true;
          p.mesh.position.set(-304 - p.phaseOffset * 14, 0.04, -8);
        } else if (localProg < 1) {
          p.mesh.visible = true;
          const px = THREE.MathUtils.lerp(-304 - p.phaseOffset * 10, -324, localProg);
          const bob = Math.abs(Math.sin(this.elapsed * 9 + p.phaseOffset * 8)) * 0.1;
          p.mesh.position.set(px, 0.04 + bob, -8);
          p.mesh.rotation.y = Math.PI / 2;
        } else {
          p.mesh.visible = false; // Safely boarded inside jet!
        }
      }
    } else {
      // Passengers inside aircraft during taxi & flight
      for (const p of this.world.boardingPassengers) {
        p.mesh.visible = false;
      }

      if (t < 19) {
        // Phase 2: Taxi from Gate A1 (-327, -4) to Runway South threshold (-362, 165)
        this.flightStatus = 'Taxiing to Runway';
        const k = (t - 12) / 7;
        const s = k * k * (3 - 2 * k);
        if (s < 0.45) {
          const u = s / 0.45;
          this.planeX = THREE.MathUtils.lerp(-327, AIRPORT_RUNWAY_X, u);
          this.planeZ = THREE.MathUtils.lerp(-4, 105, u);
          this.planeYaw = THREE.MathUtils.lerp(0, Math.PI * 0.78, Math.sin(u * Math.PI));
        } else {
          const u = (s - 0.45) / 0.55;
          this.planeX = AIRPORT_RUNWAY_X;
          this.planeZ = THREE.MathUtils.lerp(105, 165, u);
          this.planeYaw = THREE.MathUtils.lerp(Math.PI, 0, u);
        }
        this.planeY = 0;
      } else if (t < 27) {
        // Phase 3: Runway Acceleration & Takeoff North
        this.flightStatus = 'Taking Off · RWY 36';
        const k = (t - 19) / 8;
        const easeIn = k * k;
        this.planeX = AIRPORT_RUNWAY_X;
        this.planeZ = THREE.MathUtils.lerp(165, -175, easeIn);
        if (k > 0.45) {
          const air = (k - 0.45) / 0.55;
          this.planeY = air * air * 32;
          pitch = air * 0.22;
        } else {
          this.planeY = 0;
        }
        this.planeYaw = 0;
      } else if (t < 42) {
        // Phase 4: Scenic Cruise Over City Sandbox
        this.flightStatus = 'In Flight Over City';
        const k = THREE.MathUtils.clamp((t - 27) / 15, 0, 1);
        this.flightCruiseCurve.getPointAt(k, _vecA);
        this.flightCruiseCurve.getTangentAt(k, _vecB);
        this.planeX = _vecA.x;
        this.planeY = _vecA.y;
        this.planeZ = _vecA.z;
        this.planeYaw = Math.atan2(-_vecB.x, -_vecB.z);
        pitch = Math.asin(THREE.MathUtils.clamp(_vecB.y, -0.35, 0.35));
        roll = 0.24;
      } else {
        // Phase 5: Final Approach, Landing & Taxi Back to Gate A1
        this.flightStatus = 'Landing · Returning to Gate';
        const k = (t - 42) / 10;
        if (k < 0.45) {
          const u = k / 0.45;
          this.planeX = AIRPORT_RUNWAY_X;
          this.planeZ = THREE.MathUtils.lerp(-265, -75, u);
          this.planeY = (1 - u) * (1 - u) * 36;
          this.planeYaw = Math.PI;
          pitch = -(1 - u) * 0.14;
        } else if (k < 0.75) {
          const u = (k - 0.45) / 0.3;
          this.planeX = AIRPORT_RUNWAY_X;
          this.planeZ = THREE.MathUtils.lerp(-75, 110, u);
          this.planeY = 0;
          this.planeYaw = Math.PI;
        } else {
          const u = (k - 0.75) / 0.25;
          const s = u * u * (3 - 2 * u);
          this.planeX = THREE.MathUtils.lerp(AIRPORT_RUNWAY_X, -327, s);
          this.planeZ = THREE.MathUtils.lerp(110, -4, s);
          this.planeY = 0;
          this.planeYaw = THREE.MathUtils.lerp(Math.PI, 0, s);
        }
      }
    }

    jet.position.set(this.planeX, this.planeY, this.planeZ);
    jet.rotation.set(pitch, this.planeYaw, roll);
  }

  private updateWorldLiftsAndGarage(dt: number): void {
    // Smooth gentle constant-glide elevator movement ("aaram aaram se") on ALL buildings!
    for (const lift of this.world.lifts) {
      const diff = lift.targetY - lift.currentY;
      if (Math.abs(diff) > 0.005) {
        const smoothSpeed = Math.min(lift.speedMetersPerSec, Math.max(0.85, Math.abs(diff) * 2.1));
        const step = smoothSpeed * dt;
        lift.currentY = Math.abs(diff) <= step ? lift.targetY : lift.currentY + Math.sign(diff) * step;
      } else {
        lift.currentY = lift.targetY;
      }
      lift.cabin.position.y = lift.currentY;
    }

    if (this.garageUnlocked) {
      const focus = this.getActiveFocusPosition();
      const distToGarage = Math.hypot(focus.x - HOME_GARAGE_POS.x, focus.z - HOME_GARAGE_POS.z);
      this.garageDoorOpen = this.garageManualHold || distToGarage < 14.5;
    } else {
      this.garageDoorOpen = false;
    }

    const targetShutterY = this.garageDoorOpen ? 6.5 : 2.2;
    this.garageShutterY = THREE.MathUtils.damp(this.garageShutterY, targetShutterY, 6.0, dt);
    this.world.garageShutter.position.y = this.garageShutterY;
  }

  private computeNearbyInteraction(): void {
    if (this.driveMode !== 'foot') {
      this.nearbyInteraction = null;
      return;
    }

    // 1. Check nearby Military Tanks
    for (const t of this.tanks) {
      const d = Math.hypot(this.charX - t.x, this.charZ - t.z);
      if (d < 5.6 && Math.abs(this.charY - t.y) < 3.5) {
        this.nearbyInteraction = {
          kind: 'enterTank',
          label: `Drive ${t.rig.name} [E]`,
          tankId: t.rig.id,
        };
        return;
      }
    }

    // 2. Check nearby Flyable Fighter Jets
    for (const j of this.jets) {
      const d = Math.hypot(this.charX - j.x, this.charZ - j.z);
      if (d < 7.2 && Math.abs(this.charY - j.y) < 4.5) {
        this.nearbyInteraction = {
          kind: 'enterJet',
          label: `Fly ${j.rig.name} [E]`,
          jetId: j.rig.id,
        };
        return;
      }
    }

    // 3. Check nearby Supercars
    let closestCar: PlayerCarState | null = null;
    let closestCarDist = 4.4;
    for (const c of this.cars) {
      const d = Math.hypot(this.charX - c.x, this.charZ - c.z);
      if (d < closestCarDist && Math.abs(this.charY - c.y) < 3.0) {
        closestCarDist = d;
        closestCar = c;
      }
    }
    if (closestCar) {
      this.nearbyInteraction = {
        kind: 'enterCar',
        label: `Enter ${closestCar.rig.name} [E]`,
        carId: closestCar.rig.id,
      };
      return;
    }

    // 4. Check Grand National Bank ($20B Vault Door & Cash Loot)
    if (!this.bankVaultOpen && Math.hypot(this.charX - BANK_VAULT_DOOR_POS.x, this.charZ - BANK_VAULT_DOOR_POS.z) < 5.2 && this.charY < 5) {
      this.nearbyInteraction = {
        kind: 'robBank',
        label: 'Crack $20B Bank Vault [E]',
        stage: 'openVault',
      };
      return;
    }
    if (
      this.bankVaultOpen &&
      this.bankLootRemaining > 0 &&
      Math.hypot(this.charX - BANK_VAULT_LOOT_POS.x, this.charZ - BANK_VAULT_LOOT_POS.z) < 6.2 &&
      this.charY < 5
    ) {
      this.nearbyInteraction = {
        kind: 'robBank',
        label: 'Loot $20,000,000,000 ($20B) Cash [E]',
        stage: 'lootCash',
      };
      return;
    }

    // 5. Check Roadside Food Shops ("Health Bar Diners")
    for (const shop of FOOD_SHOPS) {
      if (Math.hypot(this.charX - shop.x, this.charZ - shop.z) < 6.4 && this.charY < 4) {
        this.nearbyInteraction = {
          kind: 'eatFood',
          label: `Eat Meal (+100 HP · $25) at ${shop.name} [E]`,
          shopName: shop.name,
        };
        return;
      }
    }

    // 6. Check Garage PIN Keypad
    if (Math.hypot(this.charX - GARAGE_KEYPAD_X, this.charZ - GARAGE_KEYPAD_Z) < 4.5 && this.charY < 3) {
      this.nearbyInteraction = {
        kind: 'garageKeypad',
        label: this.garageUnlocked ? 'Garage Auto-Gate Active (Walk Inside)' : 'Enter Garage PIN Code [E]',
        isOpen: this.garageUnlocked,
      };
      return;
    }

    // 7. Check ALL Building & Landmark Panoramic Glass Lifts
    for (const lift of this.world.lifts) {
      const dist = Math.hypot(this.charX - lift.shaftX, this.charZ - lift.shaftZ);
      const liftWorldY = lift.baseY + lift.currentY;
      if (dist < 4.4 && Math.abs(this.charY - liftWorldY) < 4.5) {
        this.activeLiftId = lift.id;
        const nextIdx = (lift.currentFloor + 1) % lift.floors.length;
        this.nearbyInteraction = {
          kind: 'elevator',
          liftId: lift.id,
          label: `${lift.buildingName} Lift → ${lift.floorNames[nextIdx]} [E]`,
        };
        return;
      }
      if (
        lift.roofBounds &&
        this.charY >= lift.roofBounds.y - 3.5 &&
        this.charX >= lift.roofBounds.minX - 2 &&
        this.charX <= lift.roofBounds.maxX + 4.5 &&
        this.charZ >= lift.roofBounds.minZ - 2 &&
        this.charZ <= lift.roofBounds.maxZ + 2
      ) {
        this.activeLiftId = lift.id;
      }
    }

    // 8. Check Freight Train Station / Locomotive
    const locoPos = this.train.cars[0].group.position;
    if (Math.hypot(this.charX - locoPos.x, this.charZ - locoPos.z) < 12 || Math.hypot(this.charX + 75.5, this.charZ - 45) < 8) {
      this.nearbyInteraction = {
        kind: 'boardTrain',
        label: 'Drive Container Train [E / T]',
      };
      return;
    }

    // 9. Check Elevated City Metro Station
    if (Math.hypot(this.charX + 15, this.charZ - 52) < 9 || Math.hypot(this.charX + 110, this.charZ + 52) < 9) {
      this.nearbyInteraction = {
        kind: 'boardMetro',
        label: 'Drive City Metro [E / Y]',
      };
      return;
    }

    // 10. Check Japan Hanging Ocean Metro Terminals (City Sandbox East & NYC West)
    const oceanLead = this.world.oceanMetroCars[0]?.position;
    if (
      Math.hypot(this.charX - HANGING_METRO_CITY_STN.x, this.charZ - HANGING_METRO_CITY_STN.z) < 22 ||
      Math.hypot(this.charX - HANGING_METRO_NYC_STN.x, this.charZ - HANGING_METRO_NYC_STN.z) < 22 ||
      (oceanLead && Math.hypot(this.charX - oceanLead.x, this.charZ - oceanLead.z) < 12)
    ) {
      this.nearbyInteraction = {
        kind: 'boardOceanMetro',
        label: 'Ride Hanging Ocean Metro (City ↔ NYC) [E / U]',
      };
      return;
    }

    // 11. Check Golden Gate Ocean Express Train
    const oceanTrainLead = this.world.oceanTrainCars[0]?.position;
    if (oceanTrainLead && Math.hypot(this.charX - oceanTrainLead.x, this.charZ - oceanTrainLead.z) < 14) {
      this.nearbyInteraction = {
        kind: 'boardOceanTrain',
        label: 'Drive Golden Gate Ocean Train [E]',
      };
      return;
    }

    this.nearbyInteraction = null;
  }

  private findShaftLiftAt(x: number, z: number): WorldLift | null {
    for (const lift of this.world.lifts) {
      if (Math.abs(x - lift.shaftX) <= 2.35 && Math.abs(z - lift.shaftZ) <= 2.35) {
        return lift;
      }
    }
    return null;
  }

  private findRoofLiftAt(x: number, z: number, curY: number): WorldLift | null {
    for (const lift of this.world.lifts) {
      const rb = lift.roofBounds;
      if (!rb || curY < rb.y - 4.2) continue;
      const inRoof = x >= rb.minX && x <= rb.maxX && z >= rb.minZ && z <= rb.maxZ;
      const minCorridorX = Math.min(rb.maxX, lift.shaftX);
      const maxCorridorX = Math.max(rb.minX, lift.shaftX);
      const inSkybridge =
        Math.abs(z - lift.shaftZ) <= 2.4 && x >= minCorridorX - 0.5 && x <= maxCorridorX + 0.5;
      if (inRoof || inSkybridge) return lift;
    }
    return null;
  }

  private getCharacterSurfaceHeight(x: number, z: number, curY: number): number {
    const shaftLift = this.findShaftLiftAt(x, z);
    if (shaftLift) {
      return shaftLift.baseY + shaftLift.currentY + 0.14;
    }
    const roofLift = this.findRoofLiftAt(x, z, curY);
    if (roofLift && roofLift.roofBounds) {
      return roofLift.roofBounds.y;
    }
    return getDrivableHeight(x, z);
  }

  private updateFootPhysics(dt: number): void {
    const keyFwd =
      (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') ? 1 : 0) +
      this.touchControls.throttle -
      ((this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') ? 1 : 0) +
        this.touchControls.brake);

    const joySteer = this.joystickControls.steer;
    const joyFwd =
      Math.abs(joySteer) > 0.22 && this.joystickControls.throttle >= -0.15
        ? Math.max(this.joystickControls.throttle, Math.abs(joySteer) * 0.58)
        : this.joystickControls.throttle;

    const fwdInput = THREE.MathUtils.clamp(keyFwd + joyFwd, -1, 1);

    const turnInput = THREE.MathUtils.clamp(
      (this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft') ? 1 : 0) -
        (this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight') ? 1 : 0) +
        this.touchControls.steer +
        joySteer,
      -1,
      1,
    );

    const sprinting = this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight') || this.touchControls.nitro;

    this.charYaw += turnInput * 3.1 * this.cameraSensitivity * dt;
    const maxWalk = sprinting ? 15.5 : 8.8;
    const targetSpeed = fwdInput * maxWalk;
    this.charSpeed = THREE.MathUtils.damp(this.charSpeed, targetSpeed, 11, dt);

    const sinY = Math.sin(this.charYaw);
    const cosY = Math.cos(this.charYaw);

    let nextX = THREE.MathUtils.clamp(this.charX - sinY * this.charSpeed * dt, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
    let nextZ = THREE.MathUtils.clamp(this.charZ - cosY * this.charSpeed * dt, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);

    // Keep character safely inside moving lift cabin mid-air or within rooftop sky-deck perimeter
    const ridingLift = this.findShaftLiftAt(this.charX, this.charZ);
    const roofLift = this.findRoofLiftAt(this.charX, this.charZ, this.charY);
    if (
      ridingLift &&
      ridingLift.currentY > 1.8 &&
      Math.abs(ridingLift.targetY - ridingLift.currentY) > 0.08
    ) {
      nextX = THREE.MathUtils.clamp(nextX, ridingLift.shaftX - 1.45, ridingLift.shaftX + 1.45);
      nextZ = THREE.MathUtils.clamp(nextZ, ridingLift.shaftZ - 1.45, ridingLift.shaftZ + 1.45);
    } else if (roofLift && roofLift.roofBounds) {
      const rb = roofLift.roofBounds;
      const onNextShaft = Math.abs(nextX - roofLift.shaftX) <= 2.15 && Math.abs(nextZ - roofLift.shaftZ) <= 2.15;
      const minCorridorX = Math.min(rb.maxX, roofLift.shaftX);
      const maxCorridorX = Math.max(rb.minX, roofLift.shaftX);
      const onNextBridge =
        Math.abs(nextZ - roofLift.shaftZ) <= 1.85 && nextX >= minCorridorX - 0.5 && nextX <= maxCorridorX + 0.5;
      if (!onNextShaft && !onNextBridge) {
        nextX = THREE.MathUtils.clamp(nextX, rb.minX + 0.5, rb.maxX - 0.5);
        nextZ = THREE.MathUtils.clamp(nextZ, rb.minZ + 0.5, rb.maxZ - 0.5);
      }
    }

    // Solid AABB collision on foot honoring minY and allowing rooftop walking above box.height
    const r = 0.65;
    const charTop = this.charY + 1.8;
    for (const box of this.world.colliders) {
      if (box === this.world.garageDoorCollider && this.garageDoorOpen && this.garageShutterY > 3.8) continue;
      if (box.tag === 'home-upper' && this.charY >= 32.0) continue;
      const boxMinY = box.minY ?? 0;
      if (charTop <= boxMinY || this.charY >= box.height - 0.6) continue;
      if (
        nextX + r > box.minX &&
        nextX - r < box.maxX &&
        nextZ + r > box.minZ &&
        nextZ - r < box.maxZ
      ) {
        const overlapL = nextX + r - box.minX;
        const overlapR = box.maxX - (nextX - r);
        const overlapT = nextZ + r - box.minZ;
        const overlapB = box.maxZ - (nextZ - r);
        const minOverlap = Math.min(overlapL, overlapR, overlapT, overlapB);
        if (minOverlap === overlapL) nextX = box.minX - r - 0.03;
        else if (minOverlap === overlapR) nextX = box.maxX + r + 0.03;
        else if (minOverlap === overlapT) nextZ = box.minZ - r - 0.03;
        else nextZ = box.maxZ + r + 0.03;
      }
    }

    const groundCheck = this.getCharacterSurfaceHeight(nextX, nextZ, this.charY);
    if (groundCheck < WATER_LEVEL - 0.5 && getBridgeHeightAt(nextX, nextZ) === null) {
      nextX = this.charX;
      nextZ = this.charZ;
    }

    this.charX = nextX;
    this.charZ = nextZ;
    const targetY = this.getCharacterSurfaceHeight(this.charX, this.charZ, this.charY);
    if (ridingLift) {
      // Zero-lag flush lock onto smooth lift platform so there's never vertical jitter!
      this.charY = targetY;
      this.charVy = 0;
      this.charGrounded = true;
    } else {
      this.charVy -= 26 * dt;
      this.charY += this.charVy * dt;
      if (this.charY <= targetY) {
        this.charY = targetY;
        this.charVy = 0;
        this.charGrounded = true;
      } else {
        this.charGrounded = false;
      }
    }

    this.character.root.visible = true;
    this.character.root.position.set(this.charX, this.charY, this.charZ);
    this.character.root.rotation.y = this.charYaw;

    // Realistic 2-segment articulated walk/run & idle breathing animation
    const speedMag = Math.abs(this.charSpeed);
    if (speedMag > 0.35) {
      const freq = sprinting ? 14 : 9.2;
      this.walkAnimTime += dt * freq;
      const amp = Math.min(0.82, speedMag * 0.082);
      const s = Math.sin(this.walkAnimTime);
      const c = Math.cos(this.walkAnimTime);

      this.character.leftLeg.rotation.x = s * amp;
      this.character.rightLeg.rotation.x = -s * amp;
      this.character.leftShin.rotation.x = -Math.max(0, -s) * (sprinting ? 1.05 : 0.72);
      this.character.rightShin.rotation.x = -Math.max(0, s) * (sprinting ? 1.05 : 0.72);

      this.character.leftArm.rotation.x = -s * amp * 0.85;
      this.character.rightArm.rotation.x = s * amp * 0.85;
      this.character.leftForearm.rotation.x = 0.25 + Math.max(0, s) * 0.45;
      this.character.rightForearm.rotation.x = 0.25 + Math.max(0, -s) * 0.45;

      this.character.torsoGroup.rotation.x = THREE.MathUtils.damp(
        this.character.torsoGroup.rotation.x,
        sprinting ? -0.14 : -0.05,
        10,
        dt,
      );
      this.character.torsoGroup.rotation.y = c * 0.07;
      this.character.torsoGroup.position.y = 0.88 + Math.abs(s) * 0.035;
      this.character.headGroup.rotation.y = -c * 0.05;
    } else {
      const idleBreath = Math.sin(this.elapsed * 2.2) * 0.015;
      this.character.leftLeg.rotation.x = THREE.MathUtils.damp(this.character.leftLeg.rotation.x, 0, 12, dt);
      this.character.rightLeg.rotation.x = THREE.MathUtils.damp(this.character.rightLeg.rotation.x, 0, 12, dt);
      this.character.leftShin.rotation.x = THREE.MathUtils.damp(this.character.leftShin.rotation.x, 0, 12, dt);
      this.character.rightShin.rotation.x = THREE.MathUtils.damp(this.character.rightShin.rotation.x, 0, 12, dt);
      this.character.leftArm.rotation.x = THREE.MathUtils.damp(this.character.leftArm.rotation.x, 0.04, 12, dt);
      this.character.rightArm.rotation.x = THREE.MathUtils.damp(this.character.rightArm.rotation.x, 0.04, 12, dt);
      this.character.leftForearm.rotation.x = THREE.MathUtils.damp(this.character.leftForearm.rotation.x, 0.14, 12, dt);
      this.character.rightForearm.rotation.x = THREE.MathUtils.damp(this.character.rightForearm.rotation.x, 0.14, 12, dt);
      this.character.torsoGroup.rotation.x = THREE.MathUtils.damp(this.character.torsoGroup.rotation.x, idleBreath, 10, dt);
      this.character.torsoGroup.rotation.y = THREE.MathUtils.damp(this.character.torsoGroup.rotation.y, 0, 10, dt);
      this.character.torsoGroup.position.y = 0.88 + idleBreath * 0.4;
      this.character.headGroup.rotation.y = Math.sin(this.elapsed * 0.9) * 0.06;
    }

    this.sound.updateEngine(0, 0, false, false, false);
    this.checkMissionBeacon(this.charX, this.charZ);
  }

  private updateCarPhysics(dt: number): void {
    // Turn off spotlights on non-active parked supercars
    for (let i = 0; i < this.cars.length; i++) {
      if (this.driveMode !== 'car' || i !== this.activeCarIndex) {
        this.cars[i].rig.headlightLeft.intensity = 0;
        this.cars[i].rig.headlightRight.intensity = 0;
        this.cars[i].rig.nitroFlames.forEach((f) => (f.visible = false));
      }
    }

    if (this.driveMode !== 'car') return;
    const car = this.activeCar;

    const fwdInput = THREE.MathUtils.clamp(
      (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') ? 1 : 0) +
        this.touchControls.throttle -
        ((this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') ? 1 : 0) +
          this.touchControls.brake) +
        this.joystickControls.throttle,
      -1,
      1,
    );

    const steerInput = THREE.MathUtils.clamp(
      (this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft') ? 1 : 0) -
        (this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight') ? 1 : 0) +
        this.touchControls.steer +
        this.joystickControls.steer,
      -1,
      1,
    );

    const handbrake = this.heldKeys.has('Space') || this.touchControls.drift;
    const wantNitro =
      (this.heldKeys.has('ShiftLeft') ||
        this.heldKeys.has('ShiftRight') ||
        this.touchControls.nitro) &&
      this.nitro > 4 &&
      fwdInput > 0;

    if (wantNitro) {
      this.nitro = Math.max(0, this.nitro - 28 * dt);
    } else {
      this.nitro = Math.min(100, this.nitro + 7.5 * dt);
    }

    const maxFwdSpeed = wantNitro ? 64 : 47;
    const maxRevSpeed = -18;
    const accelRate = wantNitro ? 38 : 25;

    if (fwdInput > 0) {
      car.speed += accelRate * dt;
    } else if (fwdInput < 0) {
      if (car.speed > 2) car.speed -= 42 * dt;
      else car.speed -= 18 * dt;
    } else {
      car.speed *= Math.exp(-1.45 * dt);
    }

    if (handbrake) car.speed *= Math.exp(-1.8 * dt);
    car.speed = THREE.MathUtils.clamp(car.speed, maxRevSpeed, maxFwdSpeed);

    const targetSteer = steerInput * 0.52;
    car.steerAngle = THREE.MathUtils.damp(car.steerAngle, targetSteer, 11, dt);

    const speedFactor = THREE.MathUtils.clamp(Math.abs(car.speed) / 10, 0, 1);
    const turnDir = car.speed >= -0.2 ? 1 : -1;
    const driftMultiplier = handbrake ? 1.55 : 1.0;
    car.yaw += car.steerAngle * 3.1 * speedFactor * turnDir * driftMultiplier * dt;

    const targetSlip = handbrake && Math.abs(car.speed) > 8 ? steerInput * 0.34 : 0;
    car.driftSlip = THREE.MathUtils.damp(car.driftSlip, targetSlip, 6, dt);

    const moveYaw = car.yaw - car.driftSlip * 0.45;
    const sinY = Math.sin(moveYaw);
    const cosY = Math.cos(moveYaw);

    // Sub-step motion at high speeds so supercars NEVER tunnel through buildings or garage walls!
    const steps = Math.abs(car.speed) * dt > 1.1 ? 3 : 1;
    const subDt = dt / steps;
    let nextX = car.x;
    let nextZ = car.z;
    let collided = false;
    let impactSpeed = 0;
    const r = 1.65;
    const carTop = car.y + 1.65;

    for (let s = 0; s < steps; s++) {
      nextX = THREE.MathUtils.clamp(nextX - sinY * car.speed * subDt, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
      nextZ = THREE.MathUtils.clamp(nextZ - cosY * car.speed * subDt, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);

      const groundNext = getDrivableHeight(nextX, nextZ);
      if (getBridgeHeightAt(nextX, nextZ) === null && groundNext > 29) {
        nextX = car.x;
        nextZ = car.z;
        car.speed *= -0.25;
      }

      // Guardrails inside Mountain Tunnel so car drives smoothly inside tunnel without mountain clip
      if (nextZ >= TUNNEL_Z_MIN && nextZ <= TUNNEL_Z_MAX && Math.abs(nextX - TUNNEL_X) < 6.5) {
        nextX = THREE.MathUtils.clamp(nextX, TUNNEL_X - 4.0, TUNNEL_X + 4.0);
      }

      // Guardrails on American Golden Gate Bridge across the Ocean (x = 305..1255, z = 0)
      if (nextX >= 310 && nextX <= 1250 && car.y > 3.5 && Math.abs(nextZ) < 15.5) {
        nextZ = THREE.MathUtils.clamp(nextZ, -12.6, 12.6);
      }

      // Guardrails on Elevated Steel Arch Train Bridges (z=172 and z=-172) so supercars stay safely on bridge deck!
      const onSouthBridgeX = Math.abs(nextX - getRiverCenterX(172)) < 34;
      if (onSouthBridgeX && car.y > 2.4 && Math.abs(nextZ - 172) < 4.5) {
        nextZ = THREE.MathUtils.clamp(nextZ, 172 - 2.35, 172 + 2.35);
      }
      const onNorthBridgeX = Math.abs(nextX - getRiverCenterX(-172)) < 34;
      if (onNorthBridgeX && car.y > 2.4 && Math.abs(nextZ + 172) < 4.5) {
        nextZ = THREE.MathUtils.clamp(nextZ, -172 - 2.35, -172 + 2.35);
      }

      for (const box of this.world.colliders) {
        if (box === this.world.garageDoorCollider && this.garageDoorOpen && this.garageShutterY > 3.8) continue;
        const boxMinY = box.minY ?? 0;
        if (carTop <= boxMinY || car.y >= box.height) continue;
        if (
          nextX + r > box.minX &&
          nextX - r < box.maxX &&
          nextZ + r > box.minZ &&
          nextZ - r < box.maxZ
        ) {
          const overlapL = nextX + r - box.minX;
          const overlapR = box.maxX - (nextX - r);
          const overlapT = nextZ + r - box.minZ;
          const overlapB = box.maxZ - (nextZ - r);
          const minOverlap = Math.min(overlapL, overlapR, overlapT, overlapB);

          if (minOverlap === overlapL) nextX = box.minX - r - 0.05;
          else if (minOverlap === overlapR) nextX = box.maxX + r + 0.05;
          else if (minOverlap === overlapT) nextZ = box.minZ - r - 0.05;
          else nextZ = box.maxZ + r + 0.05;

          impactSpeed = Math.max(impactSpeed, Math.abs(car.speed));
          car.speed *= -0.32;
          collided = true;
        }
      }
    }

    for (const ag of this.trafficAgents) {
      if (ag.stunTimer > 0) continue;
      const dx = nextX - ag.x;
      const dz = nextZ - ag.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 3.1 && dist > 0.001) {
        const nx = dx / dist;
        const nz = dz / dist;
        nextX = ag.x + nx * 3.15;
        nextZ = ag.z + nz * 3.15;
        impactSpeed = Math.max(impactSpeed, Math.abs(car.speed));
        car.speed *= -0.35;
        ag.speed = 0;
        collided = true;
      }
    }

    for (const tc of this.train.cars) {
      const tp = tc.group.position;
      const dx = nextX - tp.x;
      const dz = nextZ - tp.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 4.3 && dist > 0.001) {
        const nx = dx / dist;
        const nz = dz / dist;
        nextX = tp.x + nx * 4.5;
        nextZ = tp.z + nz * 4.5;
        impactSpeed = Math.max(impactSpeed, 22);
        car.speed = -10;
        collided = true;
      }
    }

    if (collided && impactSpeed > 7) {
      this.hitstopTimer = Math.min(0.06, impactSpeed * 0.0015);
      this.shakeIntensity = Math.min(0.85, impactSpeed * 0.022);
      this.sound.playImpact(impactSpeed / 35);
      for (let k = 0; k < 10; k++) {
        this.spawnParticle(
          nextX,
          car.y + 0.7,
          nextZ,
          (Math.random() - 0.5) * 14,
          3 + Math.random() * 6,
          (Math.random() - 0.5) * 14,
          0xfbbf24,
          0.42,
        );
      }
    }

    car.x = nextX;
    car.z = nextZ;

    const bridgeY = getBridgeHeightAt(car.x, car.z);
    const rx = getRiverCenterX(car.z);
    const inOceanOrRiver =
      (car.x >= OCEAN_MIN_X - 25 && car.x <= OCEAN_MAX_X + 25) ||
      Math.abs(car.x - rx) < RIVER_HALF_WIDTH - 1.2;
    if (bridgeY === null && inOceanOrRiver) {
      const terrainY = getDrivableHeight(car.x, car.z);
      if (terrainY < WATER_LEVEL - 0.5) {
        const toNyc = car.x > 792;
        this.showToast(
          toNyc
            ? 'Ocean Splash! Recovered onto Manhattan Avenue, NYC'
            : 'Splash! Recovered safely onto Grand Avenue',
        );
        car.x = toNyc ? 1260 + LANE_OFFSET : -45 + LANE_OFFSET;
        car.z = toNyc ? 12 : 42;
        car.y = getDrivableHeight(car.x, car.z);
        car.speed = 0;
      }
    }

    const targetY = getDrivableHeight(car.x, car.z);
    car.y = THREE.MathUtils.damp(car.y, targetY, 20, dt);

    car.rig.root.position.set(car.x, car.y, car.z);
    car.rig.root.rotation.y = car.yaw + car.driftSlip * 0.55;

    const targetRoll = -car.steerAngle * (car.speed / 40) * 0.14;
    const targetPitch =
      (fwdInput < 0 && car.speed > 2 ? 0.045 : fwdInput > 0 ? -0.032 : 0) *
      (wantNitro ? 1.5 : 1);
    car.rig.bodyGroup.rotation.z = THREE.MathUtils.damp(
      car.rig.bodyGroup.rotation.z,
      targetRoll,
      10,
      dt,
    );
    car.rig.bodyGroup.rotation.x = THREE.MathUtils.damp(
      car.rig.bodyGroup.rotation.x,
      targetPitch,
      10,
      dt,
    );

    car.rig.frontWheels.forEach((fw) => {
      fw.rotation.y = car.steerAngle * 0.85;
    });
    const spinDelta = car.speed * dt * 2.55;
    car.rig.allWheels.forEach((w) => {
      w.rotation.x -= spinDelta;
    });

    const info = this.getEffectiveCycleInfo();
    const spotIntensity = this.headlightsOn ? (info.phaseLabel === 'Day' ? 4 : 28) : 0;
    car.rig.headlightLeft.intensity = spotIntensity;
    car.rig.headlightRight.intensity = spotIntensity;
    car.rig.headlightMat.emissiveIntensity = this.headlightsOn ? 2.4 : 0.15;
    car.rig.taillightMat.emissiveIntensity =
      fwdInput < 0 || handbrake ? 3.2 : this.headlightsOn ? 1.4 : 0.35;

    car.rig.nitroFlames.forEach((flame) => {
      flame.visible = wantNitro;
      if (wantNitro) {
        flame.scale.set(1, 0.8 + Math.random() * 0.6, 1);
      }
    });

    const isDrifting = handbrake && Math.abs(car.speed) > 9;
    if (isDrifting && Math.random() > 0.35) {
      this.spawnParticle(
        car.x + (Math.random() - 0.5) * 1.4,
        car.y + 0.25,
        car.z + (Math.random() - 0.5) * 1.4,
        (Math.random() - 0.5) * 2.5,
        1.2 + Math.random() * 1.5,
        (Math.random() - 0.5) * 2.5,
        0xdbeafe,
        0.55,
      );
    }

    this.sound.updateEngine(Math.abs(car.speed) / 56, fwdInput, isDrifting, wantNitro, true, false);
    this.checkMissionBeacon(car.x, car.z);
  }

  private checkMissionBeacon(px: number, pz: number): void {
    const activeB = MISSION_BEACONS[this.activeBeaconIdx];
    const distToBeacon = Math.hypot(px - activeB.x, pz - activeB.z);
    if (distToBeacon < 6.4) {
      this.beaconsCollected++;
      this.score += 250;
      this.nitro = 100;
      this.rpgAmmo = Math.min(30, this.rpgAmmo + 6);
      this.sound.playBeaconChime();
      this.activeBeaconIdx = (this.activeBeaconIdx + 1) % MISSION_BEACONS.length;
      this.positionActiveBeacon();
      const nextB = MISSION_BEACONS[this.activeBeaconIdx];
      this.showToast(`Checkpoint Reached! +250 pts · +6 RPG · Next: ${nextB.name}`);
    }
  }

  private updateTankPhysics(dt: number): void {
    if (this.driveMode !== 'tank') return;
    const tank = this.activeTank;

    const fwdInput = THREE.MathUtils.clamp(
      (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') ? 1 : 0) +
        this.touchControls.throttle -
        ((this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') ? 1 : 0) +
          this.touchControls.brake) +
        this.joystickControls.throttle,
      -1,
      1,
    );

    const steerInput = THREE.MathUtils.clamp(
      (this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft') ? 1 : 0) -
        (this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight') ? 1 : 0) +
        this.touchControls.steer +
        this.joystickControls.steer,
      -1,
      1,
    );

    const boost = this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight') || this.touchControls.nitro;
    const maxTank = boost ? 26 : 19;
    if (fwdInput > 0) tank.speed += 15 * dt;
    else if (fwdInput < 0) tank.speed -= 13 * dt;
    else tank.speed *= Math.exp(-2.8 * dt);
    tank.speed = THREE.MathUtils.clamp(tank.speed, -10, maxTank);

    tank.yaw += steerInput * 1.45 * dt;
    tank.turretYaw = tank.yaw + this.orbitYawOffset;

    const sinY = Math.sin(tank.yaw);
    const cosY = Math.cos(tank.yaw);
    let nextX = THREE.MathUtils.clamp(tank.x - sinY * tank.speed * dt, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
    let nextZ = THREE.MathUtils.clamp(tank.z - cosY * tank.speed * dt, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);

    const r = 2.35;
    for (const box of this.world.colliders) {
      if (box === this.world.garageDoorCollider && this.garageDoorOpen && this.garageShutterY > 3.8) continue;
      const boxMinY = box.minY ?? 0;
      if (tank.y + 2.5 <= boxMinY || tank.y >= box.height) continue;
      if (nextX + r > box.minX && nextX - r < box.maxX && nextZ + r > box.minZ && nextZ - r < box.maxZ) {
        const overlapL = nextX + r - box.minX;
        const overlapR = box.maxX - (nextX - r);
        const overlapT = nextZ + r - box.minZ;
        const overlapB = box.maxZ - (nextZ - r);
        const m = Math.min(overlapL, overlapR, overlapT, overlapB);
        if (m === overlapL) nextX = box.minX - r - 0.05;
        else if (m === overlapR) nextX = box.maxX + r + 0.05;
        else if (m === overlapT) nextZ = box.minZ - r - 0.05;
        else nextZ = box.maxZ + r + 0.05;
        tank.speed *= -0.2;
      }
    }

    // Tank smashes & blasts Traffic cars aside!
    for (const ag of this.trafficAgents) {
      if (ag.stunTimer > 0) continue;
      const dx = ag.x - nextX;
      const dz = ag.z - nextZ;
      const dist = Math.hypot(dx, dz);
      if (dist < 4.2 && dist > 0.01) {
        ag.stunTimer = 2.6;
        ag.knockVx = (dx / dist) * 28;
        ag.knockVz = (dz / dist) * 28;
        ag.spinVel = 8;
        this.score += 100;
        this.sound.playImpact(1.0);
      }
    }

    tank.x = nextX;
    tank.z = nextZ;
    tank.y = THREE.MathUtils.damp(tank.y, getDrivableHeight(tank.x, tank.z), 16, dt);
    tank.rig.root.position.set(tank.x, tank.y, tank.z);
    tank.rig.root.rotation.y = tank.yaw;
    tank.rig.turretGroup.rotation.y = tank.turretYaw - tank.yaw;

    const wSpin = tank.speed * dt * 2.2;
    for (const w of tank.rig.wheels) {
      w.rotation.x -= wSpin;
    }

    this.sound.updateEngine(Math.abs(tank.speed) / 24, fwdInput, false, boost, true, true);
    this.checkMissionBeacon(tank.x, tank.z);
  }

  private updateJetPhysics(dt: number): void {
    if (this.driveMode !== 'jet') return;
    const jet = this.activeJet;

    const fwdInput = THREE.MathUtils.clamp(
      (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') ? 1 : 0) +
        this.touchControls.throttle -
        ((this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') ? 1 : 0) +
          this.touchControls.brake) +
        this.joystickControls.throttle,
      -1,
      1,
    );

    const steerInput = THREE.MathUtils.clamp(
      (this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft') ? 1 : 0) -
        (this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight') ? 1 : 0) +
        this.touchControls.steer +
        this.joystickControls.steer,
      -1,
      1,
    );

    const climbInput =
      (this.heldKeys.has('Space') || this.heldKeys.has('KeyQ') ? 1 : 0) -
      (this.heldKeys.has('KeyZ') || this.heldKeys.has('KeyX') ? 1 : 0) +
      this.jetPitchInput;

    const boost = this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight') || this.touchControls.nitro;
    const maxJetSpeed = boost ? 105 : 78;

    if (fwdInput > 0) jet.speed += (boost ? 42 : 26) * dt;
    else if (fwdInput < 0) jet.speed -= 28 * dt;
    else jet.speed *= Math.exp(-0.35 * dt);
    jet.speed = THREE.MathUtils.clamp(jet.speed, 0, maxJetSpeed);

    const groundY = getDrivableHeight(jet.x, jet.z);
    const airborne = jet.y > groundY + 0.5 || (jet.speed > 20 && climbInput > 0);

    if (airborne) {
      const targetPitch = THREE.MathUtils.clamp(climbInput * 0.52, -0.52, 0.52);
      jet.pitch = THREE.MathUtils.damp(jet.pitch, targetPitch, 4.5, dt);
      jet.yaw += steerInput * 1.45 * dt;
      jet.roll = THREE.MathUtils.damp(jet.roll, steerInput * 0.58, 5.5, dt);
    } else {
      jet.pitch = THREE.MathUtils.damp(jet.pitch, 0, 8, dt);
      jet.roll = THREE.MathUtils.damp(jet.roll, 0, 8, dt);
      const turnFactor = THREE.MathUtils.clamp(jet.speed / 12, 0, 1);
      jet.yaw += steerInput * 1.8 * turnFactor * dt;
    }

    const fwdX = -Math.sin(jet.yaw) * Math.cos(jet.pitch);
    const fwdY = Math.sin(jet.pitch);
    const fwdZ = -Math.cos(jet.yaw) * Math.cos(jet.pitch);

    jet.x = THREE.MathUtils.clamp(jet.x + fwdX * jet.speed * dt, -PLAYABLE_LIMIT - 80, PLAYABLE_LIMIT + 80);
    jet.z = THREE.MathUtils.clamp(jet.z + fwdZ * jet.speed * dt, -PLAYABLE_LIMIT - 80, PLAYABLE_LIMIT + 80);
    jet.y += fwdY * jet.speed * dt;

    // Auto-lift slightly when rolling fast on runway
    if (jet.speed > 26 && climbInput >= 0 && jet.y <= groundY + 0.2 && fwdInput > 0) {
      jet.y += 4.5 * dt;
      jet.pitch = Math.max(jet.pitch, 0.08);
    }

    const newGroundY = getDrivableHeight(jet.x, jet.z);
    if (jet.y < newGroundY) {
      jet.y = newGroundY;
      jet.pitch = Math.max(0, jet.pitch);
    }
    jet.y = Math.min(jet.y, 260);

    jet.rig.root.position.set(jet.x, jet.y, jet.z);
    jet.rig.root.rotation.order = 'YXZ';
    jet.rig.root.rotation.set(jet.pitch, jet.yaw, jet.roll);

    const flameOn = jet.speed > 14;
    jet.rig.afterburners.forEach((f) => {
      f.visible = flameOn;
      if (flameOn) f.scale.set(1, 0.8 + Math.random() * 0.5, 1);
    });

    this.sound.updateEngine(jet.speed / 85, fwdInput, false, boost, true, true);
    this.checkMissionBeacon(jet.x, jet.z);
  }

  private takeDamage(amount: number): void {
    if (this.phase !== 'playing') return;
    const effectiveDmg = this.driveMode === 'tank' ? amount * 0.2 : amount;
    this.health = Math.max(0, this.health - effectiveDmg);
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.28);
    if (this.health <= 0) {
      this.health = this.maxHealth;
      this.wantedStars = 0;
      this.bankHeistAlert = false;
      this.resetToHome();
      this.showToast('WASTED! Recovered at Home Penthouse with 100 HP');
    }
  }

  private escalateWanted(minStars: number, reason?: string): void {
    const prev = this.wantedStars;
    this.wantedStars = Math.min(5, Math.max(this.wantedStars, minStars));
    this.wantedDecayTimer = 24;
    if (this.wantedStars > prev && reason) {
      this.showToast(`★${this.wantedStars} WANTED: ${reason}`);
    }
  }

  private damageNpc(npc: HumanoidNpcAgent, dmg: number, killerTag: string): void {
    if (!npc.alive) return;
    npc.hp -= dmg;
    if (npc.hp <= 0) {
      npc.alive = false;
      npc.respawnTimer = 22;
      npc.rig.root.visible = false;
      this.money += npc.role === 'military' ? 1200 : npc.role === 'security' ? 900 : 350;
      this.score += npc.role === 'civilian' ? 75 : 200;
      this.sound.playCashPickup();
      if (npc.role === 'civilian') {
        this.escalateWanted(Math.min(5, this.wantedStars + 1), `${killerTag} — Police Dispatched!`);
      } else if (npc.role === 'police' || npc.role === 'security') {
        this.escalateWanted(Math.min(5, Math.max(2, this.wantedStars + 1)), 'Officer Down — Heavy Pursuit!');
      } else if (npc.role === 'military') {
        this.escalateWanted(4, 'Military Alert!');
      }
    } else if (npc.role === 'civilian') {
      this.escalateWanted(1, 'Civilian Attacked — Police Responding!');
    }
  }

  private updateNpcsAndPolice(dt: number): void {
    const focus = this.getActiveFocusPosition();

    // Check Military Base Trespass Zone
    const insideMil =
      focus.x >= MILITARY_BASE_BOUNDS.minX &&
      focus.x <= MILITARY_BASE_BOUNDS.maxX &&
      focus.z >= MILITARY_BASE_BOUNDS.minZ &&
      focus.z <= MILITARY_BASE_BOUNDS.maxZ;
    if (insideMil && !this.inMilitaryBase) {
      this.escalateWanted(4, 'Entered Fort Sandbox Military Base!');
    }
    this.inMilitaryBase = insideMil;

    // Bank Vault Door Smooth Swing + Flashing Alarm Beacon
    const targetDoorAngle = this.bankVaultOpen ? -1.92 : 0;
    this.bankVaultAngle = THREE.MathUtils.damp(this.bankVaultAngle, targetDoorAngle, 3.8, dt);
    this.world.bankVaultDoorPivot.rotation.y = this.bankVaultAngle;
    this.world.militaryRadar.rotation.y += dt * 1.8;

    const bankAlertOn = this.bankHeistAlert || this.bankVaultOpen;
    this.world.bankAlarmMat.emissiveIntensity = bankAlertOn
      ? Math.sin(this.elapsed * 14) > 0
        ? 3.2
        : 0.2
      : 0.25;

    // Wanted Star Cooldown Decay when safe outside Military Base
    if (this.wantedStars > 0 && !this.inMilitaryBase) {
      this.wantedDecayTimer -= dt;
      if (this.wantedDecayTimer <= 0) {
        this.wantedStars--;
        this.wantedDecayTimer = 15;
        if (this.wantedStars === 0) {
          this.bankHeistAlert = false;
          this.showToast('Police Pursuit Lost — Wanted Level Cleared');
        }
      }
    }

    // Police Siren Audio Pulse
    if (this.wantedStars > 0 && this.phase === 'playing') {
      this.sirenTimer -= dt;
      if (this.sirenTimer <= 0) {
        this.sirenTimer = 1.65;
        this.sound.playSirenPulse();
      }
    }

    // Player Speed Hazard for Vehicle Ramming NPCs
    const playerSpeed =
      this.driveMode === 'car'
        ? Math.abs(this.activeCar.speed)
        : this.driveMode === 'tank'
          ? Math.abs(this.activeTank.speed)
          : 0;

    // Update Humanoid NPCs (Civilians, Zebra-Crossing Pedestrians, Police, Security, Military Soldiers)
    const { nsState, ewState } = this.getTrafficSignalState();
    for (const npc of this.npcs) {
      if (!npc.alive) {
        npc.isCrossing = false;
        npc.respawnTimer -= dt;
        if (npc.respawnTimer <= 0) {
          npc.alive = true;
          npc.hp = npc.role === 'civilian' ? 40 : npc.role === 'military' ? 110 : 80;
          npc.x = npc.homeX;
          npc.z = npc.homeZ;
          npc.y = getDrivableHeight(npc.x, npc.z);
          npc.rig.root.position.set(npc.x, npc.y, npc.z);
          npc.rig.root.visible = true;
        }
        continue;
      }

      const dxToP = focus.x - npc.x;
      const dzToP = focus.z - npc.z;
      const distToP = Math.hypot(dxToP, dzToP);

      // Check car/tank collision with NPC
      if (playerSpeed > 7 && distToP < 2.2 && Math.abs(focus.y - npc.y) < 2.5) {
        this.damageNpc(npc, 150, 'Hit & Run');
        continue;
      }

      // Dedicated Zebra-Crossing Pedestrian Behavior
      if (npc.crosswalk) {
        const cw = npc.crosswalk;
        const walkLen = Math.max(4, Math.hypot(cw.x2 - cw.x1, cw.z2 - cw.z1));
        const signalWalkOk =
          cw.signalX === undefined
            ? true
            : cw.axis === 'ew'
              ? nsState === 'red'
              : ewState === 'red';
        const playerDangerNear =
          this.driveMode === 'car' &&
          Math.abs(this.activeCar.speed) > 9 &&
          Math.hypot(this.activeCar.x - (cw.x1 + cw.x2) * 0.5, this.activeCar.z - (cw.z1 + cw.z2) * 0.5) < 11;

        let isWalking = false;
        if (npc.crossState === 'waitStart') {
          npc.isCrossing = false;
          npc.yaw = Math.atan2(-(cw.x2 - cw.x1), -(cw.z2 - cw.z1));
          npc.crossWaitTimer = (npc.crossWaitTimer ?? 1) - dt;
          if ((npc.crossWaitTimer ?? 0) <= 0 && signalWalkOk && !playerDangerNear) {
            npc.crossState = 'crossingToEnd';
            npc.crossProgress = 0;
          }
        } else if (npc.crossState === 'crossingToEnd') {
          npc.isCrossing = true;
          isWalking = true;
          npc.yaw = Math.atan2(-(cw.x2 - cw.x1), -(cw.z2 - cw.z1));
          npc.crossProgress = (npc.crossProgress ?? 0) + (2.05 * dt) / walkLen;
          if (npc.crossProgress >= 1) {
            npc.crossProgress = 1;
            npc.crossState = 'waitEnd';
            npc.crossWaitTimer = 1.6 + Math.random() * 1.4;
            npc.isCrossing = false;
          }
        } else if (npc.crossState === 'waitEnd') {
          npc.isCrossing = false;
          npc.yaw = Math.atan2(-(cw.x1 - cw.x2), -(cw.z1 - cw.z2));
          npc.crossWaitTimer = (npc.crossWaitTimer ?? 1) - dt;
          if ((npc.crossWaitTimer ?? 0) <= 0 && signalWalkOk && !playerDangerNear) {
            npc.crossState = 'crossingToStart';
            npc.crossProgress = 1;
          }
        } else if (npc.crossState === 'crossingToStart') {
          npc.isCrossing = true;
          isWalking = true;
          npc.yaw = Math.atan2(-(cw.x1 - cw.x2), -(cw.z1 - cw.z2));
          npc.crossProgress = (npc.crossProgress ?? 1) - (2.05 * dt) / walkLen;
          if (npc.crossProgress <= 0) {
            npc.crossProgress = 0;
            npc.crossState = 'waitStart';
            npc.crossWaitTimer = 1.6 + Math.random() * 1.4;
            npc.isCrossing = false;
          }
        }

        const p = THREE.MathUtils.clamp(npc.crossProgress ?? 0, 0, 1);
        npc.x = THREE.MathUtils.lerp(cw.x1, cw.x2, p);
        npc.z = THREE.MathUtils.lerp(cw.z1, cw.z2, p);
        npc.y = getDrivableHeight(npc.x, npc.z);

        if (isWalking) {
          npc.walkPhase += dt * 7.8;
          const swing = Math.sin(npc.walkPhase) * 0.62;
          npc.rig.leftLeg.rotation.x = swing;
          npc.rig.rightLeg.rotation.x = -swing;
          npc.rig.leftArm.rotation.x = -swing * 0.7;
          npc.rig.rightArm.rotation.x = swing * 0.7;
        } else {
          npc.rig.leftLeg.rotation.x = 0;
          npc.rig.rightLeg.rotation.x = 0;
          npc.rig.leftArm.rotation.x = 0;
          npc.rig.rightArm.rotation.x = 0;
        }
        npc.rig.root.position.set(npc.x, npc.y, npc.z);
        npc.rig.root.rotation.y = npc.yaw;
        continue;
      }

      const isHostile =
        (npc.role === 'military' && (this.inMilitaryBase || this.wantedStars >= 4)) ||
        (npc.role === 'police' && this.wantedStars >= 1) ||
        (npc.role === 'security' && (this.bankHeistAlert || this.bankVaultOpen || this.wantedStars >= 2));

      let moveSpeed = 1.9;
      let targetX = npc.homeX + npc.targetOffsetX;
      let targetZ = npc.homeZ + npc.targetOffsetZ;

      if (isHostile && distToP < 95) {
        targetX = focus.x;
        targetZ = focus.z;
        moveSpeed = distToP > 16 ? 4.4 : 0;
        npc.yaw = Math.atan2(-dxToP, -dzToP);

        npc.fireCooldown -= dt;
        if (npc.fireCooldown <= 0 && distToP < 65 && this.phase === 'playing') {
          npc.fireCooldown = npc.role === 'military' ? 0.55 : 0.95;
          const dirX = dxToP / Math.max(0.1, distToP);
          const dirZ = dzToP / Math.max(0.1, distToP);
          const dy = (focus.y + 1.2 - (npc.y + 1.45)) / Math.max(1, distToP);

          const bMesh = new THREE.Mesh(
            new THREE.SphereGeometry(0.16, 6, 6),
            new THREE.MeshBasicMaterial({ color: npc.role === 'military' ? 0xef4444 : 0x38bdf8 }),
          );
          bMesh.position.set(npc.x + dirX * 0.7, npc.y + 1.45, npc.z + dirZ * 0.7);
          this.scene.add(bMesh);
          this.enemyBullets.push({
            mesh: bMesh,
            x: bMesh.position.x,
            y: bMesh.position.y,
            z: bMesh.position.z,
            vx: (dirX + (Math.random() - 0.5) * 0.08) * 62,
            vy: dy * 62,
            vz: (dirZ + (Math.random() - 0.5) * 0.08) * 62,
            life: 1.5,
            damage: npc.role === 'military' ? 7 : 5,
          });
        }
      } else {
        npc.wanderTimer -= dt;
        if (npc.wanderTimer <= 0 || Math.hypot(targetX - npc.x, targetZ - npc.z) < 0.8) {
          npc.wanderTimer = 3 + Math.random() * 4;
          npc.targetOffsetX = (Math.random() - 0.5) * npc.patrolRadius * 2;
          npc.targetOffsetZ = (Math.random() - 0.5) * npc.patrolRadius * 2;
        }
        const tx = npc.homeX + npc.targetOffsetX - npc.x;
        const tz = npc.homeZ + npc.targetOffsetZ - npc.z;
        if (Math.hypot(tx, tz) > 0.2) {
          npc.yaw = Math.atan2(-tx, -tz);
        } else {
          moveSpeed = 0;
        }
      }

      if (moveSpeed > 0.1) {
        npc.x = THREE.MathUtils.clamp(npc.x - Math.sin(npc.yaw) * moveSpeed * dt, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
        npc.z = THREE.MathUtils.clamp(npc.z - Math.cos(npc.yaw) * moveSpeed * dt, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
        npc.y = getDrivableHeight(npc.x, npc.z);
        npc.walkPhase += dt * moveSpeed * 3.8;
        const swing = Math.sin(npc.walkPhase) * 0.6;
        npc.rig.leftLeg.rotation.x = swing;
        npc.rig.rightLeg.rotation.x = -swing;
        npc.rig.leftArm.rotation.x = -swing * 0.7;
        npc.rig.rightArm.rotation.x = isHostile ? -1.45 : swing * 0.7;
      } else {
        npc.rig.leftLeg.rotation.x = 0;
        npc.rig.rightLeg.rotation.x = 0;
        npc.rig.rightArm.rotation.x = isHostile ? -1.45 : 0;
      }

      npc.rig.root.position.set(npc.x, npc.y, npc.z);
      npc.rig.root.rotation.y = npc.yaw;
    }

    // Update Police Cruiser Cars (Flashing Lightbars + Active Chase on Wanted >= 1)
    const flashTick = Math.sin(this.elapsed * 16) > 0;
    for (let i = 0; i < this.policeCars.length; i++) {
      const pc = this.policeCars[i];
      const activeChase = this.wantedStars >= 1;
      pc.rig.redBarMat.emissiveIntensity = activeChase ? (flashTick ? 3.2 : 0.2) : 0.35;
      pc.rig.blueBarMat.emissiveIntensity = activeChase ? (!flashTick ? 3.2 : 0.2) : 0.35;

      const targetX = activeChase ? focus.x + Math.cos(i * 2.1) * 16 : pc.homeX;
      const targetZ = activeChase ? focus.z + Math.sin(i * 2.1) * 16 : pc.homeZ;
      const dx = targetX - pc.x;
      const dz = targetZ - pc.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 6) {
        const desiredYaw = Math.atan2(-dx, -dz);
        let diff = desiredYaw - pc.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        pc.yaw += diff * Math.min(1, dt * 3.8);
        pc.speed = THREE.MathUtils.damp(pc.speed, activeChase ? 26 : 8, 4, dt);
      } else {
        pc.speed = THREE.MathUtils.damp(pc.speed, 0, 5, dt);
      }

      pc.x = THREE.MathUtils.clamp(pc.x - Math.sin(pc.yaw) * pc.speed * dt, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
      pc.z = THREE.MathUtils.clamp(pc.z - Math.cos(pc.yaw) * pc.speed * dt, -PLAYABLE_LIMIT, PLAYABLE_LIMIT);
      pc.y = getDrivableHeight(pc.x, pc.z);
      pc.rig.group.position.set(pc.x, pc.y, pc.z);
      pc.rig.group.rotation.y = pc.yaw;
      for (const w of pc.rig.wheels) {
        w.rotation.x -= pc.speed * dt * 2.4;
      }
    }

    // Update Hostile Enemy Bullets
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const eb = this.enemyBullets[i];
      eb.life -= dt;
      eb.x += eb.vx * dt;
      eb.y += eb.vy * dt;
      eb.z += eb.vz * dt;
      eb.mesh.position.set(eb.x, eb.y, eb.z);

      const hitPlayer =
        Math.hypot(eb.x - focus.x, eb.z - focus.z) < (this.driveMode === 'foot' ? 1.1 : 2.2) &&
        Math.abs(eb.y - (focus.y + 1.1)) < 1.8;

      if (hitPlayer) {
        this.takeDamage(eb.damage);
      }

      if (hitPlayer || eb.life <= 0 || eb.y <= getGroundHeight(eb.x, eb.z)) {
        this.scene.remove(eb.mesh);
        eb.mesh.geometry.dispose();
        (eb.mesh.material as THREE.Material).dispose();
        this.enemyBullets.splice(i, 1);
      }
    }
  }

  private triggerExplosion(x: number, y: number, z: number, big: boolean): void {
    this.sound.playExplosion();
    this.hitstopTimer = big ? 0.05 : 0.02;
    this.shakeIntensity = Math.max(this.shakeIntensity, big ? 1.1 : 0.35);

    const fbGeo = new THREE.SphereGeometry(big ? 1.8 : 0.7, 14, 14);
    const fbMat = new THREE.MeshBasicMaterial({
      color: big ? 0xf97316 : 0x38bdf8,
      transparent: true,
      opacity: 0.95,
    });
    const fireball = new THREE.Mesh(fbGeo, fbMat);
    fireball.position.set(x, y + 0.5, z);

    const ringGeo = new THREE.RingGeometry(0.8, big ? 2.4 : 1.1, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: big ? 0xfacc15 : 0x7dd3fc,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, y + 0.3, z);

    this.scene.add(fireball, ring);
    this.explosions.push({
      fireball,
      ring,
      life: big ? 0.58 : 0.25,
      maxLife: big ? 0.58 : 0.25,
    });

    const pCount = big ? 22 : 8;
    for (let i = 0; i < pCount; i++) {
      this.spawnParticle(
        x,
        y + 0.8,
        z,
        (Math.random() - 0.5) * (big ? 28 : 12),
        (big ? 6 : 2) + Math.random() * (big ? 16 : 6),
        (Math.random() - 0.5) * (big ? 28 : 12),
        i % 2 === 0 ? (big ? 0xfb923c : 0x38bdf8) : big ? 0x475569 : 0xe0f2fe,
        big ? 0.75 : 0.3,
        big ? 2.6 : 1.1,
      );
    }

    const blastRadius = big ? 16 : 5;

    for (const tgt of this.world.explosiveTargets) {
      if (!tgt.alive) continue;
      if (Math.hypot(tgt.x - x, tgt.z - z) < blastRadius) {
        tgt.alive = false;
        tgt.respawnTimer = 18;
        tgt.mesh.visible = false;
        this.score += 100;
        this.showToast('BOOM! Explosive Barrel Destroyed +100 pts');
      }
    }

    for (const ag of this.trafficAgents) {
      if (ag.stunTimer > 0) continue;
      const dx = ag.x - x;
      const dz = ag.z - z;
      const dist = Math.hypot(dx, dz);
      if (dist < blastRadius && dist > 0.01) {
        const force = (1 - dist / blastRadius) * (big ? 38 : 14);
        ag.stunTimer = big ? 3.2 : 1.4;
        ag.knockVx = (dx / dist) * force;
        ag.knockVz = (dz / dist) * force;
        ag.spinVel = (Math.random() > 0.5 ? 1 : -1) * (big ? 9 : 4);
        this.score += 150;
        this.showToast('Vehicle Blasted! +150 pts');
      }
    }

    for (const npc of this.npcs) {
      if (!npc.alive) continue;
      if (Math.hypot(npc.x - x, npc.z - z) < (big ? 12 : 3.2)) {
        this.damageNpc(npc, big ? 120 : 50, 'Weapon Blast');
      }
    }

    // Shooting Bank Vault Door cracks it open!
    if (!this.bankVaultOpen && Math.hypot(x - BANK_VAULT_DOOR_POS.x, z - BANK_VAULT_DOOR_POS.z) < 6.5) {
      this.bankVaultOpen = true;
      this.bankHeistAlert = true;
      this.escalateWanted(3, 'Bank Vault Breached! Grab $20 Billion inside!');
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.z += pr.vz * dt;
      const isExplosive = pr.kind === 'rpg' || pr.kind === 'shell';
      if (isExplosive) pr.vy -= 2.2 * dt;
      pr.mesh.position.set(pr.x, pr.y, pr.z);

      if (isExplosive && Math.random() > 0.25) {
        this.spawnParticle(pr.x, pr.y, pr.z, 0, 0.8, 0, 0xcbd5e1, 0.42, 1.8);
      }

      let hit = pr.life <= 0 || pr.y <= getDrivableHeight(pr.x, pr.z) + 0.15;

      if (!hit) {
        for (const box of this.world.colliders) {
          if (box === this.world.garageDoorCollider && this.garageDoorOpen && this.garageShutterY > 3.8) continue;
          const boxMinY = box.minY ?? 0;
          if (
            pr.x > box.minX &&
            pr.x < box.maxX &&
            pr.z > box.minZ &&
            pr.z < box.maxZ &&
            pr.y >= boxMinY &&
            pr.y < box.height
          ) {
            hit = true;
            break;
          }
        }
      }

      if (!hit) {
        for (const tgt of this.world.explosiveTargets) {
          if (tgt.alive && Math.hypot(pr.x - tgt.x, pr.z - tgt.z) < 2.2 && pr.y < tgt.y + 2.4) {
            hit = true;
            break;
          }
        }
      }

      if (!hit) {
        for (const ag of this.trafficAgents) {
          if (ag.stunTimer <= 0 && Math.hypot(pr.x - ag.x, pr.z - ag.z) < 2.6 && pr.y < ag.y + 2.4) {
            hit = true;
            break;
          }
        }
      }

      if (!hit) {
        for (const npc of this.npcs) {
          if (npc.alive && Math.hypot(pr.x - npc.x, pr.z - npc.z) < 1.25 && pr.y >= npc.y && pr.y <= npc.y + 2.1) {
            hit = true;
            if (!isExplosive) {
              this.damageNpc(npc, pr.damage, 'Gunfire');
            }
            break;
          }
        }
      }

      if (hit) {
        if (isExplosive || pr.kind === 'blaster') {
          this.triggerExplosion(pr.x, pr.y, pr.z, isExplosive);
        } else {
          // Small bullet spark + bank vault breach check
          this.spawnParticle(pr.x, pr.y, pr.z, 0, 2, 0, 0xfacc15, 0.22, 0.7);
          if (!this.bankVaultOpen && Math.hypot(pr.x - BANK_VAULT_DOOR_POS.x, pr.z - BANK_VAULT_DOOR_POS.z) < 4.5) {
            this.bankVaultOpen = true;
            this.bankHeistAlert = true;
            this.escalateWanted(3, 'Bank Vault Breached!');
          }
        }
        this.scene.remove(pr.mesh);
        this.projectiles.splice(i, 1);
      }
    }

    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const ex = this.explosions[i];
      ex.life -= dt;
      if (ex.life <= 0) {
        this.scene.remove(ex.fireball, ex.ring);
        ex.fireball.geometry.dispose();
        (ex.fireball.material as THREE.Material).dispose();
        ex.ring.geometry.dispose();
        (ex.ring.material as THREE.Material).dispose();
        this.explosions.splice(i, 1);
        continue;
      }
      const prog = 1 - ex.life / ex.maxLife;
      const s = 1 + prog * 4.5;
      ex.fireball.scale.setScalar(s);
      (ex.fireball.material as THREE.MeshBasicMaterial).opacity = (1 - prog) * 0.9;
      ex.ring.scale.setScalar(1 + prog * 7.5);
      (ex.ring.material as THREE.MeshBasicMaterial).opacity = (1 - prog) * 0.85;
    }

    for (const tgt of this.world.explosiveTargets) {
      if (!tgt.alive) {
        tgt.respawnTimer -= dt;
        if (tgt.respawnTimer <= 0) {
          tgt.alive = true;
          tgt.mesh.visible = true;
        }
      }
    }
  }

  private updateCamera(dt: number): void {
    if (this.phase === 'loading' || this.phase === 'title') {
      const t = this.elapsed * 0.13;
      const radius = 210;
      _camDesired.set(Math.cos(t) * radius - 30, 74 + Math.sin(t * 1.4) * 14, Math.sin(t) * radius - 85);
      this.camera.position.copy(_camDesired);
      this.camera.lookAt(-30, 18, -85);
      return;
    }

    if (this.driveMode === 'train') {
      const loco = this.train.cars[0].group;
      const tx = loco.position.x;
      const ty = loco.position.y;
      const tz = loco.position.z;
      const yaw = this.trainYaw + this.orbitYawOffset;
      const fwdX = -Math.sin(yaw);
      const fwdZ = -Math.cos(yaw);

      if (this.cameraMode === 'hood') {
        _camDesired.set(tx + fwdX * 6.5, ty + 3.8, tz + fwdZ * 6.5);
        this.camera.position.copy(_camDesired);
        _lookTarget.set(tx + fwdX * 45, ty + 2.5 - this.orbitPitchOffset * 12, tz + fwdZ * 45);
        this.camera.lookAt(_lookTarget);
      } else if (this.cameraMode === 'aerial') {
        _camDesired.set(tx - fwdX * 36, ty + 42, tz - fwdZ * 36);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-5.0 * dt));
        _lookTarget.set(tx - fwdX * 14, ty + 2, tz - fwdZ * 14);
        this.camera.lookAt(_lookTarget);
      } else if (this.cameraMode === 'cinematic') {
        const ang = this.elapsed * 0.45 + this.orbitYawOffset;
        _camDesired.set(tx + Math.cos(ang) * 32, ty + 14, tz + Math.sin(ang) * 32);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-4.0 * dt));
        _lookTarget.set(tx, ty + 3, tz);
        this.camera.lookAt(_lookTarget);
      } else {
        const dist = this.cameraMode === 'close' ? 18 : 26;
        const h = this.cameraMode === 'close' ? 7.5 : 11;
        _camDesired.set(tx - fwdX * dist + 6, ty + h + this.orbitPitchOffset * 10, tz - fwdZ * dist + 5);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-6.0 * dt));
        _lookTarget.set(tx + fwdX * 12, ty + 3, tz + fwdZ * 12);
        this.camera.lookAt(_lookTarget);
      }
      return;
    }

    if (this.driveMode === 'metro') {
      const lead = this.world.metroCars[0];
      const mx = lead.position.x;
      const my = lead.position.y;
      const mz = lead.position.z;
      const yaw = this.metroYaw + this.orbitYawOffset;
      const fwdX = -Math.sin(yaw);
      const fwdZ = -Math.cos(yaw);

      if (this.cameraMode === 'hood') {
        _camDesired.set(mx + fwdX * 5.8, my + 2.4, mz + fwdZ * 5.8);
        this.camera.position.copy(_camDesired);
        _lookTarget.set(mx + fwdX * 40, my + 1.8 - this.orbitPitchOffset * 10, mz + fwdZ * 40);
        this.camera.lookAt(_lookTarget);
      } else if (this.cameraMode === 'aerial') {
        _camDesired.set(mx - fwdX * 28, my + 36, mz - fwdZ * 28);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-5.5 * dt));
        _lookTarget.set(mx + fwdX * 10, my + 2, mz + fwdZ * 10);
        this.camera.lookAt(_lookTarget);
      } else if (this.cameraMode === 'cinematic') {
        const ang = this.elapsed * 0.5 + this.orbitYawOffset;
        _camDesired.set(mx + Math.cos(ang) * 24, my + 11, mz + Math.sin(ang) * 24);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-4.5 * dt));
        _lookTarget.set(mx, my + 2, mz);
        this.camera.lookAt(_lookTarget);
      } else {
        const dist = this.cameraMode === 'close' ? 15 : 22;
        const h = this.cameraMode === 'close' ? 6.2 : 9;
        _camDesired.set(mx - fwdX * dist + 4, my + h + this.orbitPitchOffset * 8, mz - fwdZ * dist + 4);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-6.5 * dt));
        _lookTarget.set(mx + fwdX * 12, my + 2, mz + fwdZ * 12);
        this.camera.lookAt(_lookTarget);
      }
      return;
    }

    if (this.driveMode === 'oceanMetro') {
      const lead = this.world.oceanMetroCars[0];
      const mx = lead.position.x;
      const my = lead.position.y - 2.6;
      const mz = lead.position.z;
      const yaw = this.oceanMetroYaw + this.orbitYawOffset;
      const fwdX = -Math.sin(yaw);
      const fwdZ = -Math.cos(yaw);

      if (this.cameraMode === 'hood') {
        _camDesired.set(mx + fwdX * 5.6, my + 0.1, mz + fwdZ * 5.6);
        this.camera.position.copy(_camDesired);
        _lookTarget.set(mx + fwdX * 48, my - 0.8 - this.orbitPitchOffset * 10, mz + fwdZ * 48);
        this.camera.lookAt(_lookTarget);
      } else if (this.cameraMode === 'aerial') {
        _camDesired.set(mx - fwdX * 32, my + 38, mz - fwdZ * 32);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-5.5 * dt));
        _lookTarget.set(mx + fwdX * 12, my, mz + fwdZ * 12);
        this.camera.lookAt(_lookTarget);
      } else if (this.cameraMode === 'cinematic') {
        const ang = this.elapsed * 0.42 + this.orbitYawOffset;
        _camDesired.set(mx + Math.cos(ang) * 26, my + 4.5, mz + Math.sin(ang) * 26);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-4.5 * dt));
        _lookTarget.set(mx, my, mz);
        this.camera.lookAt(_lookTarget);
      } else {
        const dist = this.cameraMode === 'close' ? 16 : 24;
        const h = this.cameraMode === 'close' ? 1.5 : 3.2;
        _camDesired.set(mx - fwdX * dist + 5, my + h + this.orbitPitchOffset * 8, mz - fwdZ * dist + 5);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-6.5 * dt));
        _lookTarget.set(mx + fwdX * 14, my - 0.5, mz + fwdZ * 14);
        this.camera.lookAt(_lookTarget);
      }
      return;
    }

    if (this.driveMode === 'oceanTrain') {
      const lead = this.world.oceanTrainCars[0];
      const tx = lead.position.x;
      const ty = lead.position.y;
      const tz = lead.position.z;
      const yaw = this.oceanTrainYaw + this.orbitYawOffset;
      const fwdX = -Math.sin(yaw);
      const fwdZ = -Math.cos(yaw);

      if (this.cameraMode === 'hood') {
        _camDesired.set(tx + fwdX * 6.5, ty + 3.4, tz + fwdZ * 6.5);
        this.camera.position.copy(_camDesired);
        _lookTarget.set(tx + fwdX * 48, ty + 2.2 - this.orbitPitchOffset * 12, tz + fwdZ * 48);
        this.camera.lookAt(_lookTarget);
      } else {
        const dist = this.cameraMode === 'close' ? 18 : 26;
        const h = this.cameraMode === 'close' ? 7 : 10.5;
        _camDesired.set(tx - fwdX * dist + 5, ty + h + this.orbitPitchOffset * 10, tz - fwdZ * dist + 5);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-6.0 * dt));
        _lookTarget.set(tx + fwdX * 14, ty + 2.5, tz + fwdZ * 14);
        this.camera.lookAt(_lookTarget);
      }
      return;
    }

    if (this.driveMode === 'tank') {
      const tank = this.activeTank;
      const yaw = tank.turretYaw;
      const fwdX = -Math.sin(yaw);
      const fwdZ = -Math.cos(yaw);
      if (this.cameraMode === 'hood') {
        _camDesired.set(tank.x + fwdX * 0.6, tank.y + 3.1, tank.z + fwdZ * 0.6);
        this.camera.position.copy(_camDesired);
        _lookTarget.set(tank.x + fwdX * 30, tank.y + 2.4 - this.orbitPitchOffset * 8, tank.z + fwdZ * 30);
        this.camera.lookAt(_lookTarget);
      } else if (this.cameraMode === 'aerial') {
        _camDesired.set(tank.x - fwdX * 24, tank.y + 34, tank.z - fwdZ * 24);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-5 * dt));
        _lookTarget.set(tank.x + fwdX * 8, tank.y + 2, tank.z + fwdZ * 8);
        this.camera.lookAt(_lookTarget);
      } else {
        const dist = this.cameraMode === 'close' ? 9.5 : 13.5;
        const h = this.cameraMode === 'close' ? 4.4 : 6.2;
        _camDesired.set(tank.x - fwdX * dist, tank.y + h + this.orbitPitchOffset * 7, tank.z - fwdZ * dist);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-6.5 * dt));
        _lookTarget.set(tank.x + fwdX * 10, tank.y + 2.2, tank.z + fwdZ * 10);
        this.camera.lookAt(_lookTarget);
      }
      return;
    }

    if (this.driveMode === 'jet') {
      const jet = this.activeJet;
      const yaw = jet.yaw + this.orbitYawOffset;
      const fwdX = -Math.sin(yaw);
      const fwdZ = -Math.cos(yaw);
      if (this.cameraMode === 'hood') {
        _camDesired.set(jet.x + fwdX * 2.5, jet.y + 2.7, jet.z + fwdZ * 2.5);
        this.camera.position.copy(_camDesired);
        _lookTarget.set(jet.x + fwdX * 45, jet.y + 2.4 + Math.sin(jet.pitch) * 35, jet.z + fwdZ * 45);
        this.camera.lookAt(_lookTarget);
      } else if (this.cameraMode === 'aerial') {
        _camDesired.set(jet.x - fwdX * 36, jet.y + 42, jet.z - fwdZ * 36);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-5 * dt));
        _lookTarget.set(jet.x + fwdX * 14, jet.y + 1.5, jet.z + fwdZ * 14);
        this.camera.lookAt(_lookTarget);
      } else {
        const dist = this.cameraMode === 'close' ? 14 : 21;
        const h = this.cameraMode === 'close' ? 4.8 : 7.2;
        _camDesired.set(jet.x - fwdX * dist, jet.y + h + this.orbitPitchOffset * 8, jet.z - fwdZ * dist);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-7 * dt));
        _lookTarget.set(jet.x + fwdX * 18, jet.y + 1.8, jet.z + fwdZ * 18);
        this.camera.lookAt(_lookTarget);
      }
      return;
    }

    if (this.driveMode === 'foot') {
      this.orbitYawOffset = THREE.MathUtils.damp(this.orbitYawOffset, 0, 8, dt);
      const yaw = this.charYaw + this.orbitYawOffset;
      const fwdX = -Math.sin(yaw);
      const fwdZ = -Math.cos(yaw);
      if (this.cameraMode === 'hood') {
        _camDesired.set(this.charX + fwdX * 0.25, this.charY + 1.75, this.charZ + fwdZ * 0.25);
        this.camera.position.copy(_camDesired);
        _lookTarget.set(this.charX + fwdX * 20, this.charY + 1.6 - this.orbitPitchOffset * 8, this.charZ + fwdZ * 20);
        this.camera.lookAt(_lookTarget);
      } else if (this.cameraMode === 'aerial') {
        _camDesired.set(this.charX - fwdX * 16, this.charY + 28, this.charZ - fwdZ * 16);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-6 * dt));
        _lookTarget.set(this.charX + fwdX * 5, this.charY + 1.2, this.charZ + fwdZ * 5);
        this.camera.lookAt(_lookTarget);
      } else if (this.cameraMode === 'cinematic') {
        const ang = this.elapsed * 0.5 + this.orbitYawOffset;
        _camDesired.set(this.charX + Math.cos(ang) * 10, this.charY + 5.2, this.charZ + Math.sin(ang) * 10);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-4.5 * dt));
        _lookTarget.set(this.charX, this.charY + 1.5, this.charZ);
        this.camera.lookAt(_lookTarget);
      } else {
        const dist = this.cameraMode === 'close' ? 4.4 : 6.8;
        const h = this.cameraMode === 'close' ? 2.5 : 3.4;
        _camDesired.set(
          this.charX - fwdX * dist,
          this.charY + h + this.orbitPitchOffset * 5,
          this.charZ - fwdZ * dist,
        );
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-8 * dt));
        _lookTarget.set(this.charX + fwdX * 6, this.charY + 1.5, this.charZ + fwdZ * 6);
        this.camera.lookAt(_lookTarget);
      }
      return;
    }

    // Driving active Supercar
    const car = this.activeCar;
    if (!this.isDraggingCamera && Math.abs(car.speed) > 6) {
      this.orbitYawOffset = THREE.MathUtils.damp(this.orbitYawOffset, 0, 2.2, dt);
    }
    const wantNitro =
      (this.heldKeys.has('ShiftLeft') ||
        this.heldKeys.has('ShiftRight') ||
        this.touchControls.nitro) &&
      this.nitro > 4 &&
      car.speed > 15;
    const targetFov = wantNitro ? 74 : this.cameraMode === 'hood' ? 68 : 60;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
      this.camera.updateProjectionMatrix();
    }

    const yaw = car.yaw + this.orbitYawOffset;
    const fwdX = -Math.sin(yaw);
    const fwdZ = -Math.cos(yaw);

    if (this.cameraMode === 'hood') {
      _camDesired.set(car.x + fwdX * 0.4, car.y + 1.55, car.z + fwdZ * 0.4);
      this.camera.position.copy(_camDesired);
      _lookTarget.set(car.x + fwdX * 26, car.y + 1.3 - this.orbitPitchOffset * 8, car.z + fwdZ * 26);
      this.camera.lookAt(_lookTarget);
    } else if (this.cameraMode === 'aerial') {
      _camDesired.set(car.x - fwdX * 20, car.y + 34, car.z - fwdZ * 20);
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-5.5 * dt));
      _lookTarget.set(car.x + fwdX * 8, car.y + 1.2, car.z + fwdZ * 8);
      this.camera.lookAt(_lookTarget);
    } else if (this.cameraMode === 'cinematic') {
      const ang = this.elapsed * 0.45 + this.orbitYawOffset;
      _camDesired.set(car.x + Math.cos(ang) * 15, car.y + 6.5, car.z + Math.sin(ang) * 15);
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-4.5 * dt));
      _lookTarget.set(car.x + fwdX * 4, car.y + 1.4, car.z + fwdZ * 4);
      this.camera.lookAt(_lookTarget);
    } else {
      const baseDist = this.cameraMode === 'close' ? 6.4 : 9.6;
      const baseH = this.cameraMode === 'close' ? 2.7 : 4.0;
      const followDist = baseDist + Math.abs(car.speed) * 0.06;
      const followHeight = baseH + Math.abs(car.speed) * 0.025 + this.orbitPitchOffset * 6;
      _camDesired.set(
        car.x - fwdX * followDist,
        car.y + followHeight,
        car.z - fwdZ * followDist,
      );
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-7.5 * dt));
      _lookTarget.set(car.x + fwdX * 7, car.y + 1.4, car.z + fwdZ * 7);
      this.camera.lookAt(_lookTarget);
    }

    if (this.shakeIntensity > 0.01) {
      this.camera.position.x += (Math.random() - 0.5) * this.shakeIntensity;
      this.camera.position.y += (Math.random() - 0.5) * this.shakeIntensity * 0.7;
      this.shakeIntensity = THREE.MathUtils.damp(this.shakeIntensity, 0, 10, dt);
    }
  }

  private updateParticles(dt: number): void {
    for (const p of this.particles) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.mesh.visible = false;
        continue;
      }
      p.vy -= 9.5 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      const frac = p.life / p.maxLife;
      p.mesh.scale.setScalar(0.4 + (1 - frac) * p.grow);
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = frac * 0.85;
    }
  }

  private emitHudSnapshot(now: number): void {
    if (now - this.lastHudEmit < 65) return;
    this.lastHudEmit = now;

    const activeB = MISSION_BEACONS[this.activeBeaconIdx];
    const focus = this.getActiveFocusPosition();
    const locoPos = this.train.cars[0].group.position;
    const metroPos = this.world.metroCars[0].position;
    const oceanMetroPos = this.world.oceanMetroCars[0].position;
    const oceanTrainPos = this.world.oceanTrainCars[0].position;
    const car = this.activeCar;

    const activeSpeed =
      this.driveMode === 'train'
        ? this.trainSpeed
        : this.driveMode === 'metro'
          ? this.metroSpeed
          : this.driveMode === 'oceanMetro'
            ? this.oceanMetroSpeed
            : this.driveMode === 'oceanTrain'
              ? this.oceanTrainSpeed
              : this.driveMode === 'tank'
                ? this.activeTank.speed
                : this.driveMode === 'jet'
                  ? this.activeJet.speed
                  : this.driveMode === 'car'
                    ? car.speed
                    : this.charSpeed;

    const speedKmh = Math.round(Math.abs(activeSpeed) * 3.6);
    const altitudeM =
      this.driveMode === 'jet'
        ? Math.max(0, Math.round(this.activeJet.y - getDrivableHeight(this.activeJet.x, this.activeJet.z)))
        : Math.max(0, Math.round(focus.y));

    const gear =
      this.driveMode === 'train' || this.driveMode === 'oceanTrain'
        ? activeSpeed < -0.5
          ? 'REV'
          : speedKmh < 2
            ? 'IDLE'
            : 'EXP'
        : this.driveMode === 'metro' || this.driveMode === 'oceanMetro'
          ? speedKmh < 2
            ? 'STOP'
            : this.driveMode === 'oceanMetro'
              ? 'SKY'
              : 'LINE1'
          : this.driveMode === 'tank'
            ? speedKmh < 2
              ? 'ARMOR'
              : 'TREAD'
            : this.driveMode === 'jet'
              ? altitudeM > 2
                ? 'AIR'
                : 'TAXI'
              : this.driveMode === 'foot'
                ? speedKmh > 30
                  ? 'RUN'
                  : 'WALK'
                : car.speed < -0.6
                  ? 'R'
                  : speedKmh < 2
                    ? 'N'
                    : speedKmh < 35
                      ? '1'
                      : speedKmh < 75
                        ? '2'
                        : speedKmh < 115
                          ? '3'
                          : speedKmh < 155
                            ? '4'
                            : '5';

    const activeVehicleName =
      this.driveMode === 'train'
        ? 'Freight Container Train'
        : this.driveMode === 'metro'
          ? 'City Metro Rapid Transit'
          : this.driveMode === 'oceanMetro'
            ? 'Japan Hanging Ocean Metro'
            : this.driveMode === 'oceanTrain'
              ? 'Golden Gate Ocean Express'
              : this.driveMode === 'tank'
                ? this.activeTank.rig.name
                : this.driveMode === 'jet'
                  ? this.activeJet.rig.name
                  : this.driveMode === 'car'
                    ? car.rig.name
                    : 'On Foot';

    const info = this.getEffectiveCycleInfo();
    const activeYaw =
      this.driveMode === 'train'
        ? this.trainYaw
        : this.driveMode === 'metro'
          ? this.metroYaw
          : this.driveMode === 'oceanMetro'
            ? this.oceanMetroYaw
            : this.driveMode === 'oceanTrain'
              ? this.oceanTrainYaw
              : this.driveMode === 'tank'
                ? this.activeTank.yaw
                : this.driveMode === 'jet'
                  ? this.activeJet.yaw
                  : this.driveMode === 'car'
                    ? car.yaw
                    : this.charYaw;

    this.onHudUpdate({
      speedKmh,
      altitudeM,
      gear,
      nitro: Math.round(this.nitro),
      health: Math.round(this.health),
      maxHealth: this.maxHealth,
      money: this.money,
      wantedStars: this.wantedStars,
      score: this.score,
      beaconsCollected: this.beaconsCollected,
      headlightsOn: this.headlightsOn,
      isDrifting:
        this.driveMode === 'car' &&
        (this.heldKeys.has('Space') || this.touchControls.drift) &&
        speedKmh > 25,
      driveMode: this.driveMode,
      activeVehicleName,
      characterStyle: this.characterStyle,
      speedLimitKmh: this.speedLimitKmh,
      roadZoneLabel: this.roadZoneLabel,
      trafficSignalAhead: this.trafficSignalAhead,
      weaponType: this.weaponType,
      ownedWeapons: Array.from(this.ownedWeapons),
      rpgAmmo: this.rpgAmmo,
      bankVaultOpen: this.bankVaultOpen,
      bankLootRemaining: this.bankLootRemaining,
      inMilitaryBase: this.inMilitaryBase,
      cycleClockText: info.clockText,
      effectivePhaseLabel: info.phaseLabel,
      elevatorFloor: this.getActiveLift().currentFloor,
      activeLiftName: this.getActiveLift().buildingName,
      activeLiftFloorNames: this.getActiveLift().floorNames,
      garageUnlocked: this.garageUnlocked,
      garageDoorOpen: this.garageDoorOpen,
      nearbyInteraction: this.nearbyInteraction,
      flightStatus: this.flightStatus,
      activeBeaconName: activeB.name,
      activeBeaconDist: Math.round(Math.hypot(focus.x - activeB.x, focus.z - activeB.z)),
      playerX: focus.x,
      playerZ: focus.z,
      playerYaw: activeYaw,
      trainX: locoPos.x,
      trainZ: locoPos.z,
      trainYaw: this.trainYaw,
      metroX: metroPos.x,
      metroZ: metroPos.z,
      oceanMetroX: oceanMetroPos.x,
      oceanMetroZ: oceanMetroPos.z,
      oceanTrainX: oceanTrainPos.x,
      oceanTrainZ: oceanTrainPos.z,
      planeX: this.planeX,
      planeZ: this.planeZ,
      planeYaw: this.planeYaw,
      beaconX: activeB.x,
      beaconZ: activeB.z,
      trafficPositions: this.trafficAgents.map((a) => ({ x: a.x, z: a.z })),
      policePositions: this.policeCars.map((p) => ({ x: p.x, z: p.z })),
      toastMessage: this.toastMessage,
    });
  }

  private updateRoadRules(dt: number): void {
    if (this.trafficFineCooldown > 0) this.trafficFineCooldown = Math.max(0, this.trafficFineCooldown - dt);
    if (this.safeDriverCooldown > 0) this.safeDriverCooldown = Math.max(0, this.safeDriverCooldown - dt);

    const focus = this.getActiveFocusPosition();
    const x = focus.x;
    const z = focus.z;

    if (x >= 305 && x <= 1255 && Math.abs(z) < 22) {
      this.roadZoneLabel = 'GOLDEN GATE BRIDGE';
      this.speedLimitKmh = 140;
    } else if (Math.hypot(x - LANDMARK_LIBERTY_POS.x, z - LANDMARK_LIBERTY_POS.z) < 65) {
      this.roadZoneLabel = 'LIBERTY HARBOR';
      this.speedLimitKmh = 80;
    } else if (x >= OCEAN_MIN_X - 40 && x <= OCEAN_MAX_X + 40) {
      this.roadZoneLabel = 'PACIFIC OCEAN BAY';
      this.speedLimitKmh = 120;
    } else if (Math.hypot(x - NYC_TIMES_SQ_POS.x, z - NYC_TIMES_SQ_POS.z) < 70) {
      this.roadZoneLabel = 'NEW YORK TIMES SQ';
      this.speedLimitKmh = 70;
    } else if (
      x >= NYC_CENTRAL_PARK.minX - 10 &&
      x <= NYC_CENTRAL_PARK.maxX + 10 &&
      z >= NYC_CENTRAL_PARK.minZ - 10 &&
      z <= NYC_CENTRAL_PARK.maxZ + 10
    ) {
      this.roadZoneLabel = 'NYC CENTRAL PARK';
      this.speedLimitKmh = 60;
    } else if (x >= 1170) {
      this.roadZoneLabel = 'NEW YORK CITY';
      this.speedLimitKmh = 80;
    } else if (Math.abs(x - WEST_HIGHWAY_X) < 16) {
      this.roadZoneLabel = 'WEST EXPRESSWAY';
      this.speedLimitKmh = 120;
    } else if (Math.abs(z - NORTH_HIGHWAY_Z) < 16) {
      this.roadZoneLabel = 'TWIN TOWER HWY';
      this.speedLimitKmh = 120;
    } else if (Math.abs(z - MONUMENT_HIGHWAY_Z) < 16) {
      this.roadZoneLabel = 'MONUMENT HWY';
      this.speedLimitKmh = 120;
    } else if (Math.abs(z - MILITARY_HIGHWAY_Z) < 16) {
      this.roadZoneLabel = 'MILITARY HWY';
      this.speedLimitKmh = 120;
    } else if (Math.abs(z - SOUTH_HIGHWAY_Z) < 16 && focus.y > 1.8) {
      this.roadZoneLabel = 'RIVER VIADUCT';
      this.speedLimitKmh = 120;
    } else if (x < -255 && z > -240 && z < 240) {
      this.roadZoneLabel = 'AIRPORT ZONE';
      this.speedLimitKmh = 40;
    } else if (this.inMilitaryBase) {
      this.roadZoneLabel = 'MILITARY BASE';
      this.speedLimitKmh = 50;
    } else if (Math.abs(x) < 195 && Math.abs(z) < 165) {
      this.roadZoneLabel = 'CITY AVENUE';
      this.speedLimitKmh = 60;
    } else {
      this.roadZoneLabel = 'SCENIC ROAD';
      this.speedLimitKmh = 80;
    }

    if (this.driveMode !== 'car') {
      this.trafficSignalAhead = null;
      return;
    }

    const car = this.activeCar;
    const speedKmh = Math.round(Math.abs(car.speed) * 3.6);
    const dirX = -Math.sin(car.yaw);
    const dirZ = -Math.cos(car.yaw);
    const isMovingNS = Math.abs(dirZ) >= Math.abs(dirX);
    const { nsState, ewState } = this.getTrafficSignalState();

    // Detect Signal Ahead within 34m forward corridor
    let aheadSig: 'green' | 'yellow' | 'red' | null = null;
    for (const tl of this.world.trafficLights) {
      const dx = tl.x - car.x;
      const dz = tl.z - car.z;
      const fwdDist = dx * dirX + dz * dirZ;
      const latDist = Math.abs(-dx * dirZ + dz * dirX);
      if (latDist < 10.5 && fwdDist > -2 && fwdDist < 34) {
        const sig = isMovingNS ? nsState : ewState;
        aheadSig = sig;

        // Running a RED light inside the intersection
        if (fwdDist > -2 && fwdDist < 9.5 && sig === 'red' && speedKmh > 44 && this.trafficFineCooldown <= 0) {
          this.trafficFineCooldown = 10;
          const fine = Math.min(this.money, 200);
          this.money -= fine;
          this.sound.playKeypadBeep('err');
          this.showToast(`RED LIGHT VIOLATION! -$${fine || 200} Fine · Stop on Red`);
        } else if (fwdDist > 6 && fwdDist < 18 && sig === 'red' && speedKmh < 6 && this.safeDriverCooldown <= 0) {
          this.safeDriverCooldown = 14;
          this.money += 100;
          this.score += 50;
          this.sound.playCashPickup();
          this.showToast('Traffic Rule Bonus: +$100 for Stopping at Red Light!');
        }
        break;
      }
    }
    this.trafficSignalAhead = aheadSig;

    // Highway & City Speed Camera Radar Enforcement
    for (const spot of this.world.speedRadarSpots) {
      const dist = Math.hypot(car.x - spot.x, car.z - spot.z);
      if (dist < 15.5 && speedKmh > spot.limitKmh + 16 && this.trafficFineCooldown <= 0) {
        this.trafficFineCooldown = 9;
        const fine = Math.min(this.money, 250);
        this.money -= fine;
        this.sound.playKeypadBeep('err');
        if (speedKmh > 185) {
          this.escalateWanted(1, `Reckless Speeding (${speedKmh} KM/H)`);
        } else {
          this.showToast(`SPEED CAMERA! ${speedKmh} KM/H in ${spot.limitKmh} Zone (-$${fine || 250})`);
        }
        break;
      }
    }

    // Zebra Crossing Pedestrian Yield Enforcement
    for (const npc of this.npcs) {
      if (!npc.alive || !npc.isCrossing) continue;
      const dx = npc.x - car.x;
      const dz = npc.z - car.z;
      const fwdDist = dx * dirX + dz * dirZ;
      const latDist = Math.abs(-dx * dirZ + dz * dirX);
      if (latDist < 6.2 && fwdDist > 1.5 && fwdDist < 13.5) {
        if (speedKmh < 7 && this.safeDriverCooldown <= 0) {
          this.safeDriverCooldown = 12;
          this.money += 100;
          this.score += 50;
          this.sound.playCashPickup();
          this.showToast('Safe Driver +$100 · Yielded to Pedestrian at Zebra Crossing!');
        } else if (speedKmh > 55 && fwdDist < 7.5 && this.trafficFineCooldown <= 0) {
          this.trafficFineCooldown = 9;
          const fine = Math.min(this.money, 150);
          this.money -= fine;
          this.sound.playKeypadBeep('err');
          this.showToast(`ZEBRA CROSSING VIOLATION! -$${fine || 150} · Yield to Pedestrians`);
        }
        break;
      }
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop(): void {
    const tick = () => {
      if (this.disposed) return;

      const now = performance.now();
      const rawDt = (now - this.lastTickTime) / 1000;
      this.lastTickTime = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      if (this.hitstopTimer > 0) {
        this.hitstopTimer -= dt;
      } else if (this.phase !== 'paused') {
        this.elapsed += dt;
        this.trafficClock += dt;
        if (this.timeOfDay === 'auto') {
          this.cycleClockSeconds = (this.cycleClockSeconds + dt) % this.fullCycleSeconds;
        }
        if (this.rpgCooldown > 0) this.rpgCooldown = Math.max(0, this.rpgCooldown - dt);
        if (this.blasterCooldown > 0) this.blasterCooldown = Math.max(0, this.blasterCooldown - dt);
        if (this.gunCooldown > 0) this.gunCooldown = Math.max(0, this.gunCooldown - dt);

        this.world.waterUniforms.uTime.value = this.elapsed;

        if (now - this.lastVideoUpdate >= 48) {
          this.lastVideoUpdate = now;
          this.world.videoTextureUpdate(this.elapsed);
        }

        this.world.beaconMesh.children[2].rotation.y = this.elapsed * 2.4;
        this.world.beaconMesh.children[2].position.y = 3.2 + Math.sin(this.elapsed * 3) * 0.45;

        if (this.toastTimer > 0) {
          this.toastTimer -= dt;
          if (this.toastTimer <= 0) this.toastMessage = null;
        }

        this.updateAtmosphere(dt);
        this.updateTrafficLights();
        this.updateTrafficAgents(dt);
        this.updateTrainAlongCurve(dt);
        this.updateMetroAlongCurve(dt);
        this.updateHangingOceanMetro(dt);
        this.updateOceanTrain(dt);
        this.updateOceanCreatures(dt);
        this.updateAirportCycle(dt);
        this.updateWorldLiftsAndGarage(dt);
        this.updateNpcsAndPolice(dt);
        this.updateProjectiles(dt);
        this.updateParticles(dt);

        if (this.phase === 'playing') {
          if (this.driveMode === 'foot') {
            this.updateFootPhysics(dt);
          } else if (this.driveMode === 'car') {
            this.updateCarPhysics(dt);
          } else if (this.driveMode === 'tank') {
            this.updateTankPhysics(dt);
          } else if (this.driveMode === 'jet') {
            this.updateJetPhysics(dt);
          }
          this.computeNearbyInteraction();
          this.updateRoadRules(dt);
        }
      }

      this.updateCamera(dt);
      this.renderer.render(this.scene, this.camera);
      this.emitHudSnapshot(now);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleWindowBlur);
    this.renderer.domElement.removeEventListener('pointerdown', this.handleCanvasPointerDown);
    window.removeEventListener('pointermove', this.handleCanvasPointerMove);
    window.removeEventListener('pointerup', this.handleCanvasPointerUp);

    this.sound.dispose();

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material?.dispose();
        }
      }
    });

    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
