import * as THREE from 'three';
import { CITY_BUILDINGS, CityBuilding } from './cityBuildings';
import { createCityTextureSet, createLabelSprite, disposeTextureSet, FacadeTextureSet } from './city3dTextures';
import { svgSizeToWorld, svgToWorld } from './cityCameraMath';
import { CITY_DEVICES, CITY_DISTRICTS, SIGNAL_META } from './cityWorld';
import { SignalLayer } from './types';

export interface BuildingVisualHandle {
  building: CityBuilding;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  selectRing: THREE.Mesh;
  baseRing: THREE.Mesh;
  beaconLight: THREE.Mesh;
}

export interface DistrictVisualHandle {
  districtId: string;
  padMesh: THREE.Mesh;
  borderLine: THREE.LineLoop;
  labelSprite: THREE.Sprite;
}

export interface City3DWorld {
  scene: THREE.Scene;
  interactables: THREE.Object3D[];
  buildingHandles: Map<string, BuildingVisualHandle>;
  districtHandles: Map<string, DistrictVisualHandle>;
  deviceMesh: THREE.InstancedMesh;
  playerPin: THREE.Group;
  textures: FacadeTextureSet;
  dispose: () => void;
}

const GROUND_Y = 0;
const ROAD_Y = 0.06;
const SIDEWALK_Y = 0.34;
const WATER_Y = -0.7;

const SKY_FOG_COLOR = 0x07131e;

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function setShadowFlags(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

function pickFacadeTexture(b: CityBuilding, textures: FacadeTextureSet): THREE.CanvasTexture {
  switch (b.category) {
    case 'office':
    case 'coworking':
      return textures.office;
    case 'hotel':
      return textures.hotel;
    case 'cafe':
    case 'diner':
    case 'laundromat':
      return textures.cafe;
    case 'supermarket':
    case 'mall':
    case 'pharmacy':
    case 'techstore':
      return textures.retail;
    case 'library':
      return textures.library;
    case 'clinic':
    case 'transit':
    case 'cinema':
      return textures.civic;
  }
}

/**
 * Builds a distinctive multi-part (5-12 piece) 3D building group per category.
 * Pivot is bottom-center (y = 0) so every building rests flush on the district sidewalk.
 */
function buildCategoryBuildingGroup(
  b: CityBuilding,
  textures: FacadeTextureSet,
  sharedRingGeo: THREE.RingGeometry,
  sharedShadowTex: THREE.CanvasTexture,
  isSoftwareGl: boolean
): BuildingVisualHandle {
  const group = new THREE.Group();
  group.position.set(b.worldX, SIDEWALK_Y, b.worldZ);
  group.userData = { kind: 'building', buildingId: b.id, districtId: b.districtId };

  const w = Math.max(4.6, b.width);
  const d = Math.max(4.6, b.depth);
  const h = b.height;
  const accentHex = new THREE.Color(b.accentColor);

  // Materials varied in roughness & metalness for crisp architectural separation
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: pickFacadeTexture(b, textures),
    roughness: b.category === 'office' || b.category === 'hotel' ? 0.34 : 0.72,
    metalness: b.category === 'office' || b.category === 'techstore' ? 0.48 : 0.14,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(b.wallColor).multiplyScalar(1.08),
    roughness: 0.62,
    metalness: 0.2,
  });

  const roofMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(b.roofColor),
    roughness: 0.88,
    metalness: 0.08,
  });

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x5c717d,
    roughness: 0.32,
    metalness: 0.78,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.52,
    roughness: 0.25,
    metalness: 0.2,
  });

  // 1. Grounded contact shadow apron
  const shadowMat = new THREE.MeshBasicMaterial({
    map: sharedShadowTex,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.48, d * 1.48), shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.025;
  group.add(shadowPlane);

  // 2. Architectural plinth / foundation base
  const plinthH = 0.7;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w * 1.04, plinthH, d * 1.04), trimMat);
  plinth.position.y = plinthH / 2;
  group.add(plinth);

  // 3. Category-specific primary silhouette & secondary architectural details
  if (b.category === 'office') {
    const podiumH = h * 0.24;
    const podium = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, podiumH, d * 0.98), trimMat);
    podium.position.y = plinthH + podiumH / 2;
    group.add(podium);

    const towerH = h * 0.64;
    const tower = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, towerH, d * 0.82), wallMat);
    tower.position.y = plinthH + podiumH + towerH / 2;
    group.add(tower);

    const crownH = h * 0.12;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.66, crownH, d * 0.62), roofMat);
    crown.position.y = plinthH + podiumH + towerH + crownH / 2;
    group.add(crown);

    // Accent glass cornice band
    const band = new THREE.Mesh(new THREE.BoxGeometry(w * 0.87, 0.45, d * 0.85), accentMat);
    band.position.y = plinthH + podiumH + towerH - 0.2;
    group.add(band);

    // Rooftop comms mast
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 4.8, 8), metalMat);
    mast.position.set(w * 0.12, plinthH + h + 2.4, -d * 0.08);
    group.add(mast);
  } else if (b.category === 'cafe' || b.category === 'diner') {
    const bodyH = h * 0.78;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, bodyH, d * 0.86), wallMat);
    body.position.y = plinthH + bodyH / 2;
    group.add(body);

    // Overhanging roof parapet
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w * 0.99, 0.65, d * 0.93), roofMat);
    cap.position.y = plinthH + bodyH + 0.32;
    group.add(cap);

    // Distinctive striped storefront awning
    const awning = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, 0.32, d * 0.28), accentMat);
    awning.position.set(0, plinthH + 2.8, d * 0.48);
    awning.rotation.x = 0.22;
    group.add(awning);

    // Outdoor patio umbrella table (shows public café seating!)
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 6), metalMat);
    pole.position.set(-w * 0.24, plinthH + 1.1, d * 0.54);
    group.add(pole);

    const umb = new THREE.Mesh(
      new THREE.ConeGeometry(1.15, 0.55, 8),
      new THREE.MeshStandardMaterial({ color: b.category === 'cafe' ? 0xf2b84b : 0xff7d6b, roughness: 0.75 })
    );
    umb.position.set(-w * 0.24, plinthH + 2.2, d * 0.54);
    group.add(umb);

    // Rooftop sign bar
    const sign = new THREE.Mesh(new THREE.BoxGeometry(w * 0.58, 1.1, 0.4), accentMat);
    sign.position.set(0, plinthH + bodyH + 1.2, d * 0.26);
    group.add(sign);
  } else if (b.category === 'supermarket' || b.category === 'pharmacy' || b.category === 'laundromat') {
    const bodyH = h * 0.72;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, bodyH, d * 0.9), wallMat);
    body.position.y = plinthH + bodyH / 2;
    group.add(body);

    // Wide retail fascia canopy
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(w * 1.02, 1.15, d * 0.96), trimMat);
    fascia.position.y = plinthH + bodyH + 0.5;
    group.add(fascia);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(w * 1.03, 0.42, d * 0.97), accentMat);
    stripe.position.y = plinthH + bodyH + 0.3;
    group.add(stripe);

    // Front glass sliding-door vestibule
    const vest = new THREE.Mesh(new THREE.BoxGeometry(w * 0.38, 2.7, d * 0.22), new THREE.MeshStandardMaterial({ color: 0x7cd8ff, roughness: 0.16, metalness: 0.6 }));
    vest.position.set(0, plinthH + 1.35, d * 0.48);
    group.add(vest);

    // Twin rooftop HVAC units
    for (const sx of [-0.22, 0.22]) {
      const hvac = new THREE.Mesh(new THREE.BoxGeometry(w * 0.2, 1.1, d * 0.2), metalMat);
      hvac.position.set(w * sx, plinthH + bodyH + 1.6, -d * 0.08);
      group.add(hvac);
    }
  } else if (b.category === 'library') {
    const bodyH = h * 0.76;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, bodyH, d * 0.86), wallMat);
    body.position.y = plinthH + bodyH / 2;
    group.add(body);

    // Classical front colonnade pillars
    const pillarGeo = new THREE.CylinderGeometry(0.28, 0.34, bodyH * 0.86, 10);
    for (let i = -2; i <= 2; i += 1) {
      const pillar = new THREE.Mesh(pillarGeo, trimMat);
      pillar.position.set(i * (w * 0.18), plinthH + bodyH * 0.43, d * 0.46);
      group.add(pillar);
    }

    // Stepped pediment cornice & skylight roof
    const pediment = new THREE.Mesh(new THREE.BoxGeometry(w * 0.99, 0.95, d * 0.97), trimMat);
    pediment.position.y = plinthH + bodyH + 0.46;
    group.add(pediment);

    const skylight = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, w * 0.32, 2.2, 4),
      new THREE.MeshStandardMaterial({ color: 0x7da6ff, roughness: 0.18, metalness: 0.7 })
    );
    skylight.rotation.y = Math.PI / 4;
    skylight.position.y = plinthH + bodyH + 1.9;
    group.add(skylight);

    const accentTrim = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.35, 0.45), accentMat);
    accentTrim.position.set(0, plinthH + bodyH + 0.85, d * 0.48);
    group.add(accentTrim);
  } else if (b.category === 'hotel') {
    const baseH = h * 0.22;
    const base = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, baseH, d * 0.94), trimMat);
    base.position.y = plinthH + baseH / 2;
    group.add(base);

    // Drop-off porte-cochère canopy
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, 0.42, d * 0.26), accentMat);
    canopy.position.set(0, plinthH + 2.4, d * 0.52);
    group.add(canopy);

    const mainH = h * 0.64;
    const main = new THREE.Mesh(new THREE.BoxGeometry(w * 0.82, mainH, d * 0.76), wallMat);
    main.position.y = plinthH + baseH + mainH / 2;
    group.add(main);

    const crownH = h * 0.14;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.68, crownH, d * 0.62), roofMat);
    crown.position.y = plinthH + baseH + mainH + crownH / 2;
    group.add(crown);

    const halo = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.45, d * 0.66), accentMat);
    halo.position.y = plinthH + baseH + mainH + crownH - 0.15;
    group.add(halo);
  } else if (b.category === 'mall' || b.category === 'cinema') {
    const bodyH = h * 0.74;
    const main = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, bodyH, d * 0.92), wallMat);
    main.position.y = plinthH + bodyH / 2;
    group.add(main);

    const cornice = new THREE.Mesh(new THREE.BoxGeometry(w * 1.01, 0.85, d * 0.96), roofMat);
    cornice.position.y = plinthH + bodyH + 0.4;
    group.add(cornice);

    // Vaulted atrium skylight dome for mall OR marquee blade for cinema
    if (b.category === 'mall') {
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(Math.min(w, d) * 0.34, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0xffc88a, roughness: 0.18, metalness: 0.55 })
      );
      dome.position.y = plinthH + bodyH + 0.7;
      group.add(dome);
    } else {
      const marquee = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, 1.5, d * 0.25), accentMat);
      marquee.position.set(0, plinthH + 4.4, d * 0.5);
      group.add(marquee);
    }

    const neonBand = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.42, d * 0.94), accentMat);
    neonBand.position.y = plinthH + bodyH * 0.86;
    group.add(neonBand);
  } else if (b.category === 'transit') {
    // Wide arched concourse hall
    const bodyH = h * 0.56;
    const hall = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, bodyH, d * 0.88), wallMat);
    hall.position.y = plinthH + bodyH / 2;
    group.add(hall);

    const vault = new THREE.Mesh(
      new THREE.CylinderGeometry(d * 0.42, d * 0.42, w * 0.96, 14, 1, false, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x3b5870, roughness: 0.3, metalness: 0.68 })
    );
    vault.rotation.z = Math.PI / 2;
    vault.rotation.x = Math.PI;
    vault.position.y = plinthH + bodyH;
    group.add(vault);

    const archTrim = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.45, d * 0.9), accentMat);
    archTrim.position.y = plinthH + bodyH;
    group.add(archTrim);

    // Transit clock / signal pylon
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.4, h * 1.15, 1.4), trimMat);
    pylon.position.set(w * 0.38, plinthH + h * 0.57, d * 0.4);
    group.add(pylon);
    const pylonCap = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.65, 1.65), accentMat);
    pylonCap.position.set(w * 0.38, plinthH + h * 1.16, d * 0.4);
    group.add(pylonCap);
  } else {
    // Coworking, clinic, techstore — modern stepped loft + rooftop terrace pergola
    const bodyH = h * 0.82;
    const main = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, bodyH, d * 0.88), wallMat);
    main.position.y = plinthH + bodyH / 2;
    group.add(main);

    const setbackH = h * 0.18;
    const setback = new THREE.Mesh(new THREE.BoxGeometry(w * 0.68, setbackH, d * 0.62), trimMat);
    setback.position.set(-w * 0.08, plinthH + bodyH + setbackH / 2, 0);
    group.add(setback);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(w * 0.95, 0.42, d * 0.9), accentMat);
    stripe.position.y = plinthH + bodyH - 0.15;
    group.add(stripe);

    if (b.category === 'clinic') {
      // Clean medical cross emblem on parapet
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, 0.35), accentMat);
      c1.position.set(0, plinthH + bodyH + 1.1, d * 0.45);
      const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.2, 0.35), accentMat);
      c2.position.set(0, plinthH + bodyH + 1.1, d * 0.45);
      group.add(c1, c2);
    } else {
      const solar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.48, 0.25, d * 0.36), metalMat);
      solar.position.set(w * 0.14, plinthH + bodyH + 0.85, 0);
      solar.rotation.x = 0.22;
      group.add(solar);
    }
  }

  // 4. Rooftop status beacon diamond (subtle, clean static accent)
  const beaconMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.9,
    roughness: 0.2,
    metalness: 0.3,
  });
  const beaconLight = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), beaconMat);
  beaconLight.position.y = plinthH + h + 2.8;
  group.add(beaconLight);

  // 5. Ground selection & active-base rings
  const ringRadius = Math.max(w, d) * 0.62;
  const selectRing = new THREE.Mesh(
    sharedRingGeo,
    new THREE.MeshBasicMaterial({
      color: 0xffd166,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  selectRing.scale.setScalar(ringRadius);
  selectRing.rotation.x = -Math.PI / 2;
  selectRing.position.y = 0.08;
  selectRing.visible = false;
  group.add(selectRing);

  const baseRing = new THREE.Mesh(
    sharedRingGeo,
    new THREE.MeshBasicMaterial({
      color: 0x34f5a8,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  baseRing.scale.setScalar(ringRadius * 1.12);
  baseRing.rotation.x = -Math.PI / 2;
  baseRing.position.y = 0.06;
  baseRing.visible = false;
  group.add(baseRing);

  // 6. Fast invisible hit proxy box for raycasting
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(w * 1.06, h + 4.5, d * 1.06),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = (h + 4.5) / 2;
  hitMesh.userData = { kind: 'building', buildingId: b.id, districtId: b.districtId };
  group.add(hitMesh);

  if (!isSoftwareGl) {
    setShadowFlags(group, true, true);
    selectRing.castShadow = false;
    baseRing.castShadow = false;
    shadowPlane.castShadow = false;
    hitMesh.castShadow = false;
  }

  return {
    building: b,
    group,
    hitMesh,
    selectRing,
    baseRing,
    beaconLight,
  };
}

/**
 * Builds the entire Neo-Veridia Metro 3D city world with 8 districts, 48 selectable buildings,
 * coastal water, distant hills, elevated metro rail, instanced trees/lamps/cars, and device markers.
 */
export function buildCity3DWorld(
  maxAnisotropy: number,
  isSoftwareGl: boolean
): City3DWorld {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(SKY_FOG_COLOR);
  scene.fog = new THREE.FogExp2(SKY_FOG_COLOR, 0.0022);

  const textures = createCityTextureSet(maxAnisotropy);
  const disposables: { dispose: () => void }[] = [];
  const interactables: THREE.Object3D[] = [];
  const buildingHandles = new Map<string, BuildingVisualHandle>();
  const districtHandles = new Map<string, DistrictVisualHandle>();

  // --- Balanced 3-point warm/cool lighting ---
  const hemiLight = new THREE.HemisphereLight(0x7ac3ea, 0x16222c, 1.15);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffe0b2, 1.85);
  keyLight.position.set(110, 145, 95);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 20;
    keyLight.shadow.camera.far = 380;
    const d = 145;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.04;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x4cd8ff, 0.65);
  rimLight.position.set(-120, 70, -110);
  scene.add(rimLight);

  // --- Extended Ocean / Veridia Bay (reaches seamlessly into fog) ---
  const waterGeo = new THREE.PlaneGeometry(1400, 1400);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x0b3145,
    bumpMap: textures.waterRipple,
    bumpScale: 0.14,
    roughness: 0.22,
    metalness: 0.55,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = WATER_Y;
  scene.add(water);
  disposables.push(waterGeo, waterMat);

  // --- Vast Mainland Ground Slab (west edge drops into Veridia Bay) ---
  const landGeo = new THREE.BoxGeometry(580, 1.4, 900);
  const landMat = new THREE.MeshStandardMaterial({
    color: 0x151e26,
    map: textures.road,
    roughness: 0.88,
    metalness: 0.06,
  });
  const land = new THREE.Mesh(landGeo, landMat);
  land.position.set(188, GROUND_Y - 0.7, 0);
  land.receiveShadow = !isSoftwareGl;
  scene.add(land);
  disposables.push(landGeo, landMat);

  // Distant coastal hills along east & north edges so world feels grounded in terrain
  const hillMat = new THREE.MeshStandardMaterial({
    color: 0x101d24,
    roughness: 0.94,
    metalness: 0.02,
  });
  const randHills = mulberry32(7731);
  const hillGeo = new THREE.ConeGeometry(1, 1, 7);
  for (let i = 0; i < 16; i += 1) {
    const isEast = i < 10;
    const hill = new THREE.Mesh(hillGeo, hillMat);
    const radius = 34 + randHills() * 38;
    const height = 16 + randHills() * 28;
    hill.scale.set(radius, height, radius * (0.8 + randHills() * 0.4));
    if (isEast) {
      hill.position.set(172 + randHills() * 70, height / 2 - 2, -165 + i * 36);
    } else {
      hill.position.set(-70 + (i - 10) * 52, height / 2 - 2, -145 - randHills() * 42);
    }
    scene.add(hill);
  }
  disposables.push(hillGeo, hillMat);

  // Seawall promenade along Veridia Bay coastline
  const seawallGeo = new THREE.BoxGeometry(2.6, 1.4, 185);
  const seawallMat = new THREE.MeshStandardMaterial({ color: 0x3f5b6b, roughness: 0.72, metalness: 0.12 });
  const seawall = new THREE.Mesh(seawallGeo, seawallMat);
  seawall.position.set(svgToWorld(90, 305).x, 0.02, 0);
  scene.add(seawall);
  disposables.push(seawallGeo, seawallMat);

  // Harbor piers & moored ferries
  const pierMat = new THREE.MeshStandardMaterial({ color: 0x2c404c, roughness: 0.8 });
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x1a3d4f, roughness: 0.45, metalness: 0.35 });
  const cabinMat = new THREE.MeshStandardMaterial({ color: 0xd8ecf2, roughness: 0.55 });
  for (const pierSvgY of [139, 212, 459]) {
    const pPos = svgToWorld(64, pierSvgY);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.7, 3.2), pierMat);
    pier.position.set(pPos.x, -0.1, pPos.z);
    scene.add(pier);

    if (pierSvgY !== 212) {
      const boat = new THREE.Group();
      const bPos = svgToWorld(28, pierSvgY - 11);
      boat.position.set(bPos.x, WATER_Y + 0.45, bPos.z);
      const hull = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.1, 2.5), hullMat);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.1, 1.8), cabinMat);
      deck.position.set(-0.6, 1.0, 0);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 2.4, 6), hullMat);
      mast.position.set(0.4, 2.2, 0);
      boat.add(hull, deck, mast);
      scene.add(boat);
    }
  }
  disposables.push(pierMat, hullMat, cabinMat);

  // --- Grand Metro Parkway & North-South Avenues ---
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x1b2630, roughness: 0.84, metalness: 0.08 });
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xd4a442 });
  const laneGeo = new THREE.PlaneGeometry(svgSizeToWorld(904), svgSizeToWorld(52));
  const parkwayPos = svgToWorld(546, 301);
  const parkway = new THREE.Mesh(laneGeo, roadMat);
  parkway.rotation.x = -Math.PI / 2;
  parkway.position.set(parkwayPos.x, ROAD_Y, parkwayPos.z);
  scene.add(parkway);

  const median = new THREE.Mesh(new THREE.PlaneGeometry(svgSizeToWorld(896), 0.35), stripeMat);
  median.rotation.x = -Math.PI / 2;
  median.position.set(parkwayPos.x, ROAD_Y + 0.025, parkwayPos.z);
  scene.add(median);

  // North & South ring roads
  for (const ry of [26, 582]) {
    const pos = svgToWorld(546, ry);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(svgSizeToWorld(904), svgSizeToWorld(30)), roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(pos.x, ROAD_Y, pos.z);
    scene.add(road);
  }
  // Cross avenues
  for (const ax of [327, 543, 757]) {
    const pos = svgToWorld(ax, 305);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(svgSizeToWorld(22), svgSizeToWorld(588)), roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(pos.x, ROAD_Y + 0.01, pos.z);
    scene.add(road);
  }
  disposables.push(roadMat, stripeMat, laneGeo);

  // --- Elevated Emerald Metro Rail Loop along Parkway ---
  const railMat = new THREE.MeshStandardMaterial({ color: 0x4b8fe8, emissive: 0x2255a3, emissiveIntensity: 0.45, roughness: 0.32, metalness: 0.55 });
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x3b4d5a, roughness: 0.85 });
  const railLen = svgSizeToWorld(652);
  const railCenter = svgToWorld(540, 301);
  for (const offsetZ of [-2.4, 2.4]) {
    const track = new THREE.Mesh(new THREE.BoxGeometry(railLen, 0.55, 0.8), railMat);
    track.position.set(railCenter.x, 3.8, railCenter.z + offsetZ);
    scene.add(track);
  }
  for (let i = 0; i < 9; i += 1) {
    const px = railCenter.x - railLen / 2 + (railLen / 8) * i;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 3.8, 8), pillarMat);
    pillar.position.set(px, 1.9, railCenter.z);
    scene.add(pillar);
  }
  disposables.push(railMat, pillarMat);

  // --- 8 Clickable District Parcels + Floating Name Signs ---
  const sharedRingGeo = new THREE.RingGeometry(0.92, 1.08, 36);
  disposables.push(sharedRingGeo);

  for (const d of CITY_DISTRICTS) {
    const dPos = svgToWorld(d.centerX, d.centerY);
    const dw = svgSizeToWorld(d.rectW);
    const dd = svgSizeToWorld(d.rectH);

    const padGeo = new THREE.BoxGeometry(dw, SIDEWALK_Y, dd);
    const padMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(d.blockTone).multiplyScalar(1.22),
      bumpMap: textures.plazaBump,
      bumpScale: 0.08,
      roughness: 0.84,
      metalness: 0.08,
    });
    const padMesh = new THREE.Mesh(padGeo, padMat);
    padMesh.position.set(dPos.x, SIDEWALK_Y / 2, dPos.z);
    padMesh.receiveShadow = !isSoftwareGl;
    padMesh.userData = { kind: 'district', districtId: d.id };
    scene.add(padMesh);
    interactables.push(padMesh);

    // Park green turf overlay for University & Residential
    if (d.id === 'university' || d.id === 'residential') {
      const grass = new THREE.Mesh(
        new THREE.PlaneGeometry(dw - 2, dd - 2),
        new THREE.MeshStandardMaterial({ color: 0x1b422d, roughness: 0.92 })
      );
      grass.rotation.x = -Math.PI / 2;
      grass.position.set(dPos.x, SIDEWALK_Y + 0.015, dPos.z);
      grass.receiveShadow = !isSoftwareGl;
      scene.add(grass);
    }

    // Crisp district outline frame
    const hw = dw / 2 + 0.2;
    const hd = dd / 2 + 0.2;
    const pts = [
      new THREE.Vector3(-hw, 0, -hd),
      new THREE.Vector3(hw, 0, -hd),
      new THREE.Vector3(hw, 0, hd),
      new THREE.Vector3(-hw, 0, hd),
    ];
    const borderGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const borderMat = new THREE.LineBasicMaterial({ color: 0x345566 });
    const borderLine = new THREE.LineLoop(borderGeo, borderMat);
    borderLine.position.set(dPos.x, SIDEWALK_Y + 0.04, dPos.z);
    scene.add(borderLine);

    const distMaxH = CITY_BUILDINGS.reduce(
      (maxH, b) => (b.districtId === d.id && b.height > maxH ? b.height : maxH),
      10
    );
    const labelY = Math.min(31, Math.max(20, distMaxH + 5));
    const labelSprite = createLabelSprite(d.shortName, d.zoneLabel, '#4cd8ff', 15.5, 4.0);
    labelSprite.position.set(dPos.x, labelY, dPos.z - dd * 0.36);
    scene.add(labelSprite);

    districtHandles.set(d.id, {
      districtId: d.id,
      padMesh,
      borderLine,
      labelSprite,
    });
    disposables.push(padGeo, padMat, borderGeo, borderMat);
  }

  // --- 48 Selectable Multi-Part Public Buildings ---
  for (const b of CITY_BUILDINGS) {
    const handle = buildCategoryBuildingGroup(
      b,
      textures,
      sharedRingGeo,
      textures.contactShadow,
      isSoftwareGl
    );
    scene.add(handle.group);
    interactables.push(handle.hitMesh);
    buildingHandles.set(b.id, handle);
  }

  // --- Telecom Cell Towers (iconic skyline anchors) ---
  const towerMat = new THREE.MeshStandardMaterial({ color: 0xc48bff, roughness: 0.35, metalness: 0.72 });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff5c6a });
  const towerSites = CITY_DEVICES.filter((d) => d.deviceType === 'tower' && d.districtId === 'telecom').slice(0, 2);
  for (const td of towerSites) {
    const tp = svgToWorld(td.x, td.y);
    const tower = new THREE.Group();
    tower.position.set(tp.x, SIDEWALK_Y, tp.z);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.7, 26, 4), towerMat);
    mast.position.y = 13;
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.3, 0.45, 10), towerMat);
    dish.position.set(0.6, 22, 0);
    dish.rotation.z = Math.PI / 2.4;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), beaconMat);
    tip.position.y = 26.3;
    tower.add(mast, dish, tip);
    scene.add(tower);
  }
  disposables.push(towerMat, beaconMat);

  // --- Instanced Street Trees & Boulevard Lamps ---
  const randProps = mulberry32(20261225);
  const treeCoords: [number, number, number][] = [];
  for (const d of CITY_DISTRICTS) {
    const count = d.id === 'university' || d.id === 'residential' ? 14 : 6;
    for (let i = 0; i < count; i += 1) {
      const side = i % 4;
      const t = (i + 0.5) / count;
      let tx = d.centerX;
      let ty = d.centerY;
      if (side === 0) {
        tx = d.rectX + 8 + t * (d.rectW - 16);
        ty = d.rectY + 5;
      } else if (side === 1) {
        tx = d.rectX + 8 + t * (d.rectW - 16);
        ty = d.rectY + d.rectH - 5;
      } else if (side === 2) {
        tx = d.rectX + 5;
        ty = d.rectY + 12 + t * (d.rectH - 24);
      } else {
        tx = d.rectX + d.rectW - 5;
        ty = d.rectY + 12 + t * (d.rectH - 24);
      }
      const wPos = svgToWorld(tx, ty);
      treeCoords.push([wPos.x, wPos.z, 0.85 + randProps() * 0.3]);
    }
  }

  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 2.1, 6);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3b2d, roughness: 0.9 });
  const canopyGeo = new THREE.DodecahedronGeometry(1.35, 0);
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCoords.length);
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  treeCoords.forEach(([tx, tz, sc], idx) => {
    dummy.position.set(tx, SIDEWALK_Y + 1.05 * sc, tz);
    dummy.scale.set(sc, sc, sc);
    dummy.rotation.set(0, randProps() * Math.PI * 2, 0);
    dummy.updateMatrix();
    trunks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, SIDEWALK_Y + 2.65 * sc, tz);
    dummy.scale.set(sc, sc * (0.9 + randProps() * 0.25), sc);
    dummy.updateMatrix();
    canopies.setMatrixAt(idx, dummy.matrix);

    tint.setHSL(0.39 + (randProps() - 0.5) * 0.04, 0.42, 0.28 + randProps() * 0.08);
    canopies.setColorAt(idx, tint);
  });
  trunks.computeBoundingSphere();
  canopies.computeBoundingSphere();
  scene.add(trunks, canopies);
  disposables.push(trunkGeo, trunkMat, canopyGeo, canopyMat);

  // --- Instanced Street Cars along Parkway ---
  const carGeo = new THREE.BoxGeometry(2.6, 0.95, 1.35);
  const carMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.32, metalness: 0.55 });
  const carCount = 24;
  const cars = new THREE.InstancedMesh(carGeo, carMat, carCount);
  const carColors = [0xe8eef2, 0x3b82f6, 0xf2b84b, 0xff5c6a, 0x34f5a8, 0x8ea6a0];
  for (let i = 0; i < carCount; i += 1) {
    const eastbound = i % 2 === 0;
    const laneZ = parkwayPos.z + (eastbound ? 3.9 : -3.9);
    const carX = -98 + i * 9.2 + (randProps() - 0.5) * 3;
    dummy.position.set(carX, ROAD_Y + 0.52, laneZ);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, eastbound ? 0 : Math.PI, 0);
    dummy.updateMatrix();
    cars.setMatrixAt(i, dummy.matrix);
    tint.setHex(carColors[i % carColors.length]);
    cars.setColorAt(i, tint);
  }
  cars.computeBoundingSphere();
  scene.add(cars);
  disposables.push(carGeo, carMat);

  // --- Instanced City Signal Device Nodes (440 reachable nodes) ---
  const devGeo = new THREE.SphereGeometry(0.46, 8, 8);
  const devMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const deviceMesh = new THREE.InstancedMesh(devGeo, devMat, CITY_DEVICES.length);
  CITY_DEVICES.forEach((dev, idx) => {
    const wp = svgToWorld(dev.x, dev.y);
    const yOff = dev.deviceType === 'tower' ? 14 : dev.deviceType === 'server' ? 5.2 : 1.5;
    dummy.position.set(wp.x, SIDEWALK_Y + yOff, wp.z);
    const sc = dev.deviceType === 'tower' ? 1.5 : dev.deviceType === 'server' ? 1.15 : 0.85;
    dummy.scale.setScalar(sc);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    deviceMesh.setMatrixAt(idx, dummy.matrix);
    tint.set(SIGNAL_META[dev.signal as SignalLayer].color);
    deviceMesh.setColorAt(idx, tint);
  });
  deviceMesh.computeBoundingSphere();
  scene.add(deviceMesh);
  disposables.push(devGeo, devMat);

  // --- Floating Player Avatar Pin ---
  const playerPin = new THREE.Group();
  const pinCone = new THREE.Mesh(
    new THREE.ConeGeometry(1.1, 2.8, 12),
    new THREE.MeshStandardMaterial({ color: 0x34f5a8, emissive: 0x19a36f, emissiveIntensity: 0.75, roughness: 0.2 })
  );
  pinCone.rotation.x = Math.PI;
  pinCone.position.y = 2.0;
  const pinHead = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xe6f5ef, emissive: 0x34f5a8, emissiveIntensity: 0.35, roughness: 0.25 })
  );
  pinHead.position.y = 3.9;
  playerPin.add(pinCone, pinHead);
  scene.add(playerPin);

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
    buildingHandles.forEach((handle) => {
      handle.group.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh) {
          if (mesh.geometry !== sharedRingGeo) mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material.dispose();
        }
      });
    });
    districtHandles.forEach((handle) => {
      const mat = handle.labelSprite.material as THREE.SpriteMaterial;
      mat.map?.dispose();
      mat.dispose();
    });
    disposeTextureSet(textures);
  };

  return {
    scene,
    interactables,
    buildingHandles,
    districtHandles,
    deviceMesh,
    playerPin,
    textures,
    dispose,
  };
}
