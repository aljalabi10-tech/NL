import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  LampFloor,
  Move3d,
  RotateCcw,
  Sparkles,
  Users,
  VideoOff,
  X,
} from 'lucide-react';
import { TableItem, Venue } from '../types';
import { fmtMoney } from '../data/seed';

export interface VipTableArViewerProps {
  open: boolean;
  venue: Venue;
  initialTable: TableItem | null;
  onSelectTable: (table: TableItem) => void;
  onRequestWaitlist: (table: TableItem) => void;
  onClose: () => void;
}

type CameraPresetId = 'seat' | 'dj' | 'orbit' | 'bar';
type LightingMoodId = 'amber' | 'violet' | 'emerald';

const MOOD_PRESETS: Record<
  LightingMoodId,
  {
    label: string;
    bgHex: number;
    fogHex: number;
    rimHex: number;
    stageHex: number;
    keyHex: number;
    hemiSky: number;
    hemiGround: number;
    accentCss: string;
  }
> = {
  amber: {
    label: 'Amber Candle',
    bgHex: 0x100816,
    fogHex: 0x140b19,
    rimHex: 0xf4a950,
    stageHex: 0xe5b466,
    keyHex: 0xffdfc2,
    hemiSky: 0x5c4770,
    hemiGround: 0x2a1a12,
    accentCss: '#E5B466',
  },
  violet: {
    label: 'Violet Club',
    bgHex: 0x0b0618,
    fogHex: 0x100920,
    rimHex: 0xb16eff,
    stageHex: 0xc084fc,
    keyHex: 0xeee6ff,
    hemiSky: 0x4b3b82,
    hemiGround: 0x160b24,
    accentCss: '#C084FC',
  },
  emerald: {
    label: 'Emerald Terrace',
    bgHex: 0x071214,
    fogHex: 0x0a181a,
    rimHex: 0x34d399,
    stageHex: 0x6ee7b7,
    keyHex: 0xe7fff6,
    hemiSky: 0x285662,
    hemiGround: 0x111a14,
    accentCss: '#34D399',
  },
};

function makeMarbleTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#18141a';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle mineral clouds
  for (let i = 0; i < 40; i++) {
    const g = ctx.createRadialGradient(
      Math.random() * 512,
      Math.random() * 512,
      8,
      Math.random() * 512,
      Math.random() * 512,
      110
    );
    g.addColorStop(0, 'rgba(54,44,58,0.22)');
    g.addColorStop(1, 'rgba(24,20,26,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
  }

  // Gold & ivory veins
  for (let v = 0; v < 14; v++) {
    ctx.beginPath();
    let x = Math.random() * 512;
    let y = Math.random() * 512;
    ctx.moveTo(x, y);
    for (let s = 0; s < 12; s++) {
      x += (Math.random() - 0.35) * 68;
      y += (Math.random() - 0.45) * 68;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = v % 3 === 0 ? 'rgba(229,180,102,0.55)' : 'rgba(244,235,220,0.16)';
    ctx.lineWidth = v % 3 === 0 ? 1.8 : 1.0;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeVelvetTexture(maxAniso: number): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#3c1736';
  ctx.fillRect(0, 0, 512, 512);

  const b = document.createElement('canvas');
  b.width = 512;
  b.height = 512;
  const bctx = b.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  // Tufted diamond pattern
  const step = 64;
  ctx.strokeStyle = 'rgba(18,5,18,0.45)';
  ctx.lineWidth = 3;
  bctx.strokeStyle = '#303030';
  bctx.lineWidth = 5;

  for (let y = 0; y <= 512; y += step) {
    for (let x = 0; x <= 512; x += step) {
      // Soft pillow puff highlight
      const g = ctx.createRadialGradient(x + step / 2, y + step / 2, 4, x + step / 2, y + step / 2, step * 0.55);
      g.addColorStop(0, 'rgba(116,49,99,0.55)');
      g.addColorStop(1, 'rgba(32,10,30,0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, step, step);

      const bg = bctx.createRadialGradient(x + step / 2, y + step / 2, 4, x + step / 2, y + step / 2, step * 0.5);
      bg.addColorStop(0, '#d8d8d8');
      bg.addColorStop(1, '#585858');
      bctx.fillStyle = bg;
      bctx.fillRect(x, y, step, step);

      // Tuft button
      ctx.fillStyle = '#1b0718';
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(229,180,102,0.4)';
      ctx.beginPath();
      ctx.arc(x - 1, y - 1, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Diamond seam
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + step / 2, y + step / 2);
      ctx.lineTo(x + step, y);
      ctx.stroke();

      bctx.beginPath();
      bctx.moveTo(x, y);
      bctx.lineTo(x + step / 2, y + step / 2);
      bctx.lineTo(x + step, y);
      bctx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1.2);
  map.anisotropy = maxAniso;

  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(3, 1.2);
  bump.anisotropy = maxAniso;
  return { map, bump };
}

function makeFloorTexture(maxAniso: number): { map: THREE.CanvasTexture; roughness: THREE.CanvasTexture } {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#140f1d';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tile grid with fine brass inlay lines
  const tile = 128;
  ctx.strokeStyle = 'rgba(229,180,102,0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += tile) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Subtle terrazzo speckles
  for (let i = 0; i < 650; i++) {
    const px = Math.random() * 512;
    const py = Math.random() * 512;
    const r = Math.random() * 1.8 + 0.4;
    ctx.fillStyle =
      i % 9 === 0
        ? 'rgba(229,180,102,0.22)'
        : i % 3 === 0
          ? 'rgba(92,74,112,0.25)'
          : 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const rCanvas = document.createElement('canvas');
  rCanvas.width = 256;
  rCanvas.height = 256;
  const rctx = rCanvas.getContext('2d')!;
  rctx.fillStyle = '#6e6e6e';
  rctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 80; i++) {
    const g = rctx.createRadialGradient(
      Math.random() * 256,
      Math.random() * 256,
      6,
      Math.random() * 256,
      Math.random() * 256,
      54
    );
    g.addColorStop(0, i % 2 === 0 ? '#3f3f3f' : '#969696');
    g.addColorStop(1, 'rgba(110,110,110,0)');
    rctx.fillStyle = g;
    rctx.fillRect(0, 0, 256, 256);
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 6);
  map.anisotropy = maxAniso;

  const roughness = new THREE.CanvasTexture(rCanvas);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.repeat.set(6, 6);
  roughness.anisotropy = maxAniso;
  return { map, roughness };
}

function makeMashrabiyaAlphaTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10;
  const cell = 64;
  for (let y = 0; y < 512; y += cell) {
    for (let x = 0; x < 512; x += cell) {
      const cx = x + cell / 2;
      const cy = y + cell / 2;
      // 8-point star lattice motif
      ctx.beginPath();
      ctx.rect(x + 12, y + 12, cell - 24, cell - 24);
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.rect(-(cell - 24) / 2, -(cell - 24) / 2, cell - 24, cell - 24);
      ctx.stroke();
      ctx.restore();
    }
  }
  // Frame border
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, 490, 490);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 1.0);
  return tex;
}

function makeSkylineTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, '#090616');
  grad.addColorStop(0.6, '#1f1130');
  grad.addColorStop(1, '#3b2038');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 384);

  // Distant soft amber glow near horizon
  const hGlow = ctx.createRadialGradient(512, 330, 40, 512, 330, 460);
  hGlow.addColorStop(0, 'rgba(229,180,102,0.28)');
  hGlow.addColorStop(1, 'rgba(229,180,102,0)');
  ctx.fillStyle = hGlow;
  ctx.fillRect(0, 0, 1024, 384);

  // Stars
  for (let s = 0; s < 140; s++) {
    ctx.fillStyle = `rgba(255,248,225,${Math.random() * 0.6 + 0.15})`;
    ctx.fillRect(Math.random() * 1024, Math.random() * 180, 1.5, 1.5);
  }

  // City towers
  for (let x = 0; x < 1024; x += 26 + Math.floor(Math.random() * 24)) {
    const w = 18 + Math.random() * 34;
    const h = 75 + Math.random() * 195;
    const top = 384 - h;
    ctx.fillStyle = '#090510';
    ctx.fillRect(x, top, w, h);

    // Warm lit tower windows
    for (let wy = top + 10; wy < 370; wy += 12) {
      for (let wx = x + 4; wx < x + w - 5; wx += 7) {
        if (Math.random() > 0.56) {
          ctx.fillStyle = Math.random() > 0.2 ? 'rgba(244,200,122,0.65)' : 'rgba(182,140,255,0.5)';
          ctx.fillRect(wx, wy, 3, 5);
        }
      }
    }
  }

  // Tall spire accent
  ctx.fillStyle = '#07040d';
  ctx.beginPath();
  ctx.moveTo(494, 384);
  ctx.lineTo(506, 82);
  ctx.lineTo(512, 24);
  ctx.lineTo(518, 82);
  ctx.lineTo(530, 384);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 18, 128, 128, 122);
  g.addColorStop(0, 'rgba(0,0,0,0.65)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function makeEqTexture(accentHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0b0614';
  ctx.fillRect(0, 0, 512, 128);
  const cols = 32;
  const cw = 512 / cols;
  for (let i = 0; i < cols; i++) {
    const level = 0.25 + 0.72 * Math.abs(Math.sin(i * 0.45 + 0.6));
    const bars = Math.max(2, Math.round(level * 10));
    for (let b = 0; b < bars; b++) {
      ctx.fillStyle = b > 7 ? '#ffffff' : accentHex;
      ctx.fillRect(i * cw + 2, 122 - b * 11, cw - 4, 8);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const VipTableArViewer: React.FC<VipTableArViewerProps> = ({
  open,
  venue,
  initialTable,
  onSelectTable,
  onRequestWaitlist,
  onClose,
}) => {
  const sortedTables = useMemo(() => {
    const tierOrder = { VIP: 0, Premium: 1, Bar: 2, Lounge: 3 };
    return [...venue.tables].sort(
      (a, b) =>
        (tierOrder[a.tier as keyof typeof tierOrder] ?? 4) -
          (tierOrder[b.tier as keyof typeof tierOrder] ?? 4) || b.minSpend - a.minSpend
    );
  }, [venue.tables]);

  const [activeTableId, setActiveTableId] = useState<string>(
    initialTable?.id || sortedTables[0]?.id || ''
  );
  const [preset, setPreset] = useState<CameraPresetId>('orbit');
  const [mood, setMood] = useState<LightingMoodId>('amber');
  const [controlsOpen, setControlsOpen] = useState(true);
  const [arActive, setArActive] = useState(false);
  const [arStatusMsg, setArStatusMsg] = useState<string | null>(null);
  const [snapshotToast, setSnapshotToast] = useState<string | null>(null);
  const [hasWebGlError, setHasWebGlError] = useState(false);

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Sync active table whenever modal re-opens with a different initialTable
  useEffect(() => {
    if (!open) return;
    if (initialTable) {
      setActiveTableId(initialTable.id);
    } else if (sortedTables[0]) {
      setActiveTableId(sortedTables[0].id);
    }
    setPreset('orbit');
    setArStatusMsg(null);
  }, [open, initialTable, sortedTables]);

  const activeTable =
    venue.tables.find((t) => t.id === activeTableId) || initialTable || sortedTables[0] || null;

  // Compute DJ distance & sightline summary from table coordinates (x, y in 0..100)
  const sightline = useMemo(() => {
    const tx = activeTable?.x ?? 50;
    const ty = activeTable?.y ?? 42;
    const dx = tx - 50;
    const dy = ty - 14;
    const distMeters = Math.round(Math.hypot(dx * 0.14, dy * 0.18) * 10) / 10;
    const angleDeg = Math.round((Math.atan2(dx, Math.max(8, dy)) * 180) / Math.PI);
    const positionLabel =
      Math.abs(angleDeg) < 18
        ? 'Center Stage'
        : angleDeg < 0
          ? 'Stage Left'
          : 'Stage Right';
    return { distMeters, angleDeg, positionLabel };
  }, [activeTable]);

  // Ref bag to push React state updates into live Three.js scene without re-mounting renderer
  const sceneControlRef = useRef<{
    applyPreset: (p: CameraPresetId) => void;
    applyMood: (m: LightingMoodId) => void;
    applyTablePlacement: (t: TableItem | null) => void;
    applyArMode: (on: boolean) => void;
    captureSnapshot: () => string | null;
  } | null>(null);

  useEffect(() => {
    sceneControlRef.current?.applyPreset(preset);
  }, [preset]);

  useEffect(() => {
    sceneControlRef.current?.applyMood(mood);
  }, [mood]);

  useEffect(() => {
    sceneControlRef.current?.applyTablePlacement(activeTable);
  }, [activeTable]);

  useEffect(() => {
    sceneControlRef.current?.applyArMode(arActive);
  }, [arActive]);

  // Keyboard shortcuts: H hides/shows controls, Esc closes viewer
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'h' || e.key === 'H') {
        setControlsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Stop live camera tracks when turning AR off or closing modal
  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    if (!open) {
      stopCameraStream();
      setArActive(false);
    }
    return () => {
      stopCameraStream();
    };
  }, [open]);

  const toggleArCamera = async () => {
    if (arActive) {
      stopCameraStream();
      setArActive(false);
      setArStatusMsg(null);
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setArStatusMsg('Live camera unavailable in this browser — showing studio lounge AR backdrop.');
      setArActive(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setArStatusMsg(null);
      setArActive(true);
    } catch {
      setArStatusMsg('Camera access declined — previewing inside the virtual lounge room.');
      setArActive(false);
    }
  };

  // Isolated Three.js scene lifecycle
  useEffect(() => {
    if (!open) return;
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    setHasWebGlError(false);

    // Detect software WebGL rasterizer for performance scaling only
    let isSoftwareGl = false;
    let renderer: THREE.WebGLRenderer;
    try {
      const probeCanvas = document.createElement('canvas');
      const probeGl =
        probeCanvas.getContext('webgl2') ||
        probeCanvas.getContext('webgl') ||
        (probeCanvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
      if (!probeGl) {
        setHasWebGlError(true);
        return;
      }
      const debugExt = probeGl.getExtension('WEBGL_debug_renderer_info');
      const glRendererStr = debugExt
        ? String(probeGl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL))
        : String(probeGl.getParameter(probeGl.RENDERER));
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(glRendererStr);

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setHasWebGlError(true);
      return;
    }

    const width = Math.max(1, mountEl.clientWidth);
    const height = Math.max(1, mountEl.clientHeight);
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x100816, 1);

    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    const maxAniso = isSoftwareGl ? 1 : Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    // Collect resources for guaranteed cleanup
    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(res: T): T => {
      disposables.push(res);
      return res;
    };

    const scene = new THREE.Scene();
    const initialMood = MOOD_PRESETS.amber;
    scene.background = new THREE.Color(initialMood.bgHex);
    scene.fog = new THREE.FogExp2(initialMood.fogHex, 0.036);

    // Studio IBL via RoomEnvironment + PMREMGenerator on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();
    track(envTarget);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 80);
    camera.position.set(4.1, 2.35, 4.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minPolarAngle = 0.18;
    controls.minDistance = 1.25;
    controls.maxDistance = 13;
    controls.target.set(0, 0.72, 0);
    controls.update();

    // Lighting rig: warm key + cool hemi + mood rim + lantern point light
    const keyLight = new THREE.DirectionalLight(initialMood.keyHex, 2.4);
    keyLight.position.set(5.5, 8.5, 6);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 28;
      keyLight.shadow.camera.left = -9;
      keyLight.shadow.camera.right = 9;
      keyLight.shadow.camera.top = 9;
      keyLight.shadow.camera.bottom = -9;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(initialMood.hemiSky, initialMood.hemiGround, 0.95);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(initialMood.rimHex, 1.5);
    rimLight.position.set(-5.5, 4.5, -6.5);
    scene.add(rimLight);

    // Procedural PBR textures
    const marbleTex = track(makeMarbleTexture(maxAniso));
    const velvetTex = makeVelvetTexture(maxAniso);
    track(velvetTex.map);
    track(velvetTex.bump);
    const floorTex = makeFloorTexture(maxAniso);
    track(floorTex.map);
    track(floorTex.roughness);
    const mashAlpha = track(makeMashrabiyaAlphaTexture());
    const skylineTex = track(makeSkylineTexture(maxAniso));
    const contactShadowTex = track(makeContactShadowTexture());
    let eqTex = track(makeEqTexture(initialMood.accentCss));

    // Shared materials (varied roughness between adjacent parts for crisp specular reading)
    const floorMat = track(
      new THREE.MeshStandardMaterial({
        map: floorTex.map,
        roughnessMap: floorTex.roughness,
        roughness: 0.42,
        metalness: 0.18,
      })
    );
    const rugMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1d1022,
        roughness: 0.96,
        metalness: 0.0,
      })
    );
    const velvetMat = track(
      new THREE.MeshStandardMaterial({
        map: velvetTex.map,
        bumpMap: velvetTex.bump,
        bumpScale: 0.035,
        roughness: 0.86,
        metalness: 0.05,
      })
    );
    const cushionMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x5c204d,
        roughness: 0.8,
        metalness: 0.04,
      })
    );
    const goldPillowMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xc2914b,
        roughness: 0.56,
        metalness: 0.25,
      })
    );
    const brassMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe5b466,
        roughness: 0.24,
        metalness: 0.92,
      })
    );
    const marbleMat = track(
      new THREE.MeshStandardMaterial({
        map: marbleTex,
        roughness: 0.18,
        metalness: 0.08,
      })
    );
    const glassMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf7f2ea,
        roughness: 0.08,
        metalness: 0.1,
        transparent: true,
        opacity: 0.42,
      })
    );
    const wineLiquidMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf3c66c,
        roughness: 0.15,
        metalness: 0.1,
        transparent: true,
        opacity: 0.78,
      })
    );
    const bottleGlassMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x153624,
        roughness: 0.12,
        metalness: 0.15,
      })
    );
    const chromeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xd8dce3,
        roughness: 0.16,
        metalness: 0.94,
      })
    );
    const darkWoodMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x20151c,
        roughness: 0.62,
        metalness: 0.06,
      })
    );
    const ropeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x8f1c32,
        roughness: 0.85,
        metalness: 0.05,
      })
    );
    const mashScreenMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xdca755,
        alphaMap: mashAlpha,
        alphaTest: 0.45,
        side: THREE.DoubleSide,
        roughness: 0.32,
        metalness: 0.86,
      })
    );
    const flameMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffd07a,
        emissive: 0xff9f2e,
        emissiveIntensity: 3.0,
        roughness: 0.2,
        toneMapped: false,
      })
    );
    const eqScreenMat = track(
      new THREE.MeshStandardMaterial({
        map: eqTex,
        emissive: new THREE.Color(initialMood.stageHex),
        emissiveMap: eqTex,
        emissiveIntensity: 1.5,
        roughness: 0.35,
      })
    );

    // Room Shell Group (hidden in transparent AR camera mode so booth sits in real room)
    const roomGroup = new THREE.Group();
    scene.add(roomGroup);

    const floorMesh = new THREE.Mesh(track(new THREE.CircleGeometry(18, 64)), floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    roomGroup.add(floorMesh);

    // Skyline panoramic wall behind DJ stage
    const skylineMat = track(
      new THREE.MeshBasicMaterial({
        map: skylineTex,
      })
    );
    const skylineWall = new THREE.Mesh(track(new THREE.PlaneGeometry(24, 8.2)), skylineMat);
    skylineWall.position.set(0, 4.1, -12);
    roomGroup.add(skylineWall);

    // Floor sightline ring under booth area
    const brassRingMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe5b466,
        emissive: 0x6b4714,
        emissiveIntensity: 0.45,
        roughness: 0.3,
        metalness: 0.85,
      })
    );
    const djStageGroup = new THREE.Group();
    djStageGroup.position.set(0, 0, -9.2);
    roomGroup.add(djStageGroup);

    // DJ Booth Podium (multi-part)
    const stagePlatform = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 0.45, 3.2)), darkWoodMat);
    stagePlatform.position.set(0, 0.225, 0);
    stagePlatform.receiveShadow = true;
    stagePlatform.castShadow = !isSoftwareGl;
    djStageGroup.add(stagePlatform);

    const stageTrim = new THREE.Mesh(track(new THREE.BoxGeometry(7.28, 0.06, 3.28)), brassMat);
    stageTrim.position.set(0, 0.46, 0);
    djStageGroup.add(stageTrim);

    const djConsole = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 1.05, 1.0)), darkWoodMat);
    djConsole.position.set(0, 0.975, 0.55);
    djStageGroup.add(djConsole);

    const eqFascia = new THREE.Mesh(track(new THREE.PlaneGeometry(3.15, 0.82)), eqScreenMat);
    eqFascia.position.set(0, 0.98, 1.06);
    djStageGroup.add(eqFascia);

    // Dual Turntables on deck
    [-0.75, 0.75].forEach((tx) => {
      const deck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.29, 0.06, 24)), chromeMat);
      deck.position.set(tx, 1.53, 0.55);
      djStageGroup.add(deck);
    });

    // Dual Speaker Towers
    [-2.75, 2.75].forEach((sx) => {
      const tower = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 2.1, 0.75)), darkWoodMat);
      tower.position.set(sx, 1.5, 0.25);
      djStageGroup.add(tower);
      const wooferRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.24, 0.025, 12, 24)), brassMat);
      wooferRim.position.set(sx, 1.15, 0.64);
      djStageGroup.add(wooferRim);
      const wooferRim2 = wooferRim.clone();
      wooferRim2.position.y = 1.85;
      djStageGroup.add(wooferRim2);
    });

    // Overhead DJ truss light bar + translucent stage glow cones
    const truss = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.14, 0.14)), chromeMat);
    truss.position.set(0, 4.4, 0.4);
    djStageGroup.add(truss);

    const beamMat = track(
      new THREE.MeshBasicMaterial({
        color: initialMood.stageHex,
        transparent: true,
        opacity: 0.085,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    [-1.8, 0, 1.8].forEach((bx) => {
      const cone = new THREE.Mesh(track(new THREE.ConeGeometry(1.1, 4.2, 18, 1, true)), beamMat);
      cone.position.set(bx, 2.4, 0.5);
      djStageGroup.add(cone);
    });

    // Distant Main Bar Counter (room south)
    const barGroup = new THREE.Group();
    barGroup.position.set(0, 0, 8.2);
    roomGroup.add(barGroup);
    const barCounter = new THREE.Mesh(track(new THREE.BoxGeometry(6.4, 1.08, 1.1)), marbleMat);
    barCounter.position.set(0, 0.54, 0);
    barGroup.add(barCounter);
    const barFoot = new THREE.Mesh(track(new THREE.BoxGeometry(6.46, 0.12, 1.16)), brassMat);
    barFoot.position.set(0, 0.06, 0);
    barGroup.add(barFoot);
    const barShelfGlow = new THREE.Mesh(
      track(new THREE.BoxGeometry(5.6, 1.8, 0.12)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x361f29,
          emissive: 0xd99038,
          emissiveIntensity: 0.6,
          roughness: 0.5,
        })
      )
    );
    barShelfGlow.position.set(0, 1.5, 1.25);
    barGroup.add(barShelfGlow);

    // Subtle neighboring venue booths for spatial scale
    const ghostMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x26172e,
        roughness: 0.78,
        metalness: 0.15,
        transparent: true,
        opacity: 0.55,
      })
    );
    const neighbors = [
      [-4.6, -2.5],
      [4.6, -2.5],
      [-5.1, 2.6],
      [5.1, 2.6],
    ];
    neighbors.forEach(([nx, nz]) => {
      const nb = new THREE.Group();
      nb.position.set(nx, 0, nz);
      const nbTable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.6, 0.55, 0.68, 16)), ghostMat);
      nbTable.position.y = 0.34;
      nb.add(nbTable);
      const nbSofa = new THREE.Mesh(
        track(new THREE.TorusGeometry(1.15, 0.28, 10, 20, Math.PI)),
        ghostMat
      );
      nbSofa.rotation.x = Math.PI / 2;
      nbSofa.position.y = 0.35;
      nb.add(nbSofa);
      roomGroup.add(nb);
    });

    // === HERO VIP BOOTH ASSEMBLY (Composite 12+ part model) ===
    const boothGroup = new THREE.Group();
    scene.add(boothGroup);

    // Soft contact shadow disc directly under booth at y = 0.004
    const shadowPlane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(5.6, 5.2)),
      track(
        new THREE.MeshBasicMaterial({
          map: contactShadowTex,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
        })
      )
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.004;
    boothGroup.add(shadowPlane);

    // 1. Plush rug plinth + brass inlay ring
    const rugBase = new THREE.Mesh(track(new THREE.CylinderGeometry(2.35, 2.42, 0.055, 48)), rugMat);
    rugBase.position.y = 0.0275;
    rugBase.receiveShadow = true;
    boothGroup.add(rugBase);

    const rugBrassRing = new THREE.Mesh(track(new THREE.TorusGeometry(2.38, 0.025, 12, 64)), brassRingMat);
    rugBrassRing.rotation.x = Math.PI / 2;
    rugBrassRing.position.y = 0.052;
    boothGroup.add(rugBrassRing);

    // 2. Curved Banquette Sofa Base & Brass Kickplate (open side faces -Z towards DJ Stage!)
    const arcShape = Math.PI * 1.16;
    const arcStart = -arcShape / 2;
    const kickGeo = track(new THREE.CylinderGeometry(1.96, 1.98, 0.11, 36, 1, true, arcStart, arcShape));
    const kickPlate = new THREE.Mesh(kickGeo, brassMat);
    kickPlate.material.side = THREE.DoubleSide;
    kickPlate.position.y = 0.11;
    boothGroup.add(kickPlate);

    // Curved plush seat cushion built from radial segments so depth reads richly
    const seatSegs = 9;
    for (let i = 0; i < seatSegs; i++) {
      const a = arcStart + 0.1 + (i / (seatSegs - 1)) * (arcShape - 0.2);
      const sx = Math.sin(a) * 1.62;
      const sz = Math.cos(a) * 1.62;
      const seg = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.34, 0.66)), cushionMat);
      seg.position.set(sx, 0.31, sz);
      seg.rotation.y = a;
      seg.castShadow = !isSoftwareGl;
      seg.receiveShadow = true;
      boothGroup.add(seg);

      // Tufted backrest block
      const bx = Math.sin(a) * 1.92;
      const bz = Math.cos(a) * 1.92;
      const back = new THREE.Mesh(track(new THREE.BoxGeometry(0.72, 0.88, 0.24)), velvetMat);
      back.position.set(bx, 0.64, bz);
      back.rotation.y = a;
      back.castShadow = !isSoftwareGl;
      back.receiveShadow = true;
      boothGroup.add(back);

      // Brass crest molding cap along backrest top
      const cap = new THREE.Mesh(track(new THREE.BoxGeometry(0.74, 0.055, 0.28)), brassMat);
      cap.position.set(bx, 1.1, bz);
      cap.rotation.y = a;
      boothGroup.add(cap);
    }

    // 3. Accent Throw Pillows
    [-0.95, -0.35, 0.35, 0.95].forEach((pa, idx) => {
      const px = Math.sin(pa) * 1.66;
      const pz = Math.cos(pa) * 1.66;
      const pMesh = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.36, 0.32, 0.14)),
        idx % 2 === 0 ? goldPillowMat : cushionMat
      );
      pMesh.position.set(px, 0.62, pz);
      pMesh.rotation.set(-0.22, pa + (idx % 2 === 0 ? 0.14 : -0.14), 0.06);
      pMesh.castShadow = !isSoftwareGl;
      boothGroup.add(pMesh);
    });

    // 4. Sculpted Brass Pedestal & Beveled Gold-Veined Marble Table
    const tableDiscFoot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.48, 0.07, 32)), brassMat);
    tableDiscFoot.position.y = 0.09;
    tableDiscFoot.castShadow = !isSoftwareGl;
    boothGroup.add(tableDiscFoot);

    const tablePedestal = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.16, 0.62, 20)), brassMat);
    tablePedestal.position.y = 0.41;
    tablePedestal.castShadow = !isSoftwareGl;
    boothGroup.add(tablePedestal);

    const tableTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 0.92, 0.065, 48)), marbleMat);
    tableTop.position.y = 0.74;
    tableTop.castShadow = !isSoftwareGl;
    tableTop.receiveShadow = true;
    boothGroup.add(tableTop);

    const tableGoldRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.95, 0.028, 14, 64)), brassMat);
    tableGoldRim.rotation.x = Math.PI / 2;
    tableGoldRim.position.y = 0.745;
    boothGroup.add(tableGoldRim);

    // 5. Champagne Ice Bucket + Dual Bottles + Gold Foil Caps
    const bucketGroup = new THREE.Group();
    bucketGroup.position.set(-0.26, 0.77, -0.14);
    boothGroup.add(bucketGroup);

    const bucketBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.12, 0.25, 24)), chromeMat);
    bucketBody.position.y = 0.125;
    bucketBody.castShadow = !isSoftwareGl;
    bucketGroup.add(bucketBody);
    const bucketRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.16, 0.015, 10, 24)), brassMat);
    bucketRim.rotation.x = Math.PI / 2;
    bucketRim.position.y = 0.25;
    bucketGroup.add(bucketRim);

    // Angled bottles nestled in bucket
    const addBottle = (bx: number, rz: number) => {
      const b = new THREE.Group();
      b.position.set(bx, 0.16, 0);
      b.rotation.z = rz;
      const body = new THREE.Mesh(track(new THREE.CylinderGeometry(0.044, 0.048, 0.2, 16)), bottleGlassMat);
      body.position.y = 0.1;
      b.add(body);
      const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.042, 0.13, 16)), bottleGlassMat);
      neck.position.y = 0.25;
      b.add(neck);
      const foil = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.02, 0.09, 16)), brassMat);
      foil.position.y = 0.3;
      b.add(foil);
      bucketGroup.add(b);
    };
    addBottle(-0.045, 0.24);
    addBottle(0.045, -0.2);

    // 6. Crystal Champagne Flutes (4 around table)
    const fluteCoords: Array<[number, number]> = [
      [0.34, 0.28],
      [0.44, -0.08],
      [-0.42, 0.3],
      [0.08, 0.48],
    ];
    fluteCoords.forEach(([fx, fz]) => {
      const f = new THREE.Group();
      f.position.set(fx, 0.773, fz);
      const coaster = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 0.008, 18)), brassMat);
      coaster.position.y = 0.004;
      f.add(coaster);
      const base = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.038, 0.009, 16)), glassMat);
      base.position.y = 0.012;
      f.add(base);
      const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.006, 0.006, 0.1, 10)), glassMat);
      stem.position.y = 0.065;
      f.add(stem);
      const bowl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.018, 0.11, 16, 1, true)), glassMat);
      bowl.material.side = THREE.DoubleSide;
      bowl.position.y = 0.165;
      f.add(bowl);
      const bubbly = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.016, 0.055, 14)), wineLiquidMat);
      bubbly.position.y = 0.145;
      f.add(bubbly);
      boothGroup.add(f);
    });

    // 7. Arabian Pierced-Brass Table Lantern + Warm Candle PointLight
    const lanternGroup = new THREE.Group();
    lanternGroup.position.set(0.18, 0.773, -0.22);
    boothGroup.add(lanternGroup);

    const lanternBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.085, 0.095, 0.035, 8)), brassMat);
    lanternBase.position.y = 0.0175;
    lanternGroup.add(lanternBase);
    const lanternGlass = new THREE.Mesh(track(new THREE.CylinderGeometry(0.068, 0.068, 0.16, 8)), glassMat);
    lanternGlass.position.y = 0.11;
    lanternGroup.add(lanternGlass);
    const flameCore = new THREE.Mesh(track(new THREE.ConeGeometry(0.022, 0.075, 10)), flameMat);
    flameCore.position.y = 0.085;
    lanternGroup.add(flameCore);
    const lanternDome = new THREE.Mesh(track(new THREE.ConeGeometry(0.085, 0.09, 8)), brassMat);
    lanternDome.position.y = 0.23;
    lanternGroup.add(lanternDome);
    const lanternFinial = new THREE.Mesh(track(new THREE.SphereGeometry(0.016, 10, 10)), brassMat);
    lanternFinial.position.y = 0.285;
    lanternGroup.add(lanternFinial);

    const candleLight = new THREE.PointLight(0xffb454, 2.6, 5.5, 1.8);
    candleLight.position.set(0.18, 1.12, -0.22);
    boothGroup.add(candleLight);

    // 8. Ornate Arabian Mashrabiya Lattice Privacy Screen behind booth
    const screenFrame = new THREE.Group();
    screenFrame.position.set(0, 0, 2.26);
    boothGroup.add(screenFrame);
    const latticeMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(3.4, 2.2)), mashScreenMat);
    latticeMesh.position.y = 1.15;
    screenFrame.add(latticeMesh);
    [-1.72, 1.72].forEach((px) => {
      const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 2.3, 12)), brassMat);
      post.position.set(px, 1.15, 0);
      screenFrame.add(post);
    });
    const topBar = new THREE.Mesh(track(new THREE.BoxGeometry(3.52, 0.06, 0.07)), brassMat);
    topBar.position.set(0, 2.28, 0);
    screenFrame.add(topBar);

    // 9. VIP Brass Stanchions & Draped Velvet Rope framing entrance
    [-2.08, -1.05].forEach((sx, idx) => {
      const post = new THREE.Group();
      post.position.set(sx, 0, -1.55 + (idx === 0 ? 0.55 : -0.1));
      const pBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.15, 0.17, 0.04, 20)), brassMat);
      pBase.position.y = 0.02;
      post.add(pBase);
      const pPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.026, 0.026, 0.88, 12)), brassMat);
      pPole.position.y = 0.46;
      post.add(pPole);
      const pBall = new THREE.Mesh(track(new THREE.SphereGeometry(0.052, 14, 14)), brassMat);
      pBall.position.y = 0.92;
      post.add(pBall);
      boothGroup.add(post);
    });

    const ropeCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-2.08, 0.82, -1.0),
      new THREE.Vector3(-1.56, 0.56, -1.32),
      new THREE.Vector3(-1.05, 0.82, -1.65)
    );
    const ropeMesh = new THREE.Mesh(track(new THREE.TubeGeometry(ropeCurve, 20, 0.024, 10, false)), ropeMat);
    boothGroup.add(ropeMesh);

    // === Dynamic Placement, Camera Presets & On-Demand Render Loop ===
    const targetCamPos = new THREE.Vector3(4.1, 2.35, 4.4);
    const targetLookAt = new THREE.Vector3(0, 0.72, 0);
    let transitionActive = false;
    let arModeFlag = false;
    let currentMoodId: LightingMoodId = 'amber';
    let currentPresetId: CameraPresetId = 'orbit';
    const boothOffset = new THREE.Vector3(0, 0, 0);

    const computePresetVectors = (p: CameraPresetId) => {
      const bx = boothOffset.x;
      const bz = boothOffset.z;
      const rotY = boothGroup.rotation.y;
      const cosR = Math.cos(rotY);
      const sinR = Math.sin(rotY);
      const localToWorld = (lx: number, ly: number, lz: number) =>
        new THREE.Vector3(bx + lx * cosR + lz * sinR, ly, bz - lx * sinR + lz * cosR);

      if (p === 'seat') {
        // Inside the tufted banquette looking directly across champagne table to DJ stage & skyline
        return {
          pos: localToWorld(0, 1.38, 1.48),
          look: new THREE.Vector3(0, 1.55, -8.5),
        };
      }
      if (p === 'dj') {
        // From DJ booth deck looking straight across the hall to this VIP table
        return {
          pos: new THREE.Vector3(0, 2.25, -7.2),
          look: localToWorld(0, 0.85, 0.2),
        };
      }
      if (p === 'bar') {
        // From main bar perspective showing booth approach & depth
        return {
          pos: localToWorld(3.8, 1.95, 4.5),
          look: localToWorld(-0.4, 0.9, -1.8),
        };
      }
      // Elevated 3/4 orbit hero angle
      return {
        pos: localToWorld(3.8, 2.45, -3.5),
        look: localToWorld(0, 0.72, 0.15),
      };
    };

    const clock = new THREE.Clock();
    let rafId = 0;
    let timerId = 0;
    let disposed = false;

    const afterDraw = () => {
      if (disposed) return;
      if (transitionActive || (controls.enableDamping && !isSoftwareGl)) {
        if (isSoftwareGl) {
          timerId = window.setTimeout(() => {
            if (!disposed) rafId = window.requestAnimationFrame(animate);
          }, 55);
        } else {
          rafId = window.requestAnimationFrame(animate);
        }
      } else if (!isSoftwareGl && !arModeFlag) {
        // Keep subtle candle flicker alive on real GPUs only
        rafId = window.requestAnimationFrame(animate);
      }
    };

    let renderScheduled = false;
    const requestRender = () => {
      if (disposed || renderScheduled) return;
      renderScheduled = true;
      rafId = window.requestAnimationFrame(animate);
    };

    const animate = () => {
      renderScheduled = false;
      if (disposed) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      if (transitionActive) {
        const lambda = isSoftwareGl ? 18 : 6.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamPos.x, lambda, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamPos.y, lambda, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamPos.z, lambda, dt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, targetLookAt.x, lambda, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, targetLookAt.y, lambda, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, targetLookAt.z, lambda, dt);

        if (
          camera.position.distanceTo(targetCamPos) < 0.03 &&
          controls.target.distanceTo(targetLookAt) < 0.03
        ) {
          camera.position.copy(targetCamPos);
          controls.target.copy(targetLookAt);
          transitionActive = false;
        }
      }

      // Gentle candle flicker on real GPUs
      if (!isSoftwareGl) {
        const flicker = Math.sin(elapsed * 7.5) * 0.14 + Math.cos(elapsed * 13.2) * 0.08;
        candleLight.intensity = 2.6 + flicker;
        flameCore.scale.y = 1 + flicker * 0.35;
      }

      controls.update();
      renderer.render(scene, camera);

      if (transitionActive) {
        afterDraw();
      } else if (!isSoftwareGl) {
        // Light ambient flicker cadence
        rafId = window.requestAnimationFrame(animate);
      }
    };

    controls.addEventListener('start', () => {
      transitionActive = false;
    });
    controls.addEventListener('change', () => {
      requestRender();
    });

    const applyTablePlacement = (tbl: TableItem | null) => {
      const tx = tbl?.x ?? 50;
      const ty = tbl?.y ?? 42;
      // Map 2D room map (0..100%) to real 3D room offsets
      const wx = ((tx - 50) / 50) * 3.1;
      const wz = ((ty - 48) / 50) * 2.4;
      boothOffset.set(wx, 0, wz);
      boothGroup.position.copy(boothOffset);
      // Turn open front (-Z) of the booth directly toward DJ booth center (0, 0, -9.2)
      boothGroup.rotation.y = Math.atan2(wx, 9.2 + wz);
      const pv = computePresetVectors(currentPresetId);
      targetCamPos.copy(pv.pos);
      targetLookAt.copy(pv.look);
      if (isSoftwareGl) {
        camera.position.copy(pv.pos);
        controls.target.copy(pv.look);
        controls.update();
        transitionActive = false;
      } else {
        transitionActive = true;
      }
      requestRender();
    };

    const applyPreset = (p: CameraPresetId) => {
      currentPresetId = p;
      const pv = computePresetVectors(p);
      targetCamPos.copy(pv.pos);
      targetLookAt.copy(pv.look);
      if (isSoftwareGl) {
        camera.position.copy(pv.pos);
        controls.target.copy(pv.look);
        controls.update();
        transitionActive = false;
      } else {
        transitionActive = true;
      }
      requestRender();
    };

    const applyMood = (m: LightingMoodId) => {
      currentMoodId = m;
      const cfg = MOOD_PRESETS[m];
      keyLight.color.setHex(cfg.keyHex);
      hemiLight.color.setHex(cfg.hemiSky);
      hemiLight.groundColor.setHex(cfg.hemiGround);
      rimLight.color.setHex(cfg.rimHex);
      beamMat.color.setHex(cfg.stageHex);
      const nextEq = makeEqTexture(cfg.accentCss);
      eqScreenMat.map = nextEq;
      eqScreenMat.emissive.setHex(cfg.stageHex);
      eqScreenMat.emissiveMap = nextEq;
      eqScreenMat.needsUpdate = true;
      eqTex.dispose();
      eqTex = nextEq;
      if (!arModeFlag) {
        scene.background = new THREE.Color(cfg.bgHex);
        scene.fog = new THREE.FogExp2(cfg.fogHex, 0.036);
      }
      requestRender();
    };

    const applyArMode = (on: boolean) => {
      arModeFlag = on;
      roomGroup.visible = !on;
      if (on) {
        scene.background = null;
        scene.fog = null;
        renderer.setClearAlpha(0);
      } else {
        const cfg = MOOD_PRESETS[currentMoodId];
        scene.background = new THREE.Color(cfg.bgHex);
        scene.fog = new THREE.FogExp2(cfg.fogHex, 0.036);
        renderer.setClearAlpha(1);
      }
      requestRender();
    };

    const captureSnapshot = (): string | null => {
      try {
        // Always draw fresh frame synchronously before copying the WebGL canvas
        renderer.render(scene, camera);
        const srcCanvas = renderer.domElement;
        const aspect = Math.max(0.5, srcCanvas.width / Math.max(1, srcCanvas.height));
        const outW = Math.max(1600, Math.min(2400, srcCanvas.width * 2));
        const outH = Math.round(outW / aspect);

        const out = document.createElement('canvas');
        out.width = outW;
        out.height = outH;
        const ctx = out.getContext('2d');
        if (!ctx) return null;

        // Background fill
        const moodCfg = MOOD_PRESETS[currentMoodId];
        ctx.fillStyle = arModeFlag ? '#08040E' : `#${moodCfg.bgHex.toString(16).padStart(6, '0')}`;
        ctx.fillRect(0, 0, outW, outH);

        // If AR camera is live, composite the video frame underneath using object-cover crop
        const vid = videoRef.current;
        if (arModeFlag && vid && vid.readyState >= 2 && vid.videoWidth > 0) {
          const vAspect = vid.videoWidth / vid.videoHeight;
          let sx = 0;
          let sy = 0;
          let sw = vid.videoWidth;
          let sh = vid.videoHeight;
          if (vAspect > aspect) {
            sw = vid.videoHeight * aspect;
            sx = (vid.videoWidth - sw) / 2;
          } else {
            sh = vid.videoWidth / aspect;
            sy = (vid.videoHeight - sh) / 2;
          }
          ctx.drawImage(vid, sx, sy, sw, sh, 0, 0, outW, outH);
        }

        // Composite WebGL 3D VIP booth frame
        ctx.drawImage(srcCanvas, 0, 0, outW, outH);

        // Bottom luxury gradient vignette for crisp souvenir typography
        const stripH = Math.round(outH * 0.16);
        const grad = ctx.createLinearGradient(0, outH - stripH * 1.4, 0, outH);
        grad.addColorStop(0, 'rgba(8,4,14,0)');
        grad.addColorStop(0.55, 'rgba(8,4,14,0.78)');
        grad.addColorStop(1, 'rgba(8,4,14,0.95)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, outH - stripH * 1.4, outW, stripH * 1.4);

        // Fine Arabian gold hairline inner frame
        const pad = Math.round(outW * 0.022);
        ctx.strokeStyle = 'rgba(229,180,102,0.55)';
        ctx.lineWidth = Math.max(2, Math.round(outW * 0.0018));
        ctx.strokeRect(pad, pad, outW - pad * 2, outH - pad * 2);

        // Corner diamond accents
        ctx.fillStyle = '#E5B466';
        const dSize = Math.round(outW * 0.006);
        [
          [pad, pad],
          [outW - pad, pad],
          [pad, outH - pad],
          [outW - pad, outH - pad],
        ].forEach(([cx, cy]) => {
          ctx.beginPath();
          ctx.moveTo(cx, cy - dSize);
          ctx.lineTo(cx + dSize, cy);
          ctx.lineTo(cx, cy + dSize);
          ctx.lineTo(cx - dSize, cy);
          ctx.closePath();
          ctx.fill();
        });

        // Brand tag + metadata text
        const textPad = pad + Math.round(outW * 0.02);
        const titleSize = Math.round(outW * 0.028);
        const subSize = Math.round(outW * 0.013);

        ctx.fillStyle = '#E5B466';
        ctx.font = `700 ${subSize}px ui-monospace, SFMono-Regular, monospace`;
        ctx.fillText('NIGHTLIFE  ·  VIP TABLE SOUVENIR', textPad, outH - pad - subSize * 3.1);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `700 ${titleSize}px Georgia, serif`;
        ctx.fillText(venue.name, textPad, outH - pad - subSize * 1.05);

        // Right-aligned table spec stamp
        ctx.textAlign = 'right';
        ctx.fillStyle = '#F6D797';
        ctx.font = `700 ${Math.round(subSize * 1.15)}px ui-monospace, SFMono-Regular, monospace`;
        ctx.fillText(
          `${MOOD_PRESETS[currentMoodId].label.toUpperCase()}  ·  ${arModeFlag ? 'AR LIVE' : '3D STUDIO'}`,
          outW - textPad,
          outH - pad - subSize * 2.5
        );
        ctx.fillStyle = '#CBBFDB';
        ctx.font = `600 ${subSize}px system-ui, sans-serif`;
        ctx.fillText(
          new Date().toLocaleDateString(undefined, { dateStyle: 'medium' }),
          outW - textPad,
          outH - pad - subSize * 1.0
        );
        ctx.textAlign = 'left';

        return out.toDataURL('image/png');
      } catch {
        return null;
      }
    };

    sceneControlRef.current = {
      applyPreset,
      applyMood,
      applyTablePlacement,
      applyArMode,
      captureSnapshot,
    };

    // Place initially
    applyTablePlacement(activeTable);
    requestRender();

    const resizeObs = new ResizeObserver(() => {
      if (disposed || !mountEl) return;
      const w = Math.max(1, mountEl.clientWidth);
      const h = Math.max(1, mountEl.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObs.observe(mountEl);

    return () => {
      disposed = true;
      sceneControlRef.current = null;
      resizeObs.disconnect();
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      controls.dispose();
      disposables.forEach((d) => {
        try {
          d.dispose();
        } catch {
          // ignore
        }
      });
      eqTex.dispose();
      renderer.dispose();
      mountEl.innerHTML = '';
    };
  }, [open, venue.id]);

  if (!open) return null;

  const isAvailable = activeTable?.status === 'available';

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#08040E]"
      role="dialog"
      aria-modal="true"
      aria-label={`3D Table Viewer for ${venue.name}`}
    >
      {/* Optional AR Live Camera Backdrop */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className={`pointer-events-none fixed inset-0 h-full w-full object-cover ${
          arActive ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Isolated Three.js WebGL Mount */}
      <div ref={canvasMountRef} className="relative h-full w-full flex-1" />

      {/* AR Corner Reticle Brackets when camera passthrough is active */}
      {arActive && (
        <div className="pointer-events-none fixed inset-8 z-10 sm:inset-12">
          <div className="absolute top-0 left-0 h-8 w-8 border-t-2 border-l-2 border-[#E5B466]" />
          <div className="absolute top-0 right-0 h-8 w-8 border-t-2 border-r-2 border-[#E5B466]" />
          <div className="absolute bottom-24 left-0 h-8 w-8 border-b-2 border-l-2 border-[#E5B466]" />
          <div className="absolute right-0 bottom-24 h-8 w-8 border-b-2 border-r-2 border-[#E5B466]" />
        </div>
      )}

      {/* WebGL Error Fallback */}
      {hasWebGlError && (
        <div className="fixed inset-0 z-20 flex flex-col items-center justify-center bg-[#0C0714] p-6 text-center text-white">
          <Move3d className="h-10 w-10 text-[#E5B466]" />
          <h3 className="mt-4 font-display text-2xl font-bold">3D preview unavailable</h3>
          <p className="mt-2 max-w-md text-sm text-[#B6A7CA]">
            WebGL graphics could not be initialized on this browser. You can still reserve Table{' '}
            {activeTable?.label} directly from the interactive room map.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-5 rounded-xl bg-[#E5B466] px-5 py-2.5 text-sm font-bold text-[#0B0612]"
          >
            Back to Floor Plan
          </button>
        </div>
      )}

      {/* Minimal Top Bar (solid obsidian surface — NO backdrop-blur over WebGL) */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-4 p-4 sm:p-5">
        <div className="pointer-events-auto rounded-2xl border border-amber-200/25 bg-[#0C0716]/94 px-4 py-3 text-white shadow-xl">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#E5B466]" />
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#E5B466] uppercase">
              3D / AR Table Preview
            </span>
          </div>
          <h2 className="mt-0.5 font-display text-lg font-bold leading-tight">
            {venue.name}
            {activeTable ? ` · Table ${activeTable.label}` : ''}
          </h2>
          {activeTable && (
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#CBBFDB]">
              <span>{activeTable.tier}</span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3 w-3 text-[#E5B466]" />
                {activeTable.capacity} guests
              </span>
              <span>{sightline.positionLabel}</span>
              <span className="font-mono tabular-nums">{sightline.distMeters}m to DJ</span>
              <span className="font-mono font-semibold text-[#E5B466] tabular-nums">
                {fmtMoney(activeTable.minSpend)} min
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close 3D viewer"
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-xl border border-amber-200/25 bg-[#0C0716]/94 text-white transition-colors hover:bg-[#1C112E]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Inline Snapshot / AR Camera Status Notice (no window.alert) */}
      {(arStatusMsg || snapshotToast) && (
        <div className="fixed top-24 left-1/2 z-20 -translate-x-1/2 rounded-xl border border-amber-300/35 bg-[#1B1028]/95 px-4 py-2 text-xs font-semibold text-amber-100 shadow-lg">
          {snapshotToast || arStatusMsg}
        </div>
      )}

      {/* Single Collapsible Bottom Control Dock (NO backdrop-blur over WebGL) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center p-3 sm:p-5">
        <div className="pointer-events-auto w-full max-w-5xl rounded-2xl border border-amber-200/25 bg-[#0C0716]/95 text-white shadow-2xl">
          {/* Header Row with Collapse Toggle & Primary Booking CTA */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
            <button
              type="button"
              onClick={() => setControlsOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#CBBFDB] hover:text-white"
            >
              {controlsOpen ? (
                <ChevronDown className="h-4 w-4 text-[#E5B466]" />
              ) : (
                <ChevronUp className="h-4 w-4 text-[#E5B466]" />
              )}
              {controlsOpen ? 'Hide Controls' : 'Show Controls'}
              <span className="hidden text-[10px] text-[#8E7EA6] sm:inline">(Drag to orbit · H)</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const dataUrl = sceneControlRef.current?.captureSnapshot();
                  if (!dataUrl) {
                    setSnapshotToast('Unable to capture snapshot right now.');
                    window.setTimeout(() => setSnapshotToast(null), 2600);
                    return;
                  }
                  const safeVenue = venue.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                  const safeTable = (activeTable?.label || 'vip').toLowerCase().replace(/[^a-z0-9]+/g, '-');
                  const link = document.createElement('a');
                  link.href = dataUrl;
                  link.download = `nightlife-${safeVenue}-table-${safeTable}.png`;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  setSnapshotToast(`High-res souvenir PNG saved for Table ${activeTable?.label || 'VIP'}!`);
                  window.setTimeout(() => setSnapshotToast(null), 3200);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-200/30 bg-[#1B102B] px-3 text-xs font-semibold text-[#F6D797] transition-colors hover:border-[#E5B466] hover:bg-[#26163C]"
              >
                <Download className="h-3.5 w-3.5" />
                Snapshot
              </button>

              <button
                type="button"
                onClick={toggleArCamera}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  arActive
                    ? 'border-[#E5B466] bg-[#E5B466] text-[#0B0612]'
                    : 'border-amber-200/25 bg-[#191028] text-white hover:border-[#E5B466]/60'
                }`}
              >
                {arActive ? <VideoOff className="h-3.5 w-3.5" /> : <Camera className="h-3.5 w-3.5" />}
                {arActive ? 'Exit AR Camera' : 'AR Camera'}
              </button>

              {activeTable && (
                <button
                  type="button"
                  onClick={() => {
                    if (isAvailable) {
                      onSelectTable(activeTable);
                      onClose();
                    } else if (activeTable.status === 'booked') {
                      onRequestWaitlist(activeTable);
                      onClose();
                    }
                  }}
                  disabled={activeTable.status === 'offline'}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#E5B466] px-4 text-xs font-bold text-[#0B0612] transition-opacity hover:opacity-90 disabled:opacity-40"
                >
                  {isAvailable
                    ? `Select Table ${activeTable.label}`
                    : activeTable.status === 'booked'
                      ? 'Join Waitlist'
                      : 'Offline'}
                </button>
              )}
            </div>
          </div>

          {controlsOpen && (
            <div className="space-y-3 border-t border-amber-200/15 px-4 pt-3 pb-4">
              {/* Row 1: Camera Angles & Lighting Moods */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 inline-flex items-center gap-1 text-[10px] font-bold tracking-wider text-[#9386A8] uppercase">
                    <Eye className="h-3 w-3" /> Angle
                  </span>
                  {(
                    [
                      { id: 'seat', label: 'Guest Seat POV' },
                      { id: 'dj', label: 'DJ Sightline' },
                      { id: 'orbit', label: '3/4 Booth Orbit' },
                      { id: 'bar', label: 'Bar Angle' },
                    ] as Array<{ id: CameraPresetId; label: string }>
                  ).map((ang) => (
                    <button
                      key={ang.id}
                      type="button"
                      onClick={() => setPreset(ang.id)}
                      className={`h-8 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                        preset === ang.id
                          ? 'border-[#E5B466] bg-[#E5B466]/20 text-[#F8D89A]'
                          : 'border-white/10 bg-[#170F24] text-[#CBBFDB] hover:border-amber-200/30 hover:text-white'
                      }`}
                    >
                      {ang.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setPreset('orbit');
                      sceneControlRef.current?.applyPreset('orbit');
                    }}
                    title="Reset camera angle"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#170F24] text-[#CBBFDB] hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 inline-flex items-center gap-1 text-[10px] font-bold tracking-wider text-[#9386A8] uppercase">
                    <LampFloor className="h-3 w-3" /> Lighting
                  </span>
                  {(Object.keys(MOOD_PRESETS) as LightingMoodId[]).map((mId) => {
                    const mCfg = MOOD_PRESETS[mId];
                    return (
                      <button
                        key={mId}
                        type="button"
                        onClick={() => setMood(mId)}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                          mood === mId
                            ? 'border-[#E5B466] bg-[#E5B466]/20 text-white'
                            : 'border-white/10 bg-[#170F24] text-[#CBBFDB] hover:text-white'
                        }`}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: mCfg.accentCss }}
                        />
                        {mCfg.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Row 2: Quick Table Switcher */}
              {sortedTables.length > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  <span className="mr-1 shrink-0 text-[10px] font-bold tracking-wider text-[#9386A8] uppercase">
                    Booths
                  </span>
                  {sortedTables.map((t) => {
                    const active = t.id === activeTable?.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTableId(t.id)}
                        className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          active
                            ? 'border-[#E5B466] bg-[#E5B466] text-[#0B0612]'
                            : 'border-white/10 bg-[#170F24] text-[#CBBFDB] hover:border-amber-200/30 hover:text-white'
                        }`}
                      >
                        {t.label} · {t.tier}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
