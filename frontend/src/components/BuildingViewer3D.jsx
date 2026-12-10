import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';

export default function BuildingViewer3D({ features, prediction }) {
  const mountRef = useRef(null);
  const { isDark, colors } = useTheme();

  const [shadingMode, setShadingMode] = useState('architectural'); // 'architectural' or 'thermal'
  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(true);

  const handleToggleAutoRotate = () => {
    setAutoRotate((prev) => {
      const next = !prev;
      autoRotateRef.current = next;
      return next;
    });
  };

  // References to preserve Three.js state across renders
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const buildingGroupRef = useRef(null);
  const compassGroupRef = useRef(null);
  const animFrameId = useRef(null);

  // Mouse interaction state
  const isDragging = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });
  const cameraDistance = useRef(16.4);
  const cameraRotation = useRef({ theta: Math.PI / 3.8, phi: Math.PI / 3.15 });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight || 440;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    cameraRef.current = camera;
    updateCameraPosition();

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 4. Lights (Architectural Daylight positioned South-West for Northern Hemisphere / Athens sun)
    const hemiLight = new THREE.HemisphereLight(
      isDark ? 0x93c5fd : 0xffffff,
      isDark ? 0x1e293b : 0x64748b,
      isDark ? 0.85 : 1.1
    );
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfffaed, isDark ? 1.45 : 1.85);
    dirLight.position.set(10, 21, 14); // South (+Z) solar exposure
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.bias = -0.0005;
    scene.add(dirLight);

    const softFill = new THREE.DirectionalLight(0x38bdf8, isDark ? 0.45 : 0.6);
    softFill.position.set(-14, 10, -12);
    scene.add(softFill);

    // 5. Cardinal Compass Ring (with N/E/S/W 3D Sprite Labels & Southern Sun Path)
    const compassGroup = new THREE.Group();
    compassGroupRef.current = compassGroup;
    createCompass(compassGroup, isDark);
    scene.add(compassGroup);

    // 6. Building Group
    const buildingGroup = new THREE.Group();
    buildingGroupRef.current = buildingGroup;
    scene.add(buildingGroup);

    // Rebuild immediately on mount/theme switch so canvas is never empty
    rebuildRealisticHouse(buildingGroup, features, prediction, shadingMode, isDark);

    // 7. Mouse & Touch Interaction
    const onMouseDown = (e) => {
      isDragging.current = true;
      previousMousePosition.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e) => {
      if (!isDragging.current) return;
      const deltaX = e.clientX - previousMousePosition.current.x;
      const deltaY = e.clientY - previousMousePosition.current.y;

      cameraRotation.current.theta -= deltaX * 0.009;
      cameraRotation.current.phi = Math.max(0.14, Math.min(Math.PI / 2.15, cameraRotation.current.phi - deltaY * 0.009));

      previousMousePosition.current = { x: e.clientX, y: e.clientY };
      updateCameraPosition();
    };

    const onMouseUp = () => {
      isDragging.current = false;
    };

    const onWheel = (e) => {
      e.preventDefault();
      cameraDistance.current = Math.max(7.0, Math.min(30, cameraDistance.current + e.deltaY * 0.012));
      updateCameraPosition();
    };

    const domElement = renderer.domElement;
    domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    domElement.addEventListener('wheel', onWheel, { passive: false });

    // 8. Resize Listener
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight || 440;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    window.addEventListener('resize', handleResize);

    // 9. Animation Loop
    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);
      if (autoRotateRef.current && !isDragging.current) {
        cameraRotation.current.theta += 0.0022;
        updateCameraPosition();
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animFrameId.current);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      domElement.removeEventListener('mousedown', onMouseDown);
      domElement.removeEventListener('wheel', onWheel);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [isDark]);

  function updateCameraPosition() {
    if (!cameraRef.current) return;
    const { theta, phi } = cameraRotation.current;
    const dist = cameraDistance.current;
    cameraRef.current.position.x = dist * Math.sin(phi) * Math.sin(theta);
    cameraRef.current.position.y = dist * Math.cos(phi);
    cameraRef.current.position.z = dist * Math.sin(phi) * Math.cos(theta);
    cameraRef.current.lookAt(0, 1.7, 0);
  }

  // Update Building Geometry whenever ANY of the 8 features, prediction, or shading mode changes
  useEffect(() => {
    if (!buildingGroupRef.current) return;
    rebuildRealisticHouse(buildingGroupRef.current, features, prediction, shadingMode, isDark);
  }, [features, prediction, shadingMode, isDark]);

  const distMode = Number(features.Glazing_Area_Distribution ?? 1);
  const glazPct = (Number(features.Glazing_Area ?? 0) * 100).toFixed(0);

  return (
    <div style={{
      backgroundColor: colors.bgCard,
      borderRadius: '16px',
      border: `1px solid ${colors.border}`,
      boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.4)' : '0 4px 20px rgba(0,0,0,0.06)',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* 3D Viewer Toolbar */}
      <div style={{
        padding: '12px 18px',
        backgroundColor: colors.bgSubtle,
        borderBottom: `1px solid ${colors.border}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '15px' }}>🏡</span>
          <span style={{ fontSize: '14px', fontWeight: '800', color: colors.textPrimary }}>
            Architectural Residential Twin
          </span>
          <span style={{
            fontSize: '11px',
            padding: '2px 8px',
            borderRadius: '12px',
            backgroundColor: isDark ? 'rgba(56, 189, 248, 0.15)' : '#e0f2fe',
            color: '#0284c7',
            fontWeight: '700'
          }}>
            {Number(features.Overall_Height) === 7.0 ? '2-Story Residence (7.0m)' : 'Single-Story Villa (3.5m)'}
          </span>
          <span style={{
            fontSize: '11px',
            padding: '2px 8px',
            borderRadius: '12px',
            backgroundColor: isDark ? 'rgba(250, 204, 21, 0.14)' : '#fef9c3',
            color: isDark ? '#facc15' : '#a16207',
            fontWeight: '700'
          }}>
            {getCompactnessFormLabel(features.Relative_Compactness)}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            display: 'flex',
            backgroundColor: isDark ? '#1e293b' : '#e2e8f0',
            borderRadius: '8px',
            padding: '2px'
          }}>
            <button
              onClick={() => setShadingMode('architectural')}
              style={{
                fontSize: '11px',
                fontWeight: '700',
                padding: '5px 12px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: shadingMode === 'architectural' ? colors.accentPrimary : 'transparent',
                color: shadingMode === 'architectural' ? '#ffffff' : colors.textSecondary,
                transition: 'all 0.15s ease'
              }}
            >
              Architectural Design
            </button>
            <button
              onClick={() => setShadingMode('thermal')}
              style={{
                fontSize: '11px',
                fontWeight: '700',
                padding: '5px 12px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: shadingMode === 'thermal' ? '#ef4444' : 'transparent',
                color: shadingMode === 'thermal' ? '#ffffff' : colors.textSecondary,
                transition: 'all 0.15s ease'
              }}
            >
              🔥 Thermal Infrared
            </button>
          </div>

          <button
            onClick={handleToggleAutoRotate}
            title="Toggle Auto-Rotation"
            style={{
              padding: '5px 12px',
              borderRadius: '6px',
              border: `1px solid ${colors.border}`,
              backgroundColor: autoRotate ? (isDark ? '#1e293b' : '#f1f5f9') : 'transparent',
              color: colors.textSecondary,
              fontSize: '11px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            {autoRotate ? '⏸ Pause' : '▶ Orbit'}
          </button>
        </div>
      </div>

      {/* 3D Canvas Mount Point */}
      <div
        ref={mountRef}
        style={{
          width: '100%',
          height: '440px',
          cursor: 'grab',
          position: 'relative'
        }}
      />

      {/* 3D Status Legend — Explicitly Reflects All 8 Parameters */}
      <div style={{
        padding: '10px 18px',
        backgroundColor: colors.bgSubtle,
        borderTop: `1px solid ${colors.border}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '10px',
        fontSize: '11px',
        color: colors.textSecondary
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          <span><strong>Compactness:</strong> {features.Relative_Compactness}</span>
          <span><strong>Surface:</strong> {features.Surface_Area} m²</span>
          <span><strong>Wall:</strong> {features.Wall_Area} m²</span>
          <span><strong>Roof:</strong> {features.Roof_Area} m²</span>
          <span><strong>Facing:</strong> {getOrientationName(features.Orientation)}</span>
          <span><strong>Glazing:</strong> {distMode === 0 ? '0% (None)' : `${glazPct}% • ${getDistributionShortName(distMode)}`}</span>
        </div>
        <span style={{ color: colors.textMuted }}>
          Drag to rotate &bull; Scroll to zoom
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// HELPER: Dispose Group Children Cleanly (including nested groups & textures)
// ============================================================================
function clearGroup(group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    if (child.children && child.children.length > 0) {
      clearGroup(child);
    }
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((m) => {
        if (m.map) m.map.dispose();
        m.dispose();
      });
    }
    group.remove(child);
  }
}

// ============================================================================
// HELPER: Rebuild Parametric 3D Residential Twin — Distinctly Reflecting All 8 Inputs
// ============================================================================
function rebuildRealisticHouse(group, features, prediction, mode, isDark) {
  clearGroup(group);

  // Normalize all 8 inputs across their exact UCI ENB2012 dataset ranges:
  // 1. Relative_Compactness : [0.62, 0.98] -> controls planform compactness (square cube -> elongated -> L-wing courtyard)
  // 2. Surface_Area         : [514.5, 808.5] -> controls total 3D envelope volume scale & translucent envelope boundary shell
  // 3. Wall_Area            : [245.0, 416.5] -> controls vertical wall height stretch, parapet height & structural wall bays
  // 4. Roof_Area            : [110.25, 220.5] -> controls horizontal roof footprint, eave overhang cantilever, roof pitch & PV array
  // 5. Overall_Height       : {3.5, 7.0} -> 1 story vs 2 stories + mid-slab cornice & balcony
  // 6. Orientation          : {2=N, 3=E, 4=S, 5=W} -> rotates primary entrance facade toward N/E/S/W compass & sun
  // 7. Glazing_Area         : {0, 0.10, 0.25, 0.40} -> window-to-wall glass ratio (0% = solid opaque walls!)
  // 8. Glazing_Area_Distribution : {0..5} -> 0=None, 1=Uniform (25%x4), 2..5=55% concentrated on N/E/S/W facade & 15% on others

  const compactness = Number(features.Relative_Compactness ?? 0.98);
  const surfaceArea = Number(features.Surface_Area ?? 514.5);
  const wallArea = Number(features.Wall_Area ?? 294.0);
  const roofArea = Number(features.Roof_Area ?? 110.25);
  const rawHeight = Number(features.Overall_Height ?? 7.0);
  const orientation = Number(features.Orientation ?? 2);
  const glazingRatio = Number(features.Glazing_Area ?? 0.10);
  const glazingDist = Number(features.Glazing_Area_Distribution ?? 1);

  const normComp = Math.max(0, Math.min(1, (compactness - 0.62) / (0.98 - 0.62))); // 1 = compact cube, 0 = sprawling
  const normSurf = Math.max(0, Math.min(1, (surfaceArea - 514.5) / (808.5 - 514.5))); // 0 -> 1 total envelope scale
  const normWall = Math.max(0, Math.min(1, (wallArea - 245.0) / (416.5 - 245.0))); // 0 -> 1 vertical wall area
  const normRoof = Math.max(0, Math.min(1, (roofArea - 110.25) / (220.5 - 110.25))); // 0 -> 1 roof spread & eaves

  const isTwoStory = rawHeight >= 5.25;

  // DISTINCT GEOMETRIC MAPPINGS (Zero parameter masking!):
  // - Surface_Area scales overall 3D envelope volume (0.86x -> 1.18x)
  const envelopeScale = 0.86 + 0.32 * normSurf;

  // - Relative_Compactness drives planform aspect ratio (1.00 square cube at 0.98 -> 2.05 sprawling bar + L-wing below 0.78)
  const planAspect = 1.0 + (1.0 - normComp) * 1.05;

  // - Roof_Area drives horizontal base footprint spread + visible cantilevered roof eaves (0.12 -> 0.56)
  const footprintBase = (2.50 + 0.95 * normRoof) * envelopeScale;
  // - Wall_Area widens facade perimeter slightly AND stretches floor-to-ceiling vertical wall height + adds structural pilasters
  const wallPerimeterBoost = 0.94 + 0.18 * normWall;

  const width = footprintBase * Math.sqrt(planAspect) * wallPerimeterBoost;
  const depth = (footprintBase / Math.sqrt(planAspect)) * (0.96 + 0.08 * normWall);

  // Story & parapet height respond visibly to Overall_Height AND Wall_Area
  const baseStoryH = isTwoStory ? 3.30 : 2.05;
  const height = baseStoryH * (0.86 + 0.34 * normWall);
  const parapetH = 0.06 + 0.24 * normWall; // Visible roof parapet curb grows with Wall_Area

  // Roof overhang & pitch respond visibly to Roof_Area (distinct from Surface_Area!)
  const roofOverhang = 0.12 + 0.46 * normRoof; // Deep cantilevered eaves at high Roof_Area without hiding windows
  const roofPitchHeight = (1.28 - 0.38 * normRoof) * (0.90 + 0.18 * normSurf);

  // Materials
  let wallMat, roofMat, trimMat, pilasterMat, plinthMat, glassMat, dominantGlassMat, doorMat, lawnMat;

  if (mode === 'thermal') {
    const heatLoad = prediction ? prediction.heating_load_kwh : 22.0;
    const coolLoad = prediction ? prediction.cooling_load_kwh : 24.0;
    const heatColor = getThermalColor(heatLoad, 8, 44);
    const roofColor = getThermalColor((heatLoad + coolLoad) * 0.55, 10, 45);

    wallMat = new THREE.MeshStandardMaterial({
      color: heatColor, roughness: 0.35, metalness: 0.1, emissive: heatColor, emissiveIntensity: 0.35
    });
    roofMat = new THREE.MeshStandardMaterial({
      color: roofColor, roughness: 0.4, emissive: roofColor, emissiveIntensity: 0.42
    });
    trimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, emissive: 0xffffff, emissiveIntensity: 0.18 });
    pilasterMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3, emissive: 0xfacc15, emissiveIntensity: 0.28 });
    plinthMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.6 });
    glassMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24, roughness: 0.1, metalness: 0.9, emissive: 0xff4500, emissiveIntensity: 0.55
    });
    dominantGlassMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a, roughness: 0.08, metalness: 0.92, emissive: 0xfacc15, emissiveIntensity: 0.85
    });
    doorMat = new THREE.MeshStandardMaterial({ color: 0xff6347, roughness: 0.3, emissive: 0xff4500, emissiveIntensity: 0.3 });
    lawnMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
  } else {
    wallMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x27303f : 0xf8fafc, roughness: 0.45, metalness: 0.05
    });
    roofMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x0f172a : 0x334155, roughness: 0.58, metalness: 0.2
    });
    trimMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x1e293b : 0xe2e8f0, roughness: 0.4
    });
    pilasterMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x38bdf8 : 0x94a3b8, roughness: 0.38, metalness: 0.15
    });
    plinthMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x1e293b : 0x94a3b8, roughness: 0.7
    });
    glassMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7, roughness: 0.1, metalness: 0.85, transparent: true, opacity: 0.76
    });
    dominantGlassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8, roughness: 0.06, metalness: 0.9, transparent: true, opacity: 0.88,
      emissive: 0x0284c7, emissiveIntensity: 0.22
    });
    doorMat = new THREE.MeshStandardMaterial({
      color: 0x78350f, roughness: 0.5, metalness: 0.1
    });
    lawnMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x132e1b : 0x4ade80, roughness: 0.85
    });
  }

  // Ground Lawn Base (fixed within compass ring so Surface_Area growth is visually obvious against the ground!)
  const lawnRadius = 6.15;
  const lawnMesh = new THREE.Mesh(new THREE.CylinderGeometry(lawnRadius, lawnRadius + 0.25, 0.14, 48), lawnMat);
  lawnMesh.position.y = -0.07;
  lawnMesh.receiveShadow = true;
  group.add(lawnMesh);

  // Rotate an inner building core for Cardinal Orientation so the Building faces the selected Cardinal Direction:
  // Local +Z of core = Main Entrance Facade.
  // World Compass: -Z = North (2), +X = East (3), +Z = South (4), -X = West (5).
  // Wait: to make Main Entrance (+Z local) face North (-Z world) when Orientation=2:
  // rotY = Math.PI -> local +Z points to world -Z (North)!
  // Orientation=3 (East, +X world): rotY = Math.PI / 2 -> local +Z points to world +X (East)!
  // Orientation=4 (South, +Z world): rotY = 0 -> local +Z points to world +Z (South)!
  // Orientation=5 (West, -X world): rotY = -Math.PI / 2 -> local +Z points to world -X (West)!
  const orientAngles = {
    2: Math.PI,        // Facing North (-Z, Red 'N' arrow!)
    3: Math.PI / 2,    // Facing East (+X, 'E')
    4: 0,              // Facing South (+Z, 'S' Sun!)
    5: -Math.PI / 2    // Facing West (-X, 'W')
  };
  const core = new THREE.Group();
  core.rotation.y = orientAngles[orientation] ?? Math.PI;
  group.add(core);

  // Front Entrance Stone Walkway (points out from Main Entrance toward the selected Orientation!)
  const pathLength = Math.max(0.8, lawnRadius - depth / 2);
  const pathMat = new THREE.MeshStandardMaterial({ color: isDark ? 0x334155 : 0xe2e8f0, roughness: 0.6 });
  const pathMesh = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.025, pathLength), pathMat);
  pathMesh.position.set(0, 0.012, depth / 2 + pathLength / 2);
  pathMesh.receiveShadow = true;
  core.add(pathMesh);

  // Foundation Plinth & Entrance Steps
  const plinthMesh = new THREE.Mesh(new THREE.BoxGeometry(width + 0.24, 0.22, depth + 0.24), plinthMat);
  plinthMesh.position.y = 0.11;
  plinthMesh.castShadow = true;
  plinthMesh.receiveShadow = true;
  core.add(plinthMesh);

  const step1 = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.1, 0.38), plinthMat);
  step1.position.set(0, 0.05, depth / 2 + 0.30);
  core.add(step1);

  const step2 = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.1, 0.28), plinthMat);
  step2.position.set(0, 0.15, depth / 2 + 0.15);
  core.add(step2);

  // Main House Body Walls
  const houseGeom = new THREE.BoxGeometry(width, height, depth);
  const houseMesh = new THREE.Mesh(houseGeom, wallMat);
  houseMesh.position.y = 0.22 + height / 2;
  houseMesh.castShadow = true;
  houseMesh.receiveShadow = true;
  core.add(houseMesh);

  // SURFACE_AREA VISUAL INDICATOR: Clean Thermal Envelope Boundary Frame around the walls (no roof clipping!)
  // Scales directly with Surface_Area so user sees the total exterior heat-transfer boundary!
  const envPad = 0.14 + 0.26 * normSurf;
  const envBox = new THREE.BoxGeometry(width + envPad * 2, height, depth + envPad * 2);
  const envEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(envBox),
    new THREE.LineBasicMaterial({
      color: mode === 'thermal' ? 0xfacc15 : 0x38bdf8,
      transparent: true,
      opacity: 0.22 + 0.42 * normSurf
    })
  );
  envEdges.position.y = 0.22 + height / 2;
  core.add(envEdges);

  // RELATIVE_COMPACTNESS VISUAL INDICATOR:
  // Low compactness (< 0.78) articulates a sprawling L-Shape Wing + Courtyard Terrace
  // High compactness (>= 0.88) forms a tight, unified thermal cube!
  if (compactness < 0.78) {
    const sprawlFactor = (0.78 - compactness) / (0.78 - 0.62); // 0 -> 1 as compactness drops to 0.62
    const wingW = width * (0.34 + 0.22 * sprawlFactor);
    const wingD = depth * (0.48 + 0.38 * sprawlFactor);
    const wingH = height * (0.78 + 0.18 * (1 - sprawlFactor));
    const wingX = -width / 2 + wingW / 2;
    const wingZ = -depth / 2 - wingD / 2 + 0.05;

    const wingPlinth = new THREE.Mesh(new THREE.BoxGeometry(wingW + 0.18, 0.22, wingD + 0.18), plinthMat);
    wingPlinth.position.set(wingX, 0.11, wingZ);
    core.add(wingPlinth);

    const wingBody = new THREE.Mesh(new THREE.BoxGeometry(wingW, wingH, wingD), wallMat);
    wingBody.position.set(wingX, 0.22 + wingH / 2, wingZ);
    wingBody.castShadow = true;
    wingBody.receiveShadow = true;
    core.add(wingBody);

    const wingRoof = new THREE.Mesh(
      new THREE.BoxGeometry(wingW + roofOverhang * 1.3, 0.14, wingD + roofOverhang * 1.3),
      roofMat
    );
    wingRoof.position.set(wingX, 0.22 + wingH + 0.07, wingZ);
    wingRoof.castShadow = true;
    core.add(wingRoof);
  }

  // WALL_AREA VISUAL INDICATOR:
  // 1) Roof-top Masonry Parapet Rim (grows taller with Wall_Area)
  // 2) Articulated Vertical Structural Wall Pilasters / Facade Bays (2 bays at 245 m² -> 6 bays at 416.5 m²)
  const parapetRim = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.08, parapetH, depth + 0.08),
    pilasterMat
  );
  parapetRim.position.y = 0.22 + height - parapetH / 2;
  core.add(parapetRim);

  const numPilasters = 2 + Math.round(normWall * 4); // 2 -> 6 vertical wall ribs per long facade
  for (let i = 0; i < numPilasters; i++) {
    const t = numPilasters === 1 ? 0.5 : i / (numPilasters - 1);
    const px = -width / 2 + 0.06 + t * (width - 0.12);
    // Avoid blocking center front door
    if (Math.abs(px) > 0.62) {
      const pilFront = new THREE.Mesh(new THREE.BoxGeometry(0.08, height, 0.07), pilasterMat);
      pilFront.position.set(px, 0.22 + height / 2, depth / 2 + 0.025);
      core.add(pilFront);
    }
    const pilBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, height, 0.07), pilasterMat);
    pilBack.position.set(px, 0.22 + height / 2, -depth / 2 - 0.025);
    core.add(pilBack);
  }

  // 2-Story Dividing Cornice & Balcony
  if (isTwoStory) {
    const floorBandMesh = new THREE.Mesh(new THREE.BoxGeometry(width + 0.16, 0.12, depth + 0.16), trimMat);
    floorBandMesh.position.y = 0.22 + height / 2;
    core.add(floorBandMesh);

    const balconyMesh = new THREE.Mesh(new THREE.BoxGeometry(width * 0.36, 0.08, 0.68), trimMat);
    balconyMesh.position.set(0, 0.22 + height / 2, depth / 2 + 0.34);
    core.add(balconyMesh);

    const railingMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x38bdf8 : 0x0284c7, transparent: true, opacity: 0.65, metalness: 0.9, roughness: 0.1
    });
    const railingMesh = new THREE.Mesh(new THREE.BoxGeometry(width * 0.36, 0.42, 0.04), railingMat);
    railingMesh.position.set(0, 0.22 + height / 2 + 0.24, depth / 2 + 0.66);
    core.add(railingMesh);
  }

  // ROOF_AREA VISUAL INDICATOR:
  // Gabled Roof with Dramatic Eave Overhang + Exposed Soffit Fascia + Scaled Solar PV Array (1 to 3 rows)
  const roofW = width + roofOverhang * 2;
  const roofD = depth + roofOverhang * 2;

  // Fascia Eave Deck (makes roof overhang changes unmistakably visible from every camera angle!)
  const fasciaMesh = new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.10, roofD), trimMat);
  fasciaMesh.position.y = 0.22 + height + 0.05;
  fasciaMesh.castShadow = true;
  core.add(fasciaMesh);

  const roofShape = new THREE.Shape();
  roofShape.moveTo(-roofW / 2, 0);
  roofShape.lineTo(0, roofPitchHeight);
  roofShape.lineTo(roofW / 2, 0);
  roofShape.closePath();

  const roofGeom = new THREE.ExtrudeGeometry(roofShape, { depth: roofD, bevelEnabled: false });
  roofGeom.translate(0, 0, -roofD / 2);

  const roofMesh = new THREE.Mesh(roofGeom, roofMat);
  roofMesh.position.y = 0.22 + height + 0.10;
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  core.add(roofMesh);

  const ridgeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, roofD + 0.08), trimMat);
  ridgeMesh.position.set(0, 0.22 + height + 0.10 + roofPitchHeight + 0.05, 0);
  core.add(ridgeMesh);

  // Chimney
  const chimneyMat = new THREE.MeshStandardMaterial({ color: isDark ? 0x334155 : 0x64748b, roughness: 0.7 });
  const chimneyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.1, 0.42), chimneyMat);
  chimneyMesh.position.set(-width * 0.26, 0.22 + height + roofPitchHeight * 0.62, -depth * 0.2);
  chimneyMesh.castShadow = true;
  core.add(chimneyMesh);

  // Solar PV Panels scale in count & coverage with Roof_Area (1 -> 3 panel banks)
  const pvCount = 1 + Math.round(normRoof * 2);
  const slopeLen = Math.hypot(roofW / 2, roofPitchHeight);
  const slopeAngle = Math.atan2(roofPitchHeight, roofW / 2);
  const solarMat = new THREE.MeshStandardMaterial({
    color: mode === 'thermal' ? 0xff4500 : 0x1d4ed8, roughness: 0.15, metalness: 0.88
  });
  for (let p = 0; p < pvCount; p++) {
    const zOff = pvCount === 1 ? 0 : (-roofD * 0.28 + (p / (pvCount - 1)) * (roofD * 0.56));
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(slopeLen * (0.48 + 0.26 * normRoof), 0.04, (roofD * 0.68) / pvCount),
      solarMat
    );
    panel.rotation.z = -slopeAngle;
    panel.position.set(roofW * 0.22, 0.22 + height + 0.12 + roofPitchHeight * 0.52, zOff);
    core.add(panel);
  }

  // Front Entrance Door & Portico
  const doorW = 0.82;
  const doorH = Math.min(1.35, height * 0.76);
  const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.06), doorMat);
  doorMesh.position.set(0, 0.22 + doorH / 2, depth / 2 + 0.02);
  core.add(doorMesh);

  const canopyMesh = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.8), trimMat);
  canopyMesh.position.set(0, 0.22 + doorH + 0.12, depth / 2 + 0.40);
  canopyMesh.castShadow = true;
  core.add(canopyMesh);

  // GLAZING_AREA & GLAZING_AREA_DISTRIBUTION:
  // Place windows in WORLD cardinal directions (North=-Z, East=+X, South=+Z, West=-X) mapped onto the rotated core!
  if (glazingRatio > 0.001 && glazingDist !== 0) {
    addDistributedWindows(
      core,
      width,
      height,
      depth,
      glazingRatio,
      glazingDist,
      orientation,
      isTwoStory,
      glassMat,
      dominantGlassMat,
      trimMat
    );
  }
}

// ============================================================================
// HELPER: Distribute Windows Across Facades According to UCI ENB2012 Modes 0–5
//   Mode 0: No windows (0%)
//   Mode 1: Uniform (25% share on all 4 facades)
//   Mode 2: North Facade Dominant (55% North, 15% East/South/West)
//   Mode 3: East  Facade Dominant (55% East,  15% North/South/West)
//   Mode 4: South Facade Dominant (55% South, 15% North/East/West)
//   Mode 5: West  Facade Dominant (55% West,  15% North/East/South)
// ============================================================================
function addDistributedWindows(
  core, width, height, depth, ratio, distribution, orientation,
  isTwoStory, glassMat, dominantGlassMat, trimMat
) {
  const numStories = isTwoStory ? 2 : 1;
  const storyH = height / numStories;

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
  const dominantFrameMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15, roughness: 0.3, metalness: 0.5, emissive: 0xd97706, emissiveIntensity: 0.25
  });

  // Map each local facade ('front' +Z, 'left' -X, 'back' -Z, 'right' +X) to its WORLD cardinal code (2=N, 3=E, 4=S, 5=W)
  // Under Three.js right-hand Y rotation (2->PI, 3->PI/2, 4->0, 5->-PI/2):
  //   Orientation = 2 (North): front=2(N), left=3(E), back=4(S), right=5(W)
  //   Orientation = 3 (East):  front=3(E), left=4(S), back=5(W), right=2(N)
  //   Orientation = 4 (South): front=4(S), left=5(W), back=2(N), right=3(E)
  //   Orientation = 5 (West):  front=5(W), left=2(N), back=3(E), right=4(S)
  const step = ((orientation - 2) % 4 + 4) % 4;
  const worldOrder = [2, 3, 4, 5]; // N, E, S, W
  const facadeCardinal = {
    front: worldOrder[step],
    left:  worldOrder[(step + 1) % 4],
    back:  worldOrder[(step + 2) % 4],
    right: worldOrder[(step + 3) % 4],
  };

  // Weight multiplier for each facade based on Glazing_Area_Distribution (1..5):
  // Uniform (1) => weight 1.0 on all 4 walls
  // Dominant (2..5) => weight 1.75 on the dominant cardinal wall (55% share!), weight 0.55 on the other 3 walls (15% share!)
  const getFacadeWeight = (localSide) => {
    if (distribution === 1) return { weight: 1.0, isDominant: false };
    const cardCode = facadeCardinal[localSide];
    const isDom = cardCode === distribution;
    return { weight: isDom ? 1.75 : 0.55, isDominant: isDom };
  };

  const placeWindow = (x, y, z, rotY, w, h, isDom) => {
    const winGroup = new THREE.Group();
    winGroup.position.set(x, y, z);
    winGroup.rotation.y = rotY;

    const gMat = isDom ? dominantGlassMat : glassMat;
    const fMat = isDom ? dominantFrameMat : frameMat;

    const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.025), gMat);
    winGroup.add(glass);

    const frameT = isDom ? 0.075 : 0.055;
    const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(w + frameT * 2, h + frameT * 2, 0.04), fMat);
    outerFrame.position.z = -0.01;
    winGroup.add(outerFrame);

    // Mullions scale with window width (panoramic dominant windows get triple mullions!)
    const mullionCols = w > 1.05 ? [-w / 6, w / 6] : [0];
    mullionCols.forEach((mx) => {
      const vm = new THREE.Mesh(new THREE.BoxGeometry(0.022, h, 0.032), frameMat);
      vm.position.set(mx, 0, 0.01);
      winGroup.add(vm);
    });

    const hm = new THREE.Mesh(new THREE.BoxGeometry(w, 0.022, 0.032), frameMat);
    hm.position.z = 0.01;
    winGroup.add(hm);

    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.05, 0.12), trimMat);
    sill.position.set(0, -h / 2 - 0.025, 0.04);
    winGroup.add(sill);

    core.add(winGroup);
  };

  // Base window scale driven by Glazing_Area (0.10 -> small punched windows, 0.40 -> expansive curtain glazing)
  const ratioScale = 0.42 + (ratio / 0.40) * 0.78; // 0.615 at 10%, 0.91 at 25%, 1.20 at 40%

  const buildFacadeRow = (spanLen, storyIdx, zPos, xPos, rotY, axis, hasCenterDoor, sideInfo) => {
    const { weight, isDominant } = sideInfo;
    const storyY = 0.22 + storyIdx * storyH + storyH * 0.54;
    const effScale = Math.min(1.55, ratioScale * weight);
    const winH = Math.min(storyH * 0.76, storyH * 0.46 * effScale);

    // Number of window bays scales with facade weight & glazing ratio
    let count = isDominant ? (ratio >= 0.25 ? 4 : 3) : (distribution === 1 ? (ratio >= 0.25 ? 3 : 2) : 1);
    if (hasCenterDoor && count % 2 === 1) count += 1; // Keep symmetric around front door

    const usableSpan = spanLen * 0.82;
    const maxBayW = usableSpan / Math.max(count, 1) - 0.16;
    const winW = Math.max(0.26, Math.min(maxBayW, (spanLen / 3.8) * effScale));

    for (let i = 0; i < count; i++) {
      const offset = count === 1 ? (hasCenterDoor ? spanLen * 0.28 : 0) : (-usableSpan / 2 + (usableSpan / (count * 2)) * (2 * i + 1));
      if (hasCenterDoor && Math.abs(offset) < 0.62) continue;

      if (axis === 'x') {
        placeWindow(offset, storyY, zPos, rotY, winW, winH, isDominant);
      } else {
        placeWindow(xPos, storyY, offset, rotY, winW, winH, isDominant);
      }
    }
  };

  for (let s = 0; s < numStories; s++) {
    buildFacadeRow(width, s, depth / 2 + 0.03, 0, 0, 'x', s === 0, getFacadeWeight('front'));
    buildFacadeRow(width, s, -depth / 2 - 0.03, 0, Math.PI, 'x', false, getFacadeWeight('back'));
    buildFacadeRow(depth, s, 0, width / 2 + 0.03, Math.PI / 2, 'z', false, getFacadeWeight('right'));
    buildFacadeRow(depth, s, 0, -width / 2 - 0.03, -Math.PI / 2, 'z', false, getFacadeWeight('left'));
  }
}

// ============================================================================
// HELPER: Create Canvas Sprite Label for 3D Compass Directions (N, E, S, W, SUN)
// ============================================================================
function makeLabelSprite(text, bgHex, textHex, scale = 1.05) {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(12, 14, 168, 68, 34);
  } else {
    ctx.rect(12, 14, 168, 68);
  }
  ctx.fill();

  ctx.lineWidth = 5;
  ctx.strokeStyle = textHex;
  ctx.stroke();

  ctx.fillStyle = textHex;
  ctx.font = 'bold 38px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 96, 50);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.5 * scale, 0.75 * scale, 1);
  return sprite;
}

// ============================================================================
// HELPER: Create 3D Ground Compass Rose + N/E/S/W Labels + Southern Solar Arc
// ============================================================================
function createCompass(group, isDark) {
  const radius = 7.15;

  const circleGeom = new THREE.RingGeometry(radius - 0.06, radius + 0.06, 72);
  const circleMat = new THREE.MeshBasicMaterial({
    color: isDark ? 0x38bdf8 : 0x0284c7,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.5
  });
  const circleMesh = new THREE.Mesh(circleGeom, circleMat);
  circleMesh.rotation.x = Math.PI / 2;
  group.add(circleMesh);

  // North Pointer Cone (-Z)
  const arrowMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.82, 4),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  arrowMesh.position.set(0, 0.05, -radius);
  arrowMesh.rotation.x = -Math.PI / 2;
  group.add(arrowMesh);

  // Cardinal Ticks & Readable 3D N / E / S / W Badges
  const cardinals = [
    { angle: 0,               color: 0xef4444, text: 'N', bg: '#7f1d1d', fg: '#fecaca' },
    { angle: Math.PI / 2,     color: 0x38bdf8, text: 'E', bg: '#0f172a', fg: '#7dd3fc' },
    { angle: Math.PI,         color: 0xfacc15, text: 'S ☀', bg: '#422006', fg: '#fde047' },
    { angle: (3 * Math.PI) / 2, color: 0x38bdf8, text: 'W', bg: '#0f172a', fg: '#7dd3fc' }
  ];

  cardinals.forEach((card) => {
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, 0.03, 0.45),
      new THREE.MeshBasicMaterial({ color: card.color })
    );
    const tx = Math.sin(card.angle) * radius;
    const tz = -Math.cos(card.angle) * radius;
    tick.position.set(tx, 0.02, tz);
    tick.rotation.y = -card.angle;
    group.add(tick);

    const lbl = makeLabelSprite(card.text, card.bg, card.fg, card.text.includes('S') ? 1.18 : 0.95);
    lbl.position.set(Math.sin(card.angle) * (radius + 0.85), 0.42, -Math.cos(card.angle) * (radius + 0.85));
    group.add(lbl);
  });

  // Glowing 3D Sun Sphere in the Southern Sky (+Z) to visualize solar exposure relative to Orientation!
  const sunGroup = new THREE.Group();
  sunGroup.position.set(2.2, 5.6, 5.8);
  const sunCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfacc15 })
  );
  const sunHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.24 })
  );
  sunGroup.add(sunCore);
  sunGroup.add(sunHalo);
  group.add(sunGroup);
}

function getThermalColor(value, minVal, maxVal) {
  const norm = Math.max(0, Math.min(1, (value - minVal) / (maxVal - minVal)));
  const color = new THREE.Color();
  color.setHSL((1.0 - norm) * 0.65, 0.95, 0.52);
  return color;
}

function getOrientationName(code) {
  switch (Number(code)) {
    case 2: return 'North (2)';
    case 3: return 'East (3)';
    case 4: return 'South (4)';
    case 5: return 'West (5)';
    default: return `${code}`;
  }
}

function getCompactnessFormLabel(rc) {
  const v = Number(rc ?? 0.98);
  if (v >= 0.88) return 'Compact Cube Form';
  if (v >= 0.78) return 'Elongated Bar Form';
  return 'Sprawling L-Wing Form';
}

function getDistributionShortName(mode) {
  switch (Number(mode)) {
    case 0: return 'None';
    case 1: return 'Uniform (25%×4)';
    case 2: return 'North Dominant (55% N)';
    case 3: return 'East Dominant (55% E)';
    case 4: return 'South Dominant (55% S)';
    case 5: return 'West Dominant (55% W)';
    default: return `Mode ${mode}`;
  }
}
