import React, { useEffect, useRef } from 'react';
import { MapPin, Navigation, Plane, TrainFront, Waves, X } from 'lucide-react';
import { HudSnapshot } from '../game/types';
import {
  AIRPORT_RUNWAY_X,
  BANK_POS,
  CITY_BLOCKS,
  EW_ROADS_Z,
  FOOD_SHOPS,
  getRiverCenterX,
  GOLDEN_GATE_MAX_X,
  GOLDEN_GATE_MIN_X,
  GOLDEN_GATE_RAMP_EAST_X,
  GOLDEN_GATE_RAMP_WEST_X,
  HANGING_METRO_CITY_STN,
  HANGING_METRO_NYC_STN,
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
  MISSION_BEACONS,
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
  SOUTH_HIGHWAY_Z,
  TUNNEL_X,
  WEST_HIGHWAY_X,
} from '../game/worldConfig';

interface WorldMapModalProps {
  hud: HudSnapshot;
  onClose: () => void;
  onTeleport: (x: number, z: number) => void;
}

const MIN_X = -560;
const SPAN_X = 2360; // maps [-560 .. 1800] cleanly across City Sandbox + Ocean + NYC

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  hud,
  onClose,
  onTeleport,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const scale = w / SPAN_X;
    const toX = (wx: number) => (wx - MIN_X) * scale;
    const toY = (wz: number) => h / 2 + wz * scale;

    ctx.clearRect(0, 0, w, h);

    // Valley grass base
    ctx.fillStyle = '#14261c';
    ctx.fillRect(0, 0, w, h);

    // Great Pyramid Desert Sand Zone
    ctx.fillStyle = '#5c4b27';
    ctx.fillRect(toX(205), toY(195), 145 * scale, 130 * scale);

    // Perimeter Hills (only outside Ocean)
    ctx.fillStyle = '#293548';
    ctx.fillRect(0, 0, toX(-510), h);
    ctx.fillRect(toX(1790), 0, w - toX(1790), h);
    ctx.fillRect(0, 0, toX(430), toY(-475));
    ctx.fillRect(0, toY(475), toX(430), h - toY(475));
    ctx.fillRect(toX(1150), 0, w - toX(1150), toY(-475));
    ctx.fillRect(toX(1150), toY(475), w - toX(1150), h - toY(475));

    // Golden Sand Beaches flanking the Ocean
    ctx.fillStyle = '#9a7b4f';
    ctx.fillRect(toX(420), 0, (OCEAN_MIN_X - 420) * scale, h);
    ctx.fillRect(toX(OCEAN_MAX_X), 0, (1168 - OCEAN_MAX_X) * scale, h);

    // HUGE OCEAN ("Samudra") separating City Sandbox & New York City
    const oceanGrad = ctx.createLinearGradient(toX(OCEAN_MIN_X), 0, toX(OCEAN_MAX_X), 0);
    oceanGrad.addColorStop(0, '#0284c7');
    oceanGrad.addColorStop(0.5, '#0c4a6e');
    oceanGrad.addColorStop(1, '#0284c7');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(toX(OCEAN_MIN_X), 0, (OCEAN_MAX_X - OCEAN_MIN_X) * scale, h);

    // New York City Urban Island Base
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(toX(1168), toY(-340), (1760 - 1168) * scale, 680 * scale);

    // West International Airport Apron, Runway, Terminal
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(toX(-445), toY(-245), 185 * scale, 490 * scale);
    ctx.fillStyle = '#475569';
    ctx.fillRect(toX(AIRPORT_RUNWAY_X - 18), toY(-205), 36 * scale, 410 * scale);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(toX(-303), toY(-37), 22 * scale, 74 * scale);

    // Fort Sandbox Military Base Zone
    ctx.fillStyle = '#364526';
    ctx.fillRect(
      toX(MILITARY_BASE_BOUNDS.minX),
      toY(MILITARY_BASE_BOUNDS.minZ),
      (MILITARY_BASE_BOUNDS.maxX - MILITARY_BASE_BOUNDS.minX) * scale,
      (MILITARY_BASE_BOUNDS.maxZ - MILITARY_BASE_BOUNDS.minZ) * scale,
    );
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(
      toX(MILITARY_BASE_BOUNDS.minX),
      toY(MILITARY_BASE_BOUNDS.minZ),
      (MILITARY_BASE_BOUNDS.maxX - MILITARY_BASE_BOUNDS.minX) * scale,
      (MILITARY_BASE_BOUNDS.maxZ - MILITARY_BASE_BOUNDS.minZ) * scale,
    );

    // Winding City River
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 40 * scale;
    ctx.beginPath();
    for (let z = -760; z <= 760; z += 24) {
      const rx = getRiverCenterX(z);
      if (z === -760) ctx.moveTo(toX(rx), toY(z));
      else ctx.lineTo(toX(rx), toY(z));
    }
    ctx.stroke();

    // City Sandbox Blocks
    ctx.fillStyle = '#334155';
    for (const blk of CITY_BLOCKS) {
      ctx.fillRect(
        toX(blk.minX),
        toY(blk.minZ),
        (blk.maxX - blk.minX) * scale,
        (blk.maxZ - blk.minZ) * scale,
      );
    }

    // New York City Blocks & Central Park
    for (const nb of NYC_BLOCKS) {
      ctx.fillStyle = nb.zone === 'centralPark' ? '#15803d' : '#334155';
      ctx.fillRect(
        toX(nb.minX),
        toY(nb.minZ),
        (nb.maxX - nb.minX) * scale,
        (nb.maxZ - nb.minZ) * scale,
      );
    }
    // Central Park Lake
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.ellipse(
      toX((NYC_CENTRAL_PARK.minX + NYC_CENTRAL_PARK.maxX) / 2),
      toY((NYC_CENTRAL_PARK.minZ + NYC_CENTRAL_PARK.maxZ) / 2),
      44 * scale,
      22 * scale,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    // Home Penthouse, Garage & Bank ($20B)
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(toX(HOME_APARTMENT_POS.x - 12), toY(HOME_APARTMENT_POS.z - 9), 24 * scale, 18 * scale);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(toX(HOME_GARAGE_POS.x - 8), toY(HOME_GARAGE_POS.z - 6), 16 * scale, 12 * scale);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(toX(BANK_POS.x - 16), toY(BANK_POS.z - 12), 32 * scale, 24 * scale);

    // Food Diners
    ctx.fillStyle = '#fb923c';
    for (const shop of FOOD_SHOPS) {
      ctx.fillRect(toX(shop.x - 5), toY(shop.z - 5), 10 * scale, 10 * scale);
    }

    // City Sandbox Streets
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = Math.max(2, 15 * scale);
    for (const rz of EW_ROADS_Z) {
      const minX = rz === MILITARY_HIGHWAY_Z ? -280 : -235;
      const maxX = rz === 90 || rz === 145 || rz === -145 ? 42 : 335;
      ctx.beginPath();
      ctx.moveTo(toX(minX), toY(rz));
      ctx.lineTo(toX(maxX), toY(rz));
      ctx.stroke();
    }
    for (const rx of NS_ROADS_X) {
      ctx.beginPath();
      ctx.moveTo(toX(rx), toY(-375));
      ctx.lineTo(toX(rx), toY(375));
      ctx.stroke();
    }

    // New York City Street Grid
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = Math.max(2, 14 * scale);
    for (const rz of NYC_EW_ROADS_Z) {
      ctx.beginPath();
      ctx.moveTo(toX(1245), toY(rz));
      ctx.lineTo(toX(1705), toY(rz));
      ctx.stroke();
    }
    for (const rx of NYC_NS_ROADS_X) {
      ctx.beginPath();
      ctx.moveTo(toX(rx), toY(-270));
      ctx.lineTo(toX(rx), toY(270));
      ctx.stroke();
    }

    // Superhighways
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = Math.max(2.5, 22 * scale);
    ctx.beginPath();
    ctx.moveTo(toX(WEST_HIGHWAY_X), toY(-380));
    ctx.lineTo(toX(WEST_HIGHWAY_X), toY(380));
    ctx.moveTo(toX(-245), toY(SOUTH_HIGHWAY_Z));
    ctx.lineTo(toX(340), toY(SOUTH_HIGHWAY_Z));
    ctx.moveTo(toX(-245), toY(NORTH_HIGHWAY_Z));
    ctx.lineTo(toX(340), toY(NORTH_HIGHWAY_Z));
    ctx.moveTo(toX(-250), toY(MONUMENT_HIGHWAY_Z));
    ctx.lineTo(toX(340), toY(MONUMENT_HIGHWAY_Z));
    ctx.moveTo(toX(-485), toY(MILITARY_HIGHWAY_Z));
    ctx.lineTo(toX(340), toY(MILITARY_HIGHWAY_Z));
    ctx.stroke();

    // AMERICAN GOLDEN GATE BRIDGE + OCEAN RAIL DECK (x = 305..1255, z = 0)
    ctx.fillStyle = '#c2410c';
    ctx.fillRect(
      toX(GOLDEN_GATE_RAMP_WEST_X),
      toY(0) - 5,
      (GOLDEN_GATE_RAMP_EAST_X - GOLDEN_GATE_RAMP_WEST_X) * scale,
      10,
    );
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(
      toX(GOLDEN_GATE_MIN_X),
      toY(0) - 6,
      (GOLDEN_GATE_MAX_X - GOLDEN_GATE_MIN_X) * scale,
      12,
    );
    // Suspension Towers
    ctx.fillStyle = '#fef08a';
    [640, 945].forEach((tx) => {
      ctx.fillRect(toX(tx) - 2.5, toY(0) - 9, 5, 18);
    });

    // Japan-Style Hanging Ocean Metro Line underneath Golden Gate Bridge
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(toX(HANGING_METRO_CITY_STN.x), toY(0));
    ctx.lineTo(toX(HANGING_METRO_NYC_STN.x), toY(0));
    ctx.stroke();
    ctx.setLineDash([]);

    // Statue of Liberty Harbor Island in Ocean
    ctx.fillStyle = '#2dd4bf';
    ctx.beginPath();
    ctx.arc(toX(LANDMARK_LIBERTY_POS.x), toY(LANDMARK_LIBERTY_POS.z), 8, 0, Math.PI * 2);
    ctx.fill();

    // City Railway & Metro Loops
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(toX(RAIL_CITY_X), toY(-172), (TUNNEL_X - RAIL_CITY_X) * scale, 344 * scale);
    ctx.setLineDash([]);

    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(toX(-150), toY(-58), 172 * scale, 112 * scale);

    // Landmarks (City Sandbox + NYC)
    ctx.fillStyle = '#fde047';
    [
      LANDMARK_BURJ_POS,
      LANDMARK_EMPIRE_POS,
      LANDMARK_INDIA_GATE_POS,
      LANDMARK_EIFFEL_POS,
      LANDMARK_PYRAMID_POS,
      NYC_FREEDOM_POS,
      NYC_CHRYSLER_POS,
      NYC_TIMES_SQ_POS,
      NYC_LUXURY_PLAZA_POS,
    ].forEach((lm) => {
      ctx.fillRect(toX(lm.x) - 3.5, toY(lm.z) - 3.5, 7, 7);
    });

    // Map Zone Labels
    ctx.font = 'bold 10px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('CITY SANDBOX', toX(-115), toY(-335));
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText('PACIFIC OCEAN', toX(735), toY(-175));
    ctx.fillStyle = '#fdba74';
    ctx.fillText('GOLDEN GATE BRIDGE', toX(710), toY(0) - 14);
    ctx.fillStyle = '#5eead4';
    ctx.fillText('STATUE OF LIBERTY', toX(955), toY(LANDMARK_LIBERTY_POS.z - 16));
    ctx.fillStyle = '#fde047';
    ctx.fillText('NEW YORK CITY', toX(1365), toY(-285));
    ctx.font = 'bold 8px sans-serif';
    ctx.fillStyle = '#f472b6';
    ctx.fillText('TIMES SQ', toX(NYC_TIMES_SQ_POS.x + 12), toY(NYC_TIMES_SQ_POS.z - 10));
    ctx.fillStyle = '#86efac';
    ctx.fillText('CENTRAL PARK', toX(1495), toY(-58));
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText('AIRPORT', toX(-425), toY(-215));
    ctx.fillStyle = '#fca5a5';
    ctx.fillText('MILITARY', toX(-455), toY(362));

    // AI Traffic & Police Cruisers
    ctx.fillStyle = '#cbd5e1';
    for (const tv of hud.trafficPositions) {
      ctx.beginPath();
      ctx.arc(toX(tv.x), toY(tv.z), 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const pv of hud.policePositions) {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(toX(pv.x) - 2.5, toY(pv.z) - 1.5, 2.5, 3);
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(toX(pv.x), toY(pv.z) - 1.5, 2.5, 3);
    }

    // All Mission Landmarks
    for (const b of MISSION_BEACONS) {
      const isActive = b.x === hud.beaconX && b.z === hud.beaconZ;
      ctx.fillStyle = isActive ? '#38bdf8' : '#0ea5e9';
      ctx.beginPath();
      ctx.arc(toX(b.x), toY(b.z), isActive ? 5 : 2.8, 0, Math.PI * 2);
      ctx.fill();
      if (isActive) {
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Live Trains & Metros (City + Golden Gate Ocean Metro + Ocean Express)
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(toX(hud.trainX) - 3.5, toY(hud.trainZ) - 3.5, 7, 7);
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(toX(hud.metroX), toY(hud.metroZ), 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Hanging Ocean Metro Marker (Sky Blue with White Ring)
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(toX(hud.oceanMetroX), toY(hud.oceanMetroZ), 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ocean Express Train Marker
    ctx.fillStyle = '#f97316';
    ctx.fillRect(toX(hud.oceanTrainX) - 3.5, toY(hud.oceanTrainZ) - 3.5, 7, 7);

    // Live Passenger Jet Marker
    ctx.save();
    ctx.translate(toX(hud.planeX), toY(hud.planeZ));
    ctx.rotate(-hud.planeYaw);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(6, 4);
    ctx.lineTo(0, 1.5);
    ctx.lineTo(-6, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Player Marker
    ctx.save();
    ctx.translate(toX(hud.playerX), toY(hud.playerZ));
    ctx.rotate(-hud.playerYaw);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(0, -7.5);
    ctx.lineTo(5.5, 5.5);
    ctx.lineTo(0, 2);
    ctx.lineTo(-5.5, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }, [hud]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const worldX = MIN_X + nx * SPAN_X;
    const worldZ = (ny - 0.5) * (canvas.height / canvas.width) * SPAN_X;
    onTeleport(worldX, worldZ);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/88 p-4">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl md:flex-row">
        <div className="flex flex-1 flex-col items-center justify-center bg-slate-950 p-4">
          <div className="mb-2 flex w-full items-center justify-between text-xs text-slate-400">
            <span className="font-bold tracking-wider text-amber-300 uppercase">
              City Sandbox ↔ Ocean ↔ New York City World Map
            </span>
            <span>Click anywhere to Fast-Travel</span>
          </div>
          <canvas
            ref={canvasRef}
            width={660}
            height={440}
            onClick={handleCanvasClick}
            className="aspect-[3/2] w-full max-w-[660px] cursor-crosshair rounded-xl border border-slate-700 shadow-inner"
          />
        </div>

        <div className="flex w-full flex-col justify-between border-t border-slate-800 bg-slate-900 p-5 md:w-76 md:border-t-0 md:border-l">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black tracking-wide text-white">WORLD MAP</h3>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <span className="inline-block h-3 w-3 rounded-full bg-amber-400" />
                <span>Player Location (Yellow Arrow)</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Waves className="h-3.5 w-3.5 text-sky-400" />
                <span>Ocean: Sharks &amp; Crocodiles</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="inline-block h-3 w-3 rounded-full border border-white bg-sky-400" />
                <span>Japan Hanging Ocean Metro</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="inline-block h-3 w-3 bg-orange-500" />
                <span>Golden Gate Bridge &amp; Express</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Plane className="h-3.5 w-3.5 text-white" />
                <span>Live Jet: {hud.flightStatus}</span>
              </div>
            </div>

            <div className="mt-4 border-t border-slate-800 pt-3">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-400 uppercase">
                <Navigation className="h-3.5 w-3.5 text-amber-300" />
                Fast-Travel Destinations
              </div>
              <div className="grid max-h-60 grid-cols-1 gap-1.5 overflow-y-auto pr-1">
                {MISSION_BEACONS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      onTeleport(b.x, b.z);
                      onClose();
                    }}
                    className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-left text-xs font-semibold text-slate-200 hover:border-amber-400/60 hover:bg-slate-800"
                  >
                    <span className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-sky-400" />
                      {b.name}
                    </span>
                    <span className="text-[10px] text-amber-300">WARP</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    onTeleport(106, 172 - 14);
                    onClose();
                  }}
                  className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-left text-xs font-semibold text-slate-200 hover:border-rose-400/60 hover:bg-slate-800"
                >
                  <span className="flex items-center gap-2">
                    <TrainFront className="h-3.5 w-3.5 text-rose-400" />
                    Steel Arch Train Bridge
                  </span>
                  <span className="text-[10px] text-amber-300">WARP</span>
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-4 w-full cursor-pointer rounded-xl bg-amber-400 py-2.5 text-xs font-extrabold tracking-wide text-slate-950 hover:bg-amber-300"
          >
            CLOSE MAP (M / ESC)
          </button>
        </div>
      </div>
    </div>
  );
};
