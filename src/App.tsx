/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { GarageKeypadModal } from './components/GarageKeypadModal';
import { LoadingOverlay } from './components/LoadingOverlay';
import { MobilePhoneModal } from './components/MobilePhoneModal';
import { PauseModal } from './components/PauseModal';
import { SettingsModal } from './components/SettingsModal';
import { TitleOverlay } from './components/TitleOverlay';
import { WorldMapModal } from './components/WorldMapModal';
import { OpenWorldSimulation } from './game/simulation';
import {
  CameraMode,
  CAR_PAINTS,
  CharacterStyle,
  GamePhase,
  GameSettings,
  HudSnapshot,
  TimeOfDay,
  WeaponType,
} from './game/types';

const INITIAL_HUD: HudSnapshot = {
  speedKmh: 0,
  altitudeM: 0,
  gear: 'WALK',
  nitro: 100,
  health: 100,
  maxHealth: 100,
  money: 5000,
  wantedStars: 0,
  score: 0,
  beaconsCollected: 0,
  headlightsOn: false,
  isDrifting: false,
  driveMode: 'foot',
  activeVehicleName: 'On Foot',
  characterStyle: 'maverick',
  speedLimitKmh: 60,
  roadZoneLabel: 'CITY AVENUE',
  trafficSignalAhead: null,
  weaponType: 'rpg',
  ownedWeapons: ['pistol', 'rpg', 'blaster'],
  rpgAmmo: 24,
  bankVaultOpen: false,
  bankLootRemaining: 20_000_000_000,
  inMilitaryBase: false,
  cycleClockText: '07:24',
  effectivePhaseLabel: 'Morning',
  elevatorFloor: 0,
  activeLiftName: 'Grand Penthouse',
  activeLiftFloorNames: ['Lobby', 'Sky Lounge', 'Penthouse'],
  garageUnlocked: false,
  garageDoorOpen: false,
  nearbyInteraction: null,
  flightStatus: 'Boarding Gate A1',
  activeBeaconName: 'Home Penthouse & Garage',
  activeBeaconDist: 14,
  playerX: -10.5,
  playerZ: -26.5,
  playerYaw: 0,
  trainX: -82,
  trainZ: -60,
  trainYaw: 0,
  metroX: -15,
  metroZ: 58,
  oceanMetroX: 342,
  oceanMetroZ: 0,
  oceanTrainX: 325,
  oceanTrainZ: -10.8,
  planeX: -327,
  planeZ: -4,
  planeYaw: 0,
  beaconX: 14,
  beaconZ: -22,
  trafficPositions: [],
  policePositions: [],
  toastMessage: null,
};

const DEFAULT_SETTINGS: GameSettings = {
  graphicsQuality: 'high',
  cameraSensitivity: 1.0,
  masterVolume: 0.85,
  autoNightMinutes: 10,
  showControlsHint: true,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const simRef = useRef<OpenWorldSimulation | null>(null);

  const [phase, setPhase] = useState<GamePhase>('loading');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('auto');
  const [cameraMode, setCameraMode] = useState<CameraMode>('chase');
  const [selectedPaintHex, setSelectedPaintHex] = useState<number>(CAR_PAINTS[0].hex);
  const [muted, setMuted] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);

  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const mapOpenRef = useRef(mapOpen);
  mapOpenRef.current = mapOpen;
  const settingsOpenRef = useRef(settingsOpen);
  settingsOpenRef.current = settingsOpen;
  const keypadOpenRef = useRef(keypadOpen);
  keypadOpenRef.current = keypadOpen;
  const phoneOpenRef = useRef(phoneOpen);
  phoneOpenRef.current = phoneOpen;

  const handleToggleFullscreen = useCallback(() => {
    try {
      if (!document.fullscreenElement) {
        const target = rootRef.current || document.documentElement;
        const p = target.requestFullscreen?.();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } else {
        const p = document.exitFullscreen?.();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } catch {
      // Ignore fullscreen denial inside restricted iframes
    }
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const sim = new OpenWorldSimulation(
      container,
      (snap) => {
        setHud(snap);
      },
      () => {
        setKeypadOpen(true);
      },
    );
    simRef.current = sim;

    const syncPhaseKeys = (e: KeyboardEvent) => {
      if (e.repeat) return;

      // Ignore game hotkeys when typing in Smartphone cheat code input
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.code === 'Escape') {
          setPhoneOpen(false);
        }
        return;
      }

      if (e.code === 'F11') {
        e.preventDefault();
        handleToggleFullscreen();
        return;
      }

      if (e.code === 'KeyP' && phaseRef.current === 'playing' && !keypadOpenRef.current) {
        setPhoneOpen((prev) => !prev);
      } else if (e.code === 'KeyM' && phaseRef.current === 'playing' && !keypadOpenRef.current) {
        setMapOpen((prev) => !prev);
      } else if (e.code === 'Escape') {
        if (phoneOpenRef.current) {
          setPhoneOpen(false);
          return;
        }
        if (keypadOpenRef.current) {
          setKeypadOpen(false);
          return;
        }
        if (settingsOpenRef.current) {
          setSettingsOpen(false);
          return;
        }
        if (mapOpenRef.current) {
          setMapOpen(false);
          return;
        }
        if (phaseRef.current === 'playing') {
          simRef.current?.setPhase('paused');
          setPhase('paused');
        } else if (phaseRef.current === 'paused') {
          simRef.current?.setPhase('playing');
          setPhase('playing');
        }
      } else if ((e.code === 'Enter' || e.code === 'Space') && phaseRef.current === 'title' && !settingsOpenRef.current) {
        simRef.current?.startGame();
        setPhase('playing');
      } else if (e.code === 'KeyC' && phaseRef.current === 'playing') {
        setCameraMode((prev) => {
          const order: CameraMode[] = ['chase', 'close', 'hood', 'cinematic', 'aerial'];
          return order[(order.indexOf(prev) + 1) % order.length];
        });
      }
    };

    window.addEventListener('keydown', syncPhaseKeys);
    return () => {
      window.removeEventListener('keydown', syncPhaseKeys);
      sim.dispose();
      simRef.current = null;
    };
  }, [handleToggleFullscreen]);

  const handleLoadingComplete = useCallback(() => {
    simRef.current?.setPhase('title');
    setPhase('title');
  }, []);

  const handleStart = useCallback(() => {
    simRef.current?.startGame();
    setPhase('playing');
  }, []);

  const handlePause = useCallback(() => {
    simRef.current?.setPhase('paused');
    setPhase('paused');
  }, []);

  const handleResume = useCallback(() => {
    simRef.current?.setPhase('playing');
    setPhase('playing');
  }, []);

  const handleSettingsChange = useCallback((next: GameSettings) => {
    setSettings(next);
    simRef.current?.applySettings(next);
  }, []);

  const handleTimeOfDay = useCallback((tod: TimeOfDay) => {
    setTimeOfDay(tod);
    simRef.current?.setTimeOfDay(tod);
  }, []);

  const handleCameraMode = useCallback((mode: CameraMode) => {
    setCameraMode(mode);
    simRef.current?.setCameraMode(mode);
  }, []);

  const handleSelectPaint = useCallback((hex: number) => {
    setSelectedPaintHex(hex);
    simRef.current?.setCarPaint(hex);
  }, []);

  const handleCycleCharacter = useCallback(() => {
    simRef.current?.cycleCharacterStyle();
  }, []);

  const handleSelectCharacterStyle = useCallback((style: CharacterStyle) => {
    simRef.current?.setCharacterStyle(style);
  }, []);

  const handleToggleLights = useCallback(() => {
    simRef.current?.toggleHeadlights();
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      simRef.current?.setMuted(next);
      return next;
    });
  }, []);

  const handleInteract = useCallback(() => {
    simRef.current?.interactNearby();
  }, []);

  const handleJump = useCallback(() => {
    simRef.current?.jump();
  }, []);

  const handleJetPitch = useCallback((dir: number) => {
    simRef.current?.setJetPitchInput(dir);
  }, []);

  const handleSelectElevatorFloor = useCallback((floor: number) => {
    simRef.current?.setElevatorFloor(floor);
  }, []);

  const handleToggleTrainMode = useCallback(() => {
    simRef.current?.toggleTrainMode();
  }, []);

  const handleToggleMetroMode = useCallback(() => {
    simRef.current?.toggleMetroMode();
  }, []);

  const handleToggleOceanMetroMode = useCallback(() => {
    simRef.current?.toggleOceanMetroMode();
  }, []);

  const handleSelectWeapon = useCallback((w: WeaponType) => {
    simRef.current?.setWeaponType(w);
  }, []);

  const handleFireWeapon = useCallback(() => {
    simRef.current?.fireWeapon();
  }, []);

  const handleHonk = useCallback(() => {
    simRef.current?.honk();
  }, []);

  const handleResetHome = useCallback(() => {
    simRef.current?.resetToHome();
  }, []);

  const handleTeleport = useCallback((x: number, z: number) => {
    simRef.current?.teleportCarTo(x, z);
  }, []);

  const handleUnlockAttempt = useCallback((pin: string) => {
    return simRef.current?.unlockGarageWithPin(pin) ?? false;
  }, []);

  const handleApplyCheat = useCallback((code: string) => {
    return simRef.current?.applyCheatCode(code) ?? { ok: false, msg: 'Unavailable' };
  }, []);

  const handleBuyWeapon = useCallback((w: WeaponType) => {
    return simRef.current?.buyWeapon(w) ?? { ok: false, msg: 'Unavailable' };
  }, []);

  const handleBuyMedkit = useCallback(() => {
    return simRef.current?.buyMedkit() ?? { ok: false, msg: 'Unavailable' };
  }, []);

  const handleBribePolice = useCallback(() => {
    return simRef.current?.bribePolice() ?? { ok: false, msg: 'Unavailable' };
  }, []);

  const handleToggleGarageDoor = useCallback(() => {
    simRef.current?.toggleGarageDoorManual();
  }, []);

  const handleJoystickInput = useCallback((steer: number, throttle: number) => {
    simRef.current?.setJoystickInput(steer, throttle);
  }, []);

  const handleTouchInput = useCallback(
    (partial: {
      throttle?: number;
      brake?: number;
      steer?: number;
      nitro?: boolean;
      drift?: boolean;
    }) => {
      simRef.current?.setTouchInput(partial);
    },
    [],
  );

  return (
    <div ref={rootRef} className="relative h-screen w-screen overflow-hidden bg-slate-950 select-none">
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {phase === 'loading' && (
        <LoadingOverlay
          onComplete={handleLoadingComplete}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleFullscreen={handleToggleFullscreen}
        />
      )}

      {phase === 'title' && (
        <TitleOverlay
          onStart={handleStart}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleFullscreen={handleToggleFullscreen}
        />
      )}

      {(phase === 'playing' || phase === 'paused') && (
        <GameHud
          hud={hud}
          timeOfDay={timeOfDay}
          cameraMode={cameraMode}
          selectedPaintHex={selectedPaintHex}
          muted={muted}
          showDockDefault={settings.showControlsHint}
          onTimeOfDay={handleTimeOfDay}
          onCameraMode={handleCameraMode}
          onSelectPaint={handleSelectPaint}
          onCycleCharacter={handleCycleCharacter}
          onToggleLights={handleToggleLights}
          onToggleMute={handleToggleMute}
          onInteract={handleInteract}
          onJump={handleJump}
          onJetPitch={handleJetPitch}
          onSelectElevatorFloor={handleSelectElevatorFloor}
          onToggleTrainMode={handleToggleTrainMode}
          onToggleMetroMode={handleToggleMetroMode}
          onToggleOceanMetroMode={handleToggleOceanMetroMode}
          onSelectWeapon={handleSelectWeapon}
          onFireWeapon={handleFireWeapon}
          onHonk={handleHonk}
          onPause={handlePause}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenFullMap={() => setMapOpen(true)}
          onOpenPhone={() => setPhoneOpen((v) => !v)}
          onToggleFullscreen={handleToggleFullscreen}
          onJoystickInput={handleJoystickInput}
          onTouchInput={handleTouchInput}
        />
      )}

      {phoneOpen && phase === 'playing' && (
        <MobilePhoneModal
          hud={hud}
          timeOfDay={timeOfDay}
          onApplyCheat={handleApplyCheat}
          onBuyWeapon={handleBuyWeapon}
          onBuyMedkit={handleBuyMedkit}
          onBribePolice={handleBribePolice}
          onSelectCharacterStyle={handleSelectCharacterStyle}
          onSelectElevatorFloor={handleSelectElevatorFloor}
          onToggleGarageDoor={handleToggleGarageDoor}
          onTimeOfDay={handleTimeOfDay}
          onClose={() => setPhoneOpen(false)}
        />
      )}

      {mapOpen && (phase === 'playing' || phase === 'paused') && (
        <WorldMapModal
          hud={hud}
          onClose={() => setMapOpen(false)}
          onTeleport={handleTeleport}
        />
      )}

      {keypadOpen && (
        <GarageKeypadModal
          onUnlockAttempt={handleUnlockAttempt}
          onClose={() => setKeypadOpen(false)}
        />
      )}

      {phase === 'paused' && !mapOpen && !settingsOpen && !keypadOpen && (
        <PauseModal
          score={hud.score}
          beacons={hud.beaconsCollected}
          onResume={handleResume}
          onResetHome={handleResetHome}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          settings={settings}
          timeOfDay={timeOfDay}
          onChangeSettings={handleSettingsChange}
          onChangeTimeOfDay={handleTimeOfDay}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
