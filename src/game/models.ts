import * as THREE from 'three';
import {
  createBuildingFacadeTextures,
  createContainerTexture,
  createSignPlaqueTexture,
  createTrafficRuleSignTexture,
} from './textures';
import { CharacterStyle, ColliderBox, SupercarKind, WeaponType } from './types';

export interface PlayerCharacterRig {
  root: THREE.Group;
  torsoGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  leftForearm: THREE.Group;
  rightArm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  leftShin: THREE.Group;
  rightLeg: THREE.Group;
  rightShin: THREE.Group;
  setStyle: (style: CharacterStyle) => void;
  setWeapon: (weapon: WeaponType) => void;
}

/**
 * Next-Gen Realistic 3D Hero Character Rig:
 * - Multi-layer sculpted torso (moto leather / tactical vest, collar, lapels, cargo holsters & kneepads)
 * - Sculpted face (jawline, nose bridge, brow, ears, layered swept hair, mirror aviator shades)
 * - Articulated 2-segment arms & legs with tactical gloves, wristwatch, & combat boots
 * - Live held 3D weapon in right hand + 4 switchable Hero Outfits!
 */
export function createPlayerCharacter(initialStyle: CharacterStyle = 'maverick'): PlayerCharacterRig {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdca583, roughness: 0.52 });
  const jacketMat = new THREE.MeshPhysicalMaterial({
    color: 0x8b1e24,
    roughness: 0.36,
    metalness: 0.16,
    clearcoat: 0.35,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.42, metalness: 0.3 });
  const teeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.72 });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.25 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1f242c, roughness: 0.76 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.38, metalness: 0.22 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x181412, roughness: 0.68 });
  const beardMat = new THREE.MeshStandardMaterial({ color: 0x241d19, roughness: 0.85 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x14171d, roughness: 0.55 });
  const shadesMat = new THREE.MeshPhysicalMaterial({
    color: 0x060b14,
    metalness: 0.9,
    roughness: 0.08,
    clearcoat: 1.0,
  });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.2 });

  // Upper Body / Torso Group (pivots at hips y = 0.90)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.9;
  root.add(torsoGroup);

  // Pelvis, Tactical Utility Belt & Side Holster
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.195, 0.17, 14), pantsMat);
  pelvis.position.y = 0.04;
  pelvis.scale.set(1.22, 1, 0.84);
  torsoGroup.add(pelvis);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 14), bootMat);
  belt.position.y = 0.12;
  belt.scale.set(1.24, 1, 0.86);
  torsoGroup.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.055, 0.045), metalMat);
  buckle.position.set(0, 0.12, -0.178);
  torsoGroup.add(buckle);

  const holster = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.12), bootMat);
  holster.position.set(0.22, 0.0, -0.02);
  torsoGroup.add(holster);

  // Tapered Muscular Torso + Open Jacket Panels + Inner Tactical Vest
  const torsoCore = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.185, 0.55, 16), jacketMat);
  torsoCore.position.y = 0.4;
  torsoCore.scale.set(1.26, 1, 0.8);
  torsoCore.castShadow = true;
  torsoGroup.add(torsoCore);

  const innerChest = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.06), teeMat);
  innerChest.position.set(0, 0.41, -0.175);
  torsoGroup.add(innerChest);

  const tacRig = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.34), vestMat);
  tacRig.position.set(0, 0.42, 0.0);
  tacRig.castShadow = true;
  torsoGroup.add(tacRig);

  [-0.145, 0.145].forEach((sx) => {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.06), jacketMat);
    lapel.position.set(sx, 0.41, -0.17);
    lapel.rotation.z = sx > 0 ? -0.1 : 0.1;
    torsoGroup.add(lapel);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.42, 0.068), trimMat);
    trim.position.set(sx * 0.82, 0.41, -0.175);
    torsoGroup.add(trim);
  });

  // High Moto Collar & Sculpted Deltoid Shoulders
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.145, 0.09, 14), jacketMat);
  collar.position.set(0, 0.685, 0.02);
  torsoGroup.add(collar);

  [-0.28, 0.28].forEach((sx) => {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), jacketMat);
    shoulder.position.set(sx, 0.61, 0);
    shoulder.scale.set(1.05, 1.0, 0.95);
    torsoGroup.add(shoulder);
  });

  // Slung Tactical Pack / Weapon Sling on Back
  const backPack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.13), vestMat);
  backPack.position.set(0, 0.44, 0.21);
  backPack.castShadow = true;
  torsoGroup.add(backPack);

  const slingTube = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.68, 10), metalMat);
  slingTube.rotation.z = -0.45;
  slingTube.position.set(-0.04, 0.46, 0.24);
  torsoGroup.add(slingTube);

  // Neck + Detailed Sculpted Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.72, 0);
  torsoGroup.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.13, 12), skinMat);
  neck.position.y = 0.045;
  headGroup.add(neck);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.142, 18, 16), skinMat);
  cranium.position.y = 0.205;
  cranium.scale.set(0.9, 1.1, 0.98);
  cranium.castShadow = true;
  headGroup.add(cranium);

  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.105, 0.165), skinMat);
  jaw.position.set(0, 0.14, -0.022);
  headGroup.add(jaw);

  // Subtle Stubble Beard & Chin Contour
  const stubble = new THREE.Mesh(new THREE.BoxGeometry(0.158, 0.055, 0.145), beardMat);
  stubble.position.set(0, 0.115, -0.032);
  headGroup.add(stubble);

  // Nose Bridge & Ears
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.052, 0.042), skinMat);
  nose.position.set(0, 0.185, -0.142);
  nose.rotation.x = 0.18;
  headGroup.add(nose);

  [-0.128, 0.128].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), skinMat);
    ear.position.set(ex, 0.195, -0.005);
    ear.scale.set(0.45, 1.15, 0.8);
    headGroup.add(ear);
  });

  // Layered Modern Tapered Hairstyle
  const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.146, 16, 12), hairMat);
  hairTop.position.set(0, 0.26, 0.015);
  hairTop.scale.set(0.94, 0.72, 1.03);
  headGroup.add(hairTop);

  const hairSwept = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.07, 0.14), hairMat);
  hairSwept.position.set(0.01, 0.32, -0.045);
  hairSwept.rotation.x = -0.2;
  hairSwept.rotation.z = -0.08;
  headGroup.add(hairSwept);

  // Tactical Comms Earpiece & Mirror Aviators
  const headset = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.05, 0.045), metalMat);
  headset.position.set(-0.14, 0.2, -0.01);
  headGroup.add(headset);

  [-0.05, 0.05].forEach((lx) => {
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.044, 0.022), shadesMat);
    lens.position.set(lx, 0.21, -0.136);
    headGroup.add(lens);
  });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.014, 0.02), metalMat);
  bridge.position.set(0, 0.222, -0.138);
  headGroup.add(bridge);

  // Two-Segment Articulated Arms + Tactical Gloves
  const makeArticulatedArm = (side: -1 | 1) => {
    const upperPivot = new THREE.Group();
    upperPivot.position.set(side * 0.3, 0.61, 0);

    const upperMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.058, 0.3, 12), jacketMat);
    upperMesh.position.y = -0.14;
    upperMesh.castShadow = true;
    upperPivot.add(upperMesh);

    const forearmPivot = new THREE.Group();
    forearmPivot.position.set(0, -0.29, 0);
    upperPivot.add(forearmPivot);

    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), jacketMat);
    forearmPivot.add(elbow);

    const lowerMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.046, 0.27, 12), jacketMat);
    lowerMesh.position.y = -0.13;
    lowerMesh.castShadow = true;
    forearmPivot.add(lowerMesh);

    const glove = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.095, 0.09), gloveMat);
    glove.position.y = -0.285;
    forearmPivot.add(glove);

    if (side === -1) {
      const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.032, 12), metalMat);
      watch.position.y = -0.235;
      forearmPivot.add(watch);
    }

    torsoGroup.add(upperPivot);
    return { upperPivot, forearmPivot };
  };

  const { upperPivot: leftArm, forearmPivot: leftForearm } = makeArticulatedArm(-1);
  const { upperPivot: rightArm, forearmPivot: rightForearm } = makeArticulatedArm(1);

  // Live Held Weapon Models attached to Right Forearm!
  const handWeaponGroup = new THREE.Group();
  handWeaponGroup.position.set(0, -0.3, -0.08);
  rightForearm.add(handWeaponGroup);

  const gunDark = new THREE.MeshStandardMaterial({ color: 0x181c22, metalness: 0.8, roughness: 0.28 });
  const gunAccent = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.4 });
  const rpgOlive = new THREE.MeshStandardMaterial({ color: 0x3f4d3b, roughness: 0.45, metalness: 0.4 });

  const makeWeaponProp = (kind: WeaponType) => {
    const g = new THREE.Group();
    if (kind === 'pistol') {
      const slide = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.065, 0.24), gunDark);
      slide.position.set(0, 0, -0.1);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.11, 0.06), gloveMat);
      grip.position.set(0, -0.06, -0.01);
      g.add(slide, grip);
    } else if (kind === 'rifle') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.56), gunDark);
      body.position.set(0, 0.01, -0.24);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 8), metalMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.02, -0.62);
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.07), gunDark);
      mag.position.set(0, -0.08, -0.22);
      mag.rotation.x = 0.2;
      g.add(body, barrel, mag);
    } else if (kind === 'shotgun') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.085, 0.58), gunDark);
      body.position.set(0, 0.01, -0.25);
      const pump = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.06, 0.2), trimMat);
      pump.position.set(0, -0.03, -0.34);
      g.add(body, pump);
    } else if (kind === 'rpg') {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.96, 10), rpgOlive);
      tube.rotation.x = Math.PI / 2;
      tube.position.set(0, 0.05, -0.18);
      const warhead = new THREE.Mesh(
        new THREE.ConeGeometry(0.085, 0.22, 10),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }),
      );
      warhead.rotation.x = -Math.PI / 2;
      warhead.position.set(0, 0.05, -0.74);
      g.add(tube, warhead);
    } else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.44), gunDark);
      body.position.set(0, 0.01, -0.2);
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.28), gunAccent);
      core.position.set(0, 0.02, -0.22);
      g.add(body, core);
    }
    return g;
  };

  const weaponMeshes: Record<WeaponType, THREE.Group> = {
    pistol: makeWeaponProp('pistol'),
    rifle: makeWeaponProp('rifle'),
    shotgun: makeWeaponProp('shotgun'),
    rpg: makeWeaponProp('rpg'),
    blaster: makeWeaponProp('blaster'),
  };
  (Object.keys(weaponMeshes) as WeaponType[]).forEach((wk) => {
    weaponMeshes[wk].visible = wk === 'rpg';
    handWeaponGroup.add(weaponMeshes[wk]);
  });

  // Two-Segment Articulated Cargo Legs, Kneepads & Combat Boots
  const makeArticulatedLeg = (side: -1 | 1) => {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(side * 0.13, 0.9, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.078, 0.43, 12), pantsMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    hipPivot.add(thigh);

    const cargoPocket = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.14, 0.13), pantsMat);
    cargoPocket.position.set(side * 0.082, -0.23, 0);
    hipPivot.add(cargoPocket);

    const shinPivot = new THREE.Group();
    shinPivot.position.set(0, -0.43, 0);
    hipPivot.add(shinPivot);

    const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.09), vestMat);
    kneePad.position.set(0, 0, -0.055);
    shinPivot.add(kneePad);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.06, 0.4, 12), pantsMat);
    shin.position.y = -0.2;
    shin.castShadow = true;
    shinPivot.add(shin);

    // Multi-Part Combat Boot
    const bootUpper = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.13, 0.27), bootMat);
    bootUpper.position.set(0, -0.41, -0.048);
    const bootCuff = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 0.18), trimMat);
    bootCuff.position.set(0, -0.35, -0.01);
    const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.038, 0.285), soleMat);
    bootSole.position.set(0, -0.465, -0.048);
    shinPivot.add(bootUpper, bootCuff, bootSole);

    root.add(hipPivot);
    return { hipPivot, shinPivot };
  };

  const { hipPivot: leftLeg, shinPivot: leftShin } = makeArticulatedLeg(-1);
  const { hipPivot: rightLeg, shinPivot: rightShin } = makeArticulatedLeg(1);

  const setStyle = (style: CharacterStyle) => {
    if (style === 'maverick') {
      jacketMat.color.setHex(0x8b1e24);
      trimMat.color.setHex(0xf59e0b);
      teeMat.color.setHex(0x111827);
      vestMat.color.setHex(0x1e293b);
      pantsMat.color.setHex(0x1f242c);
      skinMat.color.setHex(0xdca583);
      hairMat.color.setHex(0x181412);
    } else if (style === 'commando') {
      jacketMat.color.setHex(0x1e293b);
      trimMat.color.setHex(0x10b981);
      teeMat.color.setHex(0x0f172a);
      vestMat.color.setHex(0x334155);
      pantsMat.color.setHex(0x181c22);
      skinMat.color.setHex(0xd49c79);
      hairMat.color.setHex(0x111111);
    } else if (style === 'ranger') {
      jacketMat.color.setHex(0x7c5c3b);
      trimMat.color.setHex(0xeab308);
      teeMat.color.setHex(0xf1f5f9);
      vestMat.color.setHex(0x3f4d3b);
      pantsMat.color.setHex(0x4b4437);
      skinMat.color.setHex(0xe2b18d);
      hairMat.color.setHex(0x3a2518);
    } else {
      jacketMat.color.setHex(0x1d4ed8);
      trimMat.color.setHex(0x38bdf8);
      teeMat.color.setHex(0xe2e8f0);
      vestMat.color.setHex(0x0f172a);
      pantsMat.color.setHex(0x1e293b);
      skinMat.color.setHex(0xc98f6b);
      hairMat.color.setHex(0x0f1115);
    }
  };

  const setWeapon = (weapon: WeaponType) => {
    (Object.keys(weaponMeshes) as WeaponType[]).forEach((wk) => {
      weaponMeshes[wk].visible = wk === weapon;
    });
  };

  setStyle(initialStyle);

  return {
    root,
    torsoGroup,
    headGroup,
    leftArm,
    leftForearm,
    rightArm,
    rightForearm,
    leftLeg,
    leftShin,
    rightLeg,
    rightShin,
    setStyle,
    setWeapon,
  };
}

export interface PlayerCarRig {
  id: string;
  name: string;
  kind: SupercarKind;
  root: THREE.Group;
  bodyGroup: THREE.Group;
  paintMaterial: THREE.MeshPhysicalMaterial;
  frontWheels: THREE.Group[];
  allWheels: THREE.Object3D[];
  headlightMeshes: THREE.Mesh[];
  headlightMat: THREE.MeshStandardMaterial;
  taillightMat: THREE.MeshStandardMaterial;
  headlightLeft: THREE.SpotLight;
  headlightRight: THREE.SpotLight;
  nitroFlames: THREE.Mesh[];
  weaponTurret: THREE.Group;
  muzzlePoint: THREE.Object3D;
}

/**
 * Composite 12+ part Supercar Builder: supports Lamborghini Wedge, Ferrari GT, and Hypercar silhouettes!
 */
export function createSupercar(
  id: string,
  name: string,
  kind: SupercarKind,
  initialHex: number,
  contactShadowTex: THREE.Texture,
  isSoftwareGl: boolean,
  withWeaponTurret = true,
): PlayerCarRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 5.5),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.64,
    }),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.03;
  root.add(shadowPlane);

  const paintMaterial = new THREE.MeshPhysicalMaterial({
    color: initialHex,
    metalness: 0.65,
    roughness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x14171c,
    metalness: 0.45,
    roughness: 0.55,
  });

  const rimMat = new THREE.MeshStandardMaterial({
    color: kind === 'ferrari' ? 0xd4af37 : 0xdbe3ec,
    metalness: 0.92,
    roughness: 0.14,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    metalness: 0.15,
    roughness: 0.05,
    clearcoat: 1.0,
    transparent: true,
    opacity: isSoftwareGl ? 0.85 : 0.74,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff3d1,
    emissiveIntensity: 1.8,
    roughness: 0.2,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xff2222,
    emissive: 0xff1111,
    emissiveIntensity: 1.2,
    roughness: 0.25,
  });

  // 1. Carbon Lower Splitter & Side Skirts
  const lowerChassis = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.24, 4.58), carbonMat);
  lowerChassis.position.set(0, 0.26, 0);
  lowerChassis.castShadow = true;
  bodyGroup.add(lowerChassis);

  // 2. Sculpted Supercar Silhouette by Brand Kind
  if (kind === 'lamborghini') {
    // Ultra-sharp angular wedge hull
    const wedgeShape = new THREE.Shape();
    wedgeShape.moveTo(-2.25, 0.34);
    wedgeShape.lineTo(2.2, 0.34);
    wedgeShape.lineTo(2.1, 0.88);
    wedgeShape.lineTo(0.8, 0.98);
    wedgeShape.lineTo(-0.35, 1.26);
    wedgeShape.lineTo(-1.45, 0.82);
    wedgeShape.lineTo(-2.25, 0.52);
    wedgeShape.closePath();

    const hullGeo = new THREE.ExtrudeGeometry(wedgeShape, {
      depth: 1.98,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 2,
    });
    hullGeo.center();
    hullGeo.rotateY(-Math.PI / 2);
    const hull = new THREE.Mesh(hullGeo, paintMaterial);
    hull.position.set(0, 0.78, 0);
    hull.castShadow = true;
    hull.receiveShadow = true;
    bodyGroup.add(hull);

    // Side V12 air intakes
    [-1.02, 1.02].forEach((sx) => {
      const intake = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 1.15), carbonMat);
      intake.position.set(sx, 0.68, 0.55);
      bodyGroup.add(intake);
    });
  } else if (kind === 'ferrari') {
    // Sleek sculpted curves + rear glass engine cover
    const mainHull = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.52, 4.42), paintMaterial);
    mainHull.position.set(0, 0.62, 0);
    mainHull.castShadow = true;
    bodyGroup.add(mainHull);

    const nose = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.24, 1.45), paintMaterial);
    nose.position.set(0, 0.82, -1.35);
    nose.rotation.x = 0.12;
    bodyGroup.add(nose);

    // Exposed V8/V12 engine bay block under glass
    const engineCover = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 1.25), glassMat);
    engineCover.position.set(0, 0.94, 1.2);
    bodyGroup.add(engineCover);

    const redManifold = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.14, 0.85),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.7, roughness: 0.3 }),
    );
    redManifold.position.set(0, 0.86, 1.2);
    bodyGroup.add(redManifold);
  } else {
    // Hypercar / Bugatti-style aero body
    const mainHull = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.54, 4.46), paintMaterial);
    mainHull.position.set(0, 0.64, 0);
    mainHull.castShadow = true;
    bodyGroup.add(mainHull);

    const nose = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.2, 1.4), paintMaterial);
    nose.position.set(0, 0.88, -1.36);
    nose.rotation.x = 0.09;
    bodyGroup.add(nose);
  }

  // 3. Tinted Glass Cabin & Roof
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.44, 1.72), glassMat);
  cabin.position.set(0, 1.06, -0.05);
  cabin.castShadow = true;
  bodyGroup.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 1.1), paintMaterial);
  roof.position.set(0, 1.29, 0.02);
  bodyGroup.add(roof);

  // 4. Aggressive Carbon Rear GT Wing & Diffuser
  const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.06, 0.36), carbonMat);
  wingBlade.position.set(0, 1.22, 2.08);
  wingBlade.rotation.x = 0.14;
  wingBlade.castShadow = true;
  bodyGroup.add(wingBlade);

  [-0.58, 0.58].forEach((px) => {
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.2), carbonMat);
    pylon.position.set(px, 1.04, 2.02);
    bodyGroup.add(pylon);
  });

  // 5. LED Headlights & Taillights
  const headlightMeshes: THREE.Mesh[] = [];
  [-0.74, 0.74].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.12), headlightMat);
    hl.position.set(hx, 0.62, -2.22);
    bodyGroup.add(hl);
    headlightMeshes.push(hl);
  });

  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.11, 0.08), taillightMat);
  tailBar.position.set(0, 0.68, 2.22);
  bodyGroup.add(tailBar);

  // 6. Quad Exhaust & Nitro Flame Cones
  const nitroFlames: THREE.Mesh[] = [];
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.9,
  });
  [-0.54, 0.54].forEach((ex) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.22, 10), rimMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, 0.32, 2.28);
    bodyGroup.add(pipe);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.85, 10), flameMat);
    flame.rotation.x = Math.PI / 2;
    flame.position.set(ex, 0.32, 2.75);
    flame.visible = false;
    bodyGroup.add(flame);
    nitroFlames.push(flame);
  });

  // 7. Four Wide Supercar Wheels
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.88 });
  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.32, 20);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.34, 12);
  rimGeo.rotateZ(Math.PI / 2);

  const frontWheels: THREE.Group[] = [];
  const allWheels: THREE.Object3D[] = [];
  const wheelPositions: Array<[number, number, boolean]> = [
    [-0.98, -1.36, true],
    [0.98, -1.36, true],
    [-0.98, 1.36, false],
    [0.98, 1.36, false],
  ];

  wheelPositions.forEach(([wx, wz, isFront]) => {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(wx, 0.38, wz);
    const spinGroup = new THREE.Group();
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, rimMat);
    spinGroup.add(tire, rim);
    steerPivot.add(spinGroup);
    root.add(steerPivot);
    if (isFront) frontWheels.push(steerPivot);
    allWheels.push(spinGroup);
  });

  const createHeadSpot = (xOffset: number) => {
    const spot = new THREE.SpotLight(0xfff1cc, 0, 65, Math.PI / 5.5, 0.55, 1.4);
    spot.position.set(xOffset, 0.68, -2.2);
    spot.target.position.set(xOffset * 1.4, 0.1, -26);
    bodyGroup.add(spot);
    bodyGroup.add(spot.target);
    return spot;
  };
  const headlightLeft = createHeadSpot(-0.68);
  const headlightRight = createHeadSpot(0.68);

  // 8. Roof-Mounted Heavy RPG Rocket Launcher & Blaster Turret
  const weaponTurret = new THREE.Group();
  weaponTurret.position.set(0, 1.36, 0.1);
  weaponTurret.visible = withWeaponTurret;

  const turretBase = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.12, 14), carbonMat);
  weaponTurret.add(turretBase);

  const rpgTubeMat = new THREE.MeshStandardMaterial({ color: 0x3f4d3b, roughness: 0.45, metalness: 0.55 });
  const rpgTube = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.14, 1.75, 12), rpgTubeMat);
  rpgTube.rotation.x = Math.PI / 2;
  rpgTube.position.set(-0.2, 0.22, -0.15);
  weaponTurret.add(rpgTube);

  const rpgCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.4, 12),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.35, metalness: 0.5 }),
  );
  rpgCone.rotation.x = -Math.PI / 2;
  rpgCone.position.set(-0.2, 0.22, -1.18);
  weaponTurret.add(rpgCone);

  const blasterBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.35, 10), rimMat);
  blasterBarrel.rotation.x = Math.PI / 2;
  blasterBarrel.position.set(0.22, 0.2, -0.22);
  weaponTurret.add(blasterBarrel);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.22, -1.45);
  weaponTurret.add(muzzlePoint);
  bodyGroup.add(weaponTurret);

  return {
    id,
    name,
    kind,
    root,
    bodyGroup,
    paintMaterial,
    frontWheels,
    allWheels,
    headlightMeshes,
    headlightMat,
    taillightMat,
    headlightLeft,
    headlightRight,
    nitroFlames,
    weaponTurret,
    muzzlePoint,
  };
}

/**
 * Huge Luxury Penthouse Apartment Tower (24m x 18m x 36m) with Open Walk-In Ground Lobby,
 * Express Glass Elevator Lift, Sky Lounge, and Rooftop Helipad & Infinity Pool!
 */
export function createHomeResidence(
  emissiveMatsOut: THREE.MeshStandardMaterial[],
  maxAnisotropy: number,
): { group: THREE.Group; liftCabin: THREE.Group; localColliders: ColliderBox[] } {
  const group = new THREE.Group();
  const localColliders: ColliderBox[] = [];
  const { map, emissiveMap } = createBuildingFacadeTextures(maxAnisotropy, 'glass', '#f59e0b');
  map.repeat.set(2, 3);
  emissiveMap.repeat.set(2, 3);

  const facadeMat = new THREE.MeshStandardMaterial({
    map,
    emissiveMap,
    emissive: new THREE.Color(0xfff0d4),
    emissiveIntensity: 0.45,
    roughness: 0.22,
    metalness: 0.55,
  });
  emissiveMatsOut.push(facadeMat);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.65 });
  const marbleFloorMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.25, metalness: 0.15 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.75 });
  const glassShaftMat = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd,
    roughness: 0.08,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  });

  // Walk-In Ground Lobby (y: 0..6m, width 24m, depth 18m, open front arch x in [-4.5..4.5])
  const lobbyFloor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.28, 18), marbleFloorMat);
  lobbyFloor.position.set(0, 0.14, 0);
  lobbyFloor.receiveShadow = true;
  group.add(lobbyFloor);

  // Lobby Reception Desk & Chandelier
  const desk = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.1, 1.4), darkMat);
  desk.position.set(0, 0.65, -4.5);
  group.add(desk);

  const lobbyLight = new THREE.Mesh(
    new THREE.BoxGeometry(8, 0.25, 4),
    new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfde047, emissiveIntensity: 1.5 }),
  );
  lobbyLight.position.set(0, 5.7, 0);
  group.add(lobbyLight);

  // Lobby Perimeter Walls (leaving front doorway open and right lift walkway open!)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(24, 6, 0.6), stoneMat);
  backWall.position.set(0, 3, -8.7);
  group.add(backWall);
  localColliders.push({ minX: -12, maxX: 12, minZ: -9.1, maxZ: -8.3, height: 6, tag: 'home-wall' });

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 6, 18), stoneMat);
  leftWall.position.set(-11.7, 3, 0);
  group.add(leftWall);
  localColliders.push({ minX: -12.1, maxX: -11.3, minZ: -9, maxZ: 9, height: 6, tag: 'home-wall' });

  // Right wall split around Lift entry (z in [-2.5..2.5] open!)
  [-5.75, 5.75].forEach((rz) => {
    const rw = new THREE.Mesh(new THREE.BoxGeometry(0.6, 6, 6.5), stoneMat);
    rw.position.set(11.7, 3, rz);
    group.add(rw);
    localColliders.push({ minX: 11.3, maxX: 12.1, minZ: rz - 3.25, maxZ: rz + 3.25, height: 6, tag: 'home-wall' });
  });

  // Front wall split around wide 9m grand lobby entrance (x in [-4.5..4.5] open!)
  [-8.25, 8.25].forEach((fx) => {
    const fw = new THREE.Mesh(new THREE.BoxGeometry(7.5, 6, 0.6), stoneMat);
    fw.position.set(fx, 3, 8.7);
    group.add(fw);
    localColliders.push({ minX: fx - 3.75, maxX: fx + 3.75, minZ: 8.3, maxZ: 9.1, height: 6, tag: 'home-wall' });
  });

  // Upper Apartment Tower Structure (y: 6..36m)
  const upperTower = new THREE.Mesh(new THREE.BoxGeometry(24, 30, 18), facadeMat);
  upperTower.position.set(0, 21, 0);
  upperTower.castShadow = true;
  upperTower.receiveShadow = true;
  group.add(upperTower);
  localColliders.push({ minX: -12, maxX: 12, minZ: -9, maxZ: 9, minY: 6.0, height: 36, tag: 'home-upper' });

  // Mid Sky Lounge Slab (y=16) & Penthouse Roof Slab (y=36)
  [6.0, 16.0, 36.0].forEach((fy) => {
    const balcony = new THREE.Mesh(new THREE.BoxGeometry(25.4, 0.5, 19.4), stoneMat);
    balcony.position.set(0, fy, 0);
    balcony.receiveShadow = true;
    group.add(balcony);
  });

  // Penthouse Rooftop Infinity Pool, Helipad & Lounge Canopy (y=36.3)
  const pool = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 0.25, 5.2),
    new THREE.MeshPhysicalMaterial({ color: 0x06b6d4, roughness: 0.08, clearcoat: 1 }),
  );
  pool.position.set(-5.8, 36.35, -3.5);
  group.add(pool);

  const helipadRing = new THREE.Mesh(
    new THREE.RingGeometry(3.2, 3.8, 24),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide }),
  );
  helipadRing.rotation.x = -Math.PI / 2;
  helipadRing.position.set(5.5, 36.3, 2.5);
  group.add(helipadRing);

  const awning = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.3, 5.2), darkMat);
  awning.position.set(-5.8, 39.4, 4.2);
  group.add(awning);

  // Exterior Glass Express Elevator Shaft attached at x = +15.5 (world x = -4.5, z = -42)
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(4.2, 37.2, 4.2), glassShaftMat);
  shaft.position.set(15.5, 18.6, 0);
  group.add(shaft);

  const shaftTop = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.5, 4.5), darkMat);
  shaftTop.position.set(15.5, 37.2, 0);
  group.add(shaftTop);

  const signTex = createSignPlaqueTexture(maxAnisotropy, '#0f172a', '#fde047', 'GRAND RESIDENCE', 'LOBBY & LIFT  [E]');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 2.0, 0.28),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.4 }),
  );
  sign.position.set(0, 6.2, 9.2);
  group.add(sign);

  // Animated 3D Express Lift Cabin inside shaft!
  const liftCabin = new THREE.Group();
  liftCabin.position.set(15.5, 0.25, 0);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.28, 3.6), darkMat);
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.22, 3.6),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.8 }),
  );
  roof.position.y = 3.0;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.14, 3.7), goldMat);
  trim.position.y = 2.85;
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.8, 0.16), stoneMat);
  backPanel.position.set(0, 1.5, -1.65);
  liftCabin.add(floor, roof, trim, backPanel);
  group.add(liftCabin);

  return { group, liftCabin, localColliders };
}

/**
 * Private Supercar Garage right beside Home Apartment with Motorized PIN-Code Shutter Door!
 */
export function createHomeGarage(maxAnisotropy: number): {
  group: THREE.Group;
  shutterDoor: THREE.Mesh;
  keypadMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.25 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.55 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.1,
    transparent: true,
    opacity: 0.35,
  });

  // Back, Left, Right walls & Roof (16m wide x 12m deep x 5.2m tall, open front bay facing +Z)
  const back = new THREE.Mesh(new THREE.BoxGeometry(16, 5.2, 0.5), wallMat);
  back.position.set(0, 2.6, -5.8);
  back.castShadow = true;
  group.add(back);

  [-7.8, 7.8].forEach((wx) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5.2, 12), glassMat);
    side.position.set(wx, 2.6, 0);
    group.add(side);
  });

  const roof = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.5, 12.6), roofMat);
  roof.position.set(0, 5.25, 0);
  roof.castShadow = true;
  group.add(roof);

  // Garage Sign: SUPERCAR GARAGE · PIN 4270
  const gSignTex = createSignPlaqueTexture(
    maxAnisotropy,
    '#111827',
    '#38bdf8',
    'SUPERCAR GARAGE',
    'KEYPAD CODE [E]',
  );
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 1.8, 0.25),
    new THREE.MeshStandardMaterial({ map: gSignTex, emissive: 0xffffff, emissiveMap: gSignTex, emissiveIntensity: 0.4 }),
  );
  sign.position.set(0, 6.2, 6.1);
  group.add(sign);

  // Motorized Roll-Up Shutter Door
  const shutterDoor = new THREE.Mesh(
    new THREE.BoxGeometry(14.8, 4.4, 0.25),
    new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.72, roughness: 0.32 }),
  );
  shutterDoor.position.set(0, 2.2, 5.85);
  group.add(shutterDoor);

  // Exterior PIN Keypad Pillar on front-left
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.5, 0.45), roofMat);
  pillar.position.set(-8.4, 0.75, 6.4);
  group.add(pillar);

  const keypadMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 1.8,
  });
  const padScreen = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.1), keypadMat);
  padScreen.position.set(-8.4, 1.2, 6.65);
  group.add(padScreen);

  return { group, shutterDoor, keypadMat };
}

/**
 * Commercial Passenger Jetliner + Animated Boarding Passengers!
 */
export function createPassengerJet(): {
  group: THREE.Group;
  strobeMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const fuselageMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.22,
    metalness: 0.28,
    clearcoat: 0.9,
  });
  const airlineBlue = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.32, metalness: 0.4 });
  const metalDark = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.3 });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0xfde68a,
    emissiveIntensity: 0.55,
  });
  const strobeMat = new THREE.MeshStandardMaterial({
    color: 0xff2222,
    emissive: 0xff2222,
    emissiveIntensity: 2.2,
  });

  // Main Fuselage (facing -Z)
  const body = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 24, 18), fuselageMat);
  body.rotation.x = Math.PI / 2;
  body.position.y = 3.4;
  body.castShadow = true;
  group.add(body);

  // Nose Cone & Tail Cone
  const nose = new THREE.Mesh(new THREE.ConeGeometry(2.1, 5.2, 18), fuselageMat);
  nose.rotation.x = -Math.PI / 2;
  nose.position.set(0, 3.2, -14.5);
  group.add(nose);

  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(2.0, 5.8, 16), airlineBlue);
  tailCone.rotation.x = Math.PI / 2;
  tailCone.position.set(0, 3.55, 14.8);
  group.add(tailCone);

  // Cockpit Windshield & Cabin Window Strip
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.75, 1.8), winMat);
  cockpit.position.set(0, 4.1, -13.1);
  group.add(cockpit);

  const winStrip = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.42, 18.5), winMat);
  winStrip.position.set(0, 3.7, -0.5);
  group.add(winStrip);

  // Swept Main Wings + Wingtip Navigation Strobes
  const wing = new THREE.Mesh(new THREE.BoxGeometry(28, 0.35, 5.4), fuselageMat);
  wing.position.set(0, 2.7, 0.5);
  wing.castShadow = true;
  group.add(wing);

  [-14, 14].forEach((wx) => {
    const strobe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), strobeMat);
    strobe.position.set(wx, 2.85, 0.5);
    group.add(strobe);
  });

  // Twin Underwing Turbofan Engines
  [-5.8, 5.8].forEach((ex) => {
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.85, 3.8, 14), metalDark);
    eng.rotation.x = Math.PI / 2;
    eng.position.set(ex, 1.9, -1.2);
    eng.castShadow = true;
    group.add(eng);
  });

  // Tail Fin & Horizontal Stabilizers
  const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.35, 6.2, 4.2), airlineBlue);
  vTail.position.set(0, 6.6, 13.4);
  vTail.rotation.x = -0.25;
  group.add(vTail);

  const hTail = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.25, 2.5), fuselageMat);
  hTail.position.set(0, 3.8, 13.6);
  group.add(hTail);

  // Tricycle Landing Gear
  [
    [0, -10.5],
    [-3.2, 1.5],
    [3.2, 1.5],
  ].forEach(([gx, gz]) => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.6, 8), metalDark);
    strut.position.set(gx, 0.9, gz);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 12), metalDark);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(gx, 0.55, gz);
    group.add(strut, wheel);
  });

  return { group, strobeMat };
}

/**
 * 3-Car Elevated Rapid Transit City Metro Train.
 */
export function createMetroConsist(): THREE.Group[] {
  const cars: THREE.Group[] = [];
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.55,
    clearcoat: 0.8,
  });
  const cyanStripe = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x0891b2,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0xfef08a,
    emissiveIntensity: 0.85,
  });

  for (let i = 0; i < 3; i++) {
    const car = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.75, 2.8, 12.6), bodyMat);
    hull.position.y = 1.65;
    hull.castShadow = true;
    car.add(hull);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 12.64), cyanStripe);
    stripe.position.y = 1.0;
    car.add(stripe);

    const windows = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.9, 10.8), winMat);
    windows.position.y = 2.0;
    car.add(windows);

    if (i === 0) {
      const headLamp = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.25, 0.15),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe0f2fe, emissiveIntensity: 2.2 }),
      );
      headLamp.position.set(0, 1.1, -6.32);
      car.add(headLamp);
    }
    cars.push(car);
  }
  return cars;
}

export function createRpgRocketModel(): THREE.Group {
  const rocket = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 1.55, 10),
    new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.4, metalness: 0.5 }),
  );
  body.rotation.x = Math.PI / 2;
  rocket.add(body);

  const warhead = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.65, 12),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3, metalness: 0.45 }),
  );
  warhead.rotation.x = -Math.PI / 2;
  warhead.position.z = -1.05;
  rocket.add(warhead);

  const finMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7 });
  for (let i = 0; i < 4; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.34), finMat);
    fin.position.z = 0.68;
    fin.rotation.z = (i * Math.PI) / 2;
    rocket.add(fin);
  }

  const exhaust = new THREE.Mesh(
    new THREE.ConeGeometry(0.2, 0.95, 10),
    new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.92 }),
  );
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.z = 1.25;
  rocket.add(exhaust);

  return rocket;
}

export function createExplosiveBarrelModel(): THREE.Group {
  const g = new THREE.Group();
  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.62, 1.55, 14),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45, metalness: 0.35 }),
  );
  drum.position.y = 0.78;
  drum.castShadow = true;
  g.add(drum);

  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.64, 0.64, 0.34, 14),
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.35,
      roughness: 0.4,
    }),
  );
  band.position.y = 0.78;
  g.add(band);
  return g;
}

export type TrafficVehicleKind = 'sedan' | 'taxi' | 'suv' | 'truck';

export function createTrafficVehicle(
  kind: TrafficVehicleKind,
  colorHex: number,
  contactShadowTex: THREE.Texture,
): { group: THREE.Group; wheels: THREE.Mesh[]; headlightMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];

  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.32, metalness: 0.45 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.8 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x192838, roughness: 0.12, metalness: 0.3 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffe8a3,
    emissiveIntensity: 1.1,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xff2222,
    emissive: 0xcc1111,
    emissiveIntensity: 0.9,
  });

  const isTruck = kind === 'truck';
  const length = isTruck ? 6.2 : kind === 'suv' ? 4.4 : 4.1;
  const width = isTruck ? 2.15 : 1.88;

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 0.9, length + 0.9),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, depthWrite: false, opacity: 0.5 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  if (isTruck) {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.06, 1.85, 1.85), bodyMat);
    cab.position.set(0, 1.32, -1.95);
    cab.castShadow = true;
    group.add(cab);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.72, 0.1), glassMat);
    windshield.position.set(0, 1.68, -2.86);
    group.add(windshield);

    const cargo = new THREE.Mesh(
      new THREE.BoxGeometry(2.18, 2.25, 3.85),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55, metalness: 0.1 }),
    );
    cargo.position.set(0, 1.58, 1.05);
    cargo.castShadow = true;
    group.add(cargo);
  } else {
    const chassisH = kind === 'suv' ? 0.66 : 0.54;
    const lower = new THREE.Mesh(new THREE.BoxGeometry(width, chassisH, length), bodyMat);
    lower.position.set(0, 0.34 + chassisH / 2, 0);
    lower.castShadow = true;
    group.add(lower);

    const cabinH = kind === 'suv' ? 0.62 : 0.52;
    const cabinLen = kind === 'suv' ? 2.4 : 1.95;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(width - 0.3, cabinH, cabinLen), glassMat);
    cabin.position.set(0, 0.34 + chassisH + cabinH / 2 - 0.04, 0.18);
    cabin.castShadow = true;
    group.add(cabin);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(width - 0.36, 0.08, cabinLen - 0.25), bodyMat);
    roof.position.set(0, 0.34 + chassisH + cabinH - 0.02, 0.18);
    group.add(roof);

    if (kind === 'taxi') {
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.18, 0.24),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.1 }),
      );
      sign.position.set(0, 0.34 + chassisH + cabinH + 0.1, 0.1);
      group.add(sign);
    }
  }

  const frontZ = -length / 2 - 0.02;
  const backZ = length / 2 + 0.02;
  [-width * 0.32, width * 0.32].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), headlightMat);
    hl.position.set(lx, 0.65, frontZ);
    group.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.08), tailMat);
    tl.position.set(lx, 0.68, backZ);
    group.add(tl);
  });

  const wGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14);
  wGeo.rotateZ(Math.PI / 2);
  const wx = width / 2 - 0.05;
  const wz = isTruck ? 1.95 : 1.25;
  [
    [-wx, -wz],
    [wx, -wz],
    [-wx, wz],
    [wx, wz],
  ].forEach(([x, z]) => {
    const w = new THREE.Mesh(wGeo, darkMat);
    w.position.set(x, 0.36, z);
    group.add(w);
    wheels.push(w);
  });

  return { group, wheels, headlightMat };
}

export interface TrainCarUnit {
  group: THREE.Group;
  length: number;
}

export interface TrainConsist {
  cars: TrainCarUnit[];
  headlight: THREE.SpotLight;
  headlightMat: THREE.MeshStandardMaterial;
}

export function createTrainConsist(maxAnisotropy: number, isSoftwareGl: boolean): TrainConsist {
  const cars: TrainCarUnit[] = [];

  const steelDark = new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.65, metalness: 0.6 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.35, metalness: 0.85 });
  const locoRed = new THREE.MeshStandardMaterial({ color: 0xc81e2b, roughness: 0.38, metalness: 0.35 });
  const locoYellow = new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: 0.4, metalness: 0.2 });
  const cabGlass = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0xfde68a,
    emissiveIntensity: 0.35,
    roughness: 0.15,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff3c4,
    emissiveIntensity: 2.0,
  });

  const addBogies = (parent: THREE.Group, carLen: number) => {
    const bogieZ = carLen * 0.34;
    const wGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.18, 12);
    wGeo.rotateZ(Math.PI / 2);
    [-bogieZ, bogieZ].forEach((bz) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.35, 2.8), steelDark);
      frame.position.set(0, 0.52, bz);
      parent.add(frame);
      [-0.85, 0.85].forEach((az) => {
        [-1.08, 1.08].forEach((ax) => {
          const wheel = new THREE.Mesh(wGeo, wheelMat);
          wheel.position.set(ax, 0.45, bz + az);
          parent.add(wheel);
        });
      });
    });
  };

  const loco = new THREE.Group();
  const locoLen = 14.5;
  addBogies(loco, locoLen);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.45, locoLen), steelDark);
  deck.position.set(0, 1.05, 0);
  deck.castShadow = true;
  loco.add(deck);

  const pilot = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.55, 0.5), locoYellow);
  pilot.position.set(0, 0.82, -locoLen / 2 - 0.1);
  loco.add(pilot);

  const engineHood = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.35, 9.6), locoRed);
  engineHood.position.set(0, 2.45, 1.6);
  engineHood.castShadow = true;
  loco.add(engineHood);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.32, 9.62), locoYellow);
  stripe.position.set(0, 1.78, 1.6);
  loco.add(stripe);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.85, 2.65, 3.3), locoRed);
  cab.position.set(0, 2.6, -4.4);
  cab.castShadow = true;
  loco.add(cab);

  const cabWin = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.85, 0.12), cabGlass);
  cabWin.position.set(0, 3.15, -6.06);
  loco.add(cabWin);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.35, 1.4), locoYellow);
  nose.position.set(0, 1.95, -6.45);
  loco.add(nose);

  const lampMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.15, 12), headlightMat);
  lampMesh.rotation.x = Math.PI / 2;
  lampMesh.position.set(0, 2.3, -7.16);
  loco.add(lampMesh);

  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.55, 10), steelDark);
  exhaust.position.set(0, 3.85, 0.8);
  loco.add(exhaust);

  const locoSpot = new THREE.SpotLight(0xfff4d2, isSoftwareGl ? 0 : 8, 95, Math.PI / 5, 0.5, 1.2);
  locoSpot.position.set(0, 2.4, -7.2);
  locoSpot.target.position.set(0, 0.2, -38);
  loco.add(locoSpot);
  loco.add(locoSpot.target);

  cars.push({ group: loco, length: locoLen });

  const miniCarColors = [0xef4444, 0x3b82f6, 0xfacc15, 0xf8fafc, 0x10b981, 0xf97316];
  for (let w = 0; w < 2; w++) {
    const rack = new THREE.Group();
    const wagonLen = 14.0;
    addBogies(rack, wagonLen);

    const flat = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.34, wagonLen), steelDark);
    flat.position.set(0, 1.0, 0);
    flat.castShadow = true;
    rack.add(flat);

    const rackFrameMat = new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.5, metalness: 0.4 });
    [-1.38, 1.38].forEach((sx) => {
      [-6.2, -2.1, 2.1, 6.2].forEach((sz) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.35, 0.14), rackFrameMat);
        post.position.set(sx, 2.3, sz);
        rack.add(post);
      });
      const railBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, wagonLen - 0.6), rackFrameMat);
      railBar.position.set(sx, 3.42, 0);
      rack.add(railBar);
    });

    const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.16, wagonLen - 0.6), steelDark);
    upperDeck.position.set(0, 2.38, 0);
    rack.add(upperDeck);

    const deckLevels = [1.2, 2.48];
    const carZOffsets = [-3.3, 3.3];
    let colorIdx = w * 4;
    for (const dy of deckLevels) {
      for (const cz of carZOffsets) {
        const cColor = miniCarColors[(colorIdx++) % miniCarColors.length];
        const miniCar = new THREE.Group();
        const mBody = new THREE.Mesh(
          new THREE.BoxGeometry(1.72, 0.52, 3.6),
          new THREE.MeshStandardMaterial({ color: cColor, roughness: 0.25, metalness: 0.55 }),
        );
        mBody.position.y = 0.34;
        const mCabin = new THREE.Mesh(
          new THREE.BoxGeometry(1.42, 0.42, 1.75),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15 }),
        );
        mCabin.position.set(0, 0.76, 0.1);
        miniCar.add(mBody, mCabin);
        miniCar.position.set(0, dy, cz);
        rack.add(miniCar);
      }
    }

    cars.push({ group: rack, length: wagonLen });
  }

  const containerPalettes: Array<[string, string]> = [
    ['#0f766e', '#14b8a6'],
    ['#c2410c', '#fb923c'],
    ['#1d4ed8', '#60a5fa'],
    ['#991b1b', '#f87171'],
    ['#a16207', '#facc15'],
  ];

  for (let c = 0; c < 4; c++) {
    const flatcar = new THREE.Group();
    const wagonLen = 13.8;
    addBogies(flatcar, wagonLen);

    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.36, wagonLen), steelDark);
    bed.position.set(0, 1.0, 0);
    bed.castShadow = true;
    flatcar.add(bed);

    const [base1, stripe1] = containerPalettes[c % containerPalettes.length];
    const tex1 = createContainerTexture(maxAnisotropy, base1, stripe1);
    const cMat1 = new THREE.MeshStandardMaterial({ map: tex1, roughness: 0.55, metalness: 0.28 });

    const bottomContainer = new THREE.Mesh(new THREE.BoxGeometry(2.55, 2.55, 11.8), cMat1);
    bottomContainer.position.set(0, 2.45, 0);
    bottomContainer.castShadow = true;
    bottomContainer.receiveShadow = true;
    flatcar.add(bottomContainer);

    if (c % 2 === 0) {
      const [base2, stripe2] = containerPalettes[(c + 2) % containerPalettes.length];
      const tex2 = createContainerTexture(maxAnisotropy, base2, stripe2);
      const cMat2 = new THREE.MeshStandardMaterial({ map: tex2, roughness: 0.55, metalness: 0.28 });
      const topContainer = new THREE.Mesh(new THREE.BoxGeometry(2.52, 2.5, 11.4), cMat2);
      topContainer.position.set(0, 4.98, 0);
      topContainer.castShadow = true;
      flatcar.add(topContainer);
    }

    cars.push({ group: flatcar, length: wagonLen });
  }

  return { cars, headlight: locoSpot, headlightMat };
}

/**
 * Upgraded Realistic Architectural Skyscraper / Building Model with vertical mullions, canopy, and rooftop details.
 */
export function createBuildingModel(
  width: number,
  depth: number,
  height: number,
  style: 'glass' | 'concrete' | 'brick',
  accentHex: string,
  emissiveMaterialsOut: THREE.MeshStandardMaterial[],
  maxAnisotropy: number,
): THREE.Group {
  const group = new THREE.Group();
  const { map, emissiveMap } = createBuildingFacadeTextures(maxAnisotropy, style, accentHex);

  const repeatY = Math.max(1, Math.round(height / 18));
  map.repeat.set(Math.max(1, Math.round(width / 12)), repeatY);
  emissiveMap.repeat.set(Math.max(1, Math.round(width / 12)), repeatY);

  const facadeMat = new THREE.MeshStandardMaterial({
    map,
    emissiveMap,
    emissive: new THREE.Color(0xfff0d4),
    emissiveIntensity: 0.14,
    roughness: style === 'glass' ? 0.18 : 0.72,
    metalness: style === 'glass' ? 0.65 : 0.12,
  });
  emissiveMaterialsOut.push(facadeMat);

  const trimMat = new THREE.MeshStandardMaterial({
    color: style === 'glass' ? 0x263242 : 0x3b4048,
    roughness: 0.55,
    metalness: 0.45,
  });

  // 1. Podium Lobby + Glass Entrance Canopy
  const podiumH = Math.min(5.5, height * 0.18);
  const podium = new THREE.Mesh(new THREE.BoxGeometry(width, podiumH, depth), trimMat);
  podium.position.y = podiumH / 2;
  podium.castShadow = true;
  podium.receiveShadow = true;
  group.add(podium);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(width * 0.52, 0.25, 2.2), trimMat);
  canopy.position.set(0, 3.2, depth / 2 + 1.0);
  group.add(canopy);

  // 2. Main Shaft + Vertical Architectural Mullion Columns
  const isTall = height > 34;
  const shaftH = isTall ? height * 0.66 : height - podiumH;
  const shaft = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.92, shaftH, depth * 0.92),
    facadeMat,
  );
  shaft.position.y = podiumH + shaftH / 2;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  group.add(shaft);

  if (isTall) {
    [-width * 0.46, width * 0.46].forEach((fx) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.45, shaftH, depth * 0.94), trimMat);
      fin.position.set(fx, podiumH + shaftH / 2, 0);
      group.add(fin);
    });
  }

  let topY = podiumH + shaftH;
  if (isTall) {
    const crownH = height - topY;
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.7, crownH, depth * 0.7),
      facadeMat,
    );
    crown.position.y = topY + crownH / 2;
    crown.castShadow = true;
    group.add(crown);
    topY += crownH;

    const cap = new THREE.Mesh(new THREE.BoxGeometry(width * 0.74, 0.8, depth * 0.74), trimMat);
    cap.position.y = topY + 0.4;
    group.add(cap);

    const spireH = height > 58 ? 12 : 6;
    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.34, spireH, 8),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.2 }),
    );
    spire.position.y = topY + 0.8 + spireH / 2;
    group.add(spire);

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xff2222, emissive: 0xff1111, emissiveIntensity: 2.5 }),
    );
    beacon.position.y = topY + 0.8 + spireH;
    group.add(beacon);
  } else {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(width * 0.95, 0.6, depth * 0.95), trimMat);
    parapet.position.y = topY + 0.3;
    group.add(parapet);

    const hvac = new THREE.Mesh(new THREE.BoxGeometry(width * 0.28, 1.4, depth * 0.28), trimMat);
    hvac.position.set(width * 0.15, topY + 1.0, -depth * 0.12);
    group.add(hvac);
  }

  return group;
}

export function createSuspensionBridge(riverCenterX: number): THREE.Group {
  const bridge = new THREE.Group();
  const spanHalf = 38;
  const segments = 24;
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x2a2f3a, roughness: 0.85 });
  const steelRed = new THREE.MeshStandardMaterial({ color: 0xc83228, roughness: 0.42, metalness: 0.45 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x8a929c, roughness: 0.88 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0xdbe3eb, roughness: 0.35, metalness: 0.75 });

  const step = (spanHalf * 2) / segments;
  for (let i = 0; i < segments; i++) {
    const x0 = riverCenterX - spanHalf + i * step;
    const x1 = x0 + step;
    const xm = (x0 + x1) / 2;
    const h0 = 0.05 + (0.5 - 0.5 * Math.cos(Math.PI * (1 - Math.abs(x0 - riverCenterX) / spanHalf))) * 4.6;
    const h1 = 0.05 + (0.5 - 0.5 * Math.cos(Math.PI * (1 - Math.abs(x1 - riverCenterX) / spanHalf))) * 4.6;
    const hm = (h0 + h1) / 2;
    const slope = Math.atan2(h1 - h0, step);
    const segLen = Math.hypot(step, h1 - h0) + 0.15;

    const slab = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.7, 15.2), roadMat);
    slab.position.set(xm, hm - 0.34, 0);
    slab.rotation.z = slope;
    slab.receiveShadow = true;
    slab.castShadow = true;
    bridge.add(slab);

    [-7.4, 7.4].forEach((gz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.75, 0.25), steelRed);
      rail.position.set(xm, hm + 0.38, gz);
      rail.rotation.z = slope;
      bridge.add(rail);
    });
  }

  [-18, 18].forEach((tx) => {
    const worldX = riverCenterX + tx;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(3.2, 10, 16.4), concreteMat);
    pier.position.set(worldX, -2.5, 0);
    bridge.add(pier);

    [-7.8, 7.8].forEach((tz) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(1.5, 22, 1.5), steelRed);
      leg.position.set(worldX, 11, tz);
      leg.castShadow = true;
      bridge.add(leg);
    });

    [13.5, 20.5].forEach((cy) => {
      const cross = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 16.2), steelRed);
      cross.position.set(worldX, cy, 0);
      bridge.add(cross);
    });
  });

  [-7.8, 7.8].forEach((tz) => {
    const curvePts = [
      new THREE.Vector3(riverCenterX - spanHalf, 0.8, tz),
      new THREE.Vector3(riverCenterX - 18, 21.5, tz),
      new THREE.Vector3(riverCenterX, 10.2, tz),
      new THREE.Vector3(riverCenterX + 18, 21.5, tz),
      new THREE.Vector3(riverCenterX + spanHalf, 0.8, tz),
    ];
    const cableCurve = new THREE.CatmullRomCurve3(curvePts);
    const cableGeo = new THREE.TubeGeometry(cableCurve, 40, 0.22, 8, false);
    const cable = new THREE.Mesh(cableGeo, cableMat);
    bridge.add(cable);

    for (let s = 1; s < 16; s++) {
      const pt = cableCurve.getPoint(s / 16);
      const rodH = Math.max(0.5, pt.y - 3.6);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, rodH, 6), cableMat);
      rod.position.set(pt.x, pt.y - rodH / 2, tz);
      bridge.add(rod);
    }
  });

  return bridge;
}

export function createGirderBridge(riverCenterX: number): THREE.Group {
  const bridge = new THREE.Group();
  const spanHalf = 38;
  const segments = 20;
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x2d323b, roughness: 0.86 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.82 });

  const step = (spanHalf * 2) / segments;
  for (let i = 0; i < segments; i++) {
    const x0 = riverCenterX - spanHalf + i * step;
    const x1 = x0 + step;
    const xm = (x0 + x1) / 2;
    const h0 = 0.05 + (0.5 - 0.5 * Math.cos(Math.PI * (1 - Math.abs(x0 - riverCenterX) / spanHalf))) * 3.5;
    const h1 = 0.05 + (0.5 - 0.5 * Math.cos(Math.PI * (1 - Math.abs(x1 - riverCenterX) / spanHalf))) * 3.5;
    const hm = (h0 + h1) / 2;
    const slope = Math.atan2(h1 - h0, step);
    const segLen = Math.hypot(step, h1 - h0) + 0.15;

    const slab = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.68, 15.0), roadMat);
    slab.position.set(xm, hm - 0.32, -90);
    slab.rotation.z = slope;
    slab.receiveShadow = true;
    bridge.add(slab);

    [-7.3, 7.3].forEach((gz) => {
      const barrier = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.72, 0.35), concreteMat);
      barrier.position.set(xm, hm + 0.34, -90 + gz);
      barrier.rotation.z = slope;
      bridge.add(barrier);
    });
  }

  [-14, 14].forEach((px) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(2.4, 9.5, 14.5), concreteMat);
    pier.position.set(riverCenterX + px, -2.5, -90);
    bridge.add(pier);
  });

  return bridge;
}

/**
 * 1. BURJ KHALIFA (185m Supertall Stepped Y-Tower with Walk-In Marble Grand Atrium)
 */
export function createBurjKhalifa(
  emissiveMatsOut: THREE.MeshStandardMaterial[],
  maxAnisotropy: number,
): { group: THREE.Group; localColliders: ColliderBox[] } {
  const group = new THREE.Group();
  const localColliders: ColliderBox[] = [];
  const { map, emissiveMap } = createBuildingFacadeTextures(maxAnisotropy, 'glass', '#38bdf8');
  map.repeat.set(2, 6);
  emissiveMap.repeat.set(2, 6);

  const glassMat = new THREE.MeshStandardMaterial({
    map,
    emissiveMap,
    emissive: new THREE.Color(0xe0f2fe),
    emissiveIntensity: 0.38,
    roughness: 0.15,
    metalness: 0.75,
  });
  emissiveMatsOut.push(glassMat);

  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.2 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.85 });

  // Open Ground Atrium (24m x 22m, open entrance facing +Z South: x in [-4.5..4.5])
  const atriumFloor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.3, 22), marbleMat);
  atriumFloor.position.y = 0.15;
  group.add(atriumFloor);

  const fountain = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 3.2, 0.7, 16),
    new THREE.MeshPhysicalMaterial({ color: 0x06b6d4, roughness: 0.1, clearcoat: 1 }),
  );
  fountain.position.set(0, 0.5, -2);
  group.add(fountain);

  // Atrium perimeter walls (open front doorway x in [-4.5..4.5])
  const nWall = new THREE.Mesh(new THREE.BoxGeometry(24, 8, 0.8), marbleMat);
  nWall.position.set(0, 4, -10.6);
  group.add(nWall);
  localColliders.push({ minX: -12, maxX: 12, minZ: -11.2, maxZ: -10.2, height: 8, tag: 'burj' });

  [-11.6, 11.6].forEach((wx) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.8, 8, 22), marbleMat);
    sw.position.set(wx, 4, 0);
    group.add(sw);
    localColliders.push({ minX: wx - 0.5, maxX: wx + 0.5, minZ: -11, maxZ: 11, height: 8, tag: 'burj' });
  });

  [-8.2, 8.2].forEach((fx) => {
    const fw = new THREE.Mesh(new THREE.BoxGeometry(7.6, 8, 0.8), marbleMat);
    fw.position.set(fx, 4, 10.6);
    group.add(fw);
    localColliders.push({ minX: fx - 3.8, maxX: fx + 3.8, minZ: 10.2, maxZ: 11.2, height: 8, tag: 'burj' });
  });

  // Stepped Y-wing supertall tiers (y: 8..185m)
  const tiers: Array<[number, number, number]> = [
    [9.5, 42, 8],
    [7.4, 38, 48],
    [5.6, 34, 84],
    [4.0, 28, 116],
    [2.5, 22, 142],
  ];
  tiers.forEach(([r, h, baseY], idx) => {
    for (let w = 0; w < 3; w++) {
      const ang = (w * Math.PI * 2) / 3;
      const wing = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.65, r * 0.72, h, 8), glassMat);
      wing.position.set(Math.cos(ang) * r * 0.42, baseY + h / 2, Math.sin(ang) * r * 0.42);
      wing.castShadow = idx < 2;
      group.add(wing);
    }
    const core = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.72, h + 3, 12), glassMat);
    core.position.y = baseY + h / 2 + 1.5;
    group.add(core);
  });

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.9, 28, 8), silverMat);
  spire.position.y = 176;
  group.add(spire);

  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xff2222, emissive: 0xff1111, emissiveIntensity: 3.0 }),
  );
  beacon.position.y = 190;
  group.add(beacon);

  const signTex = createSignPlaqueTexture(maxAnisotropy, '#0f172a', '#38bdf8', 'BURJ KHALIFA', 'ENTER ATRIUM  ↓');
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 2.0, 0.3),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.45 }),
  );
  plaque.position.set(0, 7.8, 11.1);
  group.add(plaque);

  return { group, localColliders };
}

/**
 * 2. EMPIRE STATE BUILDING (126m Art Deco Skyscraper with Enterable Ground Lobby)
 */
export function createEmpireState(
  emissiveMatsOut: THREE.MeshStandardMaterial[],
  maxAnisotropy: number,
): { group: THREE.Group; localColliders: ColliderBox[] } {
  const group = new THREE.Group();
  const localColliders: ColliderBox[] = [];
  const { map, emissiveMap } = createBuildingFacadeTextures(maxAnisotropy, 'concrete', '#fbbf24');
  map.repeat.set(2, 5);
  emissiveMap.repeat.set(2, 5);

  const facadeMat = new THREE.MeshStandardMaterial({
    map,
    emissiveMap,
    emissive: new THREE.Color(0xfef3c7),
    emissiveIntensity: 0.3,
    roughness: 0.6,
    metalness: 0.2,
  });
  emissiveMatsOut.push(facadeMat);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.75 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.25 });

  // Open Ground Lobby (22m x 18m, open doorway x in [-4..4] at z=+9)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(22, 0.3, 18), stoneMat);
  floor.position.y = 0.15;
  group.add(floor);

  const mural = new THREE.Mesh(new THREE.BoxGeometry(8, 3.5, 0.4), goldMat);
  mural.position.set(0, 3.5, -8.4);
  group.add(mural);

  const backW = new THREE.Mesh(new THREE.BoxGeometry(22, 7.5, 0.8), stoneMat);
  backW.position.set(0, 3.75, -8.6);
  group.add(backW);
  localColliders.push({ minX: -11, maxX: 11, minZ: -9.1, maxZ: -8.2, height: 7.5, tag: 'empire' });

  [-10.6, 10.6].forEach((wx) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.8, 7.5, 18), stoneMat);
    sw.position.set(wx, 3.75, 0);
    group.add(sw);
    localColliders.push({ minX: wx - 0.5, maxX: wx + 0.5, minZ: -9, maxZ: 9, height: 7.5, tag: 'empire' });
  });

  [-7.5, 7.5].forEach((fx) => {
    const fw = new THREE.Mesh(new THREE.BoxGeometry(7, 7.5, 0.8), stoneMat);
    fw.position.set(fx, 3.75, 8.6);
    group.add(fw);
    localColliders.push({ minX: fx - 3.5, maxX: fx + 3.5, minZ: 8.2, maxZ: 9.1, height: 7.5, tag: 'empire' });
  });

  // Art Deco Tiered Shafts (y: 7.5..106m) + Illuminated Mooring Mast & Spire (126m)
  const podium = new THREE.Mesh(new THREE.BoxGeometry(22, 10, 18), facadeMat);
  podium.position.y = 12.5;
  podium.castShadow = true;
  group.add(podium);

  const mid = new THREE.Mesh(new THREE.BoxGeometry(16, 56, 14), facadeMat);
  mid.position.y = 45.5;
  mid.castShadow = true;
  group.add(mid);

  const upper = new THREE.Mesh(new THREE.BoxGeometry(11, 24, 10), facadeMat);
  upper.position.y = 85.5;
  group.add(upper);

  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 4.4, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.4 }),
  );
  crown.position.y = 103.5;
  group.add(crown);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.8, 18, 8), stoneMat);
  spire.position.y = 118;
  group.add(spire);

  const signTex = createSignPlaqueTexture(maxAnisotropy, '#1e293b', '#facc15', 'EMPIRE STATE', 'ENTER LOBBY  ↓');
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(8, 1.9, 0.3),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.45 }),
  );
  plaque.position.set(0, 7.6, 9.1);
  group.add(plaque);

  return { group, localColliders };
}

/**
 * 3. INDIA GATE (32m Sandstone Triumphal Arch — Walk & Drive Directly Through the Arch!)
 */
export function createIndiaGate(maxAnisotropy: number): {
  group: THREE.Group;
  localColliders: ColliderBox[];
} {
  const group = new THREE.Group();
  const localColliders: ColliderBox[] = [];
  const sandstone = new THREE.MeshStandardMaterial({ color: 0xd9a773, roughness: 0.78 });
  const redStone = new THREE.MeshStandardMaterial({ color: 0xa84332, roughness: 0.75 });

  // Ceremonial Stone Base Plinth
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(28, 0.2, 16), sandstone);
  plaza.position.y = 0.1;
  plaza.receiveShadow = true;
  group.add(plaza);

  // Left & Right Massive Arch Piers (leaving 10m wide open archway in the center!)
  [-8.0, 8.0].forEach((px) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(6.2, 22, 8.5), sandstone);
    pier.position.set(px, 11, 0);
    pier.castShadow = true;
    group.add(pier);
    localColliders.push({ minX: px - 3.1, maxX: px + 3.1, minZ: -4.25, maxZ: 4.25, height: 22, tag: 'indiagate' });
  });

  // Upper Entablature & Dome Cornice above the 18m tall archway
  const entablature = new THREE.Mesh(new THREE.BoxGeometry(22.6, 6.5, 9.0), sandstone);
  entablature.position.set(0, 23.2, 0);
  entablature.castShadow = true;
  group.add(entablature);

  const frieze = new THREE.Mesh(new THREE.BoxGeometry(23.2, 1.4, 9.4), redStone);
  frieze.position.set(0, 26.8, 0);
  group.add(frieze);

  const dome = new THREE.Mesh(new THREE.BoxGeometry(10.5, 3.5, 6.2), sandstone);
  dome.position.set(0, 29.2, 0);
  group.add(dome);

  // Amar Jawan Jyoti Eternal Flame Pedestal in front of pier (left edge)
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.45, 1.4, 10),
    new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xf97316, emissiveIntensity: 2.5 }),
  );
  flame.position.set(-13.5, 1.8, 0);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 1.6), redStone);
  plinth.position.set(-13.5, 0.6, 0);
  group.add(plinth, flame);

  const signTex = createSignPlaqueTexture(maxAnisotropy, '#451a03', '#fde68a', 'INDIA GATE', 'DRIVE THROUGH ARCH');
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(9.2, 1.8, 0.3),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.35 }),
  );
  plaque.position.set(0, 23.2, 4.6);
  group.add(plaque);

  return { group, localColliders };
}

/**
 * 4. EIFFEL TOWER (98m Iron Lattice Tower — Walk & Drive Directly Underneath the 4 Legs!)
 */
export function createEiffelTower(): { group: THREE.Group; localColliders: ColliderBox[] } {
  const group = new THREE.Group();
  const localColliders: ColliderBox[] = [];
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x5c4b3c, roughness: 0.55, metalness: 0.6 });
  const deckGold = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.55,
  });

  // 4 Angled Corner Legs rising from [±7, ±7] to 1st Observation Deck (y=18)
  const corners: Array<[number, number]> = [
    [-7, -7],
    [7, -7],
    [-7, 7],
    [7, 7],
  ];
  corners.forEach(([cx, cz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(2.4, 21, 2.4), ironMat);
    leg.position.set(cx * 0.78, 9.5, cz * 0.78);
    leg.lookAt(cx * 0.45, 22, cz * 0.45);
    leg.rotateX(Math.PI / 2);
    leg.castShadow = true;
    group.add(leg);

    // Solid pier collider ONLY at each corner leg so center arch is 100% open to enter!
    localColliders.push({
      minX: cx - 1.3,
      maxX: cx + 1.3,
      minZ: cz - 1.3,
      maxZ: cz + 1.3,
      height: 18,
      tag: 'eiffel-leg',
    });
  });

  // 1st Deck (y=18) & 2nd Deck (y=42) & Tapered Upper Tower (42..90) + Spire (98m)
  const deck1 = new THREE.Mesh(new THREE.BoxGeometry(11.5, 1.4, 11.5), ironMat);
  deck1.position.y = 18.5;
  group.add(deck1);

  const midTower = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 5.2, 24, 4), ironMat);
  midTower.rotation.y = Math.PI / 4;
  midTower.position.y = 31;
  group.add(midTower);

  const deck2 = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.2, 6.6), ironMat);
  deck2.position.y = 43.5;
  group.add(deck2);

  const upperTower = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 2.6, 42, 4), ironMat);
  upperTower.rotation.y = Math.PI / 4;
  upperTower.position.y = 65;
  group.add(upperTower);

  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 10), deckGold);
  beacon.position.y = 92;
  group.add(beacon);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.35, 8, 8), ironMat);
  spire.position.y = 95;
  group.add(spire);

  return { group, localColliders };
}

/**
 * 5. GREAT PYRAMID OF GIZA (54m Golden Sandstone Pyramid with Enterable Illuminated Pharaoh's Chamber!)
 */
export function createGreatPyramid(): { group: THREE.Group; localColliders: ColliderBox[] } {
  const group = new THREE.Group();
  const localColliders: ColliderBox[] = [];
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.88 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.65,
    metalness: 0.85,
    roughness: 0.2,
  });
  const chamberStone = new THREE.MeshStandardMaterial({ color: 0x926b36, roughness: 0.9, side: THREE.DoubleSide });

  // Stepped Outer Pyramid Shell built leaving a 6m-wide, 5.5m-tall open passage on the North (-Z) face leading to a 16x16 inner chamber!
  const layers = 14;
  const baseSize = 62;
  const layerH = 3.5;

  for (let i = 0; i < layers; i++) {
    const s = baseSize * (1 - i / layers);
    const y = i * layerH + layerH / 2;

    if (i < 2) {
      // Hollow bottom 2 tiers so player can walk inside (-10..10, z in [-31..8])!
      const sideW = (s - 18) / 2;
      [-s / 2 + sideW / 2, s / 2 - sideW / 2].forEach((sx) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(sideW, layerH, s), sandMat);
        wing.position.set(sx, y, 0);
        wing.castShadow = true;
        group.add(wing);
      });
      const backBlock = new THREE.Mesh(new THREE.BoxGeometry(18, layerH, s / 2 - 6), sandMat);
      backBlock.position.set(0, y, s / 4 + 3);
      group.add(backBlock);
    } else {
      const tier = new THREE.Mesh(new THREE.BoxGeometry(s, layerH, s), sandMat);
      tier.position.y = y;
      tier.castShadow = true;
      tier.receiveShadow = true;
      group.add(tier);
    }
  }

  // Golden Capstone Pyramidion at apex
  const cap = new THREE.Mesh(new THREE.ConeGeometry(3.4, 5.2, 4), goldMat);
  cap.rotation.y = Math.PI / 4;
  cap.position.y = layers * layerH + 2.4;
  group.add(cap);

  // Illuminated Interior Pharaoh's Chamber & Golden Sarcophagus!
  const chamberFloor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.25, 36), chamberStone);
  chamberFloor.position.set(0, 0.12, -13);
  group.add(chamberFloor);

  const sarcophagus = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.5, 4.4), goldMat);
  sarcophagus.position.set(0, 0.9, -4);
  group.add(sarcophagus);

  const torchMat = new THREE.MeshStandardMaterial({
    color: 0xfb923c,
    emissive: 0xf97316,
    emissiveIntensity: 2.5,
  });
  [
    [-5.5, -18],
    [5.5, -18],
    [-5.5, -6],
    [5.5, -6],
  ].forEach(([tx, tz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.4, 0.7), chamberStone);
    post.position.set(tx, 1.2, tz);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), torchMat);
    flame.position.set(tx, 2.7, tz);
    group.add(post, flame);
  });

  // Wall Colliders around the open chamber & entrance tunnel (x in [-8..8], z in [-32..6] open!)
  localColliders.push(
    { minX: -31, maxX: -8.5, minZ: -31, maxZ: 31, height: 18, tag: 'pyramid-left' },
    { minX: 8.5, maxX: 31, minZ: -31, maxZ: 31, height: 18, tag: 'pyramid-right' },
    { minX: -8.5, maxX: 8.5, minZ: 6.5, maxZ: 31, height: 18, tag: 'pyramid-back' },
    { minX: -1.5, maxX: 1.5, minZ: -6.4, maxZ: -1.6, height: 2.2, tag: 'sarcophagus' },
  );

  return { group, localColliders };
}

/**
 * Giant Roadside / Highway Overhead 3D LED Video Billboard playing live animated "CITY SANDBOX" video.
 */
export function createRoadVideoBillboard(
  videoMat: THREE.MeshBasicMaterial,
  isGantry = false,
): THREE.Group {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.35 });
  const trimGoldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.45,
    metalness: 0.65,
    roughness: 0.28,
  });

  if (isGantry) {
    // Full Overhead Highway Steel Portal + Double-Sided 14m Wide Live LED Screen
    const spanHalf = 13.8;
    [-spanHalf, spanHalf].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.48, 12.2, 10), steelMat);
      col.position.set(px, 6.1, 0);
      col.castShadow = true;
      group.add(col);
    });

    const beam = new THREE.Mesh(new THREE.BoxGeometry(spanHalf * 2 + 1.2, 0.75, 0.85), steelMat);
    beam.position.set(0, 11.8, 0);
    group.add(beam);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(14.8, 6.4, 0.55), steelMat);
    frame.position.set(0, 10.6, 0);
    group.add(frame);

    const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.25, 0.7), trimGoldMat);
    goldTrim.position.set(0, 13.9, 0);
    group.add(goldTrim);

    const screenF = new THREE.Mesh(new THREE.PlaneGeometry(14.0, 5.7), videoMat);
    screenF.position.set(0, 10.6, 0.3);
    const screenB = new THREE.Mesh(new THREE.PlaneGeometry(14.0, 5.7), videoMat);
    screenB.position.set(0, 10.6, -0.3);
    screenB.rotation.y = Math.PI;
    group.add(screenF, screenB);
  } else {
    // Roadside Twin-Column Monumental LED Video Billboard
    [-3.6, 3.6].forEach((px) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 7.2, 10), steelMat);
      leg.position.set(px, 3.6, 0);
      leg.castShadow = true;
      group.add(leg);
    });

    const housing = new THREE.Mesh(new THREE.BoxGeometry(12.6, 6.4, 0.65), steelMat);
    housing.position.set(0, 9.6, 0);
    housing.castShadow = true;
    group.add(housing);

    const topAccent = new THREE.Mesh(new THREE.BoxGeometry(12.9, 0.28, 0.78), trimGoldMat);
    topAccent.position.set(0, 12.9, 0);
    const botAccent = new THREE.Mesh(new THREE.BoxGeometry(12.9, 0.28, 0.78), trimGoldMat);
    botAccent.position.set(0, 6.3, 0);
    group.add(topAccent, botAccent);

    const catwalk = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.16, 1.4), steelMat);
    catwalk.position.set(0, 6.2, 0.75);
    group.add(catwalk);

    const screenFront = new THREE.Mesh(new THREE.PlaneGeometry(11.8, 5.7), videoMat);
    screenFront.position.set(0, 9.6, 0.36);
    const screenBack = new THREE.Mesh(new THREE.PlaneGeometry(11.8, 5.7), videoMat);
    screenBack.position.set(0, 9.6, -0.36);
    screenBack.rotation.y = Math.PI;
    group.add(screenFront, screenBack);
  }

  return group;
}

/**
 * Exterior Panoramic Glass Skyscraper Elevator Shaft + Smooth Illuminated Cabin + Rooftop Sky Bridge.
 * Shaft center is at local (0, 0..height, 0); attaches to the +X side of any skyscraper/landmark.
 */
export function createBuildingGlassLift(
  height: number,
  maxAnisotropy: number,
  buildingTitle: string,
  connectBridgeWidth = 3.6,
  deckFloorY?: number,
): { group: THREE.Group; liftCabin: THREE.Group } {
  const group = new THREE.Group();

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.78, roughness: 0.25 });
  const railGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.4,
  });
  const glassShaftMat = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd,
    roughness: 0.08,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  });

  // 1. Sleek Glass Shaft Enclosure
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(4.0, height + 1.4, 4.0), glassShaftMat);
  shaft.position.set(0, (height + 1.4) / 2, 0);
  group.add(shaft);

  // Corner steel mullions & glowing vertical guide rails
  [
    [-1.95, -1.95],
    [1.95, -1.95],
    [-1.95, 1.95],
    [1.95, 1.95],
  ].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, height + 1.6, 0.18), frameMat);
    col.position.set(cx, (height + 1.6) / 2, cz);
    group.add(col);
  });

  [-1.7, 1.7].forEach((rz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, height, 0.1), railGlowMat);
    rail.position.set(1.85, height / 2, rz);
    group.add(rail);
  });

  const shaftCap = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.55, 4.4), frameMat);
  shaftCap.position.set(0, height + 1.65, 0);
  group.add(shaftCap);

  // Connecting Skybridge Walkway to Tower Rooftop (-X side)
  const topY = deckFloorY ?? height;
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(connectBridgeWidth, 0.36, 4.0), frameMat);
  bridge.position.set(-connectBridgeWidth / 2 - 1.6, topY - 0.18, 0);
  group.add(bridge);

  // Optional Glass Observation Deck Plate at topY for Landmarks (Burj / Empire State)
  if (deckFloorY !== undefined) {
    const obsDeck = new THREE.Mesh(new THREE.BoxGeometry(14, 0.45, 14), frameMat);
    obsDeck.position.set(-connectBridgeWidth - 6.5, deckFloorY - 0.2, 0);
    group.add(obsDeck);

    const obsTrim = new THREE.Mesh(new THREE.BoxGeometry(14.3, 0.18, 14.3), goldMat);
    obsTrim.position.set(-connectBridgeWidth - 6.5, deckFloorY + 0.05, 0);
    group.add(obsTrim);
  }

  // Ground Lobby Canopy & Sign Plaque ("GLASS LIFT [E]")
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.28, 5.2), frameMat);
  canopy.position.set(0, 3.6, 0);
  group.add(canopy);

  const signTex = createSignPlaqueTexture(
    maxAnisotropy,
    '#0f172a',
    '#38bdf8',
    buildingTitle.toUpperCase().slice(0, 18),
    'GLASS LIFT  [E]',
  );
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 1.1, 0.2),
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissive: 0xffffff,
      emissiveMap: signTex,
      emissiveIntensity: 0.55,
    }),
  );
  signMesh.position.set(0, 4.35, 2.2);
  group.add(signMesh);

  // 2. Smooth Panoramic Lift Cabin
  const liftCabin = new THREE.Group();
  liftCabin.position.set(0, 0.25, 0);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.26, 3.4), frameMat);
  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.2, 3.4),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.9 }),
  );
  ceiling.position.y = 2.85;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.14, 3.55), goldMat);
  trim.position.y = 2.72;
  liftCabin.add(floor, ceiling, trim);

  [
    [-1.58, -1.58],
    [1.58, -1.58],
    [-1.58, 1.58],
    [1.58, 1.58],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, 0.12), goldMat);
    post.position.set(px, 1.45, pz);
    liftCabin.add(post);
  });

  group.add(liftCabin);
  return { group, liftCabin };
}

/**
 * Skyscraper / Midtown Building with an Illuminated Elevated Metro Through-Tunnel (y: 7.2..13.2m)
 * carved directly through the structure so Metro trains glide seamlessly inside building tunnels!
 */
export function createTunnelBuildingModel(
  width: number,
  depth: number,
  height: number,
  style: 'glass' | 'concrete' | 'brick',
  accentHex: string,
  emissiveMaterialsOut: THREE.MeshStandardMaterial[],
  maxAnisotropy: number,
  tunnelAxis: 'x' | 'z', // 'x' = metro travels along X (carved along Z offset); 'z' = metro travels along Z (carved along X offset)
  localTunnelOffset: number,
): { group: THREE.Group; localColliders: ColliderBox[] } {
  const group = new THREE.Group();
  const localColliders: ColliderBox[] = [];
  const { map, emissiveMap } = createBuildingFacadeTextures(maxAnisotropy, style, accentHex);

  const repeatY = Math.max(1, Math.round(height / 18));
  map.repeat.set(Math.max(1, Math.round(width / 12)), repeatY);
  emissiveMap.repeat.set(Math.max(1, Math.round(width / 12)), repeatY);

  const facadeMat = new THREE.MeshStandardMaterial({
    map,
    emissiveMap,
    emissive: new THREE.Color(0xfff0d4),
    emissiveIntensity: 0.16,
    roughness: style === 'glass' ? 0.18 : 0.72,
    metalness: style === 'glass' ? 0.65 : 0.12,
  });
  emissiveMaterialsOut.push(facadeMat);

  const trimMat = new THREE.MeshStandardMaterial({
    color: style === 'glass' ? 0x263242 : 0x3b4048,
    roughness: 0.55,
    metalness: 0.45,
  });
  const tunnelWallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  const portalGlowMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.9,
  });

  const tunnelBottomY = 7.2;
  const tunnelTopY = 13.4;
  const tunnelHalfW = 3.1;
  const effectiveH = Math.max(height, 19);

  // 1. Solid Lower Building Podium (0 .. tunnelBottomY)
  const lower = new THREE.Mesh(new THREE.BoxGeometry(width, tunnelBottomY, depth), trimMat);
  lower.position.y = tunnelBottomY / 2;
  lower.castShadow = true;
  lower.receiveShadow = true;
  group.add(lower);
  localColliders.push({
    minX: -width / 2,
    maxX: width / 2,
    minZ: -depth / 2,
    maxZ: depth / 2,
    minY: 0,
    height: tunnelBottomY,
    tag: 'tunnel-bldg-lower',
  });

  // 2. Side Piers Flanking the Open Metro Tunnel (tunnelBottomY .. tunnelTopY)
  const bandH = tunnelTopY - tunnelBottomY;
  const bandMidY = tunnelBottomY + bandH / 2;

  if (tunnelAxis === 'x') {
    const gapMinZ = Math.max(-depth / 2, localTunnelOffset - tunnelHalfW);
    const gapMaxZ = Math.min(depth / 2, localTunnelOffset + tunnelHalfW);

    if (gapMinZ > -depth / 2 + 0.6) {
      const pierLen = gapMinZ - -depth / 2;
      const cz = (-depth / 2 + gapMinZ) / 2;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, bandH, pierLen), facadeMat);
      pier.position.set(0, bandMidY, cz);
      pier.castShadow = true;
      group.add(pier);
      localColliders.push({
        minX: -width / 2,
        maxX: width / 2,
        minZ: -depth / 2,
        maxZ: gapMinZ,
        minY: tunnelBottomY,
        height: tunnelTopY,
        tag: 'tunnel-pier',
      });
    }
    if (gapMaxZ < depth / 2 - 0.6) {
      const pierLen = depth / 2 - gapMaxZ;
      const cz = (gapMaxZ + depth / 2) / 2;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, bandH, pierLen), facadeMat);
      pier.position.set(0, bandMidY, cz);
      pier.castShadow = true;
      group.add(pier);
      localColliders.push({
        minX: -width / 2,
        maxX: width / 2,
        minZ: gapMaxZ,
        maxZ: depth / 2,
        minY: tunnelBottomY,
        height: tunnelTopY,
        tag: 'tunnel-pier',
      });
    }

    // Illuminated Metro Tunnel Interior Ceiling, Side Liners & Glowing Cyan Entry/Exit Arch Frames
    const roofPlate = new THREE.Mesh(new THREE.BoxGeometry(width + 0.6, 0.45, tunnelHalfW * 2 + 0.8), tunnelWallMat);
    roofPlate.position.set(0, tunnelTopY - 0.2, localTunnelOffset);
    group.add(roofPlate);

    [-width / 2, width / 2].forEach((px) => {
      const archTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.45, tunnelHalfW * 2 + 1.2), portalGlowMat);
      archTop.position.set(px, tunnelTopY - 0.1, localTunnelOffset);
      group.add(archTop);
      [-tunnelHalfW - 0.25, tunnelHalfW + 0.25].forEach((pz) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.42, bandH, 0.42), portalGlowMat);
        post.position.set(px, bandMidY, localTunnelOffset + pz);
        group.add(post);
      });
    });
  } else {
    const gapMinX = Math.max(-width / 2, localTunnelOffset - tunnelHalfW);
    const gapMaxX = Math.min(width / 2, localTunnelOffset + tunnelHalfW);

    if (gapMinX > -width / 2 + 0.6) {
      const pierW = gapMinX - -width / 2;
      const cx = (-width / 2 + gapMinX) / 2;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(pierW, bandH, depth * 0.94), facadeMat);
      pier.position.set(cx, bandMidY, 0);
      pier.castShadow = true;
      group.add(pier);
      localColliders.push({
        minX: -width / 2,
        maxX: gapMinX,
        minZ: -depth / 2,
        maxZ: depth / 2,
        minY: tunnelBottomY,
        height: tunnelTopY,
        tag: 'tunnel-pier',
      });
    }
    if (gapMaxX < width / 2 - 0.6) {
      const pierW = width / 2 - gapMaxX;
      const cx = (gapMaxX + width / 2) / 2;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(pierW, bandH, depth * 0.94), facadeMat);
      pier.position.set(cx, bandMidY, 0);
      pier.castShadow = true;
      group.add(pier);
      localColliders.push({
        minX: gapMaxX,
        maxX: width / 2,
        minZ: -depth / 2,
        maxZ: depth / 2,
        minY: tunnelBottomY,
        height: tunnelTopY,
        tag: 'tunnel-pier',
      });
    }

    const roofPlate = new THREE.Mesh(new THREE.BoxGeometry(tunnelHalfW * 2 + 0.8, 0.45, depth + 0.6), tunnelWallMat);
    roofPlate.position.set(localTunnelOffset, tunnelTopY - 0.2, 0);
    group.add(roofPlate);

    [-depth / 2, depth / 2].forEach((pz) => {
      const archTop = new THREE.Mesh(new THREE.BoxGeometry(tunnelHalfW * 2 + 1.2, 0.45, 0.42), portalGlowMat);
      archTop.position.set(localTunnelOffset, tunnelTopY - 0.1, pz);
      group.add(archTop);
      [-tunnelHalfW - 0.25, tunnelHalfW + 0.25].forEach((px) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.42, bandH, 0.42), portalGlowMat);
        post.position.set(localTunnelOffset + px, bandMidY, pz);
        group.add(post);
      });
    });
  }

  // 3. Upper Skyscraper Tower Above Tunnel (tunnelTopY .. effectiveH)
  const upperH = effectiveH - tunnelTopY;
  const upper = new THREE.Mesh(new THREE.BoxGeometry(width * 0.92, upperH, depth * 0.92), facadeMat);
  upper.position.y = tunnelTopY + upperH / 2;
  upper.castShadow = true;
  upper.receiveShadow = true;
  group.add(upper);

  const parapet = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 0.65, depth * 0.96), trimMat);
  parapet.position.y = effectiveH + 0.3;
  group.add(parapet);

  localColliders.push({
    minX: -width / 2,
    maxX: width / 2,
    minZ: -depth / 2,
    maxZ: depth / 2,
    minY: tunnelTopY,
    height: effectiveH,
    tag: 'tunnel-bldg-upper',
  });

  return { group, localColliders };
}

/**
 * GRAND NATIONAL BANK ($20 BILLION RESERVE) — Neoclassical Marble Bank with Open Lobby,
 * Teller Counters, Rotating Titanium Vault Door & $20B Gold/Cash Pallets!
 */
export function createGrandNationalBank(maxAnisotropy: number): {
  group: THREE.Group;
  vaultDoorPivot: THREE.Group;
  cashPalletsGroup: THREE.Group;
  alarmBeaconMat: THREE.MeshStandardMaterial;
  localColliders: ColliderBox[];
} {
  const group = new THREE.Group();
  const localColliders: ColliderBox[] = [];

  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.35, metalness: 0.1 });
  const darkMarbleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.28, metalness: 0.25 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2 });
  const cashGreenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 });
  const vaultSteelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.88, roughness: 0.22 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.08,
    transparent: true,
    opacity: 0.4,
  });

  // Marble Floor Plinth (42m wide x 28m deep, main entrance faces -Z toward z=90 Grand Avenue!)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(44, 0.36, 30), marbleMat);
  plinth.position.y = 0.18;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Back Vault Enclosure Walls & Side Walls (leaving wide open front lobby x in [-10..10] facing -Z!)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(42, 12, 1.0), marbleMat);
  backWall.position.set(0, 6, 13.5);
  backWall.castShadow = true;
  group.add(backWall);
  localColliders.push({ minX: -21, maxX: 21, minZ: 12.8, maxZ: 14.2, height: 12, tag: 'bank-wall' });

  [-20.5, 20.5].forEach((wx) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(1.0, 12, 28), marbleMat);
    sw.position.set(wx, 6, 0);
    sw.castShadow = true;
    group.add(sw);
    localColliders.push({ minX: wx - 0.6, maxX: wx + 0.6, minZ: -14, maxZ: 14, height: 12, tag: 'bank-wall' });
  });

  // Front Portico Side Walls (x in [-10..10] wide open!) + 6 Classical Fluted Columns
  [-15.2, 15.2].forEach((fx) => {
    const fw = new THREE.Mesh(new THREE.BoxGeometry(10.5, 12, 1.0), marbleMat);
    fw.position.set(fx, 6, -13.5);
    group.add(fw);
    localColliders.push({ minX: fx - 5.3, maxX: fx + 5.3, minZ: -14.2, maxZ: -12.8, height: 12, tag: 'bank-wall' });
  });

  [-14, -9, -4.5, 4.5, 9, 14].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 11.2, 14), marbleMat);
    col.position.set(cx, 5.8, -14.8);
    col.castShadow = true;
    group.add(col);
  });

  // Grand Pediment Roof & Gold Dome Crown
  const roof = new THREE.Mesh(new THREE.BoxGeometry(44, 1.6, 31), marbleMat);
  roof.position.set(0, 12.6, 0);
  roof.castShadow = true;
  group.add(roof);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(7.2, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    goldMat,
  );
  dome.position.set(0, 13.4, 2);
  group.add(dome);

  // Illuminated Front Marquee Sign: GRAND NATIONAL BANK · $20 BILLION
  const bankSignTex = createSignPlaqueTexture(
    maxAnisotropy,
    '#022c22',
    '#fde047',
    'GRAND NATIONAL BANK',
    '$20 BILLION RESERVE · HEIST [E]',
  );
  const bankSign = new THREE.Mesh(
    new THREE.BoxGeometry(16, 2.8, 0.36),
    new THREE.MeshStandardMaterial({ map: bankSignTex, emissive: 0xffffff, emissiveMap: bankSignTex, emissiveIntensity: 0.55 }),
  );
  bankSign.position.set(0, 10.6, -15.2);
  bankSign.rotation.y = Math.PI;
  group.add(bankSign);

  // Alarm Strobe Light above entrance & vault
  const alarmBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 0.25,
  });
  const alarmLamp = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), alarmBeaconMat);
  alarmLamp.position.set(0, 8.8, -14.8);
  group.add(alarmLamp);

  // Interior Teller Counters & Bulletproof Glass
  [-11, 11].forEach((tx) => {
    const desk = new THREE.Mesh(new THREE.BoxGeometry(10, 1.25, 1.6), darkMarbleMat);
    desk.position.set(tx, 0.85, -3);
    const screen = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.8, 0.14), glassMat);
    screen.position.set(tx, 2.3, -3);
    group.add(desk, screen);
    localColliders.push({ minX: tx - 5, maxX: tx + 5, minZ: -3.9, maxZ: -2.1, height: 3.2, tag: 'bank-desk' });
  });

  // Interior Vault Bulkhead Walls (leaving center 5.4m doorway at x in [-2.7..2.7], z = +6.2)
  [-11.5, 11.5].forEach((vx) => {
    const vw = new THREE.Mesh(new THREE.BoxGeometry(17.5, 8.5, 1.2), darkMarbleMat);
    vw.position.set(vx, 4.4, 6.2);
    group.add(vw);
    localColliders.push({ minX: vx - 8.75, maxX: vx + 8.75, minZ: 5.5, maxZ: 6.9, height: 8.5, tag: 'bank-vault-wall' });
  });
  const vaultHeader = new THREE.Mesh(new THREE.BoxGeometry(6.2, 4.0, 1.2), darkMarbleMat);
  vaultHeader.position.set(0, 6.8, 6.2);
  group.add(vaultHeader);

  // Rotating Heavy Circular Titanium Vault Door (pivots at x=-2.7, z=6.2)
  const vaultDoorPivot = new THREE.Group();
  vaultDoorPivot.position.set(-2.7, 2.5, 6.2);
  const doorSlab = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.6, 0.55), vaultSteelMat);
  doorSlab.position.set(2.6, 0, 0);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.12, 10, 20), goldMat);
  wheel.position.set(2.6, 0, -0.35);
  vaultDoorPivot.add(doorSlab, wheel);
  group.add(vaultDoorPivot);

  // $20 Billion Gold Bullion & Cash Stack Pallets inside Vault (z = 9..12)
  const cashPalletsGroup = new THREE.Group();
  for (let row = 0; row < 2; row++) {
    for (let col = -2; col <= 2; col++) {
      const px = col * 2.2;
      const pz = 9.2 + row * 2.4;
      const cash = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.15, 1.5), cashGreenMat);
      cash.position.set(px, 0.78, pz);
      cashPalletsGroup.add(cash);

      const goldBar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 0.8), goldMat);
      goldBar.position.set(px, 1.58, pz);
      cashPalletsGroup.add(goldBar);
    }
  }
  group.add(cashPalletsGroup);

  return { group, vaultDoorPivot, cashPalletsGroup, alarmBeaconMat, localColliders };
}

/**
 * Walk-up Roadside Food Shop / Health Bar Diner ("Khana Khakar Health Bar")
 */
export function createFoodDiner(name: string, maxAnisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
  const bunMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.65 });
  const pattyMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 });

  const kiosk = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.8, 4.4), bodyMat);
  kiosk.position.y = 1.9;
  kiosk.castShadow = true;
  group.add(kiosk);

  const band = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.65, 4.6), redMat);
  band.position.y = 3.55;
  group.add(band);

  const awning = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.25, 2.2), redMat);
  awning.position.set(0, 2.75, 2.8);
  awning.rotation.x = 0.22;
  group.add(awning);

  const counter = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.05, 0.9), woodMat);
  counter.position.set(0, 0.55, 2.3);
  group.add(counter);

  // Giant Roof Burger Sculpture
  const botBun = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.35, 14), bunMat);
  botBun.position.y = 4.25;
  const patty = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.28, 14), pattyMat);
  patty.position.y = 4.55;
  const topBun = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    bunMat,
  );
  topBun.position.y = 4.7;
  group.add(botBun, patty, topBun);

  const signTex = createSignPlaqueTexture(
    maxAnisotropy,
    '#7f1d1d',
    '#fde047',
    name.toUpperCase().slice(0, 18),
    'EAT MEAL +100 HP [E]',
  );
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(6.0, 1.35, 0.2),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.55 }),
  );
  sign.position.set(0, 3.3, 2.4);
  group.add(sign);

  return group;
}

/**
 * Fortified Military Base ("Area-51 Fort Sandbox") with Perimeter Walls, Open East Gate,
 * Watchtowers, Jet Hangars, Helipad & Spinning Radar Dome!
 */
export function createMilitaryBaseStructures(
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number },
  maxAnisotropy: number,
): { group: THREE.Group; radarDish: THREE.Group; colliders: ColliderBox[] } {
  const group = new THREE.Group();
  const colliders: ColliderBox[] = [];

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
  const camoMat = new THREE.MeshStandardMaterial({ color: 0x3f4d3b, roughness: 0.72, metalness: 0.2 });
  const hangarMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55, metalness: 0.45, side: THREE.DoubleSide });
  const tarmacMat = new THREE.MeshStandardMaterial({ color: 0x272c35, roughness: 0.9 });
  const hazardYellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });

  const w = bounds.maxX - bounds.minX;
  const d = bounds.maxZ - bounds.minZ;
  const cx = (bounds.minX + bounds.maxX) / 2;
  const cz = (bounds.minZ + bounds.maxZ) / 2;

  // Tarmac Base Pad
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(w + 8, d + 8), tarmacMat);
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(cx, 0.03, cz);
  apron.receiveShadow = true;
  group.add(apron);

  // Perimeter Concrete Walls (with 24m Wide Open Main Gate on East Wall centered at z = 345)
  const northWall = new THREE.Mesh(new THREE.BoxGeometry(w, 4.6, 1.4), wallMat);
  northWall.position.set(cx, 2.3, bounds.minZ);
  group.add(northWall);
  colliders.push({ minX: bounds.minX, maxX: bounds.maxX, minZ: bounds.minZ - 0.8, maxZ: bounds.minZ + 0.8, height: 4.8, tag: 'mil-wall' });

  const southWall = new THREE.Mesh(new THREE.BoxGeometry(w, 4.6, 1.4), wallMat);
  southWall.position.set(cx, 2.3, bounds.maxZ);
  group.add(southWall);
  colliders.push({ minX: bounds.minX, maxX: bounds.maxX, minZ: bounds.maxZ - 0.8, maxZ: bounds.maxZ + 0.8, height: 4.8, tag: 'mil-wall' });

  const westWall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.6, d), wallMat);
  westWall.position.set(bounds.minX, 2.3, cz);
  group.add(westWall);
  colliders.push({ minX: bounds.minX - 0.8, maxX: bounds.minX + 0.8, minZ: bounds.minZ, maxZ: bounds.maxZ, height: 4.8, tag: 'mil-wall' });

  // East Wall split cleanly around Main Gate (z in [333..357] open!)
  const gateMinZ = 333;
  const gateMaxZ = 357;
  const eTopLen = gateMinZ - bounds.minZ;
  const eBotLen = bounds.maxZ - gateMaxZ;

  const eastWallN = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.6, eTopLen), wallMat);
  eastWallN.position.set(bounds.maxX, 2.3, bounds.minZ + eTopLen / 2);
  group.add(eastWallN);
  colliders.push({ minX: bounds.maxX - 0.8, maxX: bounds.maxX + 0.8, minZ: bounds.minZ, maxZ: gateMinZ, height: 4.8, tag: 'mil-wall' });

  const eastWallS = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.6, eBotLen), wallMat);
  eastWallS.position.set(bounds.maxX, 2.3, gateMaxZ + eBotLen / 2);
  group.add(eastWallS);
  colliders.push({ minX: bounds.maxX - 0.8, maxX: bounds.maxX + 0.8, minZ: gateMaxZ, maxZ: bounds.maxZ, height: 4.8, tag: 'mil-wall' });

  // Main Gate Archway Sign: RESTRICTED MILITARY BASE
  const gateBeam = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 26), camoMat);
  gateBeam.position.set(bounds.maxX, 7.6, 345);
  group.add(gateBeam);

  [-12.5, 12.5].forEach((dz) => {
    const gPillar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 8.0, 2.0), camoMat);
    gPillar.position.set(bounds.maxX, 4.0, 345 + dz);
    group.add(gPillar);
  });

  const milSignTex = createSignPlaqueTexture(
    maxAnisotropy,
    '#7f1d1d',
    '#fde047',
    'FORT SANDBOX BASE',
    'RESTRICTED · LETHAL FORCE',
  );
  const gateSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 2.6, 16),
    new THREE.MeshStandardMaterial({ map: milSignTex, emissive: 0xffffff, emissiveMap: milSignTex, emissiveIntensity: 0.55 }),
  );
  gateSign.position.set(bounds.maxX + 1.0, 7.8, 345);
  gateSign.rotation.y = Math.PI / 2;
  group.add(gateSign);

  // 4 Guard Watchtowers at corners
  [
    [bounds.minX + 8, bounds.minZ + 8],
    [bounds.maxX - 8, bounds.minZ + 8],
    [bounds.minX + 8, bounds.maxZ - 8],
    [bounds.maxX - 8, bounds.maxZ - 8],
  ].forEach(([tx, tz]) => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(4.2, 11.5, 4.2), camoMat);
    tower.position.set(tx, 5.75, tz);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.5, 5.2), wallMat);
    roof.position.set(tx, 12.2, tz);
    group.add(tower, roof);
    colliders.push({ minX: tx - 2.3, maxX: tx + 2.3, minZ: tz - 2.3, maxZ: tz + 2.3, height: 12, tag: 'mil-tower' });
  });

  // 2 Military Fighter Jet Hangars on West Side of Base
  [318, 385].forEach((hz) => {
    const hangar = new THREE.Mesh(
      new THREE.CylinderGeometry(13, 13, 28, 16, 1, false, 0, Math.PI),
      hangarMat,
    );
    hangar.rotation.z = Math.PI / 2;
    hangar.position.set(bounds.minX + 26, 0, hz);
    group.add(hangar);
    colliders.push({
      minX: bounds.minX + 12,
      maxX: bounds.minX + 40,
      minZ: hz - 13,
      maxZ: hz + 13,
      height: 13,
      tag: 'mil-hangar',
    });
  });

  // Command Bunker + Rotating Radar Dish
  const bunker = new THREE.Mesh(new THREE.BoxGeometry(22, 6.5, 16), camoMat);
  bunker.position.set(bounds.minX + 74, 3.25, bounds.minZ + 20);
  bunker.castShadow = true;
  group.add(bunker);
  colliders.push({
    minX: bounds.minX + 63,
    maxX: bounds.minX + 85,
    minZ: bounds.minZ + 12,
    maxZ: bounds.minZ + 28,
    height: 6.5,
    tag: 'mil-bunker',
  });

  const radarDish = new THREE.Group();
  radarDish.position.set(bounds.minX + 74, 8.2, bounds.minZ + 20);
  const dishBar = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.8, 0.6), hazardYellow);
  radarDish.add(dishBar);
  group.add(radarDish);

  // Military Helipad Marking
  const hRing = new THREE.Mesh(new THREE.RingGeometry(6.8, 7.6, 24), hazardYellow);
  hRing.rotation.x = -Math.PI / 2;
  hRing.position.set(bounds.maxX - 38, 0.06, bounds.maxZ - 32);
  group.add(hRing);

  return { group, radarDish, colliders };
}

export interface MilitaryTankRig {
  id: string;
  name: string;
  root: THREE.Group;
  turretGroup: THREE.Group;
  muzzlePoint: THREE.Object3D;
  wheels: THREE.Mesh[];
}

/**
 * Drivable Heavy Armored Battle Tank with Rotating Turret & 120mm Cannon.
 */
export function createMilitaryTankRig(
  id: string,
  name: string,
  contactShadowTex: THREE.Texture,
): MilitaryTankRig {
  const root = new THREE.Group();
  const oliveMat = new THREE.MeshStandardMaterial({ color: 0x3f4d3b, roughness: 0.62, metalness: 0.35 });
  const darkArmor = new THREE.MeshStandardMaterial({ color: 0x1e251c, roughness: 0.72, metalness: 0.45 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.75 });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 7.2),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, depthWrite: false, opacity: 0.66 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  // Armored Hull
  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.05, 5.9), oliveMat);
  hull.position.set(0, 0.95, 0);
  hull.castShadow = true;
  root.add(hull);

  // Sloped Front Glacis
  const glacis = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.6, 1.5), oliveMat);
  glacis.position.set(0, 1.05, -2.85);
  glacis.rotation.x = 0.45;
  root.add(glacis);

  // Track Sponsons & 10 Rotating Road Wheels
  const wheels: THREE.Mesh[] = [];
  const wGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.56, 12);
  wGeo.rotateZ(Math.PI / 2);
  [-1.55, 1.55].forEach((tx) => {
    const track = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.85, 6.2), darkArmor);
    track.position.set(tx, 0.52, 0);
    track.castShadow = true;
    root.add(track);
    for (let wz = -2.3; wz <= 2.31; wz += 1.15) {
      const w = new THREE.Mesh(wGeo, metalMat);
      w.position.set(tx, 0.44, wz);
      root.add(w);
      wheels.push(w);
    }
  });

  // Rotating 360° Turret + Long 120mm Cannon
  const turretGroup = new THREE.Group();
  turretGroup.position.set(0, 1.55, 0.15);

  const turretBody = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.92, 3.15), oliveMat);
  turretBody.position.y = 0.46;
  turretBody.castShadow = true;
  turretGroup.add(turretBody);

  const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 0.24, 12), darkArmor);
  hatch.position.set(0.45, 1.02, 0.4);
  turretGroup.add(hatch);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 4.4, 12), darkArmor);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.5, -3.2);
  barrel.castShadow = true;
  turretGroup.add(barrel);

  const muzzleBrake = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.45), metalMat);
  muzzleBrake.position.set(0, 0.5, -5.35);
  turretGroup.add(muzzleBrake);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.5, -5.75);
  turretGroup.add(muzzlePoint);

  root.add(turretGroup);

  return { id, name, root, turretGroup, muzzlePoint, wheels };
}

export interface FighterJetRig {
  id: string;
  name: string;
  root: THREE.Group;
  bodyGroup: THREE.Group;
  afterburners: THREE.Mesh[];
  muzzleLeft: THREE.Object3D;
  muzzleRight: THREE.Object3D;
}

/**
 * Flyable Supersonic Military Fighter Jet (F-22 / Sukhoi Delta Silhouette + Afterburners).
 */
export function createFighterJetRig(
  id: string,
  name: string,
  isSoftwareGl: boolean,
): FighterJetRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const stealthMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.65 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.78 });
  const canopyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    metalness: 0.4,
    roughness: 0.1,
    clearcoat: 1.0,
    transparent: true,
    opacity: isSoftwareGl ? 0.85 : 0.75,
  });
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 });

  // Fuselage
  const fuselage = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.95, 11.2), stealthMat);
  fuselage.position.set(0, 1.35, 0);
  fuselage.castShadow = true;
  bodyGroup.add(fuselage);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.92, 4.2, 10), stealthMat);
  nose.rotation.x = -Math.PI / 2;
  nose.position.set(0, 1.32, -7.6);
  bodyGroup.add(nose);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.72, 3.2), canopyMat);
  canopy.position.set(0, 2.05, -3.4);
  bodyGroup.add(canopy);

  // Swept Delta Main Wings + Twin Angled Tail Fins
  const mainWing = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.16, 4.4), stealthMat);
  mainWing.position.set(0, 1.25, 1.2);
  mainWing.castShadow = true;
  bodyGroup.add(mainWing);

  const hTail = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 2.0), stealthMat);
  hTail.position.set(0, 1.3, 4.9);
  bodyGroup.add(hTail);

  [-1.1, 1.1].forEach((tx) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, 2.2), darkMetal);
    fin.position.set(tx, 2.5, 4.6);
    fin.rotation.z = tx < 0 ? 0.25 : -0.25;
    bodyGroup.add(fin);
  });

  // Twin Jet Nozzles & Afterburner Flames
  const afterburners: THREE.Mesh[] = [];
  [-0.55, 0.55].forEach((ex) => {
    const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 1.2, 10), darkMetal);
    noz.rotation.x = Math.PI / 2;
    noz.position.set(ex, 1.32, 5.8);
    bodyGroup.add(noz);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.3, 2.4, 10), flameMat);
    flame.rotation.x = Math.PI / 2;
    flame.position.set(ex, 1.32, 7.5);
    flame.visible = false;
    bodyGroup.add(flame);
    afterburners.push(flame);
  });

  // Tricycle Landing Gear Skids
  [
    [0, -4.6],
    [-1.4, 1.5],
    [1.4, 1.5],
  ].forEach(([gx, gz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 8), darkMetal);
    leg.position.set(gx, 0.45, gz);
    bodyGroup.add(leg);
  });

  const muzzleLeft = new THREE.Object3D();
  muzzleLeft.position.set(-2.6, 1.1, -3.5);
  const muzzleRight = new THREE.Object3D();
  muzzleRight.position.set(2.6, 1.1, -3.5);
  bodyGroup.add(muzzleLeft, muzzleRight);

  return { id, name, root, bodyGroup, afterburners, muzzleLeft, muzzleRight };
}

export interface HumanoidAgentRig {
  root: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
}

/**
 * Lightweight Articulated NPC Builder for Walking Civilians, Police Officers, Bank Security & Military Soldiers.
 */
export function createHumanoidAgentRig(
  role: 'civilian' | 'police' | 'security' | 'military',
  coatHex = 0x3b82f6,
): HumanoidAgentRig {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdca583, roughness: 0.6 });

  const bodyColor =
    role === 'police'
      ? 0x1d4ed8
      : role === 'security'
        ? 0x111827
        : role === 'military'
          ? 0x3f4d3b
          : coatHex;
  const pantsColor =
    role === 'police'
      ? 0x0f172a
      : role === 'military'
        ? 0x364232
        : 0x1e293b;

  const torsoMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.58 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.78 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.45 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.75 });

  // Tapered Chest Torso + Belt
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.16, 0.64, 10), torsoMat);
  torso.position.y = 1.16;
  torso.scale.set(1.2, 1, 0.76);
  torso.castShadow = true;
  root.add(torso);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 10), bootMat);
  belt.position.y = 0.85;
  belt.scale.set(1.2, 1, 0.78);
  root.add(belt);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.1, 8), skinMat);
  neck.position.y = 1.5;
  root.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), skinMat);
  head.position.y = 1.66;
  head.scale.set(0.92, 1.08, 0.96);
  root.add(head);

  if (role === 'police') {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.1, 10),
      new THREE.MeshStandardMaterial({ color: 0x0f172a }),
    );
    cap.position.y = 1.78;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.12), bootMat);
    visor.position.set(0, 1.73, -0.14);
    root.add(cap, visor);
  } else if (role === 'military') {
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.165, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x364232 }),
    );
    helmet.position.y = 1.67;
    root.add(helmet);
  } else if (role === 'security') {
    const shades = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.05, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x090d14 }),
    );
    shades.position.set(0, 1.68, -0.125);
    root.add(shades);
  } else {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.138, 10, 8), hairMat);
    hair.position.set(0, 1.71, 0.01);
    hair.scale.set(0.95, 0.65, 1.0);
    root.add(hair);
  }

  const legGeo = new THREE.CylinderGeometry(0.078, 0.062, 0.72, 8);
  legGeo.translate(0, -0.36, 0);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.11, 0.82, 0);
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.11, 0.82, 0);

  const shoeGeo = new THREE.BoxGeometry(0.11, 0.09, 0.21);
  const leftShoe = new THREE.Mesh(shoeGeo, bootMat);
  leftShoe.position.set(0, -0.76, -0.04);
  leftLeg.add(leftShoe);
  const rightShoe = new THREE.Mesh(shoeGeo, bootMat);
  rightShoe.position.set(0, -0.76, -0.04);
  rightLeg.add(rightShoe);
  root.add(leftLeg, rightLeg);

  const armGeo = new THREE.CylinderGeometry(0.058, 0.048, 0.54, 8);
  armGeo.translate(0, -0.25, 0);
  const leftArm = new THREE.Mesh(armGeo, torsoMat);
  leftArm.position.set(-0.27, 1.44, 0);
  const rightArm = new THREE.Mesh(armGeo, torsoMat);
  rightArm.position.set(0.27, 1.44, 0);

  const handGeo = new THREE.SphereGeometry(0.044, 6, 6);
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.y = -0.53;
  leftArm.add(lHand);
  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.y = -0.53;
  rightArm.add(rHand);
  root.add(leftArm, rightArm);

  if (role !== 'civilian') {
    const gun = new THREE.Mesh(
      new THREE.BoxGeometry(0.075, 0.095, 0.5),
      new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.7 }),
    );
    gun.position.set(0, -0.48, -0.24);
    rightArm.add(gun);
  }

  return { root, leftLeg, rightLeg, leftArm, rightArm };
}

export interface PoliceCarRig {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  redBarMat: THREE.MeshStandardMaterial;
  blueBarMat: THREE.MeshStandardMaterial;
}

/**
 * Flashing Police Interceptor Cruiser.
 */
export function createPoliceCarRig(contactShadowTex: THREE.Texture): PoliceCarRig {
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.5 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.35 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.1 });
  const redBarMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.4 });
  const blueBarMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.4 });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.9, 5.1),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, depthWrite: false, opacity: 0.55 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  const frontBack = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.56, 4.3), blackMat);
  frontBack.position.y = 0.62;
  frontBack.castShadow = true;
  group.add(frontBack);

  const doors = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.54, 1.85), whiteMat);
  doors.position.y = 0.63;
  group.add(doors);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.52, 2.0), glassMat);
  cabin.position.set(0, 1.12, 0.1);
  group.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.08, 1.45), whiteMat);
  roof.position.set(0, 1.4, 0.1);
  group.add(roof);

  const redLight = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.26), redBarMat);
  redLight.position.set(-0.3, 1.5, 0.1);
  const blueLight = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.26), blueBarMat);
  blueLight.position.set(0.3, 1.5, 0.1);
  group.add(redLight, blueLight);

  const wGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 12);
  wGeo.rotateZ(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  [
    [-0.94, -1.32],
    [0.94, -1.32],
    [-0.94, 1.32],
    [0.94, 1.32],
  ].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(wGeo, wheelMat);
    w.position.set(wx, 0.36, wz);
    group.add(w);
    wheels.push(w);
  });

  return { group, wheels, redBarMat, blueBarMat };
}

/**
 * Highway Speed Limit / Radar / Pedestrian Zebra Crossing Rule Sign Post.
 */
export function createTrafficRuleSignPost(
  variant: 'speed120' | 'speed60' | 'zebra' | 'radar' | 'yield',
  maxAnisotropy: number,
): THREE.Group {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.35 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.8, 8), poleMat);
  pole.position.y = 1.9;
  g.add(pole);

  const tex = createTrafficRuleSignTexture(maxAnisotropy, variant);
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 1.45, 0.08),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.38, metalness: 0.15 }),
  );
  board.position.y = 3.55;
  g.add(board);

  if (variant === 'zebra') {
    const amberBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 1.8 }),
    );
    amberBeacon.position.y = 4.45;
    g.add(amberBeacon);
  } else if (variant === 'radar') {
    const camBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.35, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6 }),
    );
    camBox.position.y = 4.55;
    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.08, 10),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.6 }),
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 4.55, 0.29);
    g.add(camBox, lens);
  }

  return g;
}

/**
 * AMERICAN GOLDEN GATE OCEAN BRIDGE + TRAIN DECK (z = 0, x = 445..1140, deck y = 22.0m)
 * Twin 80m Art-Deco International Orange towers, sweeping catenary suspension cables,
 * vertical suspender rods, 4-lane highway deck, dual Ocean Rail tracks, & concrete approach ramps!
 */
export function createGoldenGateBridge(
  rampWestX: number,
  minX: number,
  maxX: number,
  rampEastX: number,
  deckY: number,
  getHeightFn: (x: number, z: number) => number | null,
): THREE.Group {
  const g = new THREE.Group();

  const ggRedMat = new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.38, metalness: 0.42 });
  const ggDarkRedMat = new THREE.MeshStandardMaterial({ color: 0x922b21, roughness: 0.45, metalness: 0.48 });
  const pierMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x1e242d, roughness: 0.86 });
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const whiteLineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.25 });
  const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.9 });
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 2.0 });

  const spanLen = maxX - minX;
  const centerX = (minX + maxX) / 2;

  // Main Flat Elevated Bridge Deck (x = 445..1140, width 27.6m: 4 road lanes + 2 outer Ocean Train tracks!)
  const mainDeck = new THREE.Mesh(new THREE.BoxGeometry(spanLen, 1.35, 27.6), asphaltMat);
  mainDeck.position.set(centerX, deckY - 0.68, 0);
  mainDeck.receiveShadow = true;
  mainDeck.castShadow = true;
  g.add(mainDeck);

  // Orange Steel Side Trusses & Guardrails along full suspension span
  [-13.65, -8.2, 8.2, 13.65].forEach((rz, idx) => {
    const isOuter = idx === 0 || idx === 3;
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(spanLen, isOuter ? 1.55 : 0.65, isOuter ? 0.48 : 0.32),
      isOuter ? ggRedMat : pierMat,
    );
    rail.position.set(centerX, deckY + (isOuter ? 0.65 : 0.32), rz);
    g.add(rail);
  });

  // Highway Double Yellow Center Divider & Dashed White Lane Lines
  [-0.22, 0.22].forEach((cz) => {
    const cLine = new THREE.Mesh(new THREE.PlaneGeometry(spanLen, 0.2), stripeMat);
    cLine.rotation.x = -Math.PI / 2;
    cLine.position.set(centerX, deckY + 0.03, cz);
    g.add(cLine);
  });
  for (let lx = minX + 8; lx < maxX - 8; lx += 16) {
    [-4.1, 4.1].forEach((lz) => {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 0.22), whiteLineMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(lx, deckY + 0.03, lz);
      g.add(dash);
    });
  }

  // Dual Ocean Express Train Steel Rails on North (z=-10.8) & South (z=+10.8) Sides of Golden Gate Bridge!
  [-10.8, 10.8].forEach((rz) => {
    const ballast = new THREE.Mesh(new THREE.BoxGeometry(spanLen, 0.14, 3.4), sleeperMat);
    ballast.position.set(centerX, deckY + 0.07, rz);
    g.add(ballast);
    [-0.9, 0.9].forEach((offset) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(spanLen, 0.18, 0.14), steelMat);
      rail.position.set(centerX, deckY + 0.22, rz + offset);
      g.add(rail);
    });
  });

  // West (305..445) & East (1140..1255) Smooth Approach Ramps
  const buildRamp = (xA: number, xB: number, segs: number) => {
    const step = (xB - xA) / segs;
    for (let i = 0; i < segs; i++) {
      const x0 = xA + i * step;
      const x1 = x0 + step;
      const xm = (x0 + x1) / 2;
      const h0 = getHeightFn(x0, 0) ?? 0.08;
      const h1 = getHeightFn(x1, 0) ?? 0.08;
      const hm = (h0 + h1) / 2;
      const slope = Math.atan2(h1 - h0, step);
      const segLen = Math.hypot(step, h1 - h0) + 0.35;

      const slab = new THREE.Mesh(new THREE.BoxGeometry(segLen, 1.25, 27.6), asphaltMat);
      slab.position.set(xm, hm - 0.62, 0);
      slab.rotation.z = slope;
      slab.receiveShadow = true;
      g.add(slab);

      [-13.6, 13.6].forEach((gz) => {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(segLen, 1.15, 0.45), ggRedMat);
        wall.position.set(xm, hm + 0.55, gz);
        wall.rotation.z = slope;
        g.add(wall);
      });

      if (hm > 3.2 && i % 3 === 0) {
        [-10, 10].forEach((pz) => {
          const pH = hm + 12;
          const col = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, pH, 10), pierMat);
          col.position.set(xm, hm - pH / 2 - 0.5, pz);
          g.add(col);
        });
      }
    }
  };
  buildRamp(rampWestX, minX, 20);
  buildRamp(maxX, rampEastX, 18);

  // Twin Iconic Art-Deco Golden Gate Suspension Towers (at x = 640 and x = 945, rising to y = 84m!)
  const towerXs = [640, 945];
  const towerTopY = 84;
  for (const tx of towerXs) {
    // Massive Ocean Concrete Caisson Base (-13m .. +3.5m)
    const caisson = new THREE.Mesh(new THREE.BoxGeometry(10.5, 16.5, 34), pierMat);
    caisson.position.set(tx, -4.8, 0);
    g.add(caisson);

    // Stepped Art-Deco Steel Tower Legs (z = -14.0 & +14.0)
    [-14.0, 14.0].forEach((tz) => {
      const legLow = new THREE.Mesh(new THREE.BoxGeometry(3.8, 44, 3.2), ggRedMat);
      legLow.position.set(tx, 25, tz);
      legLow.castShadow = true;
      const legMid = new THREE.Mesh(new THREE.BoxGeometry(3.1, 24, 2.7), ggRedMat);
      legMid.position.set(tx, 58, tz);
      const legTop = new THREE.Mesh(new THREE.BoxGeometry(2.5, 16, 2.2), ggRedMat);
      legTop.position.set(tx, 76, tz);
      const saddle = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.8, 3.0), ggDarkRedMat);
      saddle.position.set(tx, towerTopY + 0.6, tz);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), lampMat);
      beacon.position.set(tx, towerTopY + 2.2, tz);
      g.add(legLow, legMid, legTop, saddle, beacon);
    });

    // Horizontal Cross-Bracing Portals above & below deck
    [12, 34, 52, 68, 81].forEach((cy) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 28.4), ggDarkRedMat);
      strut.position.set(tx, cy, 0);
      g.add(strut);
    });
  }

  // Sweeping Parabolic Main Catenary Suspension Cables & Vertical Suspender Rods
  const cableYAt = (x: number): number => {
    if (x < towerXs[0]) {
      const u = THREE.MathUtils.clamp((x - minX) / (towerXs[0] - minX), 0, 1);
      return THREE.MathUtils.lerp(deckY + 2.2, towerTopY + 0.5, Math.pow(u, 1.35));
    }
    if (x <= towerXs[1]) {
      const mid = (towerXs[0] + towerXs[1]) / 2;
      const half = (towerXs[1] - towerXs[0]) / 2;
      const d = (x - mid) / half;
      return deckY + 4.5 + d * d * (towerTopY - deckY - 4.0);
    }
    const u = THREE.MathUtils.clamp(1 - (x - towerXs[1]) / (maxX - towerXs[1]), 0, 1);
    return THREE.MathUtils.lerp(deckY + 2.2, towerTopY + 0.5, Math.pow(u, 1.35));
  };

  [-14.0, 14.0].forEach((cz) => {
    const pts: THREE.Vector3[] = [];
    for (let x = minX; x <= maxX; x += 15) {
      pts.push(new THREE.Vector3(x, cableYAt(x), cz));
    }
    pts.push(new THREE.Vector3(maxX, cableYAt(maxX), cz));
    const cableMesh = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 72, 0.46, 8, false),
      ggRedMat,
    );
    g.add(cableMesh);

    // Vertical Steel Suspender Cables every 22m
    for (let x = minX + 18; x < maxX - 16; x += 22) {
      if (Math.abs(x - towerXs[0]) < 8 || Math.abs(x - towerXs[1]) < 8) continue;
      const topY = cableYAt(x);
      const rodH = Math.max(1, topY - deckY);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, rodH, 6), steelMat);
      rod.position.set(x, deckY + rodH / 2, cz);
      g.add(rod);
    }
  });

  // Bridge Deck Street Lamps
  for (let x = minX + 20; x <= maxX - 20; x += 48) {
    [-13.5, 13.5].forEach((lz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 6.2, 6), ggDarkRedMat);
      post.position.set(x, deckY + 3.1, lz);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 6), lampMat);
      bulb.position.set(x, deckY + 6.3, lz);
      g.add(post, bulb);
    });
  }

  return g;
}

/**
 * JAPAN-STYLE SUSPENDED HANGING OCEAN METRO ("Chiba / Shonan Monorail")
 * Pivot (0,0,0) attaches to overhead steel I-beam (y = 16.2m); 3 glass panoramic cars
 * hang gracefully *underneath* the Golden Gate Bridge above the ocean waves!
 */
export function createHangingMetroConsist(): THREE.Group[] {
  const cars: THREE.Group[] = [];
  const steelBogieMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 });
  const bodyWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.25 });
  const skyStripeMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.35 });
  const redAccentMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 });
  const cabinGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.52,
  });
  const warmFloorMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfde68a,
    emissiveIntensity: 0.55,
  });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 2.4 });
  const pCoatColors = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0x8b5cf6];

  for (let i = 0; i < 3; i++) {
    const car = new THREE.Group();

    // Overhead Bogie Trucks gripping the top monorail beam (around y = 0)
    [-3.6, 3.6].forEach((bz) => {
      const bogie = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.85, 2.2), steelBogieMat);
      bogie.position.set(0, -0.05, bz);
      const hanger = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.35, 0.75), steelBogieMat);
      hanger.position.set(0, -0.85, bz);
      car.add(bogie, hanger);
    });

    // Roof Spine & AC Pod (y = -1.4m)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.45, 11.4), bodyWhiteMat);
    roof.position.y = -1.45;
    car.add(roof);

    // Panoramic Hanging Passenger Cabin Floor & Lower Hull (y = -4.25m)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.48, 11.6), skyStripeMat);
    floor.position.y = -4.15;
    car.add(floor);

    const interiorFloor = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 10.6), warmFloorMat);
    interiorFloor.position.y = -3.86;
    car.add(interiorFloor);

    // Side Windows & Corner Pillars
    const glassBox = new THREE.Mesh(new THREE.BoxGeometry(2.48, 2.25, 10.8), cabinGlassMat);
    glassBox.position.y = -2.8;
    car.add(glassBox);

    [-5.4, -1.8, 1.8, 5.4].forEach((pz) => {
      [-1.24, 1.24].forEach((px) => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.35, 0.28), bodyWhiteMat);
        pillar.position.set(px, -2.8, pz);
        car.add(pillar);
      });
    });

    // Japan Monorail Crimson Trim Band
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.24, 11.65), redAccentMat);
    stripe.position.y = -3.85;
    car.add(stripe);

    // Visible Passengers Seated Inside the Hanging Sky Cabin!
    for (let p = 0; p < 4; p++) {
      const pz = -3.6 + p * 2.4;
      const px = p % 2 === 0 ? -0.68 : 0.68;
      const pBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.62, 0.3),
        new THREE.MeshStandardMaterial({ color: pCoatColors[(i * 4 + p) % pCoatColors.length] }),
      );
      pBody.position.set(px, -3.38, pz);
      const pHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xdca583 }),
      );
      pHead.position.set(px, -2.92, pz);
      car.add(pBody, pHead);
    }

    if (i === 0) {
      const noseLampL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 0.18), headMat);
      noseLampL.position.set(-0.75, -3.55, -5.85);
      const noseLampR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 0.18), headMat);
      noseLampR.position.set(0.75, -3.55, -5.85);
      car.add(noseLampL, noseLampR);
    }

    cars.push(car);
  }

  return cars;
}

/**
 * Sleek 3-Car Golden Gate Ocean Bullet Express Train crossing the bridge rail deck.
 */
export function createOceanExpressTrain(maxAnisotropy: number): THREE.Group[] {
  const cars: THREE.Group[] = [];
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.72, roughness: 0.24 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.35, roughness: 0.35 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.65,
    roughness: 0.18,
  });

  const signTex = createSignPlaqueTexture(
    maxAnisotropy,
    '#0f172a',
    '#fde047',
    'GOLDEN GATE EXPRESS',
    'CITY <-> NEW YORK',
  );

  for (let i = 0; i < 3; i++) {
    const car = new THREE.Group();
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.55, 13.8), darkMat);
    chassis.position.y = 0.52;
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.4, 13.6), silverMat);
    body.position.y = 1.95;
    body.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.42, 13.65), redMat);
    stripe.position.y = 1.35;
    const winBand = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.78, 12.2), winMat);
    winBand.position.y = 2.25;
    car.add(chassis, body, stripe, winBand);

    if (i === 0) {
      const nose = new THREE.Mesh(new THREE.ConeGeometry(1.42, 3.6, 8), redMat);
      nose.rotation.x = -Math.PI / 2;
      nose.position.set(0, 1.45, -8.5);
      const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.28, 0.2),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 2.8 }),
      );
      lamp.position.set(0, 1.35, -9.8);
      car.add(nose, lamp);
    } else {
      const plaque = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.75, 4.5),
        new THREE.MeshStandardMaterial({ map: signTex }),
      );
      plaque.position.set(1.42, 1.45, 0);
      car.add(plaque);
    }

    cars.push(car);
  }

  return cars;
}

/**
 * Realistic 3D Great White Shark ("Shahrukh") for Ocean Waters with articulated tail pivot.
 */
export function createSharkModel(): { group: THREE.Group; tailPivot: THREE.Group } {
  const group = new THREE.Group();
  const topMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.2 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x090d14, roughness: 0.15 });

  // Torpedo Fuselage Body
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.0, 14, 12), topMat);
  body.scale.set(0.88, 0.78, 2.75);
  group.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 10), bellyMat);
  belly.scale.set(0.82, 0.5, 2.35);
  belly.position.set(0, -0.28, 0.1);
  group.add(belly);

  // Pointed Snout
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.85, 10), topMat);
  snout.rotation.x = -Math.PI / 2;
  snout.position.set(0, 0.05, -2.55);
  group.add(snout);

  // Iconic Tall Dorsal Fin above Waterline!
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.65, 4), topMat);
  dorsal.scale.set(0.28, 1, 1.25);
  dorsal.rotation.x = 0.24;
  dorsal.position.set(0, 1.15, 0.2);
  group.add(dorsal);

  // Pectoral Side Fins
  [-1, 1].forEach((side) => {
    const pec = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.55, 4), topMat);
    pec.scale.set(0.22, 1, 0.9);
    pec.rotation.z = side * -1.25;
    pec.rotation.y = side * 0.25;
    pec.position.set(side * 0.95, -0.22, -0.45);
    group.add(pec);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), eyeMat);
    eye.position.set(side * 0.44, 0.18, -2.1);
    group.add(eye);
  });

  // Articulated Crescent Tail Fin
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, 2.25);
  const tailStem = new THREE.Mesh(new THREE.ConeGeometry(0.44, 1.6, 8), topMat);
  tailStem.rotation.x = Math.PI / 2;
  tailStem.position.set(0, 0, 0.65);
  const flukeTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.45, 0.58), topMat);
  flukeTop.rotation.x = 0.42;
  flukeTop.position.set(0, 0.55, 1.35);
  const flukeBot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.0, 0.48), topMat);
  flukeBot.rotation.x = -0.45;
  flukeBot.position.set(0, -0.35, 1.3);
  tailPivot.add(tailStem, flukeTop, flukeBot);
  group.add(tailPivot);

  return { group, tailPivot };
}

/**
 * Realistic 3D Saltwater Crocodile ("Magarmacch") cruising Ocean Shallows & River Estuary!
 */
export function createCrocodileModel(): { group: THREE.Group; tailPivot: THREE.Group } {
  const group = new THREE.Group();
  const hideMat = new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.72 });
  const scuteMat = new THREE.MeshStandardMaterial({ color: 0x1a2e05, roughness: 0.8 });
  const teethMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.6 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.52, 2.65), hideMat);
  torso.position.set(0, 0.06, 0.15);
  group.add(torso);

  // Armored Dorsal Scute Ridges along back
  for (let sz = -0.85; sz <= 1.25; sz += 0.42) {
    [-0.25, 0.25].forEach((sx) => {
      const scute = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 4), scuteMat);
      scute.position.set(sx, 0.38, sz);
      group.add(scute);
    });
  }

  // Head & Long Toothed Snout
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.46, 0.95), hideMat);
  head.position.set(0, 0.14, -1.55);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.3, 1.35), hideMat);
  snout.position.set(0, 0.08, -2.55);
  group.add(head, snout);

  for (let tz = -2.0; tz >= -3.1; tz -= 0.26) {
    [-0.26, 0.26].forEach((tx) => {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 4), teethMat);
      tooth.rotation.x = Math.PI;
      tooth.position.set(tx, -0.06, tz);
      group.add(tooth);
    });
  }

  [-0.28, 0.28].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), eyeMat);
    eye.position.set(ex, 0.4, -1.38);
    group.add(eye);
  });

  // 4 Clawed Swimming Legs
  [
    [-0.68, -0.7],
    [0.68, -0.7],
    [-0.68, 0.9],
    [0.68, 0.9],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.35), scuteMat);
    leg.position.set(lx, -0.08, lz);
    group.add(leg);
  });

  // Articulated Armored Tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.06, 1.4);
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.42, 1.3), hideMat);
  t1.position.set(0, 0, 0.6);
  const t2 = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.75, 6), scuteMat);
  t2.rotation.x = Math.PI / 2;
  t2.position.set(0, 0, 1.95);
  tailPivot.add(t1, t2);
  group.add(tailPivot);

  return { group, tailPivot };
}

/**
 * STATUE OF LIBERTY on Star-Fort Harbor Island in the Ocean between City Sandbox & NYC!
 */
export function createStatueOfLiberty(maxAnisotropy: number): { group: THREE.Group; localColliders: ColliderBox[] } {
  const group = new THREE.Group();
  const localColliders: ColliderBox[] = [];

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.78 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0x5eead4, roughness: 0.46, metalness: 0.28 });
  const darkCopperMat = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, roughness: 0.5, metalness: 0.28 });
  const goldFlameMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 2.6,
  });

  // Star-Fort Island Base & Granite Pedestal
  const starBase = new THREE.Mesh(new THREE.CylinderGeometry(18, 20, 3.2, 10), stoneMat);
  starBase.position.y = 1.6;
  starBase.receiveShadow = true;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(14, 14, 14), stoneMat);
  plinth.position.y = 10.2;
  plinth.castShadow = true;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(11.5, 3.5, 11.5), stoneMat);
  cap.position.y = 18.8;
  group.add(starBase, plinth, cap);

  localColliders.push({ minX: -9, maxX: 9, minZ: -9, maxZ: 9, height: 21, tag: 'liberty-base' });

  // Oxidized Copper Lady Liberty Statue (y = 20.5 .. 52m)
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.4, 21, 14), copperMat);
  robe.position.y = 31.0;
  robe.castShadow = true;
  const sash = new THREE.Mesh(new THREE.BoxGeometry(5.6, 14, 5.2), darkCopperMat);
  sash.position.set(0, 30.5, 0);
  sash.rotation.y = 0.25;
  group.add(robe, sash);

  const head = new THREE.Mesh(new THREE.SphereGeometry(1.85, 12, 12), copperMat);
  head.position.set(0, 43.2, 0);
  group.add(head);

  // 7-Ray Crown Spikes
  for (let i = -3; i <= 3; i++) {
    const ang = i * 0.34;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 2.2, 6), copperMat);
    spike.position.set(Math.sin(ang) * 2.1, 45.1, Math.cos(ang) * 0.4);
    spike.rotation.z = -ang * 0.85;
    group.add(spike);
  }

  // Left Arm & Declaration Tablet
  const tablet = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.6, 2.4), darkCopperMat);
  tablet.position.set(-2.9, 36.2, -1.6);
  tablet.rotation.z = 0.22;
  group.add(tablet);

  // Raised Right Arm + Glowing Golden Torch Flame!
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 12.5, 10), copperMat);
  arm.position.set(2.8, 45.2, -0.4);
  arm.rotation.z = -0.18;
  const torchCup = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.55, 2.2, 10), darkCopperMat);
  torchCup.position.set(3.9, 52.0, -0.4);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.85, 2.8, 10), goldFlameMat);
  flame.position.set(3.9, 54.4, -0.4);
  group.add(arm, torchCup, flame);

  const signTex = createSignPlaqueTexture(
    maxAnisotropy,
    '#064e3b',
    '#fde047',
    'STATUE OF LIBERTY',
    'NEW YORK HARBOR BAY',
  );
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(9.5, 2.2, 0.3),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.45 }),
  );
  plaque.position.set(0, 6.2, 7.2);
  group.add(plaque);

  return { group, localColliders };
}

/**
 * NYC ONE WORLD TRADE / FREEDOM TOWER (Tapered Chamfered Glass Supertall + Illuminated Spire!)
 */
export function createNycFreedomTower(
  emissiveMats: THREE.MeshStandardMaterial[],
  maxAnisotropy: number,
): { group: THREE.Group; localColliders: ColliderBox[] } {
  const group = new THREE.Group();
  const localColliders: ColliderBox[] = [];

  const { map, emissiveMap } = createBuildingFacadeTextures(maxAnisotropy, 'glass', '#38bdf8');
  const facadeMat = new THREE.MeshStandardMaterial({
    map,
    emissiveMap,
    emissive: 0xbae6fd,
    emissiveIntensity: 0.32,
    roughness: 0.14,
    metalness: 0.7,
  });
  emissiveMats.push(facadeMat);

  const podiumMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.3 });
  const spireGlowMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.9,
  });

  const podium = new THREE.Mesh(new THREE.BoxGeometry(28, 16, 28), podiumMat);
  podium.position.y = 8;
  podium.castShadow = true;
  group.add(podium);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 17.5, 118, 8), facadeMat);
  shaft.rotation.y = Math.PI / 8;
  shaft.position.y = 75;
  shaft.castShadow = true;
  group.add(shaft);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(11.8, 11.8, 4.5, 8), spireGlowMat);
  crown.rotation.y = Math.PI / 8;
  crown.position.y = 136;
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.3, 34, 8), spireGlowMat);
  spire.position.y = 155;
  group.add(crown, spire);

  const signTex = createSignPlaqueTexture(
    maxAnisotropy,
    '#0f172a',
    '#38bdf8',
    'ONE WORLD TRADE NYC',
    'FREEDOM OBSERVATORY',
  );
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(13, 2.4, 0.3),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.5 }),
  );
  sign.position.set(0, 6.2, 14.3);
  group.add(sign);

  localColliders.push({ minX: -14, maxX: 14, minZ: -14, maxZ: 14, height: 140, tag: 'nyc-freedom' });
  return { group, localColliders };
}

/**
 * NYC CHRYSLER ART-DECO SPIRE TOWER (Terraced Illuminated Sunburst Arch Crown!)
 */
export function createNycChryslerTower(
  emissiveMats: THREE.MeshStandardMaterial[],
  maxAnisotropy: number,
): { group: THREE.Group; localColliders: ColliderBox[] } {
  const group = new THREE.Group();
  const localColliders: ColliderBox[] = [];

  const { map, emissiveMap } = createBuildingFacadeTextures(maxAnisotropy, 'concrete', '#facc15');
  const facadeMat = new THREE.MeshStandardMaterial({
    map,
    emissiveMap,
    emissive: 0xfef08a,
    emissiveIntensity: 0.28,
    roughness: 0.45,
    metalness: 0.35,
  });
  emissiveMats.push(facadeMat);

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.88,
    roughness: 0.16,
    emissive: 0xfde047,
    emissiveIntensity: 0.35,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(26, 22, 26), facadeMat);
  base.position.y = 11;
  base.castShadow = true;
  const mid = new THREE.Mesh(new THREE.BoxGeometry(19, 64, 19), facadeMat);
  mid.position.y = 54;
  mid.castShadow = true;
  group.add(base, mid);

  // Art-Deco Terraced Crown Arches
  [
    [88, 7.6, 6],
    [94, 6.2, 5.5],
    [99.5, 4.8, 5],
    [104, 3.4, 4.5],
  ].forEach(([cy, rad, h]) => {
    const tier = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.78, rad, h, 12), chromeMat);
    tier.position.y = cy;
    group.add(tier);
  });

  const needle = new THREE.Mesh(new THREE.ConeGeometry(1.1, 22, 8), chromeMat);
  needle.position.y = 116;
  group.add(needle);

  localColliders.push({ minX: -13, maxX: 13, minZ: -13, maxZ: 13, height: 120, tag: 'nyc-chrysler' });
  return { group, localColliders };
}




