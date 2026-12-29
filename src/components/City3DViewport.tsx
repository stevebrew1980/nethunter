import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  Compass,
} from 'lucide-react';
import { buildCity3DWorld, City3DWorld } from '../engine/city3dBuilder';
import {
  clampCameraDistance,
  CameraGoal,
  getBuildingCameraGoal,
  getDistrictCameraGoal,
  getMetroOverviewGoal,
  getTouchGestureMetrics,
  isCameraGoalSettled,
  normalizeAngleDelta,
  pickClearBuildingAzimuth,
  svgToWorld,
} from '../engine/cityCameraMath';
import { CityBuilding, findBuildingById, getBuildingsByDistrict } from '../engine/cityBuildings';
import { CITY_DISTRICTS } from '../engine/cityWorld';

export interface City3DViewportProps {
  /** Currently focused district/city id ('all' or null = full metro overview) */
  focusedDistrictId: string | null;
  /** District where player avatar pin currently stands */
  playerDistrictId: string;
  /** Currently selected public building id */
  selectedBuildingId: string | null;
  /** Active recon base building id (highlighted in emerald green) */
  activeBaseId: string | null;
  /** Called when user taps/clicks a district ground pad */
  onSelectDistrict: (districtId: string) => void;
  /** Called when user taps/clicks a selectable building */
  onSelectBuilding: (building: CityBuilding) => void;
  /** Optional handler to open the full-screen 3D city explorer */
  onExpand?: () => void;
  /** Optional callback to fall back to the 2D SVG map if WebGL is unavailable */
  onFallbackTo2D?: () => void;
  /** Height CSS class for embedded vs fullscreen viewports */
  className?: string;
  /** Show compact inline HUD controls (overview, zoom, rotate) */
  showToolbar?: boolean;
  /** Position of the inline camera toolbar */
  toolbarPosition?: 'bottom-right' | 'top-right';
  /** Show bottom-left gesture hint overlay (disable when dock/toolbar occupies bottom edge) */
  showGestureHint?: boolean;
  /** Optional label for accessibility */
  ariaLabel?: string;
}

// Pre-allocated scratch math helpers (zero GC inside animation callbacks)
const _offset = new THREE.Vector3();
const _spherical = new THREE.Spherical();
const _pointer = new THREE.Vector2();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const City3DViewport: React.FC<City3DViewportProps> = ({
  focusedDistrictId,
  playerDistrictId,
  selectedBuildingId,
  activeBaseId,
  onSelectDistrict,
  onSelectBuilding,
  onExpand,
  onFallbackTo2D,
  className = 'h-[310px] sm:h-[360px]',
  showToolbar = true,
  toolbarPosition = 'bottom-right',
  showGestureHint = false,
  ariaLabel = 'Interactive 3D Neo-Veridia Metro city map',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const [viewLabel, setViewLabel] = useState<string>('Metro Overview');

  // Keep latest callbacks/props in refs so React UI updates never tear down the WebGL scene
  const callbacksRef = useRef({ onSelectDistrict, onSelectBuilding });
  callbacksRef.current = { onSelectDistrict, onSelectBuilding };

  const stateRef = useRef<{
    goal: CameraGoal | null;
    requestRender: () => void;
    camera: THREE.PerspectiveCamera | null;
    controls: OrbitControls | null;
    world: City3DWorld | null;
    applySelectionVisuals: () => void;
    rotateBy: (deltaRad: number) => void;
    zoomBy: (factor: number) => void;
    resetView: () => void;
  }>({
    goal: null,
    requestRender: () => {},
    camera: null,
    controls: null,
    world: null,
    applySelectionVisuals: () => {},
    rotateBy: () => {},
    zoomBy: () => {},
    resetView: () => {},
  });

  const selectionPropsRef = useRef({
    focusedDistrictId,
    playerDistrictId,
    selectedBuildingId,
    activeBaseId,
  });
  selectionPropsRef.current = {
    focusedDistrictId,
    playerDistrictId,
    selectedBuildingId,
    activeBaseId,
  };
  const mountedGoalAppliedRef = useRef(false);

  // Mount WebGLRenderer & Three.js scene ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL is unavailable on this device.');
      return;
    }

    const width = Math.max(100, container.clientWidth || 640);
    const height = Math.max(100, container.clientHeight || 360);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.setAttribute('data-testid', 'city-3d-canvas');
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const aspect = width / height;
    const initProps = selectionPropsRef.current;
    let initGoal: CameraGoal;
    let initLabel = 'Metro Overview';
    if (initProps.selectedBuildingId) {
      const b = findBuildingById(initProps.selectedBuildingId);
      if (b) {
        const az = pickClearBuildingAzimuth(b, getBuildingsByDistrict(b.districtId), 0.65);
        initGoal = getBuildingCameraGoal(b.worldX, b.worldZ, b.height, az, aspect);
        initLabel = b.name;
      } else {
        initGoal = getMetroOverviewGoal(aspect);
      }
    } else if (initProps.focusedDistrictId && initProps.focusedDistrictId !== 'all') {
      const d = CITY_DISTRICTS.find((x) => x.id === initProps.focusedDistrictId);
      if (d) {
        initGoal = getDistrictCameraGoal(d.centerX, d.centerY, 0.52, aspect);
        initLabel = d.shortName;
      } else {
        initGoal = getMetroOverviewGoal(aspect);
      }
    } else {
      initGoal = getMetroOverviewGoal(aspect);
    }
    setViewLabel(initLabel);

    const camera = new THREE.PerspectiveCamera(44, aspect, 0.5, 900);
    camera.position.set(initGoal.position.x, initGoal.position.y, initGoal.position.z);

    const world = buildCity3DWorld(renderer.capabilities.getMaxAnisotropy(), isSoftwareGl);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    world.scene.environment = envTex;
    pmremGenerator.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(initGoal.target.x, initGoal.target.y, initGoal.target.z);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 15;
    controls.maxDistance = 245;
    controls.minPolarAngle = 0.24;
    controls.maxPolarAngle = Math.PI / 2.12;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.9;
    controls.panSpeed = 0.85;
    // Allow single-finger orbit and native two-finger pinch dolly
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.update();

    if (!isSoftwareGl) {
      renderer.compile(world.scene, camera);
    }

    // Coalesced on-demand renderer with software-WebGL afterDraw pacing
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 70);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        let keepAnimating = false;
        const goal = stateRef.current.goal;
        if (goal) {
          const lambda = isSoftwareGl ? 10 : 5.5;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, goal.position.x, lambda, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, goal.position.y, lambda, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, goal.position.z, lambda, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, goal.target.x, lambda, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, goal.target.y, lambda, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, goal.target.z, lambda, dt);
          if (isCameraGoalSettled(camera.position, controls.target, goal, 0.25)) {
            camera.position.set(goal.position.x, goal.position.y, goal.position.z);
            controls.target.set(goal.target.x, goal.target.y, goal.target.z);
            stateRef.current.goal = null;
          } else {
            keepAnimating = true;
          }
        }

        const changed = controls.update();
        renderer.render(world.scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || keepAnimating || (!isSoftwareGl && changed))) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    const applySelectionVisuals = () => {
      const { focusedDistrictId: fDist, playerDistrictId: pDist, selectedBuildingId: sBld, activeBaseId: aBase } =
        selectionPropsRef.current;

      world.buildingHandles.forEach((handle, id) => {
        handle.selectRing.visible = id === sBld;
        handle.baseRing.visible = id === aBase;
        const scaleBump = id === sBld ? 1.35 : id === aBase ? 1.25 : 1.0;
        handle.beaconLight.scale.setScalar(scaleBump);
      });

      world.districtHandles.forEach((handle, id) => {
        const lineMat = handle.borderLine.material as THREE.LineBasicMaterial;
        if (id === pDist) {
          lineMat.color.setHex(0x34f5a8);
        } else if (id === fDist) {
          lineMat.color.setHex(0xf2b84b);
        } else {
          lineMat.color.setHex(0x345566);
        }
        handle.labelSprite.visible = !fDist || fDist === 'all' || fDist === id;
      });

      const playerDist = CITY_DISTRICTS.find((d) => d.id === pDist) ?? CITY_DISTRICTS[0];
      const pinPos = svgToWorld(playerDist.centerX, playerDist.centerY);
      world.playerPin.position.set(pinPos.x, 12, pinPos.z);

      requestRender();
    };

    const rotateBy = (deltaRad: number) => {
      stateRef.current.goal = null;
      _offset.copy(camera.position).sub(controls.target);
      _spherical.setFromVector3(_offset);
      _spherical.theta += deltaRad;
      _offset.setFromSpherical(_spherical);
      camera.position.copy(controls.target).add(_offset);
      controls.update();
      requestRender();
    };

    const zoomBy = (factor: number) => {
      stateRef.current.goal = null;
      _offset.copy(camera.position).sub(controls.target);
      const nextLen = clampCameraDistance(_offset.length() * factor, controls.minDistance, controls.maxDistance);
      _offset.setLength(nextLen);
      camera.position.copy(controls.target).add(_offset);
      controls.update();
      requestRender();
    };

    const resetView = () => {
      const rect = renderer.domElement.getBoundingClientRect();
      const aspect = rect.width / Math.max(1, rect.height);
      stateRef.current.goal = getMetroOverviewGoal(aspect);
      setViewLabel('Metro Overview');
      requestRender();
    };

    stateRef.current = {
      goal: null,
      requestRender,
      camera,
      controls,
      world,
      applySelectionVisuals,
      rotateBy,
      zoomBy,
      resetView,
    };

    // Cancel any scripted fly-to as soon as user interacts manually
    const onControlStart = () => {
      stateRef.current.goal = null;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    // Custom two-finger pinch-zoom + twist-to-rotate touch gesture layer
    let prevTouchDistance: number | null = null;
    let prevTouchAngle: number | null = null;
    let isMultiTouch = false;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        isMultiTouch = true;
        stateRef.current.goal = null;
        const m = getTouchGestureMetrics(
          { x: e.touches[0].clientX, y: e.touches[0].clientY },
          { x: e.touches[1].clientX, y: e.touches[1].clientY }
        );
        prevTouchDistance = m.distance;
        prevTouchAngle = m.angleRad;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && prevTouchDistance !== null && prevTouchAngle !== null) {
        e.preventDefault();
        const m = getTouchGestureMetrics(
          { x: e.touches[0].clientX, y: e.touches[0].clientY },
          { x: e.touches[1].clientX, y: e.touches[1].clientY }
        );
        // Apply two-finger twist rotation smoothly around current target
        const angleDelta = normalizeAngleDelta(m.angleRad - prevTouchAngle);
        if (Math.abs(angleDelta) > 0.002 && Math.abs(angleDelta) < 0.6) {
          _offset.copy(camera.position).sub(controls.target);
          _spherical.setFromVector3(_offset);
          _spherical.theta -= angleDelta * 1.1;
          _offset.setFromSpherical(_spherical);
          camera.position.copy(controls.target).add(_offset);
        }
        // Apply pinch zoom delta smoothly
        if (m.distance > 12 && prevTouchDistance > 12) {
          const pinchFactor = prevTouchDistance / m.distance;
          if (Math.abs(pinchFactor - 1) > 0.005) {
            _offset.copy(camera.position).sub(controls.target);
            const nextLen = clampCameraDistance(
              _offset.length() * pinchFactor,
              controls.minDistance,
              controls.maxDistance
            );
            _offset.setLength(nextLen);
            camera.position.copy(controls.target).add(_offset);
          }
        }
        prevTouchDistance = m.distance;
        prevTouchAngle = m.angleRad;
        controls.update();
        requestRender();
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        prevTouchDistance = null;
        prevTouchAngle = null;
        if (e.touches.length === 0) {
          window.setTimeout(() => {
            isMultiTouch = false;
          }, 80);
        }
      }
    };

    // Click/tap raycasting (distinguishes drag from tap via pointer distance threshold)
    const raycaster = new THREE.Raycaster();
    let downX = 0;
    let downY = 0;
    let lastHoverTs = 0;

    const pickAt = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(world.interactables, false);
      return hits.length > 0 ? hits[0].object : null;
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (isMultiTouch) return;
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 8) return; // drag/orbit, not a click/tap

      const hit = pickAt(e.clientX, e.clientY);
      if (!hit) return;

      const data = hit.userData as { kind?: string; buildingId?: string; districtId?: string };
      if (data.kind === 'building' && data.buildingId) {
        const b = findBuildingById(data.buildingId);
        if (b) {
          callbacksRef.current.onSelectBuilding(b);
        }
      } else if (data.kind === 'district' && data.districtId) {
        callbacksRef.current.onSelectDistrict(data.districtId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTs < 65) return;
      lastHoverTs = now;
      if (e.buttons > 0) return;

      const hit = pickAt(e.clientX, e.clientY);
      const data = hit?.userData as { kind?: string; buildingId?: string; districtId?: string } | undefined;
      if (data?.kind === 'building' && data.buildingId) {
        const b = findBuildingById(data.buildingId);
        renderer.domElement.style.cursor = 'pointer';
        setHoveredName(b ? b.name : null);
      } else if (data?.kind === 'district' && data.districtId) {
        const d = CITY_DISTRICTS.find((x) => x.id === data.districtId);
        renderer.domElement.style.cursor = 'pointer';
        setHoveredName(d ? d.name : null);
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredName(null);
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D graphics context was reset.');
    };
    const onContextRestored = () => {
      setWebglError(null);
      requestRender();
    };

    renderer.domElement.addEventListener('touchstart', onTouchStart, { passive: true });
    renderer.domElement.addEventListener('touchmove', onTouchMove, { passive: false });
    renderer.domElement.addEventListener('touchend', onTouchEnd, { passive: true });
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(100, entry.contentRect.width);
        const h = Math.max(100, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    // Initial highlight sync & immediate synchronous first draw so remounting is never blank
    applySelectionVisuals();
    renderer.render(world.scene, camera);
    mountedGoalAppliedRef.current = true;

    return () => {
      disposed = true;
      mountedGoalAppliedRef.current = false;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('touchstart', onTouchStart);
      renderer.domElement.removeEventListener('touchmove', onTouchMove);
      renderer.domElement.removeEventListener('touchend', onTouchEnd);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      envTex.dispose();
      world.dispose();
      const gl = renderer.getContext();
      renderer.dispose();
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  // Sync ring highlights & floating pin when selection props change
  useEffect(() => {
    stateRef.current.applySelectionVisuals();
  }, [focusedDistrictId, playerDistrictId, selectedBuildingId, activeBaseId]);

  // Smoothly zoom camera whenever focused building changes
  const prevBuildingRef = useRef<string | null>(selectedBuildingId);
  useEffect(() => {
    if (!mountedGoalAppliedRef.current) return;
    if (prevBuildingRef.current === selectedBuildingId) return;
    prevBuildingRef.current = selectedBuildingId;
    const cam = stateRef.current.camera;
    if (!cam) return;
    const aspect = cam.aspect || 1.6;
    if (selectedBuildingId) {
      const b = findBuildingById(selectedBuildingId);
      if (b) {
        const az = pickClearBuildingAzimuth(b, getBuildingsByDistrict(b.districtId), 0.65);
        stateRef.current.goal = getBuildingCameraGoal(b.worldX, b.worldZ, b.height, az, aspect);
        setViewLabel(b.name);
        stateRef.current.requestRender();
      }
    }
  }, [selectedBuildingId]);

  // Smoothly zoom camera whenever focused district changes (without overriding a newly clicked building)
  const prevDistrictRef = useRef<string | null>(focusedDistrictId);
  useEffect(() => {
    if (!mountedGoalAppliedRef.current) return;
    if (prevDistrictRef.current === focusedDistrictId) return;
    prevDistrictRef.current = focusedDistrictId;
    const cam = stateRef.current.camera;
    if (!cam) return;
    const aspect = cam.aspect || 1.6;
    if (selectedBuildingId) {
      const b = findBuildingById(selectedBuildingId);
      if (b && b.districtId === focusedDistrictId) return;
    }
    if (focusedDistrictId && focusedDistrictId !== 'all') {
      const d = CITY_DISTRICTS.find((x) => x.id === focusedDistrictId);
      if (d) {
        stateRef.current.goal = getDistrictCameraGoal(d.centerX, d.centerY, 0.52, aspect);
        setViewLabel(d.shortName);
        stateRef.current.requestRender();
      }
    } else {
      stateRef.current.goal = getMetroOverviewGoal(aspect);
      setViewLabel('Metro Overview');
      stateRef.current.requestRender();
    }
  }, [focusedDistrictId, selectedBuildingId]);

  if (webglError) {
    return (
      <div
        className={`relative w-full ${className} rounded-lg bg-[#07131e] border border-[#24404d] flex flex-col items-center justify-center p-4 text-center gap-2`}
      >
        <p className="text-xs text-[#e6f5ef] font-medium">{webglError}</p>
        <p className="text-[11px] text-[#8ea6a0]">Switch to the 2D street map to continue navigating.</p>
        {onFallbackTo2D && (
          <button
            type="button"
            onClick={onFallbackTo2D}
            className="px-3 py-1.5 text-xs font-medium rounded bg-[#14303d] text-[#4cd8ff] border border-[#2c6680] cursor-pointer"
          >
            Open 2D Map
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${className} rounded-lg overflow-hidden bg-[#07131e] border border-[#24404d] select-none`}
      aria-label={ariaLabel}
      data-view-label={viewLabel}
    >
      {/* Dedicated empty mount ref for Three.js WebGL canvas */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Top-Left Minimal View Label (no backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 flex items-center gap-2 px-2.5 py-1 rounded bg-[#071018]/88 border border-[#26414f] text-[10px] sm:text-[11px]">
        <Compass className="w-3.5 h-3.5 text-[#34f5a8] shrink-0" aria-hidden="true" />
        <span className="font-semibold text-[#e6f5ef] whitespace-nowrap">{viewLabel}</span>
        {hoveredName && (
          <>
            <span className="text-[#4a6978]" aria-hidden="true">·</span>
            <span className="text-[#f2b84b] truncate max-w-[140px]">{hoveredName}</span>
          </>
        )}
      </div>

      {/* Top-Right Compact Expand Button (for embedded deck view) */}
      {onExpand && (
        <button
          type="button"
          onClick={onExpand}
          aria-label="Expand 3D city view"
          title="Open Fullscreen 3D City Explorer"
          className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 px-2.5 py-1 rounded bg-[#071018]/90 border border-[#2b4d5c] text-[10px] font-semibold text-[#4cd8ff] hover:border-[#34f5a8] hover:text-[#34f5a8] transition-colors cursor-pointer"
        >
          <Maximize2 className="w-3 h-3" aria-hidden="true" />
          <span>Expand 3D</span>
        </button>
      )}

      {/* Compact On-Screen Touch/Mouse Orbit & Zoom Controls */}
      {showToolbar && (
        <div
          className={`absolute right-2.5 z-10 flex items-center gap-1 bg-[#071018]/90 p-1 rounded-md border border-[#243f4d] ${
            toolbarPosition === 'top-right' ? 'top-14' : 'bottom-2.5'
          }`}
          role="group"
          aria-label="3D camera controls"
        >
          <button
            type="button"
            onClick={() => stateRef.current.rotateBy(-0.42)}
            aria-label="Rotate city left"
            title="Rotate left"
            className="w-8 h-8 flex items-center justify-center rounded text-[#c8e0e8] hover:bg-[#132630] hover:text-[#34f5a8] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => stateRef.current.rotateBy(0.42)}
            aria-label="Rotate city right"
            title="Rotate right"
            className="w-8 h-8 flex items-center justify-center rounded text-[#c8e0e8] hover:bg-[#132630] hover:text-[#34f5a8] transition-colors cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => stateRef.current.zoomBy(0.78)}
            aria-label="Zoom in"
            title="Zoom in"
            className="w-8 h-8 flex items-center justify-center rounded text-[#c8e0e8] hover:bg-[#132630] hover:text-[#34f5a8] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => stateRef.current.zoomBy(1.28)}
            aria-label="Zoom out"
            title="Zoom out"
            className="w-8 h-8 flex items-center justify-center rounded text-[#c8e0e8] hover:bg-[#132630] hover:text-[#34f5a8] transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              stateRef.current.resetView();
              callbacksRef.current.onSelectDistrict('all');
            }}
            aria-label="Reset camera to metro overview"
            title="Overview"
            className="px-2 h-8 text-[10px] font-semibold rounded text-[#f2b84b] hover:bg-[#1c1a10] transition-colors cursor-pointer whitespace-nowrap"
          >
            All
          </button>
        </div>
      )}

      {/* Optional Subtle Bottom-Left Gesture Hint (disabled in narrow deck / docked fullscreen) */}
      {showGestureHint && (
        <div className="pointer-events-none hidden md:flex absolute bottom-2.5 left-2.5 z-10 px-2 py-1 rounded bg-[#071018]/80 text-[10px] text-[#8ea6a0]">
          Drag / 2-finger rotate · Pinch / scroll zoom · Tap building
        </div>
      )}
    </div>
  );
};
