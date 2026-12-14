import React, { useEffect, useRef } from 'react';
import { Maximize2 } from 'lucide-react';
import { HudSnapshot } from '../game/types';
import {
  AIRPORT_RUNWAY_X,
  BANK_POS,
  EW_ROADS_Z,
  FOOD_SHOPS,
  getRiverCenterX,
  GOLDEN_GATE_MAX_X,
  GOLDEN_GATE_MIN_X,
  HOME_APARTMENT_POS,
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
  NYC_CENTRAL_PARK,
  NYC_EW_ROADS_Z,
  NYC_FREEDOM_POS,
  NYC_NS_ROADS_X,
  OCEAN_MAX_X,
  OCEAN_MIN_X,
  RAIL_CITY_X,
  SOUTH_HIGHWAY_Z,
  WEST_HIGHWAY_X,
} from '../game/worldConfig';

interface MinimapProps {
  hud: HudSnapshot;
  onOpenFullMap: () => void;
}

const MIN_X = -560;
const SPAN_X = 2360;

export const Minimap: React.FC<MinimapProps> = ({ hud, onOpenFullMap }) => {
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

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    // Huge Ocean separating City Sandbox and New York City
    ctx.fillStyle = '#075985';
    ctx.fillRect(toX(OCEAN_MIN_X), 0, (OCEAN_MAX_X - OCEAN_MIN_X) * scale, h);

    // New York City Urban Island
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(toX(1168), toY(-340), (1760 - 1168) * scale, 680 * scale);

    // Central Park NYC
    ctx.fillStyle = '#15803d';
    ctx.fillRect(
      toX(NYC_CENTRAL_PARK.minX),
      toY(NYC_CENTRAL_PARK.minZ),
      (NYC_CENTRAL_PARK.maxX - NYC_CENTRAL_PARK.minX) * scale,
      (NYC_CENTRAL_PARK.maxZ - NYC_CENTRAL_PARK.minZ) * scale,
    );

    // West International Airport Tarmac & Runway
    ctx.fillStyle = '#262f3d';
    ctx.fillRect(toX(-440), toY(-240), 185 * scale, 480 * scale);
    ctx.fillStyle = '#475569';
    ctx.fillRect(toX(AIRPORT_RUNWAY_X - 18), toY(-205), 36 * scale, 410 * scale);

    // Fort Sandbox Military Base
    ctx.fillStyle = '#364526';
    ctx.fillRect(
      toX(MILITARY_BASE_BOUNDS.minX),
      toY(MILITARY_BASE_BOUNDS.minZ),
      (MILITARY_BASE_BOUNDS.maxX - MILITARY_BASE_BOUNDS.minX) * scale,
      (MILITARY_BASE_BOUNDS.maxZ - MILITARY_BASE_BOUNDS.minZ) * scale,
    );

    // River
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = Math.max(1.5, 40 * scale);
    ctx.beginPath();
    for (let z = -760; z <= 760; z += 40) {
      const rx = getRiverCenterX(z);
      if (z === -760) ctx.moveTo(toX(rx), toY(z));
      else ctx.lineTo(toX(rx), toY(z));
    }
    ctx.stroke();

    // City & NYC Streets
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = Math.max(1, 14 * scale);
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
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = Math.max(1.4, 20 * scale);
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

    // Golden Gate Bridge
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(toX(GOLDEN_GATE_MIN_X), toY(0) - 2, (GOLDEN_GATE_MAX_X - GOLDEN_GATE_MIN_X) * scale, 4);

    // Statue of Liberty Harbor Island
    ctx.fillStyle = '#2dd4bf';
    ctx.beginPath();
    ctx.arc(toX(LANDMARK_LIBERTY_POS.x), toY(LANDMARK_LIBERTY_POS.z), 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Railway & Metros
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 2]);
    ctx.strokeRect(toX(RAIL_CITY_X), toY(-172), (238 - RAIL_CITY_X) * scale, 344 * scale);
    ctx.setLineDash([]);

    // Home, Bank, Diners & Landmarks
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(toX(HOME_APARTMENT_POS.x) - 1.5, toY(HOME_APARTMENT_POS.z) - 1.5, 3, 3);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(toX(BANK_POS.x) - 2, toY(BANK_POS.z) - 2, 4, 4);
    ctx.fillStyle = '#fb923c';
    for (const shop of FOOD_SHOPS) {
      ctx.fillRect(toX(shop.x) - 1, toY(shop.z) - 1, 2, 2);
    }
    ctx.fillStyle = '#fde047';
    [
      LANDMARK_BURJ_POS,
      LANDMARK_EMPIRE_POS,
      LANDMARK_INDIA_GATE_POS,
      LANDMARK_EIFFEL_POS,
      LANDMARK_PYRAMID_POS,
      NYC_FREEDOM_POS,
    ].forEach((lm) => {
      ctx.fillRect(toX(lm.x) - 1.5, toY(lm.z) - 1.5, 3, 3);
    });

    // Train, Metro, Ocean Metro & Jet markers
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(toX(hud.trainX) - 2, toY(hud.trainZ) - 2, 4, 4);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(toX(hud.metroX) - 1.5, toY(hud.metroZ) - 1.5, 3, 3);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(toX(hud.oceanMetroX) - 2, toY(hud.oceanMetroZ) - 2, 4, 4);

    ctx.save();
    ctx.translate(toX(hud.planeX), toY(hud.planeZ));
    ctx.rotate(-hud.planeYaw);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(2.5, 2);
    ctx.lineTo(0, 0.8);
    ctx.lineTo(-2.5, 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Active Beacon
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(toX(hud.beaconX), toY(hud.beaconZ), 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Player Marker
    ctx.save();
    ctx.translate(toX(hud.playerX), toY(hud.playerZ));
    ctx.rotate(-hud.playerYaw);
    ctx.fillStyle =
      hud.driveMode === 'train' || hud.driveMode === 'oceanTrain'
        ? '#fb7185'
        : hud.driveMode === 'metro' || hud.driveMode === 'oceanMetro'
          ? '#22d3ee'
          : hud.driveMode === 'tank'
            ? '#a3e635'
            : hud.driveMode === 'jet'
              ? '#38bdf8'
              : '#facc15';
    ctx.beginPath();
    ctx.moveTo(0, -4.2);
    ctx.lineTo(3, 3);
    ctx.lineTo(0, 1);
    ctx.lineTo(-3, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }, [hud]);

  return (
    <button
      type="button"
      onClick={onOpenFullMap}
      title="Open World Map (M)"
      className="group relative block cursor-pointer overflow-hidden rounded-xl border border-slate-600/80 bg-slate-950/95 text-left shadow-lg transition-colors hover:border-amber-400"
    >
      <canvas ref={canvasRef} width={156} height={104} className="block h-[76px] w-[114px] sm:h-[88px] sm:w-[132px]" />
      <div className="flex items-center justify-between border-t border-slate-800 bg-slate-900 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-slate-300">
        <span className="text-slate-400">RADAR</span>
        <span className="flex items-center gap-1 text-amber-300 group-hover:text-amber-200">
          <Maximize2 className="h-2.5 w-2.5" />
          MAP
        </span>
      </div>
    </button>
  );
};
