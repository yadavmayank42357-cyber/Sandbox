import * as THREE from 'three';

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Multi-lane asphalt road texture with crisp lane dashes and edge markings.
 */
export function createRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Dark asphalt base with subtle aggregate speckle
  ctx.fillStyle = '#242830';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 32 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Outer white shoulder lines
  ctx.fillStyle = '#d4dae3';
  ctx.fillRect(18, 0, 7, 512);
  ctx.fillRect(487, 0, 7, 512);

  // Double amber center divider
  ctx.fillStyle = '#e5a428';
  ctx.fillRect(248, 0, 5, 512);
  ctx.fillRect(259, 0, 5, 512);

  // Dashed lane lines at quarter marks
  ctx.fillStyle = '#d9dee6';
  for (let y = 16; y < 512; y += 64) {
    ctx.fillRect(133, y, 5, 34);
    ctx.fillRect(374, y, 5, 34);
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
}

/**
 * Skyscraper facade texture with reflective curtain-wall grid + warm emissive window pattern.
 */
export function createBuildingFacadeTextures(
  maxAnisotropy: number,
  style: 'glass' | 'concrete' | 'brick',
  accentHex: string,
): { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 256;
  colorCanvas.height = 512;
  const cCtx = colorCanvas.getContext('2d')!;

  const emCanvas = document.createElement('canvas');
  emCanvas.width = 256;
  emCanvas.height = 512;
  const eCtx = emCanvas.getContext('2d')!;

  if (style === 'glass') {
    cCtx.fillStyle = '#182433';
  } else if (style === 'concrete') {
    cCtx.fillStyle = '#4f5661';
  } else {
    cCtx.fillStyle = '#6c4338';
  }
  cCtx.fillRect(0, 0, 256, 512);

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, 256, 512);

  const cols = style === 'glass' ? 8 : 6;
  const rows = 20;
  const padX = style === 'glass' ? 4 : 7;
  const padY = style === 'glass' ? 5 : 8;
  const cellW = 256 / cols;
  const cellH = 512 / rows;

  for (let r = 0; r < rows; r++) {
    // Structural spandrel band
    if (style === 'glass') {
      cCtx.fillStyle = accentHex;
      cCtx.fillRect(0, r * cellH, 256, 3);
    }
    for (let c = 0; c < cols; c++) {
      const x = c * cellW + padX;
      const y = r * cellH + padY;
      const w = cellW - padX * 2;
      const h = cellH - padY * 2;

      const lit = Math.random() > 0.36;
      const warm = Math.random() > 0.3;

      if (style === 'glass') {
        cCtx.fillStyle = lit ? '#3a5573' : '#1d2d42';
      } else {
        cCtx.fillStyle = lit ? '#33465c' : '#1b2430';
      }
      cCtx.fillRect(x, y, w, h);

      if (lit) {
        eCtx.fillStyle = warm
          ? Math.random() > 0.5
            ? '#ffd89b'
            : '#ffbe6b'
          : '#9fd8ff';
        eCtx.fillRect(x + 1, y + 1, Math.max(2, w - 2), Math.max(2, h - 2));
      }
    }
  }

  const map = finalizeColorTexture(colorCanvas, maxAnisotropy, 1, 1);
  const emissiveMap = finalizeColorTexture(emCanvas, maxAnisotropy, 1, 1);
  return { map, emissiveMap };
}

/**
 * Corrugated shipping container texture with ribs and crisp stencil stripes.
 */
export function createContainerTexture(
  maxAnisotropy: number,
  baseColor: string,
  stripeColor: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 256);

  // Vertical corrugation ribs
  for (let x = 10; x < 502; x += 14) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x, 10, 5, 236);
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.fillRect(x + 5, 10, 3, 236);
  }

  // Top and bottom frame rails
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fillRect(0, 0, 512, 14);
  ctx.fillRect(0, 242, 512, 14);

  // Side accent logo band
  ctx.fillStyle = stripeColor;
  ctx.fillRect(28, 84, 160, 44);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('METRO CARGO', 40, 115);

  return finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
}

/**
 * Soft radial contact shadow texture placed beneath vehicles.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.34)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Railway gravel ballast + timber sleepers texture.
 */
export function createRailTrackTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Crushed stone ballast
  ctx.fillStyle = '#4e4c49';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2500; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const s = 55 + Math.floor(Math.random() * 45);
    ctx.fillStyle = `rgb(${s},${s - 2},${s - 5})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Timber sleepers
  ctx.fillStyle = '#3b2b20';
  for (let y = 8; y < 256; y += 32) {
    ctx.fillRect(36, y, 184, 13);
  }

  // Steel rail lines
  ctx.fillStyle = '#9aa3ad';
  ctx.fillRect(68, 0, 8, 256);
  ctx.fillRect(180, 0, 8, 256);

  return finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
}

/**
 * 4-lane Superhighway expressway asphalt texture with wide shoulders and double yellow median.
 */
export function createHighwayTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1d222a';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 5200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 26 + Math.floor(Math.random() * 22);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Rumble strips along outer shoulders
  ctx.fillStyle = '#334155';
  for (let y = 0; y < 512; y += 16) {
    ctx.fillRect(4, y, 10, 8);
    ctx.fillRect(498, y, 10, 8);
  }

  // Outer solid white shoulder lines
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(16, 0, 7, 512);
  ctx.fillRect(489, 0, 7, 512);

  // Center yellow highway median lines
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(246, 0, 5, 512);
  ctx.fillRect(261, 0, 5, 512);

  // 4-lane dashed dividers + directional lane arrows
  ctx.fillStyle = '#f1f5f9';
  for (let y = 12; y < 512; y += 64) {
    ctx.fillRect(132, y, 5, 34);
    ctx.fillRect(375, y, 5, 34);
  }

  // Right-hand lane directional arrows (Left side drives +Z down, Right side drives -Z up)
  ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
  const drawArrow = (ax: number, ay: number, dir: 1 | -1) => {
    ctx.beginPath();
    ctx.moveTo(ax, ay + dir * 24);
    ctx.lineTo(ax - 12, ay + dir * 4);
    ctx.lineTo(ax - 4, ay + dir * 4);
    ctx.lineTo(ax - 4, ay - dir * 22);
    ctx.lineTo(ax + 4, ay - dir * 22);
    ctx.lineTo(ax + 4, ay + dir * 4);
    ctx.lineTo(ax + 12, ay + dir * 4);
    ctx.closePath();
    ctx.fill();
  };
  drawArrow(76, 256, 1);
  drawArrow(190, 256, 1);
  drawArrow(320, 256, -1);
  drawArrow(432, 256, -1);

  return finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
}

/**
 * Overhead green interstate highway gantry sign texture.
 */
export function createHighwaySignTexture(
  maxAnisotropy: number,
  topText: string,
  bottomText: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#065f46';
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = '#ecfdf5';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText(topText, 256, 78);

  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(bottomText, 256, 136);

  return finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
}

/**
 * International Airport Runway tarmac texture with threshold bars, centerline & edge stripes.
 */
export function createRunwayTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b1f26';
  ctx.fillRect(0, 0, 512, 1024);

  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 1024;
    const v = 24 + Math.floor(Math.random() * 18);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Outer white runway edge stripes
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(20, 0, 10, 1024);
  ctx.fillRect(482, 0, 10, 1024);

  // Threshold piano keys at both ends
  for (let kx = 48; kx <= 440; kx += 48) {
    if (Math.abs(kx - 246) < 28) continue;
    ctx.fillRect(kx, 24, 24, 90);
    ctx.fillRect(kx, 910, 24, 90);
  }

  // Centerline dashed markings
  for (let y = 140; y < 880; y += 76) {
    ctx.fillRect(249, y, 14, 44);
  }

  // Touchdown zone blocks
  ctx.fillRect(120, 220, 44, 64);
  ctx.fillRect(348, 220, 44, 64);
  ctx.fillRect(120, 740, 44, 64);
  ctx.fillRect(348, 740, 44, 64);

  return finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
}

/**
 * Crisp illuminated building/airport/garage sign plaque texture.
 */
export function createSignPlaqueTexture(
  maxAnisotropy: number,
  bg: string,
  fg: string,
  title: string,
  subtitle = '',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText(title, 256, subtitle ? 76 : 94);

  if (subtitle) {
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(subtitle, 256, 124);
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
}

/**
 * Live animated 3D LED Video Billboard Textures (4 distinct animated channels across highways & boulevards).
 */
export function createBillboardVariantTexture(
  maxAnisotropy: number,
  variant: 0 | 1 | 2 | 3,
): {
  texture: THREE.CanvasTexture;
  update: (elapsed: number) => void;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);

  const update = (t: number) => {
    if (variant === 0) {
      // CHANNEL 0: CITY SANDBOX SUPERCARS & GARAGE PIN 4270
      const sky = ctx.createLinearGradient(0, 0, 0, 175);
      const hueShift = Math.sin(t * 0.45) * 18;
      sky.addColorStop(0, `hsl(${218 + hueShift}, 72%, 14%)`);
      sky.addColorStop(0.55, `hsl(${265 + hueShift}, 58%, 24%)`);
      sky.addColorStop(1, '#f97316');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 512, 256);

      const sunY = 128 + Math.sin(t * 0.8) * 14;
      ctx.fillStyle = 'rgba(253, 224, 71, 0.88)';
      ctx.beginPath();
      ctx.arc(256, sunY, 44, 0, Math.PI * 2);
      ctx.fill();

      const scroll = (t * 48) % 512;
      ctx.fillStyle = '#090d16';
      const bldgs = [
        [25, 80, 26], [62, 118, 22], [95, 65, 34], [142, 138, 18],
        [178, 92, 28], [220, 74, 24], [268, 132, 22], [305, 86, 32],
        [350, 108, 24], [390, 62, 30], [435, 114, 24], [472, 82, 26],
      ];
      for (let rep = -1; rep <= 1; rep++) {
        for (const [bx, bh, bw] of bldgs) {
          const x = bx - scroll + rep * 512;
          ctx.fillRect(x, 170 - bh, bw, bh);
          ctx.fillStyle = '#38bdf8';
          for (let wy = 170 - bh + 8; wy < 164; wy += 12) {
            ctx.fillRect(x + 4, wy, bw - 8, 4);
          }
          ctx.fillStyle = '#090d16';
        }
      }

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 170, 512, 86);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      for (let i = -5; i <= 5; i++) {
        ctx.beginPath();
        ctx.moveTo(256 + i * 18, 170);
        ctx.lineTo(256 + i * 74, 256);
        ctx.stroke();
      }

      const carX = 80 + Math.sin(t * 2.1) * 42;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(carX, 212);
      ctx.lineTo(carX + 68, 212);
      ctx.lineTo(carX + 86, 200);
      ctx.lineTo(carX + 52, 189);
      ctx.lineTo(carX + 20, 189);
      ctx.lineTo(carX + 4, 200);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(carX + 84, 203, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(2, 6, 23, 0.76)';
      ctx.fillRect(14, 14, 484, 58);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.strokeRect(14, 14, 484, 58);
      ctx.textAlign = 'center';
      ctx.font = '900 30px sans-serif';
      ctx.fillStyle = '#fde047';
      ctx.fillText('CITY SANDBOX · SUPERCARS', 256, 46);
      ctx.font = 'bold 14px sans-serif';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('GARAGE PIN 4270 · LAMBORGHINI · FERRARI · HYPERCAR', 256, 65);

      ctx.fillStyle = 'rgba(2, 6, 23, 0.92)';
      ctx.fillRect(0, 224, 512, 32);
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 16px monospace';
      const ticker = 'PHONE CHEATS [P]: 1111 LAMBO · 2222 FERRARI · 3333 HYPER · 5555 TANK · 6666 JET  ★  ';
      ctx.textAlign = 'left';
      ctx.fillText(ticker + ticker, 512 - ((t * 95) % 960), 245);
    } else if (variant === 1) {
      // CHANNEL 1: GRAND NATIONAL BANK ($20 BILLION VAULT)
      const bg = ctx.createLinearGradient(0, 0, 512, 256);
      bg.addColorStop(0, '#022c22');
      bg.addColorStop(0.5, '#064e3b');
      bg.addColorStop(1, '#022c22');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 512, 256);

      // Falling gold bullion sparkles
      for (let i = 0; i < 18; i++) {
        const bx = ((i * 59 + t * 22) % 500) + 6;
        const by = ((i * 37 + t * 65) % 210) + 12;
        ctx.fillStyle = i % 2 === 0 ? '#facc15' : '#4ade80';
        ctx.fillRect(bx, by, 18, 9);
      }

      // Vault door ring graphic
      const spin = t * 0.9;
      ctx.save();
      ctx.translate(92, 132);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(spin);
      for (let k = 0; k < 4; k++) {
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-4, -36, 8, 72);
      }
      ctx.restore();

      ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
      ctx.fillRect(155, 28, 340, 174);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3;
      ctx.strokeRect(155, 28, 340, 174);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('MIDTOWN GRAND PLAZA', 325, 62);
      ctx.fillStyle = '#fde047';
      ctx.font = '900 34px sans-serif';
      ctx.fillText('GRAND BANK', 325, 102);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 28px monospace';
      ctx.fillText('$20,000,000,000', 325, 144);
      ctx.fillStyle = '#fb7185';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('ARMED SECURITY · VAULT HEIST READY [E]', 325, 178);

      ctx.fillStyle = 'rgba(2, 6, 23, 0.92)';
      ctx.fillRect(0, 224, 512, 32);
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 16px monospace';
      const ticker = 'GRAND NATIONAL BANK · $20 BILLION RESERVE · WALK IN WITH WEAPONS TO CRACK VAULT!  ★  ';
      ctx.textAlign = 'left';
      ctx.fillText(ticker + ticker, 512 - ((t * 92) % 980), 245);
    } else if (variant === 2) {
      // CHANNEL 2: FORT SANDBOX MILITARY BASE · FIGHTER JETS & TANKS
      ctx.fillStyle = '#090d14';
      ctx.fillRect(0, 0, 512, 256);

      // Radar Sweep Grid
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < 512; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, 256);
        ctx.stroke();
      }
      for (let gy = 0; gy < 256; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(512, gy);
        ctx.stroke();
      }

      // Sweeping radar ring on left
      ctx.save();
      ctx.translate(88, 125);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 50, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(-t * 2.2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 50, 0, 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Animated Fighter Jet silhouette flying across right top
      const fx = 180 + ((t * 130) % 360);
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(fx + 32, 62);
      ctx.lineTo(fx - 18, 52);
      ctx.lineTo(fx - 26, 40);
      ctx.lineTo(fx - 12, 62);
      ctx.lineTo(fx - 26, 76);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(127, 29, 29, 0.78)';
      ctx.fillRect(160, 82, 336, 122);
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 3;
      ctx.strokeRect(160, 82, 336, 122);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#fca5a5';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('RESTRICTED SOUTH-WEST SECTOR', 328, 108);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 30px sans-serif';
      ctx.fillText('FORT SANDBOX BASE', 328, 144);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('FLY FIGHTER JETS · DRIVE HEAVY TANKS', 328, 180);

      ctx.fillStyle = 'rgba(2, 6, 23, 0.94)';
      ctx.fillRect(0, 224, 512, 32);
      ctx.fillStyle = '#f87171';
      ctx.font = 'bold 16px monospace';
      const ticker = 'WARNING: LETHAL MILITARY FORCE · STEAL FIGHTER JETS & TANKS · CHEATS: 5555 TANK / 6666 JET  ★  ';
      ctx.textAlign = 'left';
      ctx.fillText(ticker + ticker, 512 - ((t * 98) % 1040), 245);
    } else {
      // CHANNEL 3: METRO TUNNELS · HEALTH DINERS · WORLD LANDMARKS
      const sky = ctx.createLinearGradient(0, 0, 512, 256);
      sky.addColorStop(0, '#082f49');
      sky.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 512, 256);

      // Animated Metro gliding through glowing tunnel
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 142, 512, 68);
      const mx = ((t * 150) % 620) - 100;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(mx, 152, 92, 34);
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(mx, 168, 92, 8);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(mx + 8, 156, 76, 10);

      ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
      ctx.fillRect(18, 18, 476, 110);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 3;
      ctx.strokeRect(18, 18, 476, 110);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#22d3ee';
      ctx.font = '900 30px sans-serif';
      ctx.fillText('METRO TUNNELS & HEALTH DINERS', 256, 56);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('LOW HP? EAT BURGERS AT DINERS (+100 HP)', 256, 88);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('BURJ KHALIFA · EMPIRE STATE · INDIA GATE · EIFFEL · PYRAMID', 256, 114);

      ctx.fillStyle = 'rgba(2, 6, 23, 0.92)';
      ctx.fillRect(0, 224, 512, 32);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 16px monospace';
      const ticker = 'ELEVATED SKY METRO TUNNELS · GUN SHOP ON PHONE [P] · GLASS LIFTS ON EVERY TOWER  ★  ';
      ctx.textAlign = 'left';
      ctx.fillText(ticker + ticker, 512 - ((t * 88) % 940), 245);
    }

    texture.needsUpdate = true;
  };

  update(0);
  return { texture, update };
}

export function createCitySandboxVideoTexture(maxAnisotropy: number): {
  texture: THREE.CanvasTexture;
  update: (elapsed: number) => void;
} {
  return createBillboardVariantTexture(maxAnisotropy, 0);
}

/**
 * Natural organic grass/soil/rock micro-detail texture blended with terrain vertex colors.
 */
export function createGrassTerrainTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#d4dcc8';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 175 + Math.floor(Math.random() * 65);
    ctx.fillStyle = `rgb(${v - 10},${v + 4},${v - 14})`;
    ctx.fillRect(x, y, 2 + (i % 3), 2 + ((i + 1) % 3));
  }

  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(95, 118, 72, 0.16)' : 'rgba(235, 240, 220, 0.14)';
    ctx.beginPath();
    ctx.arc(x, y, 4 + Math.random() * 10, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 96, 96);
}

/**
 * Realistic interlocking concrete sidewalk paver texture with curb bevel lines.
 */
export function createSidewalkPaverTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#8b929d';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 122 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${v},${v + 3},${v + 7})`;
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.strokeStyle = 'rgba(30, 41, 59, 0.35)';
  ctx.lineWidth = 2;
  for (let g = 0; g <= 256; g += 64) {
    ctx.beginPath();
    ctx.moveTo(g, 0);
    ctx.lineTo(g, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, g);
    ctx.lineTo(256, g);
    ctx.stroke();
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 6, 6);
}

/**
 * Crisp traffic rule sign texture (Speed Limit 120, Zebra Crossing Ahead, No Stopping, etc.).
 */
export function createTrafficRuleSignTexture(
  maxAnisotropy: number,
  variant: 'speed120' | 'speed60' | 'zebra' | 'radar' | 'yield',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  if (variant === 'speed120' || variant === 'speed60') {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.arc(128, 128, 102, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.font = '900 76px sans-serif';
    ctx.fillText(variant === 'speed120' ? '120' : '60', 128, 146);
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('MAX KM/H', 128, 186);
  } else if (variant === 'zebra') {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 12;
    ctx.strokeRect(10, 10, 236, 236);
    ctx.fillStyle = '#0f172a';
    // Pedestrian figure & zebra stripes
    ctx.beginPath();
    ctx.arc(128, 60, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(114, 80, 28, 52);
    ctx.fillRect(94, 124, 24, 48);
    ctx.fillRect(136, 124, 24, 48);
    for (let sx = 32; sx <= 204; sx += 38) {
      ctx.fillRect(sx, 190, 24, 28);
    }
  } else if (variant === 'radar') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 236, 236);
    ctx.fillStyle = '#fde047';
    ctx.textAlign = 'center';
    ctx.font = '900 32px sans-serif';
    ctx.fillText('SPEED', 128, 74);
    ctx.fillText('RADAR', 128, 114);
    ctx.fillStyle = '#ef4444';
    ctx.font = '900 44px monospace';
    ctx.fillText('120 KM/H', 128, 174);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('AUTO ENFORCED', 128, 214);
  } else {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 18;
    ctx.strokeRect(14, 14, 228, 228);
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.font = '900 34px sans-serif';
    ctx.fillText('YIELD TO', 128, 108);
    ctx.fillStyle = '#dc2626';
    ctx.font = '900 36px sans-serif';
    ctx.fillText('CROSSWALK', 128, 162);
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
}

/**
 * Animated Times Square NYC Broadway & Luxury District LED Jumbotron texture.
 */
export function createNycTimesSquareTexture(maxAnisotropy: number): {
  texture: THREE.CanvasTexture;
  update: (elapsed: number) => void;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);

  const update = (elapsed: number) => {
    const t = elapsed;
    const grad = ctx.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, '#090d24');
    grad.addColorStop(0.5, '#3b0764');
    grad.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Sweeping neon beams
    for (let i = 0; i < 6; i++) {
      const bx = ((t * 110 + i * 95) % 620) - 60;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(236, 72, 153, 0.28)' : 'rgba(56, 189, 248, 0.28)';
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx + 42, 0);
      ctx.lineTo(bx - 18, 256);
      ctx.lineTo(bx - 60, 256);
      ctx.closePath();
      ctx.fill();
    }

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 484, 188);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('MANHATTAN · BROADWAY & 7TH AVE', 256, 48);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px sans-serif';
    ctx.fillText('TIMES SQUARE NYC', 256, 102);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('LUXURY SUPERCARS · SKY METRO · LIBERTY BAY', 256, 142);

    ctx.fillStyle = '#f472b6';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('NEW YORK CITY · ACROSS THE GOLDEN GATE BRIDGE', 256, 176);

    ctx.fillStyle = 'rgba(2, 6, 23, 0.94)';
    ctx.fillRect(0, 218, 512, 38);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 18px monospace';
    const ticker = 'WELCOME TO NEW YORK CITY ★ HANGING OCEAN METRO TO CITY SANDBOX ★ LUXURY MOTORS OPEN  ★  ';
    ctx.textAlign = 'left';
    ctx.fillText(ticker + ticker, 512 - ((t * 95) % 1020), 243);

    texture.needsUpdate = true;
  };

  update(0);
  return { texture, update };
}

