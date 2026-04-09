import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Euler,
  Group,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  RepeatWrapping,
  Scene,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector3
} from 'three';
import { CollectorEntity, type CollectorType } from '../entities/collector';
import { TrashEntity, type TrashType } from '../entities/trash';
import type { CollisionObstacle, WorldBounds } from '../player/playerController';
import binSmallBaseColorUrl from '../assets/textures/collectors/bin_small/bin_small_basecolor_512.png';
import binSmallRoughnessUrl from '../assets/textures/collectors/bin_small/bin_small_roughness_512.png';
import binSmallMetalnessUrl from '../assets/textures/collectors/bin_small/bin_small_metalness_512.png';
import binSmallNormalUrl from '../assets/textures/collectors/bin_small/bin_small_normal_512.png';
import binMediumBaseColorUrl from '../assets/textures/collectors/bin_medium/bin_medium_basecolor_512.png';
import binMediumRoughnessUrl from '../assets/textures/collectors/bin_medium/bin_medium_roughness_512.png';
import binMediumMetalnessUrl from '../assets/textures/collectors/bin_medium/bin_medium_metalness_512.png';
import binMediumNormalUrl from '../assets/textures/collectors/bin_medium/bin_medium_normal_512.png';
import tankSideBaseColorUrl from '../assets/textures/collectors/tank_large/tank_large_side_basecolor_512.png';
import tankSideRoughnessUrl from '../assets/textures/collectors/tank_large/tank_large_side_roughness_512.png';
import tankSideMetalnessUrl from '../assets/textures/collectors/tank_large/tank_large_side_metalness_512.png';
import tankSideNormalUrl from '../assets/textures/collectors/tank_large/tank_large_side_normal_512.png';
import tankLidBaseColorUrl from '../assets/textures/collectors/tank_large/tank_large_lid_basecolor_512.png';
import tankLidRoughnessUrl from '../assets/textures/collectors/tank_large/tank_large_lid_roughness_512.png';
import tankLidMetalnessUrl from '../assets/textures/collectors/tank_large/tank_large_lid_metalness_512.png';
import tankLidNormalUrl from '../assets/textures/collectors/tank_large/tank_large_lid_normal_512.png';
import paperBaseColorUrl from '../assets/textures/trash/paper/paper_basecolor_512.png';
import plasticBottleBaseColorUrl from '../assets/textures/trash/plastic_bottle/plastic_bottle_basecolor_512.png';
import bananaBaseColorUrl from '../assets/textures/trash/banana/banana_basecolor_512.png';
import cigarettePackBaseColorUrl from '../assets/textures/trash/cigarette_pack/cigarette_pack_basecolor_512.png';
import boxBaseColorUrl from '../assets/textures/trash/box/box_basecolor_512.png';
import bulkBaseColorUrl from '../assets/textures/trash/bulk/bulk_basecolor_512.png';
import singleHouseWallBaseColorUrl from '../assets/textures/buildings/single_house/single_house_wall_basecolor_512.png';
import townhouseWallBaseColorUrl from '../assets/textures/buildings/townhouse/townhouse_wall_basecolor_512.png';
import apartment3fWallBaseColorUrl from '../assets/textures/buildings/apartment_3f/apartment_3f_wall_basecolor_512.png';
import apartment2fLongWallBaseColorUrl from '../assets/textures/buildings/apartment_2f_long/apartment_2f_long_wall_basecolor_512.png';

let MAP_SIZE = 150;
let HALF_MAP = MAP_SIZE / 2;
let ROAD_WIDTH = 8;
let ROAD_HALF = ROAD_WIDTH / 2;
let SIDEWALK_WIDTH = 2;
let BUILDING_SETBACK = 0.2;
let BUILDING_GAP = 0.25;
let STREET_CENTERS: readonly number[] = [-52, -26, 0, 26, 52];
let CONFIGURED_COLLECTOR_COUNT = 2;
let CONFIGURED_TRASH_COUNT: number | null = null;
let CROSSING_CLEARANCE_PADDING = 1.1;

type Parent = Scene | Group;
type BuildingType = 'single' | 'townhouse' | 'apartment3f' | 'apartment2fLong';
type Axis = 'x' | 'z';

interface Segment {
  start: number;
  end: number;
}

interface BuildingPlacement {
  centerX: number;
  centerZ: number;
  rotationY: number;
  width: number;
  depth: number;
}

interface BuildingArchetype {
  width: number;
  depth: number;
  height: number;
  floors: number;
  columns: number;
  roofColor: string;
  doorColor: string;
  windowFrameColor: string;
  windowGlassColor: string;
  wallTexture: Texture;
}

export interface LevelData {
  trashItems: TrashEntity[];
  collectors: CollectorEntity[];
  collisionObstacles: CollisionObstacle[];
  spawn: Vector3;
  bounds: WorldBounds;
}

const textureLoader = new TextureLoader();

function loadTiledColorTexture(url: string): Texture {
  const texture = textureLoader.load(url);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  return texture;
}

function loadColorTexture(url: string): Texture {
  const texture = textureLoader.load(url);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function loadTiledLinearTexture(url: string): Texture {
  const texture = textureLoader.load(url);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  return texture;
}

const binSmallBaseColor = loadTiledColorTexture(binSmallBaseColorUrl);
const binSmallRoughness = loadTiledLinearTexture(binSmallRoughnessUrl);
const binSmallMetalness = loadTiledLinearTexture(binSmallMetalnessUrl);
const binSmallNormal = loadTiledLinearTexture(binSmallNormalUrl);

const binMediumBaseColor = loadTiledColorTexture(binMediumBaseColorUrl);
const binMediumRoughness = loadTiledLinearTexture(binMediumRoughnessUrl);
const binMediumMetalness = loadTiledLinearTexture(binMediumMetalnessUrl);
const binMediumNormal = loadTiledLinearTexture(binMediumNormalUrl);

const tankSideBaseColor = loadColorTexture(tankSideBaseColorUrl);
const tankSideRoughness = textureLoader.load(tankSideRoughnessUrl);
const tankSideMetalness = textureLoader.load(tankSideMetalnessUrl);
const tankSideNormal = textureLoader.load(tankSideNormalUrl);

const tankLidBaseColor = loadColorTexture(tankLidBaseColorUrl);
const tankLidRoughness = textureLoader.load(tankLidRoughnessUrl);
const tankLidMetalness = textureLoader.load(tankLidMetalnessUrl);
const tankLidNormal = textureLoader.load(tankLidNormalUrl);

const paperBaseColor = loadColorTexture(paperBaseColorUrl);
const plasticBottleBaseColor = loadColorTexture(plasticBottleBaseColorUrl);
const bananaBaseColor = loadColorTexture(bananaBaseColorUrl);
const cigarettePackBaseColor = loadColorTexture(cigarettePackBaseColorUrl);
const boxBaseColor = loadColorTexture(boxBaseColorUrl);
const bulkBaseColor = loadColorTexture(bulkBaseColorUrl);

const singleHouseWallTexture = loadTiledColorTexture(singleHouseWallBaseColorUrl);
const townhouseWallTexture = loadTiledColorTexture(townhouseWallBaseColorUrl);
const apartment3fWallTexture = loadTiledColorTexture(apartment3fWallBaseColorUrl);
const apartment2fLongWallTexture = loadTiledColorTexture(apartment2fLongWallBaseColorUrl);

const FLAT_TRASH_QUAT = new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0));
const WORLD_UP = new Vector3(0, 1, 0);

const archetypes: Record<BuildingType, BuildingArchetype> = {
  single: {
    width: 7.6,
    depth: 6.2,
    height: 6.2,
    floors: 2,
    columns: 2,
    roofColor: '#6f4a3f',
    doorColor: '#4a3a2f',
    windowFrameColor: '#d9d6cf',
    windowGlassColor: '#9dbfd6',
    wallTexture: singleHouseWallTexture
  },
  townhouse: {
    width: 10.2,
    depth: 6.9,
    height: 7.3,
    floors: 2,
    columns: 3,
    roofColor: '#4f5764',
    doorColor: '#2f3440',
    windowFrameColor: '#e3ddd1',
    windowGlassColor: '#99bfd9',
    wallTexture: townhouseWallTexture
  },
  apartment3f: {
    width: 13.8,
    depth: 7.8,
    height: 10.4,
    floors: 3,
    columns: 4,
    roofColor: '#5f5f5f',
    doorColor: '#3f4045',
    windowFrameColor: '#dfddd7',
    windowGlassColor: '#98b8cf',
    wallTexture: apartment3fWallTexture
  },
  apartment2fLong: {
    width: 18.6,
    depth: 7.4,
    height: 8.1,
    floors: 2,
    columns: 5,
    roofColor: '#58554d',
    doorColor: '#30404a',
    windowFrameColor: '#ddd9d1',
    windowGlassColor: '#96b8d1',
    wallTexture: apartment2fLongWallTexture
  }
};

let denseScaleByType: Record<BuildingType, number> = {
  single: 0.9,
  townhouse: 0.84,
  apartment3f: 0.72,
  apartment2fLong: 0.62
};

const placementPattern: BuildingType[] = [
  'single',
  'townhouse',
  'single',
  'apartment3f',
  'townhouse',
  'single',
  'apartment2fLong',
  'single'
];

const COLLECTOR_TYPE_CYCLE: CollectorType[] = ['bin_small', 'bin_medium', 'tank_large'];
const TRASH_TYPES: TrashType[] = ['paper', 'plasticBottle', 'banana', 'cigarettePack', 'box', 'bulk'];

interface CityLevelPreset {
  mapSize: number;
  roadWidth: number;
  sidewalkWidth: number;
  buildingSetback: number;
  buildingGap: number;
  streetCenters: readonly number[];
  collectorCount: number;
  trashCount: number | null;
  crossingClearancePadding: number;
  spawn: Vector3;
  denseScaleByType: Record<BuildingType, number>;
}

const CITY_DEMO_PRESET: CityLevelPreset = {
  mapSize: 150,
  roadWidth: 8,
  sidewalkWidth: 2,
  buildingSetback: 0.2,
  buildingGap: 0.25,
  streetCenters: [-52, -26, 0, 26, 52],
  collectorCount: 2,
  trashCount: null,
  crossingClearancePadding: 1.1,
  spawn: new Vector3(0, 0, 68),
  denseScaleByType: {
    single: 0.9,
    townhouse: 0.84,
    apartment3f: 0.72,
    apartment2fLong: 0.62
  }
};

const CITY_QUARTER_PRESET: CityLevelPreset = {
  mapSize: 75,
  roadWidth: 7,
  sidewalkWidth: 1.8,
  buildingSetback: 0.08,
  buildingGap: 0.1,
  streetCenters: [-23, 0, 23],
  collectorCount: 3,
  trashCount: null,
  crossingClearancePadding: 0.85,
  spawn: new Vector3(0, 0, 31),
  denseScaleByType: {
    single: 0.82,
    townhouse: 0.77,
    apartment3f: 0.66,
    apartment2fLong: 0.56
  }
};

function applyCityLevelPreset(preset: CityLevelPreset): void {
  MAP_SIZE = preset.mapSize;
  HALF_MAP = MAP_SIZE / 2;
  ROAD_WIDTH = preset.roadWidth;
  ROAD_HALF = ROAD_WIDTH / 2;
  SIDEWALK_WIDTH = preset.sidewalkWidth;
  BUILDING_SETBACK = preset.buildingSetback;
  BUILDING_GAP = preset.buildingGap;
  STREET_CENTERS = [...preset.streetCenters];
  CONFIGURED_COLLECTOR_COUNT = preset.collectorCount;
  CONFIGURED_TRASH_COUNT = preset.trashCount;
  CROSSING_CLEARANCE_PADDING = preset.crossingClearancePadding;
  denseScaleByType = { ...preset.denseScaleByType };
}

function createBlock(
  parent: Parent,
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number,
  color: string,
  roughness = 0.9,
  metalness = 0
): Mesh {
  const mesh = new Mesh(
    new BoxGeometry(width, height, depth),
    new MeshStandardMaterial({ color, roughness, metalness })
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function createTexturedWallBlock(
  parent: Parent,
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number,
  texture: Texture
): Mesh {
  const wallMap = texture.clone();
  wallMap.wrapS = RepeatWrapping;
  wallMap.wrapT = RepeatWrapping;
  wallMap.repeat.set(Math.max(width, depth) / 3.2, height / 2.8);
  wallMap.needsUpdate = true;

  const mesh = new Mesh(
    new BoxGeometry(width, height, depth),
    new MeshStandardMaterial({
      color: '#ffffff',
      map: wallMap,
      roughness: 0.86,
      metalness: 0.02
    })
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addBuildingWindows(group: Group, cfg: BuildingArchetype, scale: number): void {
  const width = cfg.width * scale;
  const depth = cfg.depth * scale;
  const height = cfg.height * scale;
  const frameWidth = 0.95 * scale;
  const frameHeight = 0.86 * scale;
  const frameDepth = 0.08;
  const glassWidth = 0.72 * scale;
  const glassHeight = 0.62 * scale;
  const glassDepth = 0.1;

  const frontZ = depth / 2 + 0.02;
  const totalWindowWidth = width * 0.78;
  const spacingX = totalWindowWidth / Math.max(1, cfg.columns - 1);
  const startX = -totalWindowWidth / 2;

  const usableHeight = Math.max(2.6, height - 2.2 * scale);
  const floorStep = usableHeight / Math.max(1, cfg.floors);
  const startY = 2.0 * scale;

  for (let row = 0; row < cfg.floors; row += 1) {
    for (let col = 0; col < cfg.columns; col += 1) {
      const wx = startX + col * spacingX;
      const wy = startY + row * floorStep;

      createBlock(group, frameWidth, frameHeight, frameDepth, wx, wy, frontZ + 0.01, cfg.windowFrameColor, 0.75, 0);
      createBlock(group, glassWidth, glassHeight, glassDepth, wx, wy, frontZ, cfg.windowGlassColor, 0.22, 0.08);
    }
  }
}

function createStreetBuilding(scene: Scene, type: BuildingType, x: number, z: number, rotationY: number, scale: number): void {
  const cfg = archetypes[type];
  const width = cfg.width * scale;
  const depth = cfg.depth * scale;
  const height = cfg.height * scale;

  const group = new Group();
  group.position.set(x, getSurfaceTopY(x, z), z);
  group.rotation.y = rotationY;

  createTexturedWallBlock(group, width, height, depth, 0, height / 2, 0, cfg.wallTexture);
  createBlock(group, width + 0.45 * scale, 0.22 * scale, depth + 0.45 * scale, 0, 0.11 * scale, 0, '#b9ad98', 0.9, 0);
  createBlock(group, width + 0.65 * scale, 0.34 * scale, depth + 0.65 * scale, 0, height + 0.17 * scale, 0, cfg.roofColor, 0.84, 0.02);

  const doorZ = depth / 2 + 0.05;
  createBlock(group, 0.95 * scale, 2.0 * scale, 0.12, 0, 1.0 * scale, doorZ, cfg.doorColor, 0.72, 0.02);
  createBlock(group, 1.2 * scale, 2.2 * scale, 0.07, 0, 1.1 * scale, doorZ + 0.06, '#c8c3b9', 0.86, 0);

  addBuildingWindows(group, cfg, scale);

  scene.add(group);
}

function addRoad(scene: Scene, center: number, axis: Axis): void {
  if (axis === 'x') {
    createBlock(scene, MAP_SIZE, 0.08, ROAD_WIDTH, 0, 0.04, center, '#3d424a', 0.92, 0.01);
    createBlock(scene, MAP_SIZE, 0.06, SIDEWALK_WIDTH, 0, 0.03, center - ROAD_HALF - SIDEWALK_WIDTH / 2, '#c8c3b7', 0.92, 0);
    createBlock(scene, MAP_SIZE, 0.06, SIDEWALK_WIDTH, 0, 0.03, center + ROAD_HALF + SIDEWALK_WIDTH / 2, '#c8c3b7', 0.92, 0);
    return;
  }

  createBlock(scene, ROAD_WIDTH, 0.08, MAP_SIZE, center, 0.04, 0, '#3d424a', 0.92, 0.01);
  createBlock(scene, SIDEWALK_WIDTH, 0.06, MAP_SIZE, center - ROAD_HALF - SIDEWALK_WIDTH / 2, 0.03, 0, '#c8c3b7', 0.92, 0);
  createBlock(scene, SIDEWALK_WIDTH, 0.06, MAP_SIZE, center + ROAD_HALF + SIDEWALK_WIDTH / 2, 0.03, 0, '#c8c3b7', 0.92, 0);
}

function addRoadNetwork(scene: Scene): void {
  createBlock(scene, MAP_SIZE, 0.03, MAP_SIZE, 0, 0.015, 0, '#7a9d68', 0.96, 0);

  for (const center of STREET_CENTERS) {
    addRoad(scene, center, 'x');
    addRoad(scene, center, 'z');
  }
}

function getSurfaceTopY(x: number, z: number): number {
  let top = 0.03;

  for (const center of STREET_CENTERS) {
    const dx = Math.abs(x - center);
    const dz = Math.abs(z - center);

    if (dx <= ROAD_HALF || dz <= ROAD_HALF) {
      top = Math.max(top, 0.08);
    } else if (dx <= ROAD_HALF + SIDEWALK_WIDTH || dz <= ROAD_HALF + SIDEWALK_WIDTH) {
      top = Math.max(top, 0.06);
    }
  }

  return top;
}

function createSquareObstacle(centerX: number, centerZ: number, radius: number, extraPadding = 0): CollisionObstacle {
  const padded = radius + extraPadding;
  return {
    minX: centerX - padded,
    maxX: centerX + padded,
    minZ: centerZ - padded,
    maxZ: centerZ + padded
  };
}

function overlapsObstacle(a: CollisionObstacle, b: CollisionObstacle): boolean {
  return a.minX < b.maxX && a.maxX > b.minX && a.minZ < b.maxZ && a.maxZ > b.minZ;
}

function isObstacleFree(centerX: number, centerZ: number, radius: number, blocked: CollisionObstacle[]): boolean {
  const mapInset = 1.2;
  if (centerX - radius < -HALF_MAP + mapInset || centerX + radius > HALF_MAP - mapInset) return false;
  if (centerZ - radius < -HALF_MAP + mapInset || centerZ + radius > HALF_MAP - mapInset) return false;

  const probe = createSquareObstacle(centerX, centerZ, radius);
  for (const obstacle of blocked) {
    if (overlapsObstacle(probe, obstacle)) {
      return false;
    }
  }

  return true;
}

function seeded01(seed: number): number {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453123;
  return value - Math.floor(value);
}

function getCollectorConfig(type: CollectorType): { radius: number; y: number; capacity: number } {
  if (type === 'bin_small') return { radius: 0.36, y: 0.36, capacity: 3 };
  if (type === 'bin_medium') return { radius: 0.56, y: 0.56, capacity: 15 };
  return { radius: 0.88, y: 0.72, capacity: 40 };
}

function createCollectorMesh(type: CollectorType): Mesh {
  if (type === 'bin_small') {
    return new Mesh(
      new CylinderGeometry(0.26, 0.29, 0.7, 16),
      new MeshStandardMaterial({
        color: '#ffffff',
        map: binSmallBaseColor,
        roughnessMap: binSmallRoughness,
        metalnessMap: binSmallMetalness,
        normalMap: binSmallNormal,
        roughness: 1,
        metalness: 1
      })
    );
  }

  if (type === 'bin_medium') {
    return new Mesh(
      new CylinderGeometry(0.42, 0.46, 1.1, 16),
      new MeshStandardMaterial({
        color: '#ffffff',
        map: binMediumBaseColor,
        roughnessMap: binMediumRoughness,
        metalnessMap: binMediumMetalness,
        normalMap: binMediumNormal,
        roughness: 1,
        metalness: 1
      })
    );
  }

  const sideMaterial = new MeshStandardMaterial({
    color: '#ffffff',
    map: tankSideBaseColor,
    roughnessMap: tankSideRoughness,
    metalnessMap: tankSideMetalness,
    normalMap: tankSideNormal,
    roughness: 1,
    metalness: 1
  });

  const lidMaterial = new MeshStandardMaterial({
    color: '#ffffff',
    map: tankLidBaseColor,
    roughnessMap: tankLidRoughness,
    metalnessMap: tankLidMetalness,
    normalMap: tankLidNormal,
    roughness: 1,
    metalness: 1
  });

  return new Mesh(
    new BoxGeometry(1.4, 1.4, 1.4),
    [sideMaterial, sideMaterial, lidMaterial, sideMaterial, sideMaterial, sideMaterial]
  );
}

function getTrashRadius(type: TrashType): number {
  if (type === 'paper') return 0.24;
  if (type === 'plasticBottle') return 0.18;
  if (type === 'banana') return 0.2;
  if (type === 'cigarettePack') return 0.14;
  if (type === 'box') return 0.22;
  return 0.3;
}

function getTrashY(type: TrashType): number {
  if (type === 'paper') return 0.012;
  if (type === 'banana') return 0.012;
  if (type === 'plasticBottle') return 0.22;
  if (type === 'cigarettePack') return 0.03;
  if (type === 'box') return 0.12;
  return 0.28;
}

function createTrashMesh(type: TrashType): Mesh {
  if (type === 'paper') {
    return new Mesh(
      new PlaneGeometry(0.52, 0.34),
      new MeshStandardMaterial({
        color: '#ffffff',
        map: paperBaseColor,
        roughness: 0.98,
        metalness: 0,
        side: DoubleSide
      })
    );
  }

  if (type === 'plasticBottle') {
    return new Mesh(
      new CylinderGeometry(0.08, 0.05, 0.42, 16),
      new MeshStandardMaterial({
        color: '#ffffff',
        map: plasticBottleBaseColor,
        roughness: 0.35,
        metalness: 0.04
      })
    );
  }

  if (type === 'banana') {
    return new Mesh(
      new PlaneGeometry(0.34, 0.16),
      new MeshStandardMaterial({
        color: '#ffffff',
        map: bananaBaseColor,
        roughness: 0.95,
        metalness: 0,
        side: DoubleSide,
        transparent: true,
        alphaTest: 0.45
      })
    );
  }

  if (type === 'cigarettePack') {
    return new Mesh(
      new BoxGeometry(0.16, 0.05, 0.14),
      new MeshStandardMaterial({
        color: '#ffffff',
        map: cigarettePackBaseColor,
        roughness: 0.72,
        metalness: 0
      })
    );
  }

  if (type === 'box') {
    return new Mesh(
      new BoxGeometry(0.32, 0.24, 0.26),
      new MeshStandardMaterial({
        color: '#ffffff',
        map: boxBaseColor,
        roughness: 0.9,
        metalness: 0.02
      })
    );
  }

  const bulk = new Mesh(
    new ConeGeometry(0.28, 0.54, 4),
    new MeshStandardMaterial({
      color: '#ffffff',
      map: bulkBaseColor,
      roughness: 0.94,
      metalness: 0
    })
  );
  bulk.rotation.y = Math.PI / 4;
  return bulk;
}

function getBuildableSegments(min: number, max: number, roadCenters: readonly number[]): Segment[] {
  const segments: Segment[] = [];
  const crossingClearance = ROAD_HALF + SIDEWALK_WIDTH + CROSSING_CLEARANCE_PADDING;

  let cursor = min;
  for (const center of roadCenters) {
    const end = center - crossingClearance;
    if (end - cursor >= 4.8) {
      segments.push({ start: cursor, end });
    }
    cursor = center + crossingClearance;
  }

  if (max - cursor >= 4.8) {
    segments.push({ start: cursor, end: max });
  }

  return segments;
}

function tryPickFittingType(maxWidth: number, preferredIndex: number): { type: BuildingType; nextIndex: number } | null {
  const preferredType = placementPattern[preferredIndex % placementPattern.length];
  const preferredWidth = archetypes[preferredType].width * denseScaleByType[preferredType];
  if (preferredWidth <= maxWidth) {
    return { type: preferredType, nextIndex: preferredIndex + 1 };
  }

  const fallbackTypes: BuildingType[] = ['single', 'townhouse', 'apartment3f'];
  for (const type of fallbackTypes) {
    const width = archetypes[type].width * denseScaleByType[type];
    if (width <= maxWidth) {
      return { type, nextIndex: preferredIndex + 1 };
    }
  }

  return null;
}

function placeBuildingsAlongSegment(
  scene: Scene,
  collisionObstacles: CollisionObstacle[],
  buildingPlacements: BuildingPlacement[],
  axis: Axis,
  fixedCoord: number,
  side: -1 | 1,
  segment: Segment,
  seed: number
): number {
  let cursor = segment.start + 0.35;
  let patternIndex = seed;

  while (cursor < segment.end - 3.8) {
    const maxWidth = segment.end - cursor;
    const pick = tryPickFittingType(maxWidth, patternIndex);
    if (!pick) {
      break;
    }

    const type = pick.type;
    patternIndex = pick.nextIndex;

    const scale = denseScaleByType[type];
    const cfg = archetypes[type];
    const width = cfg.width * scale;
    const depth = cfg.depth * scale;

    const along = cursor + width / 2;
    const perpendicular = fixedCoord + side * (ROAD_HALF + SIDEWALK_WIDTH + depth / 2 + BUILDING_SETBACK);

    if (axis === 'x') {
      const rotationY = side === -1 ? 0 : Math.PI;
      createStreetBuilding(scene, type, along, perpendicular, rotationY, scale);
      addBuildingCollisionObstacle(collisionObstacles, along, perpendicular, width + 0.65 * scale, depth + 0.65 * scale, rotationY);
      buildingPlacements.push({
        centerX: along,
        centerZ: perpendicular,
        rotationY,
        width: width + 0.65 * scale,
        depth: depth + 0.65 * scale
      });
    } else {
      const rotationY = side === -1 ? -Math.PI / 2 : Math.PI / 2;
      createStreetBuilding(scene, type, perpendicular, along, rotationY, scale);
      addBuildingCollisionObstacle(collisionObstacles, perpendicular, along, width + 0.65 * scale, depth + 0.65 * scale, rotationY);
      buildingPlacements.push({
        centerX: perpendicular,
        centerZ: along,
        rotationY,
        width: width + 0.65 * scale,
        depth: depth + 0.65 * scale
      });
    }

    cursor += width + BUILDING_GAP;
  }

  return patternIndex;
}

function addBuildingCollisionObstacle(
  collisionObstacles: CollisionObstacle[],
  centerX: number,
  centerZ: number,
  width: number,
  depth: number,
  rotationY: number
): void {
  const absCos = Math.abs(Math.cos(rotationY));
  const absSin = Math.abs(Math.sin(rotationY));

  const halfX = absCos * (width / 2) + absSin * (depth / 2);
  const halfZ = absSin * (width / 2) + absCos * (depth / 2);
  const inset = 0.08;

  collisionObstacles.push({
    minX: centerX - halfX + inset,
    maxX: centerX + halfX - inset,
    minZ: centerZ - halfZ + inset,
    maxZ: centerZ + halfZ - inset
  });
}

function addDenseStreetFronts(
  scene: Scene,
  collisionObstacles: CollisionObstacle[],
  buildingPlacements: BuildingPlacement[]
): void {
  const min = -HALF_MAP + 1;
  const max = HALF_MAP - 1;
  const segments = getBuildableSegments(min, max, STREET_CENTERS);

  let seed = 0;

  // Buildings along both sides of horizontal streets.
  for (const z of STREET_CENTERS) {
    for (const side of [-1, 1] as const) {
      for (const segment of segments) {
        seed = placeBuildingsAlongSegment(
          scene,
          collisionObstacles,
          buildingPlacements,
          'x',
          z,
          side,
          segment,
          seed + (z > 0 ? 1 : 0)
        );
      }
    }
  }

  // Buildings along both sides of vertical streets.
  for (const x of STREET_CENTERS) {
    for (const side of [-1, 1] as const) {
      for (const segment of segments) {
        seed = placeBuildingsAlongSegment(
          scene,
          collisionObstacles,
          buildingPlacements,
          'z',
          x,
          side,
          segment,
          seed + (x > 0 ? 2 : 0)
        );
      }
    }
  }
}

function addCollectorsNearBuildings(
  scene: Scene,
  buildingPlacements: BuildingPlacement[],
  buildingObstacles: CollisionObstacle[],
  maxCollectors: number
): { collectors: CollectorEntity[]; collectorObstacles: CollisionObstacle[] } {
  const collectors: CollectorEntity[] = [];
  const collectorObstacles: CollisionObstacle[] = [];
  let collectorId = 1;

  for (let index = 0; index < buildingPlacements.length; index += 1) {
    if (index % 4 !== 0) {
      continue;
    }

    const placement = buildingPlacements[index];
    const type = COLLECTOR_TYPE_CYCLE[Math.floor(index / 4) % COLLECTOR_TYPE_CYCLE.length];
    const cfg = getCollectorConfig(type);

    const frontX = Math.sin(placement.rotationY);
    const frontZ = Math.cos(placement.rotationY);
    const sideX = Math.cos(placement.rotationY);
    const sideZ = -Math.sin(placement.rotationY);
    const frontDistance = placement.depth / 2 + cfg.radius + 0.28;
    const lateralVariants = [0, placement.width * 0.22, -placement.width * 0.22];

    let placed = false;
    for (const lateral of lateralVariants) {
      const x = placement.centerX + frontX * frontDistance + sideX * lateral;
      const z = placement.centerZ + frontZ * frontDistance + sideZ * lateral;

      const blocked = [...buildingObstacles, ...collectorObstacles];
      if (!isObstacleFree(x, z, cfg.radius + 0.04, blocked)) {
        continue;
      }

      const mesh = createCollectorMesh(type);
      mesh.position.set(x, getSurfaceTopY(x, z) + cfg.y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);

      collectors.push(new CollectorEntity(`collector-${collectorId}`, type, cfg.capacity, mesh));
      collectorObstacles.push(createSquareObstacle(x, z, cfg.radius, 0.04));
      collectorId += 1;
      placed = true;
      break;
    }

    if (collectors.length >= maxCollectors) {
      break;
    }

    if (!placed) {
      continue;
    }
  }

  return { collectors, collectorObstacles };
}

function addTrashOnFreePlaces(
  scene: Scene,
  buildingObstacles: CollisionObstacle[],
  collectorObstacles: CollisionObstacle[],
  targetCount: number
): TrashEntity[] {
  const trashItems: TrashEntity[] = [];
  const trashObstacles: CollisionObstacle[] = [];
  const maxAttempts = 7000;

  for (let attempt = 0; attempt < maxAttempts && trashItems.length < targetCount; attempt += 1) {
    const type = TRASH_TYPES[attempt % TRASH_TYPES.length];
    const radius = getTrashRadius(type);

    const x = -HALF_MAP + 2 + seeded01(attempt + 11) * (MAP_SIZE - 4);
    const z = -HALF_MAP + 2 + seeded01(attempt + 97) * (MAP_SIZE - 4);
    const blocked = [...buildingObstacles, ...collectorObstacles, ...trashObstacles];
    if (!isObstacleFree(x, z, radius, blocked)) {
      continue;
    }

    const mesh = createTrashMesh(type);
    mesh.position.set(x, getSurfaceTopY(x, z) + getTrashY(type), z);
    const randomYaw = seeded01(attempt + 157) * Math.PI * 2;
    if (type === 'paper' || type === 'banana') {
      const yawQuat = new Quaternion().setFromAxisAngle(WORLD_UP, randomYaw);
      mesh.quaternion.copy(yawQuat).multiply(FLAT_TRASH_QUAT);
    } else {
      mesh.rotation.y = randomYaw;
    }
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);

    trashItems.push(new TrashEntity(`trash-${trashItems.length + 1}`, type, mesh));
    trashObstacles.push(createSquareObstacle(x, z, radius, 0.02));
  }

  return trashItems;
}

function createConfiguredCityLevel(scene: Scene, preset: CityLevelPreset): LevelData {
  applyCityLevelPreset(preset);
  const spawn = preset.spawn.clone();
  const collisionObstacles: CollisionObstacle[] = [];
  const buildingPlacements: BuildingPlacement[] = [];
  addRoadNetwork(scene);
  addDenseStreetFronts(scene, collisionObstacles, buildingPlacements);
  const placementObstacles = [...collisionObstacles, createSquareObstacle(spawn.x, spawn.z, 2.6)];
  const collectorPlacement = addCollectorsNearBuildings(
    scene,
    buildingPlacements,
    placementObstacles,
    CONFIGURED_COLLECTOR_COUNT
  );
  const totalCollectorCapacity = collectorPlacement.collectors.reduce((sum, collector) => sum + collector.capacity, 0);
  const desiredTrashCount = CONFIGURED_TRASH_COUNT ?? totalCollectorCapacity;
  const safeTrashCount = Math.max(0, Math.min(desiredTrashCount, totalCollectorCapacity));
  const trashItems = addTrashOnFreePlaces(
    scene,
    placementObstacles,
    collectorPlacement.collectorObstacles,
    safeTrashCount
  );

  return {
    trashItems,
    collectors: collectorPlacement.collectors,
    collisionObstacles,
    spawn,
    bounds: {
      minX: -HALF_MAP + 2,
      maxX: HALF_MAP - 2,
      minZ: -HALF_MAP + 2,
      maxZ: HALF_MAP - 2
    }
  };
}

export function createCityDemoLevel(scene: Scene): LevelData {
  return createConfiguredCityLevel(scene, CITY_DEMO_PRESET);
}

export function createCityQuarterLevel(scene: Scene): LevelData {
  return createConfiguredCityLevel(scene, CITY_QUARTER_PRESET);
}
