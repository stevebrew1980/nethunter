export const WORLD_SCALE = 0.25;
export const SVG_CENTER_X = 500;
export const SVG_CENTER_Y = 305;

export interface WorldPoint2D {
  x: number;
  z: number;
}

export interface CameraGoal {
  position: { x: number; y: number; z: number };
  target: { x: number; y: number; z: number };
}

export interface TouchPoint2D {
  x: number;
  y: number;
}

export function svgToWorld(svgX: number, svgY: number): WorldPoint2D {
  return {
    x: (svgX - SVG_CENTER_X) * WORLD_SCALE,
    z: (svgY - SVG_CENTER_Y) * WORLD_SCALE,
  };
}

export function svgSizeToWorld(svgSize: number): number {
  return svgSize * WORLD_SCALE;
}

export function worldDistance2D(a: WorldPoint2D, b: WorldPoint2D): number {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dz * dz);
}

/**
 * Computes the panoramic overview framing Neo-Veridia Metro & Veridia Bay.
 */
export function getMetroOverviewGoal(aspect = 1.6): CameraGoal {
  const tightBoost = aspect < 0.85 ? 1.38 : aspect < 1.15 ? 1.15 : 1;
  return {
    position: {
      x: 8 * tightBoost,
      y: 136 * tightBoost,
      z: 178 * tightBoost,
    },
    target: { x: 2, y: 2, z: 10 },
  };
}

/**
 * Smoothly zooms into a selected city/district so its buildings and streets fill the frame.
 */
export function getDistrictCameraGoal(
  centerSvgX: number,
  centerSvgY: number,
  azimuthRad = 0.52,
  aspect = 1.6
): CameraGoal {
  const center = svgToWorld(centerSvgX, centerSvgY);
  const distScale = aspect < 0.85 ? 1.24 : 1;
  const radius = 58 * distScale;
  const height = 42 * distScale;
  return {
    position: {
      x: center.x + Math.sin(azimuthRad) * radius,
      y: height,
      z: center.z + Math.cos(azimuthRad) * radius,
    },
    target: {
      x: center.x,
      y: 4,
      z: center.z,
    },
  };
}

export interface BuildingObstacle {
  worldX: number;
  worldZ: number;
  width: number;
  depth: number;
  height: number;
}

/**
 * Picks a camera azimuth around a target building that avoids taller neighbors occluding the view.
 * Prefers a pleasant front-SE angle when multiple directions are clear.
 */
export function pickClearBuildingAzimuth(
  target: BuildingObstacle,
  neighbors: BuildingObstacle[],
  preferredAzimuth = 0.65
): number {
  const candidates = 12;
  let bestAz = preferredAzimuth;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let i = 0; i < candidates; i += 1) {
    const az = (i / candidates) * Math.PI * 2;
    const dirX = Math.sin(az);
    const dirZ = Math.cos(az);
    let occlusionScore = 0;

    for (const n of neighbors) {
      if (n.worldX === target.worldX && n.worldZ === target.worldZ) continue;
      if (n.height <= target.height * 0.62) continue;

      const relX = n.worldX - target.worldX;
      const relZ = n.worldZ - target.worldZ;
      const along = relX * dirX + relZ * dirZ;
      if (along <= 0.5 || along > 42) continue;

      const perp = Math.abs(relX * -dirZ + relZ * dirX);
      const halfSpan = Math.max(n.width, n.depth) * 0.55 + 2.6;
      if (perp < halfSpan) {
        const heightExcess = Math.max(1, n.height - target.height * 0.5);
        const closeness = 1 - Math.min(1, along / 42);
        const centerFactor = 1 - perp / halfSpan;
        occlusionScore += heightExcess * (0.4 + closeness * 1.4) * (0.5 + centerFactor);
      }
    }

    // Gentle tie-break toward preferredAzimuth so clear buildings share a cohesive angle
    const angleDiff = Math.abs(normalizeAngleDelta(az - preferredAzimuth));
    const totalScore = occlusionScore + angleDiff * 0.35;
    if (totalScore < bestScore) {
      bestScore = totalScore;
      bestAz = az;
    }
  }

  return bestAz;
}

/**
 * Frames an individual selectable building close enough to inspect facade details & nearby devices.
 */
export function getBuildingCameraGoal(
  worldX: number,
  worldZ: number,
  buildingHeight: number,
  azimuthRad = 0.65,
  aspect = 1.6
): CameraGoal {
  const distScale = aspect < 0.85 ? 1.24 : 1;
  const radius = Math.max(24, 17 + buildingHeight * 0.96) * distScale;
  const height = Math.max(19, buildingHeight * 0.98 + 10) * distScale;
  const lookY = Math.max(2.6, buildingHeight * 0.42);
  return {
    position: {
      x: worldX + Math.sin(azimuthRad) * radius,
      y: height,
      z: worldZ + Math.cos(azimuthRad) * radius,
    },
    target: {
      x: worldX,
      y: lookY,
      z: worldZ,
    },
  };
}

/**
 * Computes distance and angle (in radians) between two touch points for pinch-to-zoom and twist-to-rotate.
 */
export function getTouchGestureMetrics(a: TouchPoint2D, b: TouchPoint2D): {
  distance: number;
  angleRad: number;
  midX: number;
  midY: number;
} {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return {
    distance: Math.sqrt(dx * dx + dy * dy),
    angleRad: Math.atan2(dy, dx),
    midX: (a.x + b.x) * 0.5,
    midY: (a.y + b.y) * 0.5,
  };
}

/**
 * Wraps an angle delta into [-PI, PI] so two-finger twist rotation never jumps across +/-180 deg.
 */
export function normalizeAngleDelta(deltaRad: number): number {
  let d = deltaRad;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function clampCameraDistance(distance: number, min = 14, max = 260): number {
  return Math.max(min, Math.min(max, distance));
}

export function isCameraGoalSettled(
  currentPos: { x: number; y: number; z: number },
  currentTarget: { x: number; y: number; z: number },
  goal: CameraGoal,
  epsilon = 0.12
): boolean {
  const posDist = Math.hypot(
    currentPos.x - goal.position.x,
    currentPos.y - goal.position.y,
    currentPos.z - goal.position.z
  );
  const tgtDist = Math.hypot(
    currentTarget.x - goal.target.x,
    currentTarget.y - goal.target.y,
    currentTarget.z - goal.target.z
  );
  return posDist <= epsilon && tgtDist <= epsilon;
}
