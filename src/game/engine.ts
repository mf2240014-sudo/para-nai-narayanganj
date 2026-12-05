import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { StreetAudioEngine, triggerHaptic } from './audio';
import {
  createCNG,
  createHighwayCar,
  createPlayerCharacter,
  createSpeedboat,
  type PlayerRig,
} from './builders';
import {
  createArmoredSpeedboat,
  createExtractionHelicopter,
  createSupercar,
  type ArmoredBoatRig,
  type HelicopterRig,
  type SupercarRig,
} from './missionModels';
import { MissionManager, type CinematicCamOverride } from './missions';
import { SmartNpcAndRainSystem } from './npcSystem';
import { ProceduralTextureLibrary } from './textures';
import {
  UPAZILA_LIST,
  VEHICLE_PAINT_SWATCHES,
  type DriveMode,
  type GarageDef,
  type HudSnapshot,
  type HudToast,
  type InteractPrompt,
  type LegalVenueDef,
  type LightingMode,
  type ManagedPointLight,
  type MissionId,
  type UpazilaId,
  type WeatherMode,
} from './types';
import { WantedAndCourtSystem } from './wantedSystem';
import {
  buildNarayanganjDistrict,
  DISTRICT_LANDMARKS,
  getBridgeElevation,
  getUpazilaAt,
  type WorldBuildResult,
} from './world';

// Pre-allocated scratch helpers (zero GC inside animation loop)
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _tmpColorA = new THREE.Color();
const _tmpColorB = new THREE.Color();
const _sunsetFog = new THREE.Color('#cc8b5e');
const _nightFog = new THREE.Color('#0b1221');
const _sunsetKey = new THREE.Color('#ffb469');
const _nightKey = new THREE.Color('#7ca3e8');
const _sunsetHemiSky = new THREE.Color('#b8c4d4');
const _nightHemiSky = new THREE.Color('#25365c');
const _sunsetHemiGround = new THREE.Color('#4a3a2d');
const _nightHemiGround = new THREE.Color('#120f10');
const _sunsetRim = new THREE.Color('#8ca6cc');
const _nightRim = new THREE.Color('#476299');
const _rainFog = new THREE.Color('#475563');
const _rainNightFog = new THREE.Color('#09101c');
const _sunDirVec = new THREE.Vector3(-56, 26, -48).normalize();

const CHAA_FLAVORS = [
  'Special Malai Chaa',
  'Mamar Dudh Chaa',
  'Ada-Lebu Rong Chaa',
  'Masala Tong Chaa',
  'Elaichi Gold Chaa',
];

const UPAZILA_NAME_MAP: Record<UpazilaId, string> = UPAZILA_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item.name;
    return acc;
  },
  {} as Record<UpazilaId, string>
);

const UPAZILA_COLOR_MAP: Record<UpazilaId, string> = UPAZILA_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item.color;
    return acc;
  },
  {} as Record<UpazilaId, string>
);

interface ParticleItem {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scaleStart: number;
  scaleEnd: number;
}

interface PlayerVehicleRig {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  headlightMat: THREE.MeshStandardMaterial;
  headlightCone: THREE.Mesh;
  taillightMat: THREE.MeshStandardMaterial;
}

interface ActiveBoatRide {
  kind: 'ferry' | 'speedboat' | 'cruise';
  label: string;
  startX: number;
  startZ: number;
  endX: number;
  endZ: number;
  landX: number;
  landZ: number;
  landYaw: number;
  waterY: number;
  elapsed: number;
  duration: number;
  previousDriveMode: DriveMode;
}

interface LightCandidate {
  entry: ManagedPointLight;
  distSq: number;
}

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function normalizeAngle(a: number): number {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

function lerpAngle(current: number, target: number, alpha: number): number {
  return current + normalizeAngle(target - current) * Math.min(1, alpha);
}

function createSkyDome(): { mesh: THREE.Mesh; uniforms: Record<string, THREE.IUniform> } {
  const uniforms: Record<string, THREE.IUniform> = {
    uNight: { value: 0.0 },
    uRain: { value: 0.0 },
    uTime: { value: 0.0 },
    uSunDir: { value: _sunDirVec.clone() },
    uMoonDir: { value: new THREE.Vector3(0.42, 0.56, -0.71).normalize() },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vWorldDir;
      uniform float uNight;
      uniform float uRain;
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uMoonDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = p * 2.03 + vec2(17.1, 31.7);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vWorldDir);
        float h = clamp(d.y, 0.0, 1.0);

        // Authentic humid golden-hour sunset sky gradient (Narayanganj late-afternoon bikel haze)
        vec3 sHorizon = vec3(0.84, 0.56, 0.37);
        vec3 sMid = vec3(0.68, 0.44, 0.36);
        vec3 sZenith = vec3(0.16, 0.25, 0.42);
        vec3 sunsetSky = mix(sHorizon, sMid, smoothstep(0.0, 0.24, h));
        sunsetSky = mix(sunsetSky, sZenith, smoothstep(0.20, 0.85, h));

        // Low atmospheric riverine Mie dust scattering band
        float hazeBand = exp(-h * 7.5);
        sunsetSky = mix(sunsetSky, vec3(0.82, 0.56, 0.38), hazeBand * 0.45);

        // Sun glow & warm golden disc (softened by monsoon cloud cover)
        float sunDot = max(dot(d, uSunDir), 0.0);
        float sunVis = 1.0 - uRain * 0.78;
        sunsetSky += vec3(0.98, 0.58, 0.24) * pow(sunDot, 5.0) * 0.46 * sunVis;
        sunsetSky += vec3(1.0, 0.84, 0.55) * pow(sunDot, 48.0) * 0.82 * sunVis;
        sunsetSky += vec3(1.0, 0.95, 0.80) * smoothstep(0.996, 0.9988, sunDot) * 1.35 * sunVis;

        // Soft drifting humid sunset clouds
        if (d.y > 0.02) {
          vec2 cuv = d.xz / (d.y + 0.16) * 1.45 + vec2(uTime * 0.008, uTime * 0.004);
          float cl = fbm(cuv);
          float mask = smoothstep(0.46, 0.78, cl) * smoothstep(0.02, 0.22, d.y) * (1.0 - smoothstep(0.58, 0.96, d.y));
          vec3 cloudShadow = vec3(0.44, 0.36, 0.38);
          vec3 cloudLit = mix(vec3(0.90, 0.68, 0.49), vec3(1.0, 0.88, 0.68), pow(sunDot, 2.0));
          vec3 cloudCol = mix(cloudShadow, cloudLit, smoothstep(0.46, 0.72, cl) * 0.85 + 0.15);
          sunsetSky = mix(sunsetSky, cloudCol, mask * 0.58);
        }

        // Deep river-city night sky with warm horizon glow
        vec3 nHorizon = vec3(0.11, 0.14, 0.24);
        vec3 nMid = vec3(0.05, 0.09, 0.19);
        vec3 nZenith = vec3(0.02, 0.035, 0.09);
        vec3 nightSky = mix(nHorizon, nMid, smoothstep(0.0, 0.3, h));
        nightSky = mix(nightSky, nZenith, smoothstep(0.25, 0.85, h));

        nightSky += vec3(0.24, 0.14, 0.06) * pow(1.0 - h, 5.5) * 0.55;

        // Twinkling starfield
        if (d.y > 0.06 && uNight > 0.05) {
          vec2 suv = floor(d.xz / (d.y + 0.28) * 165.0);
          float st = hash(suv);
          if (st > 0.992) {
            float tw = 0.6 + 0.4 * sin(uTime * (2.0 + fract(st * 91.0) * 3.0) + st * 400.0);
            float brightness = smoothstep(0.06, 0.35, d.y) * tw * (st - 0.992) * 140.0;
            nightSky += vec3(0.85, 0.92, 1.0) * brightness;
          }
        }

        // Glowing crescent moon
        float moonDot = max(dot(d, uMoonDir), 0.0);
        vec3 crescentCut = normalize(uMoonDir + vec3(0.024, 0.014, 0.0));
        float cutDot = max(dot(d, crescentCut), 0.0);
        float moonDisc = smoothstep(0.9983, 0.9991, moonDot) * (1.0 - smoothstep(0.9985, 0.9992, cutDot));
        nightSky += vec3(0.45, 0.6, 0.92) * pow(moonDot, 22.0) * 0.32;
        nightSky += vec3(0.98, 0.96, 0.88) * moonDisc * 1.65;

        vec3 finalCol = mix(sunsetSky, nightSky, uNight);
        // Overcast slate-grey dampening during monsoon rain
        if (uRain > 0.01) {
          vec3 rainSky = mix(vec3(0.28, 0.33, 0.38), vec3(0.035, 0.055, 0.09), uNight);
          rainSky *= 0.82 + 0.26 * (1.0 - h);
          finalCol = mix(finalCol, rainSky, uRain * 0.78);
        }
        if (d.y < 0.0) {
          vec3 groundCol = mix(vec3(0.44, 0.31, 0.22), vec3(0.04, 0.06, 0.10), uNight);
          finalCol = mix(finalCol, groundCol, smoothstep(0.0, -0.18, d.y));
        }

        gl_FragColor = vec4(finalCol, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(540, 28, 20), mat);
  return { mesh, uniforms };
}

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onToast: (toast: HudToast) => void;
  onOpenGarage?: (garage: GarageDef) => void;
  onOpenLegalVenue?: (venue: LegalVenueDef) => void;
}

export class ShonarParaEngine {
  private container: HTMLElement;
  private minimapCanvas: HTMLCanvasElement | null = null;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private fog: THREE.FogExp2;
  private envTex: THREE.Texture;
  private texLib: ProceduralTextureLibrary;
  private audio = new StreetAudioEngine();

  private sky: { mesh: THREE.Mesh; uniforms: Record<string, THREE.IUniform> };
  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;

  private world: WorldBuildResult;
  private missions: MissionManager;
  private npcSystem: SmartNpcAndRainSystem;
  private wantedSystem: WantedAndCourtSystem;
  private player: PlayerRig;
  private playerCng: PlayerVehicleRig;
  private playerCar: PlayerVehicleRig;
  private playerSupercar: SupercarRig;
  private playerArmoredBoat: ArmoredBoatRig;
  private playerHelicopter: HelicopterRig;
  private paintMatsCar: THREE.MeshStandardMaterial[] = [];
  private paintMatsSupercar: THREE.MeshStandardMaterial[] = [];
  private paintMatsCng: THREE.MeshStandardMaterial[] = [];
  private rideBoat: { group: THREE.Group; lanternMat: THREE.MeshStandardMaterial };
  private boatMuzzleTimer = 0;

  // Ambient floating golden dust / night fireflies (relocated around player)
  private fireflies: THREE.Points;
  private fireflyMat: THREE.PointsMaterial;
  private fireflyOffsets: Float32Array;
  private fireflyBaseY: Float32Array;

  // Pooled burst/steam/dust/wake particles
  private particles: ParticleItem[] = [];
  private dustGeo = new THREE.SphereGeometry(0.14, 6, 5);
  private steamGeo = new THREE.SphereGeometry(0.11, 6, 5);
  private sparkGeo = new THREE.OctahedronGeometry(0.12, 0);
  private wakeGeo = new THREE.SphereGeometry(0.24, 6, 5);
  private steamTimer = 0;
  private runDustTimer = 0;
  private wakeTimer = 0;

  // Reusable scratch list for nearest-5 PointLight budgeting
  private lightCandidates: LightCandidate[] = [];

  // Player kinematic state (starts safely beside Mamar Tong Dokan facing signboard + Chashara hub)
  private pos = new THREE.Vector3(12.2, 0.16, 21.6);
  private velY = 0;
  private facingYaw = 2.38;
  private speed = 0;
  private signedSpeed = 0;
  private steerRoll = 0;
  private isGrounded = true;
  private onGrass = false;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private walkCycle = 0;
  private lastStepPhase = 0;
  private squashY = 1;
  private sipAnimTimer = 0;
  private chaaBoostTimer = 0;
  private driveMode: DriveMode = 'foot';
  private activeRide: ActiveBoatRide | null = null;
  private lastSafePos = new THREE.Vector3(12.2, 0.16, 21.6);
  private currentUpazila: UpazilaId = 'sadar';

  // Zone streaming cache
  private streamTimer = 0;
  private activeChunks = 0;
  private totalChunks = 0;

  // Camera orbit state
  private camYaw = -0.58;
  private camPitch = 0.22;
  private camDist = 7.4;
  private targetCamDist = 7.4;
  private smoothedCamPos = new THREE.Vector3();
  private smoothedCamLook = new THREE.Vector3();
  private cameraDragging = false;
  private cameraPointerId: number | null = null;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // Input state
  private keys = new Set<string>();
  private touchMoveX = 0;
  private touchMoveY = 0;
  private touchRunning = false;
  private touchAscend = false;
  private touchDescend = false;
  private inputPaused = false;

  // Gameplay & lighting state
  private lightingMode: LightingMode = 'sunset';
  private weather: WeatherMode = 'clear';
  private rainBlend = 0;
  private nightBlend = 0;
  private taka = 1000;
  private respect = 0;
  private nitro = 100;
  private vehicleHealthByMode: Record<'cng' | 'car' | 'supercar', number> = {
    cng: 100,
    car: 100,
    supercar: 100,
  };
  private vehiclePaintByMode: Record<'cng' | 'car' | 'supercar', string> = {
    cng: '#0d7a4f',
    car: '#d63638',
    supercar: '#d63638',
  };
  private smokeTimer = 0;
  private sparkTimer = 0;
  private impactCooldown = 0;
  private securityWarnCooldown = 0;
  private nearestCopDist = 999;
  private nitroWhooshCooldown = 0;
  private heliPitch = 0;
  private heliRoll = 0;
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private cinCamOverride: CinematicCamOverride | null = null;
  private chaaPoints = 0;
  private wave = 1;
  private streak = 0;
  private streakTimer = 0;
  private flavorIndex = 0;
  private toastId = 1;
  private webglLost = false;
  private hornCooldown = 0;
  private rescueCooldown = 0;

  // Loop management
  private running = true;
  private frameId = 0;
  private syncTimerId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private hudEmitTimer = 0;
  private minimapTimer = 0;

  // Bound DOM listeners for clean disposal
  private boundResize: () => void;
  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundKeyUp: (e: KeyboardEvent) => void;
  private boundBlur: () => void;
  private boundPointerDown: (e: PointerEvent) => void;
  private boundPointerMove: (e: PointerEvent) => void;
  private boundPointerUp: (e: PointerEvent) => void;
  private boundWheel: (e: WheelEvent) => void;
  private boundContextLost: (e: Event) => void;
  private boundContextRestored: () => void;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(_sunsetFog.getHex(), 0.0035);
    this.scene.fog = this.fog;
    this.scene.background = _sunsetFog.clone();

    // Procedural PBR environment reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.36;
    pmrem.dispose();

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(56, w / h, 0.25, 650);

    // Sky dome (follows player XZ each frame so horizon never clips)
    this.sky = createSkyDome();
    this.sky.mesh.position.copy(this.pos);
    this.scene.add(this.sky.mesh);

    // 3-Point Warm-Key / Cool-Shadow Photographic Outdoor Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(_sunsetHemiSky, _sunsetHemiGround, 0.78);
    this.hemiLight.position.set(0, 80, 0);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(_sunsetKey, 2.55);
    this.keyLight.position.set(-56, 26, -48);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 2048;
    this.keyLight.shadow.mapSize.height = 2048;
    this.keyLight.shadow.radius = 2.8;
    this.keyLight.shadow.camera.near = 6;
    this.keyLight.shadow.camera.far = 185;
    const d = 58;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.00045;
    this.keyLight.shadow.normalBias = 0.032;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    this.rimLight = new THREE.DirectionalLight(_sunsetRim, 0.52);
    this.rimLight.position.set(38, 22, 40);
    this.scene.add(this.rimLight);

    // Build high-res procedural PBR textures & full 5-Upazila Narayanganj District
    this.texLib = new ProceduralTextureLibrary(this.renderer.capabilities.getMaxAnisotropy());
    const shadowTex = this.texLib.createContactShadowTexture();
    const fabricBump = this.texLib.createFabricBumpTexture();
    this.world = buildNarayanganjDistrict(this.scene, this.texLib, shadowTex);
    this.totalChunks = this.world.clusters.length;

    // Sync initial river water shader sun direction with keyLight
    for (const ru of this.world.riverUniforms) {
      ru.uSunDir.value.copy(_sunDirVec);
    }

    // Pre-populate PointLight budget scratch list
    this.lightCandidates = this.world.managedLights.map((entry) => ({
      entry,
      distSq: 0,
    }));

    // Sculpted, realistic third-person player character with woven fabric bump shading
    this.player = createPlayerCharacter(shadowTex, fabricBump);
    this.player.root.position.copy(this.pos);
    this.player.root.rotation.y = this.facingYaw;
    this.scene.add(this.player.root);

    // Reusable drivable player CNG & Highway Car (hidden while on foot)
    this.playerCng = createCNG(this.texLib, shadowTex, 'THA 11-2026');
    this.playerCng.group.rotation.order = 'YXZ';
    this.playerCng.group.visible = false;
    this.scene.add(this.playerCng.group);

    this.playerCar = createHighwayCar(shadowTex, 0xd63638);
    this.playerCar.group.rotation.order = 'YXZ';
    this.playerCar.group.visible = false;
    this.scene.add(this.playerCar.group);

    // High-stakes AAA Mission Vehicles (Supercar, Armored Speedboat, Extraction Helicopter)
    this.playerSupercar = createSupercar(shadowTex, 0xd63638, 0x0f1318);
    this.playerSupercar.group.visible = false;
    this.scene.add(this.playerSupercar.group);

    // Collect primary body paint materials so Repair & Paint Garages can respray smoothly!
    const collectPaintMats = (
      root: THREE.Object3D,
      predicate: (c: THREE.Color, m: THREE.MeshStandardMaterial) => boolean
    ): THREE.MeshStandardMaterial[] => {
      const found = new Set<THREE.MeshStandardMaterial>();
      root.traverse((obj) => {
        if (!(obj as THREE.Mesh).isMesh) return;
        const mat = (obj as THREE.Mesh).material;
        const arr = Array.isArray(mat) ? mat : [mat];
        for (const item of arr) {
          if (item instanceof THREE.MeshStandardMaterial && !item.map && predicate(item.color, item)) {
            found.add(item);
          }
        }
      });
      return Array.from(found);
    };
    this.paintMatsCar = collectPaintMats(this.playerCar.group, (c, m) => c.r > 0.55 && c.g < 0.35 && m.emissiveIntensity < 0.2);
    this.paintMatsSupercar = collectPaintMats(this.playerSupercar.group, (c, m) => c.r > 0.55 && c.g < 0.35 && m.emissiveIntensity < 0.2);
    this.paintMatsCng = collectPaintMats(this.playerCng.group, (c, m) => c.g > c.r + 0.12 && c.g > 0.2 && m.emissiveIntensity < 0.2);

    this.playerArmoredBoat = createArmoredSpeedboat();
    this.playerArmoredBoat.group.visible = false;
    this.scene.add(this.playerArmoredBoat.group);

    this.playerHelicopter = createExtractionHelicopter();
    this.playerHelicopter.group.visible = false;
    this.scene.add(this.playerHelicopter.group);

    // Dedicated speedboat/shuttle mesh used during active river crossing rides
    this.rideBoat = createSpeedboat();
    this.rideBoat.group.rotation.order = 'YXZ';
    this.rideBoat.group.visible = false;
    this.scene.add(this.rideBoat.group);

    for (const v of this.world.vehicles) {
      v.group.rotation.order = 'YXZ';
    }

    // Initialize AAA Cinematic Mission Manager
    this.missions = new MissionManager({
      scene: this.scene,
      camera: this.camera,
      bridges: this.world.bridges,
      shadowTex,
      audio: this.audio,
      getPlayerPos: () => this.pos,
      getPlayerYaw: () => this.facingYaw,
      getPlayerSpeed: () => this.speed,
      getDriveMode: () => this.driveMode,
      setPlayerPose: (x, y, z, yaw, snapCam = false) => {
        this.pos.set(x, y, z);
        this.lastSafePos.set(x, y, z);
        this.facingYaw = yaw;
        this.velY = 0;
        this.speed = 0;
        this.signedSpeed = 0;
        this.steerRoll = 0;
        this.heliPitch = 0;
        this.heliRoll = 0;
        this.syncActiveAvatarTransform();
        if (snapCam) {
          this.camYaw = normalizeAngle(yaw + Math.PI);
          this.camPitch = this.driveMode === 'helicopter' ? 0.28 : 0.22;
          this.camDist = this.targetCamDist;
          this.computeCameraGoals(_camTarget, _camGoal);
          this.smoothedCamLook.copy(_camTarget);
          this.smoothedCamPos.copy(_camGoal);
          this.camera.position.copy(this.smoothedCamPos);
          this.camera.lookAt(this.smoothedCamLook);
        }
      },
      setDriveModeSilent: (mode) => this.applyDriveModeVisibility(mode),
      setLightingModeSilent: (mode) => {
        this.lightingMode = mode;
        this.nightBlend = mode === 'night' ? 1 : 0;
        this.applyLightingBlend(this.nightBlend);
      },
      addRewards: (taka, respect) => {
        this.taka += taka;
        this.respect += respect;
        this.emitHudSnapshot();
      },
      grantNitro: (amount) => {
        this.nitro = Math.min(100, this.nitro + amount);
      },
      getNitro: () => this.nitro,
      spawnBurst: (x, y, z, hex, count) => this.spawnBurst(x, y, z, hex, count),
      triggerScreenShake: (amount) => {
        this.shakeIntensity = Math.max(this.shakeIntensity, amount);
        this.shakeTimer = Math.max(this.shakeTimer, 0.28);
      },
      emitToast: (title, detail, accent) => this.emitToast(title, detail, accent),
      refreshStreaming: () => {
        this.updateZoneStreaming(true);
        this.updateManagedLights();
        this.updateKeyLightFollow();
        this.renderMinimap();
        this.emitHudSnapshot();
      },
      triggerBoatMuzzle: () => {
        this.boatMuzzleTimer = 0.14;
      },
    });

    // Initialize Smart Non-Repetitive NPCs (incl. Judge Court lawyers, Shaheed Minar vloggers, Tong sitters) + Monsoon Rain
    this.npcSystem = new SmartNpcAndRainSystem(
      this.scene,
      this.world.shelterAwnings,
      this.isSoftwareGl,
      fabricBump
    );

    // Initialize Multi-Tier Police / RAB-11 / BGB Chase & Court Case (মামলা) System
    this.wantedSystem = new WantedAndCourtSystem(
      this.scene,
      this.world.bridges,
      shadowTex
    );

    // Local golden dust motes / nighttime fireflies centered around player
    const count = 84;
    const fPos = new Float32Array(count * 3);
    this.fireflyOffsets = new Float32Array(count * 2);
    this.fireflyBaseY = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const ox = (Math.random() - 0.5) * 90;
      const oz = (Math.random() - 0.5) * 90;
      const by = 1.0 + Math.random() * 5.6;
      this.fireflyOffsets[i * 2] = ox;
      this.fireflyOffsets[i * 2 + 1] = oz;
      this.fireflyBaseY[i] = by;
      fPos[i * 3] = this.pos.x + ox;
      fPos[i * 3 + 1] = by;
      fPos[i * 3 + 2] = this.pos.z + oz;
    }
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
    this.fireflyMat = new THREE.PointsMaterial({
      color: 0xffd680,
      size: 0.24,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.fireflies = new THREE.Points(fGeo, this.fireflyMat);
    this.fireflies.frustumCulled = false;
    this.scene.add(this.fireflies);

    // Bind handlers
    this.boundResize = () => this.handleResize();
    this.boundKeyDown = (e) => this.handleKeyDown(e);
    this.boundKeyUp = (e) => this.handleKeyUp(e);
    this.boundBlur = () => this.clearInputs();
    this.boundPointerDown = (e) => this.handlePointerDown(e);
    this.boundPointerMove = (e) => this.handlePointerMove(e);
    this.boundPointerUp = (e) => this.handlePointerUp(e);
    this.boundWheel = (e) => this.handleWheel(e);
    this.boundContextLost = (e) => {
      e.preventDefault();
      this.webglLost = true;
      this.emitHudSnapshot();
    };
    this.boundContextRestored = () => {
      this.webglLost = false;
      this.emitHudSnapshot();
    };

    // Initial streaming, traffic, ferries, lighting & camera placement
    this.updateZoneStreaming(true);
    this.updateVehicles(0.016);
    this.updateFerries(0.016);
    this.applyLightingBlend(0);
    this.updateManagedLights();
    this.updateKeyLightFollow();

    this.computeCameraGoals(_camTarget, _camGoal);
    this.smoothedCamLook.copy(_camTarget);
    this.smoothedCamPos.copy(_camGoal);
    this.camera.position.copy(this.smoothedCamPos);
    this.camera.lookAt(this.smoothedCamLook);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.emitHudSnapshot();

    this.lastTime = performance.now();
    this.scheduleNextFrame(true);
  }

  // =========================================================================
  // PUBLIC API FOR REACT HUD
  // =========================================================================

  setMinimapCanvas(canvas: HTMLCanvasElement | null): void {
    this.minimapCanvas = canvas;
    if (canvas) this.renderMinimap();
  }

  setPausedInput(paused: boolean): void {
    this.inputPaused = paused;
    if (paused) {
      this.clearInputs();
    }
  }

  setTouchMove(x: number, y: number): void {
    this.touchMoveX = THREE.MathUtils.clamp(x, -1, 1);
    this.touchMoveY = THREE.MathUtils.clamp(y, -1, 1);
  }

  setTouchRunning(running: boolean): void {
    this.touchRunning = running;
  }

  toggleLightingMode(): LightingMode {
    this.lightingMode = this.lightingMode === 'sunset' ? 'night' : 'sunset';
    triggerHaptic(12);
    this.emitHudSnapshot();
    return this.lightingMode;
  }

  toggleAudio(): boolean {
    const next = this.audio.toggle();
    triggerHaptic(10);
    this.emitHudSnapshot();
    return next;
  }

  setTouchAscend(v: boolean): void {
    this.touchAscend = v;
  }

  setTouchDescend(v: boolean): void {
    this.touchDescend = v;
  }

  startMission(id: MissionId): void {
    if (this.activeRide) {
      this.rideBoat.group.visible = false;
      this.activeRide = null;
    }
    this.missions.startMission(id);
    this.emitHudSnapshot();
  }

  abortMission(): void {
    this.missions.abortMission(false);
    this.emitHudSnapshot();
  }

  dismissMissionBanner(): void {
    this.missions.dismissBanner();
    this.emitHudSnapshot();
  }

  dismissBustedBanner(): void {
    this.wantedSystem.dismissBustedBanner();
    this.emitHudSnapshot();
  }

  toggleWeather(): WeatherMode {
    this.weather = this.weather === 'clear' ? 'rain' : 'clear';
    if (this.weather === 'rain') {
      this.emitToast(
        'Monsoon Rain Started',
        'Pedestrians are opening umbrellas & sprinting under shop awnings',
        'sky'
      );
    } else {
      this.emitToast('Skies Clearing', 'Narayanganj streets are back in full swing', 'gold');
    }
    this.emitHudSnapshot();
    return this.weather;
  }

  escalateWantedStar(): void {
    if (this.missions.isActive()) {
      this.emitToast('Mission Active', 'Free-roam chases pause during active missions', 'amber');
      return;
    }
    const res = this.wantedSystem.bumpOneStar(this.pos.x, this.pos.z);
    this.audio.playWantedStarUp(res.newStars);
    const note =
      res.newStars >= 5
        ? 'BGB heavy units blocking major highway exits!'
        : res.newStars >= 3
        ? 'RAB-11 black tactical jeeps & roadblocks deployed!'
        : 'Narayanganj Police patrol pickups in pursuit!';
    this.emitToast(`★${res.newStars} Wanted · ${res.forceLabel}`, note, 'crimson');
    triggerHaptic([35, 30, 50]);
    this.emitHudSnapshot();
  }

  getActiveLandVehicleKey(): 'cng' | 'car' | 'supercar' {
    if (this.driveMode === 'cng') return 'cng';
    if (this.driveMode === 'supercar') return 'supercar';
    return 'car';
  }

  getRepairCost(): number {
    const key = this.getActiveLandVehicleKey();
    const missing = Math.max(0, 100 - this.vehicleHealthByMode[key]);
    if (missing <= 1) return 0;
    return Math.max(40, Math.round(missing * 2.2));
  }

  repairVehicle(): { ok: boolean; message: string } {
    const key = this.getActiveLandVehicleKey();
    const cost = this.getRepairCost();
    if (cost === 0) return { ok: false, message: 'Vehicle is already at 100% condition.' };
    if (this.taka < cost) return { ok: false, message: `Need ৳${cost.toLocaleString()} for full repair.` };
    this.taka -= cost;
    this.vehicleHealthByMode[key] = 100;
    this.audio.playGarageRepair();
    this.spawnBurst(this.pos.x, this.pos.y + 1.4, this.pos.z, 0x22d3ee, 14);
    this.emitToast('Vehicle Repaired!', `Body & engine restored to 100% (-৳${cost})`, 'emerald');
    triggerHaptic([18, 24, 30]);
    this.emitHudSnapshot();
    return { ok: true, message: 'Repaired to 100%' };
  }

  paintVehicle(swatchId: string, freeBundle = false): { ok: boolean; message: string; clearedStars: number } {
    const sw = VEHICLE_PAINT_SWATCHES.find((s) => s.id === swatchId);
    if (!sw) return { ok: false, message: 'Unknown paint swatch.', clearedStars: 0 };
    const key = this.getActiveLandVehicleKey();
    const cost = freeBundle ? 0 : sw.cost;
    if (this.taka < cost) {
      return { ok: false, message: `Need ৳${cost.toLocaleString()} for ${sw.name}.`, clearedStars: 0 };
    }
    this.taka -= cost;
    this.vehiclePaintByMode[key] = sw.hex;
    const mats =
      key === 'supercar'
        ? this.paintMatsSupercar
        : key === 'cng'
        ? this.paintMatsCng
        : this.paintMatsCar;
    for (const m of mats) {
      m.color.setHex(sw.num);
    }
    const clearedStars = this.wantedSystem.reduceStarsFromRespray(this.pos.x, this.pos.z);
    this.audio.playSprayPaint();
    this.spawnBurst(this.pos.x, this.pos.y + 1.5, this.pos.z, sw.num, 18);
    if (clearedStars > 0) {
      this.emitToast(
        `Resprayed ${sw.name}!`,
        `Lost ${clearedStars} Wanted Star${clearedStars > 1 ? 's' : ''} · Police fooled!`,
        'emerald'
      );
    } else if (!freeBundle) {
      this.emitToast(`Resprayed ${sw.name}`, `Fresh metallic coat applied (-৳${cost})`, 'sky');
    }
    triggerHaptic(24);
    this.emitHudSnapshot();
    return { ok: true, message: `Painted ${sw.name}`, clearedStars };
  }

  repairAndPaintBundle(swatchId: string): { ok: boolean; message: string } {
    const sw = VEHICLE_PAINT_SWATCHES.find((s) => s.id === swatchId);
    if (!sw) return { ok: false, message: 'Select a paint color first.' };
    const repairCost = this.getRepairCost();
    const bundleCost = Math.round((repairCost + sw.cost) * 0.8);
    if (this.taka < bundleCost) {
      return { ok: false, message: `Need ৳${bundleCost.toLocaleString()} for Full Service + Paint.` };
    }
    this.taka -= bundleCost;
    const key = this.getActiveLandVehicleKey();
    this.vehicleHealthByMode[key] = 100;
    const res = this.paintVehicle(swatchId, true);
    this.audio.playGarageRepair();
    this.emitToast(
      'Full Repair & Respray!',
      `100% HP · ${sw.name}${res.clearedStars > 0 ? ` · -${res.clearedStars}★` : ''} (-৳${bundleCost})`,
      'emerald'
    );
    this.emitHudSnapshot();
    return { ok: true, message: 'Full service complete!' };
  }

  payBailAtVenue(venueId: 'court_bail' | 'thana_bail'): { ok: boolean; message: string } {
    const venue = this.world.legalVenues.find((v) => v.id === venueId);
    if (!venue) return { ok: false, message: 'Legal venue not found.' };
    const count = this.wantedSystem.getActiveCases().length;
    if (count === 0) return { ok: false, message: 'No active cases (মামলা) on your record.' };
    const fee = this.wantedSystem.getTotalBailFee(venue.discountPct);
    if (this.taka < fee) {
      return { ok: false, message: `Insufficient funds. Need ৳${fee.toLocaleString()}.` };
    }
    this.taka -= fee;
    this.respect += venue.bonusRespect;
    this.wantedSystem.clearAllCases();
    this.wantedSystem.clearPursuit();
    this.audio.playBailCleared();
    this.spawnBurst(this.pos.x, this.pos.y + 1.8, this.pos.z, 0xfacc15, 16);
    this.emitToast(
      'Case (মামলা) Cleared!',
      `Paid ৳${fee.toLocaleString()} bail at ${venue.name} · +${venue.bonusRespect} REP`,
      'gold'
    );
    triggerHaptic([20, 20, 40]);
    this.emitHudSnapshot();
    return { ok: true, message: `Cleared ${count} case(s).` };
  }

  getGarages(): GarageDef[] {
    return this.world.garages;
  }

  getLegalVenues(): LegalVenueDef[] {
    return this.world.legalVenues;
  }

  private applyVehicleDamage(amount: number, sparkX?: number, sparkZ?: number): void {
    if (this.driveMode !== 'car' && this.driveMode !== 'supercar' && this.driveMode !== 'cng') return;
    if (amount <= 0) return;
    const key = this.driveMode;
    const prev = this.vehicleHealthByMode[key];
    const next = Math.max(0, prev - amount);
    this.vehicleHealthByMode[key] = next;

    this.spawnBurst(sparkX ?? this.pos.x, this.pos.y + 0.9, sparkZ ?? this.pos.z, 0xffae2b, amount >= 12 ? 9 : 5);
    this.audio.playImpactHit(amount >= 12);
    this.shakeIntensity = Math.max(this.shakeIntensity, Math.min(0.45, amount * 0.025));
    this.shakeTimer = Math.max(this.shakeTimer, 0.18);
    triggerHaptic(amount >= 12 ? [24, 18, 26] : 14);

    if (prev >= 50 && next < 50) {
      this.emitToast('Engine Overheating', 'White smoke detected — visit Chashara or Fatullah Garage', 'amber');
    } else if (prev >= 20 && next < 20) {
      this.emitToast('Critical Vehicle Damage!', 'Dark smoke & sparks! Repair immediately at a Garage', 'crimson');
    } else if (next <= 0) {
      this.vehicleHealthByMode[key] = 8; // Limp-mode safety so player is never soft-locked!
      this.signedSpeed *= 0.25;
      this.emitToast('Engine Stalled (Limp Mode)', 'Crawl to Chashara or Fatullah Repair Garage (৳)', 'crimson');
    }
  }

  private spawnEngineSmoke(x: number, y: number, z: number, dark: boolean): void {
    const mat = new THREE.MeshBasicMaterial({
      color: dark ? 0x1e2024 : 0xe8edf2,
      transparent: true,
      opacity: dark ? 0.68 : 0.48,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(this.steamGeo, mat);
    mesh.position.set(
      x + (Math.random() - 0.5) * 0.42,
      y,
      z + (Math.random() - 0.5) * 0.42
    );
    this.scene.add(mesh);
    this.particles.push({
      mesh,
      vx: (Math.random() - 0.5) * 0.9,
      vy: (dark ? 1.8 : 1.25) + Math.random() * 0.65,
      vz: (Math.random() - 0.5) * 0.9,
      life: 0,
      maxLife: dark ? 1.15 : 0.9,
      scaleStart: dark ? 1.1 : 0.75,
      scaleEnd: dark ? 3.8 : 2.7,
    });
  }

  private applyDriveModeVisibility(mode: DriveMode): void {
    this.driveMode = mode;
    this.signedSpeed = 0;
    this.speed = 0;
    this.steerRoll = 0;
    this.heliPitch = 0;
    this.heliRoll = 0;

    this.player.root.visible = mode === 'foot';
    this.playerCng.group.visible = mode === 'cng';
    this.playerCar.group.visible = mode === 'car';
    this.playerSupercar.group.visible = mode === 'supercar';
    this.playerArmoredBoat.group.visible = mode === 'armored_boat';
    this.playerHelicopter.group.visible = mode === 'helicopter';

    if (mode === 'foot') this.targetCamDist = 7.4;
    else if (mode === 'cng') this.targetCamDist = 9.4;
    else if (mode === 'car') this.targetCamDist = 11.4;
    else if (mode === 'supercar') this.targetCamDist = 11.8;
    else if (mode === 'armored_boat') this.targetCamDist = 14.5;
    else if (mode === 'helicopter') this.targetCamDist = 19.5;
  }

  setDriveMode(mode: DriveMode): void {
    if (this.activeRide) return;
    if (this.missions.isActive()) {
      this.emitToast('Mission Active', 'Vehicle locked during mission operation', 'amber');
      return;
    }
    if (this.driveMode === mode) return;
    this.applyDriveModeVisibility(mode);

    if (mode === 'foot') {
      this.emitToast('On Foot', 'Explore alleys, parks & ghats', 'amber');
    } else if (mode === 'cng') {
      this.audio.playCngHorn(2);
      this.emitToast('CNG Auto-Rickshaw', 'Top speed ~65 km/h · Space for horn', 'emerald');
    } else if (mode === 'supercar') {
      this.audio.playNitroBoost();
      this.emitToast('GT Supercar', 'Top speed ~185 km/h · Shift for Nitro!', 'crimson');
    } else {
      this.audio.playCarHorn();
      this.emitToast('Highway Car', 'Top speed ~140 km/h · Shift for turbo', 'sky');
    }

    this.syncActiveAvatarTransform();
    triggerHaptic(16);
    this.emitHudSnapshot();
  }

  cycleDriveMode(): DriveMode {
    if (this.missions.isActive()) {
      this.emitToast('Mission Active', 'Abort mission to swap free-roam vehicles', 'amber');
      return this.driveMode;
    }
    const order: DriveMode[] = ['foot', 'car', 'supercar', 'cng'];
    const idx = order.indexOf(this.driveMode);
    const next = order[(idx + 1) % order.length];
    this.setDriveMode(next);
    return next;
  }

  triggerHorn(): void {
    // Inside combat missions, Space / Horn triggers Tactical Water-Cannon or EMP Ram Pulse!
    if (this.missions.handleSpecialAction()) {
      return;
    }
    if (this.hornCooldown > 0) return;
    this.hornCooldown = 0.45;
    if (this.activeRide || this.driveMode === 'armored_boat') {
      this.audio.playFerryHorn();
    } else if (this.driveMode === 'car' || this.driveMode === 'supercar') {
      this.audio.playCarHorn();
    } else if (this.driveMode === 'cng') {
      this.audio.playCngHorn(1);
    } else {
      this.audio.playRickshawBell(2);
    }
    triggerHaptic(14);
  }

  triggerJump(): void {
    if (this.missions.isInIntro()) {
      this.missions.dismissBanner();
      this.emitHudSnapshot();
      return;
    }
    if (this.driveMode === 'helicopter') return;
    if (this.activeRide) {
      this.triggerHorn();
      return;
    }
    if (this.driveMode !== 'foot') {
      this.triggerHorn();
      return;
    }
    this.jumpBufferTimer = 0.14;
  }

  triggerInteract(): void {
    if (this.activeRide) return;
    if (this.missions.handleInteract()) {
      this.emitHudSnapshot();
      return;
    }
    const prompt = this.computeInteractPrompt();
    if (!prompt || prompt.disabled) return;

    if (prompt.action === 'tong') {
      const tongCp = this.world.checkpoints.find((c) => c.id === 'tong_main');
      if (tongCp && tongCp.cooldown <= 0) {
        this.collectCheckpoint(tongCp, true);
      }
      return;
    }

    if (prompt.action === 'ferry_shitalakshya') {
      const distW = Math.hypot(
        this.pos.x - this.world.shitalakshyaGhatWest.x,
        this.pos.z - this.world.shitalakshyaGhatWest.z
      );
      const goingEast = distW < 25;
      this.startBoatRide({
        kind: 'ferry',
        label: goingEast ? 'Crossing to Bandar Ghat' : 'Crossing to Sadar Ghat',
        startX: goingEast ? 80 : 126,
        startZ: 68,
        endX: goingEast ? 126 : 80,
        endZ: 68,
        landX: goingEast ? 137 : 69,
        landZ: 68,
        landYaw: goingEast ? Math.PI / 2 : -Math.PI / 2,
        waterY: -1.15,
        duration: 3.4,
      });
      return;
    }

    if (prompt.action === 'speedboat_mayadip') {
      const distW = Math.hypot(
        this.pos.x - this.world.speedboatJettyWest.x,
        this.pos.z - this.world.speedboatJettyWest.z
      );
      const goingToIsland = distW < 20;
      this.startBoatRide({
        kind: 'speedboat',
        label: goingToIsland ? 'Speedboat to Mayadip Island' : 'Speedboat to Sonargaon Shore',
        startX: goingToIsland ? 286 : 313,
        startZ: 162,
        endX: goingToIsland ? 313 : 286,
        endZ: 162,
        landX: goingToIsland ? 323 : 276,
        landZ: 162,
        landYaw: goingToIsland ? Math.PI / 2 : -Math.PI / 2,
        waterY: -1.15,
        duration: 2.5,
      });
      return;
    }

    if (prompt.action === 'ferry_bishnandi') {
      this.startBoatRide({
        kind: 'cruise',
        label: 'Meghna River Ferry Cruise',
        startX: 288,
        startZ: -178,
        endX: 356,
        endZ: -178,
        landX: 270,
        landZ: -178,
        landYaw: -Math.PI / 2,
        waterY: -1.15,
        duration: 4.8,
      });
      return;
    }

    if (prompt.action === 'garage_chashara' || prompt.action === 'garage_fatullah') {
      const garage = this.world.garages.find((g) => g.id === prompt.action);
      if (garage) {
        this.signedSpeed = 0;
        this.speed = 0;
        this.callbacks.onOpenGarage?.(garage);
      }
      return;
    }

    if (prompt.action === 'court_bail' || prompt.action === 'thana_bail') {
      const venue = this.world.legalVenues.find((v) => v.id === prompt.action);
      if (venue) {
        this.signedSpeed = 0;
        this.speed = 0;
        this.callbacks.onOpenLegalVenue?.(venue);
      }
    }
  }

  teleportToTong(): void {
    this.fastTravelTo('tong_main');
  }

  fastTravelTo(landmarkId: string): void {
    const lm = DISTRICT_LANDMARKS.find((item) => item.id === landmarkId);
    if (!lm) return;

    if (this.missions.isActive()) {
      this.missions.abortMission(true);
    }

    // Cancel any active boat ride cleanly
    if (this.activeRide) {
      this.rideBoat.group.visible = false;
      this.driveMode = this.activeRide.previousDriveMode;
      this.activeRide = null;
    }

    // Keep player on land-appropriate mode when fast traveling
    if (
      this.driveMode === 'armored_boat' ||
      this.driveMode === 'helicopter' ||
      (lm.id === 'mayadip_island' && (this.driveMode === 'car' || this.driveMode === 'supercar'))
    ) {
      this.applyDriveModeVisibility('foot');
    } else {
      this.applyDriveModeVisibility(this.driveMode);
    }

    const groundY = lm.spawnY ?? this.sampleGroundHeight(lm.spawnX, lm.spawnZ, 1.0);
    this.pos.set(lm.spawnX, groundY, lm.spawnZ);
    this.lastSafePos.copy(this.pos);
    this.velY = 0;
    this.speed = 0;
    this.signedSpeed = 0;
    this.isGrounded = true;
    this.facingYaw = lm.spawnYaw;

    // Place camera smoothly behind the landmark spawn yaw
    this.camYaw = normalizeAngle(lm.spawnYaw + Math.PI);
    this.camPitch = 0.22;
    this.camDist = this.targetCamDist;

    this.syncActiveAvatarTransform();
    this.updateZoneStreaming(true);
    this.updateManagedLights();
    this.updateKeyLightFollow();

    this.computeCameraGoals(_camTarget, _camGoal);
    this.smoothedCamLook.copy(_camTarget);
    this.smoothedCamPos.copy(_camGoal);
    this.camera.position.copy(this.smoothedCamPos);
    this.camera.lookAt(this.smoothedCamLook);

    this.currentUpazila = getUpazilaAt(this.pos.x, this.pos.z);
    this.spawnBurst(this.pos.x, this.pos.y + 1.2, this.pos.z, 0x38bdf8, 12);
    this.audio.playCollect(1);
    triggerHaptic([14, 24, 14]);
    this.emitToast(lm.name, `${lm.bn} · ${UPAZILA_NAME_MAP[lm.upazila]}`, 'sky');
    this.renderMinimap();
    this.emitHudSnapshot();
  }

  // =========================================================================
  // BOAT / FERRY RIDE SYSTEM
  // =========================================================================

  private startBoatRide(cfg: Omit<ActiveBoatRide, 'elapsed' | 'previousDriveMode'>): void {
    const prevMode = this.driveMode;
    this.activeRide = {
      ...cfg,
      elapsed: 0,
      previousDriveMode: prevMode,
    };
    this.signedSpeed = 0;
    this.speed = 0;
    this.velY = 0;

    // Show shuttle boat with player standing proudly aboard
    this.playerCng.group.visible = false;
    this.playerCar.group.visible = false;
    this.player.root.visible = true;
    this.rideBoat.group.visible = true;

    if (cfg.kind === 'ferry' || cfg.kind === 'cruise') {
      this.rideBoat.group.scale.set(1.55, 1.15, 1.45);
      this.audio.playFerryHorn();
    } else {
      this.rideBoat.group.scale.set(1.0, 1.0, 1.0);
    }

    this.pos.set(cfg.startX, cfg.waterY + 0.92, cfg.startZ);
    const travelYaw = Math.atan2(cfg.endX - cfg.startX, cfg.endZ - cfg.startZ);
    this.facingYaw = travelYaw;
    this.rideBoat.group.position.set(cfg.startX, cfg.waterY + 0.15, cfg.startZ);
    this.rideBoat.group.rotation.set(0, travelYaw, 0);

    triggerHaptic([16, 26, 16]);
    this.emitToast(cfg.label, 'Enjoy the river breeze across the water', 'sky');
    this.emitHudSnapshot();
  }

  private updateActiveBoatRide(dt: number): void {
    const ride = this.activeRide;
    if (!ride) return;

    ride.elapsed += dt;
    const rawT = Math.min(1, ride.elapsed / ride.duration);

    let bx = 0;
    let bz = 0;
    let yaw = 0;
    let speedEst = 14;

    if (ride.kind === 'cruise') {
      // Smooth oval cruise out into Meghna and back to Bishnandi Ghat
      const angle = rawT * Math.PI * 2;
      const cx = (ride.startX + ride.endX) * 0.5;
      const rx = (ride.endX - ride.startX) * 0.5;
      const rz = 24;
      bx = cx - Math.cos(angle) * rx;
      bz = ride.startZ + Math.sin(angle) * rz;
      const dx = Math.sin(angle) * rx;
      const dz = Math.cos(angle) * rz;
      yaw = Math.atan2(dx, dz);
      speedEst = 16;
    } else {
      // Ease-in-out crossing between jetties
      const smooth = rawT * rawT * (3 - 2 * rawT);
      bx = THREE.MathUtils.lerp(ride.startX, ride.endX, smooth);
      bz = THREE.MathUtils.lerp(ride.startZ, ride.endZ, smooth);
      yaw = Math.atan2(ride.endX - ride.startX, ride.endZ - ride.startZ);
      speedEst = ride.kind === 'speedboat' ? 28 : 13;
    }

    const bob = Math.sin(this.elapsed * (ride.kind === 'speedboat' ? 9 : 3.5)) * 0.11;
    const pitch = ride.kind === 'speedboat' ? -0.14 * Math.sin(rawT * Math.PI) : 0.02 * bob;
    const roll = Math.cos(this.elapsed * 4.5) * 0.04;

    this.rideBoat.group.position.set(bx, ride.waterY + 0.16 + bob, bz);
    this.rideBoat.group.rotation.set(pitch, yaw, roll);
    this.rideBoat.lanternMat.emissiveIntensity = 1.6 + this.nightBlend * 2.4;

    this.pos.set(bx, ride.waterY + 0.94 + bob, bz);
    this.facingYaw = yaw;
    this.speed = speedEst * Math.sin(Math.min(1, rawT) * Math.PI);

    this.player.root.position.copy(this.pos);
    this.player.root.rotation.set(0, yaw, 0);
    this.player.shadow.visible = false;

    // Gentle auto-follow camera angle during crossing
    if (!this.cameraDragging) {
      const idealCamYaw = normalizeAngle(yaw + Math.PI + 0.42);
      this.camYaw = lerpAngle(this.camYaw, idealCamYaw, dt * 1.8);
    }

    // White foam wake spray behind boat
    this.wakeTimer -= dt;
    const wakeRate = ride.kind === 'speedboat' ? 0.035 : 0.09;
    if (this.wakeTimer <= 0) {
      this.wakeTimer = wakeRate;
      const backDist = ride.kind === 'speedboat' ? 2.8 : 4.1;
      const wx = bx - Math.sin(yaw) * backDist;
      const wz = bz - Math.cos(yaw) * backDist;
      const sideX = Math.cos(yaw);
      const sideZ = -Math.sin(yaw);
      for (const s of [-1, 1]) {
        const mat = new THREE.MeshBasicMaterial({
          color: 0xe6f7ff,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(this.wakeGeo, mat);
        mesh.position.set(wx + sideX * s * 0.65, ride.waterY + 0.08, wz + sideZ * s * 0.65);
        this.scene.add(mesh);
        this.particles.push({
          mesh,
          vx: sideX * s * (ride.kind === 'speedboat' ? 2.4 : 1.1) + (Math.random() - 0.5) * 0.5,
          vy: ride.kind === 'speedboat' ? 0.8 + Math.random() * 0.6 : 0.25,
          vz: sideZ * s * (ride.kind === 'speedboat' ? 2.4 : 1.1) + (Math.random() - 0.5) * 0.5,
          life: 0,
          maxLife: 0.65,
          scaleStart: ride.kind === 'speedboat' ? 0.9 : 1.35,
          scaleEnd: ride.kind === 'speedboat' ? 2.4 : 2.9,
        });
      }
    }

    if (rawT >= 1) {
      this.rideBoat.group.visible = false;
      this.player.shadow.visible = true;

      // Restore vehicle if crossing Shitalakshya or finishing cruise; keep foot on Mayadip island if car
      let restoreMode = ride.previousDriveMode;
      if (ride.kind === 'speedboat' && ride.landX > 300 && restoreMode === 'car') {
        restoreMode = 'foot';
        this.targetCamDist = 7.4;
      }
      this.driveMode = restoreMode;
      this.player.root.visible = restoreMode === 'foot';
      this.playerCng.group.visible = restoreMode === 'cng';
      this.playerCar.group.visible = restoreMode === 'car';

      const gy = this.sampleGroundHeight(ride.landX, ride.landZ, 1.0);
      this.pos.set(ride.landX, gy, ride.landZ);
      this.lastSafePos.copy(this.pos);
      this.facingYaw = ride.landYaw;
      this.speed = 0;
      this.signedSpeed = 0;
      this.velY = 0;
      this.isGrounded = true;

      if (ride.kind === 'cruise') {
        this.taka += 40;
        this.chaaPoints += 15;
        this.audio.playCollect(2);
        this.emitToast('Meghna Cruise Complete', '+৳40 · +15 Chaa river bonus', 'emerald');
      } else {
        this.emitToast(
          ride.kind === 'speedboat' && ride.landX > 300
            ? 'Welcome to Mayadip Island'
            : 'Safely Docked',
          'Continue exploring Narayanganj',
          'emerald'
        );
      }

      this.activeRide = null;
      this.syncActiveAvatarTransform();
      this.updateZoneStreaming(true);
      triggerHaptic(18);
      this.emitHudSnapshot();
    }
  }

  // =========================================================================
  // EVENTS
  // =========================================================================

  private bindEvents(): void {
    window.addEventListener('resize', this.boundResize);
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    window.addEventListener('blur', this.boundBlur);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.boundPointerDown);
    window.addEventListener('pointermove', this.boundPointerMove);
    window.addEventListener('pointerup', this.boundPointerUp);
    window.addEventListener('pointercancel', this.boundPointerUp);
    dom.addEventListener('wheel', this.boundWheel, { passive: false });
    dom.addEventListener('webglcontextlost', this.boundContextLost);
    dom.addEventListener('webglcontextrestored', this.boundContextRestored);
  }

  private clearInputs(): void {
    this.keys.clear();
    this.cameraDragging = false;
    this.cameraPointerId = null;
  }

  private handleResize(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (this.inputPaused) return;

    if (
      e.code === 'Space' ||
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight'
    ) {
      e.preventDefault();
    }

    this.keys.add(e.code);
    if (e.repeat) return;

    if (e.code === 'Space') {
      this.triggerJump();
    } else if (e.code === 'KeyE' || e.code === 'Enter') {
      this.triggerInteract();
    } else if (e.code === 'KeyV') {
      this.cycleDriveMode();
    } else if (e.code === 'KeyN') {
      this.toggleLightingMode();
    } else if (e.code === 'KeyR') {
      this.toggleWeather();
    } else if (e.code === 'KeyK') {
      this.escalateWantedStar();
    } else if (e.code === 'KeyM') {
      this.toggleAudio();
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keys.delete(e.code);
  }

  private handlePointerDown(e: PointerEvent): void {
    if (this.inputPaused) return;
    if (this.cameraPointerId !== null) return;
    this.cameraPointerId = e.pointerId;
    this.cameraDragging = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  }

  private handlePointerMove(e: PointerEvent): void {
    if (!this.cameraDragging || e.pointerId !== this.cameraPointerId) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;

    const sens = e.pointerType === 'touch' ? 0.0068 : 0.0052;
    this.camYaw = normalizeAngle(this.camYaw - dx * sens);
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * sens * 0.78, -0.04, 1.05);
  }

  private handlePointerUp(e: PointerEvent): void {
    if (e.pointerId !== this.cameraPointerId) return;
    this.cameraDragging = false;
    this.cameraPointerId = null;
  }

  private handleWheel(e: WheelEvent): void {
    if (this.inputPaused) return;
    e.preventDefault();
    const minD = this.driveMode === 'foot' ? 4.4 : 6.2;
    const maxD = this.driveMode === 'foot' ? 14 : 20;
    this.targetCamDist = THREE.MathUtils.clamp(this.targetCamDist + e.deltaY * 0.006, minD, maxD);
  }

  // =========================================================================
  // MAIN LOOP (WITH SOFTWARE WEBGL FENCE-SYNC PACING)
  // =========================================================================

  private scheduleNextFrame(immediate = false): void {
    if (!this.running) return;
    if (this.isSoftwareGl && !immediate) {
      this.afterDraw(() => {
        if (!this.running) return;
        this.frameId = requestAnimationFrame((now) => this.tick(now));
      });
    } else {
      this.frameId = requestAnimationFrame((now) => this.tick(now));
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (sync) {
        gl.flush();
        const poll = () => {
          if (!this.running) {
            gl.deleteSync(sync);
            return;
          }
          const status = gl.clientWaitSync(sync, 0, 0);
          if (status === gl.TIMEOUT_EXPIRED) {
            this.syncTimerId = window.setTimeout(poll, 4);
          } else {
            gl.deleteSync(sync);
            cb();
          }
        };
        this.syncTimerId = window.setTimeout(poll, 0);
        return;
      }
    }
    this.syncTimerId = window.setTimeout(cb, 0);
  }

  private tick(now: number): void {
    if (!this.running) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    if (!this.webglLost) {
      this.elapsed += dt;
      this.step(dt);
      this.renderer.render(this.scene, this.camera);
    }

    this.scheduleNextFrame(false);
  }

  private step(dt: number): void {
    if (this.hornCooldown > 0) this.hornCooldown = Math.max(0, this.hornCooldown - dt);
    if (this.rescueCooldown > 0) this.rescueCooldown = Math.max(0, this.rescueCooldown - dt);
    if (this.nitroWhooshCooldown > 0) this.nitroWhooshCooldown = Math.max(0, this.nitroWhooshCooldown - dt);
    if (this.boatMuzzleTimer > 0) this.boatMuzzleTimer = Math.max(0, this.boatMuzzleTimer - dt);
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.shakeTimer <= 0) this.shakeIntensity = 0;
    }
    if (this.chaaBoostTimer > 0) this.chaaBoostTimer = Math.max(0, this.chaaBoostTimer - dt);
    if (this.streakTimer > 0) {
      this.streakTimer -= dt;
      if (this.streakTimer <= 0) this.streak = 0;
    }

    // Update live river ferries first so player standing on deck carries smoothly
    this.updateFerries(dt);

    // Pause player movement during sweeping cinematic mission intro
    if (!this.missions.isInIntro()) {
      if (this.activeRide) {
        this.updateActiveBoatRide(dt);
      } else if (this.driveMode === 'foot') {
        this.updatePlayerOnFoot(dt);
      } else if (this.driveMode === 'armored_boat') {
        this.updatePlayerArmoredBoat(dt);
      } else if (this.driveMode === 'helicopter') {
        this.updatePlayerHelicopter(dt);
      } else {
        this.updatePlayerDriving(dt);
      }
    } else if (this.driveMode === 'helicopter') {
      this.playerHelicopter.mainRotor.rotation.y += dt * 22;
      this.playerHelicopter.tailRotor.rotation.x += dt * 36;
    }

    // Advance active AAA cinematic mission logic & grab intro camera override if any
    this.cinCamOverride = this.missions.update(dt);

    // Update district traffic (rickshaws, CNGs, highway cars climbing bridges)
    this.updateVehicles(dt);

    // Distance-based chunk culling every ~0.12s
    this.streamTimer -= dt;
    if (this.streamTimer <= 0) {
      this.streamTimer = 0.12;
      this.updateZoneStreaming(false);
    }

    // Check Upazila border crossing toast
    const nextUpazila = getUpazilaAt(this.pos.x, this.pos.z);
    if (nextUpazila !== this.currentUpazila) {
      this.currentUpazila = nextUpazila;
      const meta = UPAZILA_LIST.find((u) => u.id === nextUpazila);
      if (meta && !this.activeRide) {
        this.emitToast(`Entering ${meta.name}`, `${meta.bn} · ${meta.tagline}`, 'sky');
      }
    }

    if (this.impactCooldown > 0) this.impactCooldown = Math.max(0, this.impactCooldown - dt);
    if (this.securityWarnCooldown > 0) this.securityWarnCooldown = Math.max(0, this.securityWarnCooldown - dt);

    // Smart Non-Repetitive NPCs (dodge fast vehicles, take awning shelter in rain, Shaheed Minar vloggers, Judge Court lawyers)
    const isDrivingLand =
      !this.activeRide &&
      (this.driveMode === 'car' || this.driveMode === 'supercar' || this.driveMode === 'cng');
    const npcRes = this.npcSystem.update(
      dt,
      this.pos.x,
      this.pos.y,
      this.pos.z,
      this.facingYaw,
      this.speed,
      isDrivingLand,
      this.weather === 'rain'
    );
    const prevRain = this.rainBlend;
    this.rainBlend = npcRes.rainBlend;

    if (npcRes.clippedNpc && !this.missions.isActive()) {
      this.spawnBurst(npcRes.clippedX, this.pos.y + 0.9, npcRes.clippedZ, 0xfbbf24, 6);
      const wRes = this.wantedSystem.addHeat(65, this.pos.x, this.pos.z, 1);
      if (wRes.starChanged) {
        this.audio.playWantedStarUp(wRes.newStars);
        this.emitToast(
          `★${wRes.newStars} Wanted · ${wRes.forceLabel}`,
          'Pedestrian struck! Escape the flashing Search Zone',
          'crimson'
        );
      }
    }

    // Security compound reckless entry check (Jalkuri BGB, RAB-11, Fatullah Thana)
    if (isDrivingLand && this.speed > 17 && !this.missions.isActive() && this.securityWarnCooldown <= 0) {
      const inBgb = Math.hypot(this.pos.x - 40, this.pos.z + 114) < 19;
      const inRab = Math.hypot(this.pos.x + 36, this.pos.z - 186) < 19;
      const inThana = Math.hypot(this.pos.x - 30, this.pos.z - 126) < 17;
      if (inBgb || inRab || inThana) {
        this.securityWarnCooldown = 6.0;
        const minStar = inBgb ? 5 : inRab ? 3 : 1;
        const wRes = this.wantedSystem.addHeat(110, this.pos.x, this.pos.z, minStar);
        if (wRes.starChanged) {
          this.audio.playWantedStarUp(wRes.newStars);
          const campName = inBgb
            ? 'Jalkuri BGB Checkpoint Breached!'
            : inRab
            ? 'RAB-11 Camp Alert Triggered!'
            : 'Fatullah Thana Pursuit!';
          this.emitToast(`★${wRes.newStars} ${campName}`, `${wRes.forceLabel} scrambled!`, 'crimson');
        }
      }
    }

    // Multi-tier Police / RAB-11 / BGB Wanted Chase & Busted Arrest update
    const chaseRes = this.wantedSystem.update(
      dt,
      this.pos.x,
      this.pos.z,
      this.speed,
      isDrivingLand,
      this.missions.isActive()
    );
    this.nearestCopDist = chaseRes.nearestUnitDist;
    if (chaseRes.vehicleImpactDamage > 0) {
      this.applyVehicleDamage(chaseRes.vehicleImpactDamage);
    }
    if (chaseRes.hitRoadblock) {
      this.emitToast('Roadblock Smashed!', 'Heat escalating — vehicle took heavy impact', 'crimson');
    }
    if (chaseRes.clearedWanted) {
      this.respect += 35;
      this.emitToast('Wanted Cleared!', 'You evaded the Search Zone · +35 REP', 'emerald');
    }
    if (chaseRes.wasBusted) {
      this.audio.playBustedGavel();
      triggerHaptic([60, 40, 90]);
      // Release outside Judge Court (3-5★) or Fatullah Model Thana (1-2★)
      const destX = chaseRes.wasBusted.stars >= 3 ? -82 : 14;
      const destZ = chaseRes.wasBusted.stars >= 3 ? -69 : 126;
      const destYaw = chaseRes.wasBusted.stars >= 3 ? Math.PI : Math.PI / 2;
      this.applyDriveModeVisibility('foot');
      this.pos.set(destX, 0.04, destZ);
      this.facingYaw = destYaw;
      this.syncActiveAvatarTransform();
      this.updateZoneStreaming(true);
      this.emitHudSnapshot();
    }

    // Ambient world animations (water scroll, flags, boats, tea steam, palms, checkpoints)
    this.updateWorldAnimations(dt);
    this.updateCheckpoints(dt);
    this.updateParticles(dt);

    // Smooth Day / Night + Monsoon Rain lighting transition + nearest-5 PointLight budgeting
    const targetNight = this.lightingMode === 'night' ? 1 : 0;
    if (Math.abs(this.nightBlend - targetNight) > 0.0005 || Math.abs(this.rainBlend - prevRain) > 0.001) {
      this.nightBlend = THREE.MathUtils.lerp(this.nightBlend, targetNight, Math.min(1, dt * 3.2));
      this.applyLightingBlend(this.nightBlend);
    }
    this.sky.uniforms.uTime.value = this.elapsed;
    this.sky.mesh.position.set(this.pos.x, 0, this.pos.z);
    this.updateManagedLights();
    this.updateKeyLightFollow();

    // Update camera smoothly
    this.updateCamera(dt);

    // Procedural Web Audio update (incl. monsoon rain & Police/RAB/BGB proximity siren!)
    const distToTong = this.pos.distanceTo(this.world.tongPosition);
    this.audio.updateAmbient(
      dt,
      this.nightBlend,
      distToTong,
      this.driveMode,
      this.speed,
      this.activeRide?.kind === 'speedboat',
      this.rainBlend,
      this.wantedSystem.getStars(),
      this.nearestCopDist
    );

    // Radar mini-map redraw (~20 FPS is crisp and cheap)
    this.minimapTimer -= dt;
    if (this.minimapTimer <= 0) {
      this.minimapTimer = 0.05;
      this.renderMinimap();
    }

    // Throttled React HUD snapshot (~10 Hz)
    this.hudEmitTimer -= dt;
    if (this.hudEmitTimer <= 0) {
      this.hudEmitTimer = 0.1;
      this.emitHudSnapshot();
    }
  }

  // =========================================================================
  // DISTANCE-BASED STREAMING & POINTLIGHT BUDGETING
  // =========================================================================

  private updateZoneStreaming(force: boolean): void {
    let active = 0;
    const px = this.pos.x;
    const pz = this.pos.z;
    const radiusScale = this.isSoftwareGl ? 0.85 : 1.0;

    for (let i = 0; i < this.world.clusters.length; i++) {
      const c = this.world.clusters[i];
      const dx = c.centerX - px;
      const dz = c.centerZ - pz;
      const distSq = dx * dx + dz * dz;
      const macroR = c.macroRadius * radiusScale;
      const detailR = c.detailRadius * radiusScale;
      const showMacro = Boolean(c.alwaysVisible) || distSq <= macroR * macroR;
      const showDetail = showMacro && distSq <= detailR * detailR;

      if (force || c.macroGroup.visible !== showMacro) {
        c.macroGroup.visible = showMacro;
      }
      if (force || c.detailGroup.visible !== showDetail) {
        c.detailGroup.visible = showDetail;
      }
      if (showMacro) active++;
    }
    this.activeChunks = active;
  }

  private updateManagedLights(): void {
    const list = this.lightCandidates;
    if (list.length === 0) return;

    const px = this.pos.x;
    const pz = this.pos.z;
    for (let i = 0; i < list.length; i++) {
      const e = list[i].entry;
      const dx = e.worldX - px;
      const dz = e.worldZ - pz;
      list[i].distSq = dx * dx + dz * dz;
    }

    // Partial selection / quick sort (small array <= ~24 lights)
    list.sort((a, b) => a.distSq - b.distSq);

    const maxActive = this.isSoftwareGl ? 3 : 5;
    const n = this.nightBlend;
    for (let i = 0; i < list.length; i++) {
      const e = list[i].entry;
      if (i < maxActive && list[i].distSq < 95 * 95) {
        e.light.intensity = THREE.MathUtils.lerp(e.dayIntensity, e.nightIntensity, n);
      } else {
        e.light.intensity = 0;
      }
    }
  }

  private updateKeyLightFollow(): void {
    const px = this.pos.x;
    const pz = this.pos.z;
    // Offset follows low-angle golden-hour sun / crisp moonlight direction cleanly
    const offX = THREE.MathUtils.lerp(-56, 34, this.nightBlend);
    const offY = THREE.MathUtils.lerp(26, 48, this.nightBlend);
    const offZ = THREE.MathUtils.lerp(-48, -42, this.nightBlend);
    this.keyLight.position.set(px + offX, offY, pz + offZ);
    this.keyLight.target.position.set(px, 0, pz);
    this.keyLight.target.updateMatrixWorld();
  }

  // =========================================================================
  // TERRAIN, BRIDGES, RIVERS & COLLISIONS
  // =========================================================================

  private isOnMayadipIsland(x: number, z: number, margin = 0): boolean {
    const isl = this.world.islandCenter;
    const dx = x - isl.x;
    const dz = z - isl.z;
    const r = isl.radius + margin;
    return dx * dx + dz * dz <= r * r;
  }

  private getActiveFerryDeckAt(x: number, z: number): {
    y: number;
    dx: number;
    dz: number;
  } | null {
    for (const f of this.world.ferries) {
      const fx = f.group.position.x;
      const fz = f.group.position.z;
      if (Math.abs(x - fx) <= f.halfW + 0.45 && Math.abs(z - fz) <= f.halfD + 0.45) {
        return {
          y: f.y + f.deckOffsetY,
          dx: fx - f.lastX,
          dz: fz - f.lastZ,
        };
      }
    }
    return null;
  }

  private isInDeepWater(x: number, z: number): boolean {
    if (getBridgeElevation(this.world.bridges, x, z) !== null) return false;
    if (this.getActiveFerryDeckAt(x, z) !== null) return false;
    if (this.isOnMayadipIsland(x, z, -0.5)) return false;

    for (const r of this.world.rivers) {
      if (x > r.minX + 1.2 && x < r.maxX - 1.2 && z > r.minZ && z < r.maxZ) {
        return true;
      }
    }
    return false;
  }

  private sampleGroundHeight(x: number, z: number, currentY: number): number {
    // 0. Elevated Mission Rooftop Helipad Decks (Jolshiri Sky Tower & Safehouse)
    const decks = this.missions.getWalkableDecks();
    for (let i = 0; i < decks.length; i++) {
      const dk = decks[i];
      if (x >= dk.minX && x <= dk.maxX && z >= dk.minZ && z <= dk.maxZ && currentY >= dk.height - 2.2) {
        this.onGrass = false;
        return dk.height;
      }
    }

    // 1. Bridges take top priority when crossing rivers
    const bridgeH = getBridgeElevation(this.world.bridges, x, z);
    if (bridgeH !== null) {
      this.onGrass = false;
      return bridgeH;
    }

    // 2. Ferry decks
    const ferryDeck = this.getActiveFerryDeckAt(x, z);
    if (ferryDeck !== null) {
      this.onGrass = false;
      return ferryDeck.y;
    }

    // 3. Mayadip Island elevated beach & turf
    const isl = this.world.islandCenter;
    const islDist = Math.hypot(x - isl.x, z - isl.z);
    if (islDist <= isl.radius) {
      this.onGrass = islDist < isl.radius - 6;
      return islDist < isl.radius - 6 ? 0.34 : 0.17;
    }

    // 4. Walkable footpaths / parks / steps / plazas
    let h = 0.02;
    let grass = false;
    for (let i = 0; i < this.world.walkables.length; i++) {
      const s = this.world.walkables[i];
      if (x >= s.minX && x <= s.maxX && z >= s.minZ && z <= s.maxZ) {
        if (s.height <= currentY + 0.9 && s.height > h) {
          h = s.height;
          grass = s.material === 'grass';
        }
      }
    }
    this.onGrass = grass;
    return h;
  }

  private resolveCollisions(radius: number): void {
    const b = this.world.bounds;
    this.pos.x = THREE.MathUtils.clamp(this.pos.x, b.minX + radius, b.maxX - radius);
    this.pos.z = THREE.MathUtils.clamp(this.pos.z, b.minZ + radius, b.maxZ - radius);

    // Bridge side railings so players stay safely on the deck while crossing at 120 km/h
    const onBridge = getBridgeElevation(this.world.bridges, this.pos.x, this.pos.z);
    if (onBridge !== null && onBridge > 0.6) {
      for (const br of this.world.bridges) {
        if (this.pos.x >= br.xStart + 2 && this.pos.x <= br.xEnd - 2 && Math.abs(this.pos.z - br.zCenter) <= br.halfWidth + 1.5) {
          const limit = br.halfWidth - radius - 0.15;
          this.pos.z = THREE.MathUtils.clamp(this.pos.z, br.zCenter - limit, br.zCenter + limit);
        }
      }
    }

    const px = this.pos.x;
    const pz = this.pos.z;
    const py = this.pos.y;
    for (let i = 0; i < this.world.colliders.length; i++) {
      const c = this.world.colliders[i];
      if (py >= c.maxY - 0.08) continue;
      // Fast reject
      if (px + radius < c.minX || px - radius > c.maxX || pz + radius < c.minZ || pz - radius > c.maxZ) {
        continue;
      }
      const closestX = THREE.MathUtils.clamp(this.pos.x, c.minX, c.maxX);
      const closestZ = THREE.MathUtils.clamp(this.pos.z, c.minZ, c.maxZ);
      const dx = this.pos.x - closestX;
      const dz = this.pos.z - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < radius * radius) {
        if (distSq > 0.00001) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist;
          this.pos.x += (dx / dist) * push;
          this.pos.z += (dz / dist) * push;
        } else {
          const penL = Math.abs(this.pos.x - c.minX);
          const penR = Math.abs(c.maxX - this.pos.x);
          const penT = Math.abs(this.pos.z - c.minZ);
          const penB = Math.abs(c.maxZ - this.pos.z);
          const minP = Math.min(penL, penR, penT, penB);
          if (minP === penL) this.pos.x = c.minX - radius;
          else if (minP === penR) this.pos.x = c.maxX + radius;
          else if (minP === penT) this.pos.z = c.minZ - radius;
          else this.pos.z = c.maxZ + radius;
        }
        // Apply high-speed wall/building vehicle damage!
        if (this.driveMode !== 'foot' && this.speed > 9.5 && this.impactCooldown <= 0) {
          this.impactCooldown = 0.52;
          const dmg = Math.min(24, Math.round((this.speed - 8.5) * 0.72));
          this.applyVehicleDamage(dmg, closestX, closestZ);
          this.signedSpeed *= 0.45;
        }
      }
    }

    // Soft traffic vehicle separation + realistic damage & Wanted heat on high-speed ramming!
    for (let i = 0; i < this.world.vehicles.length; i++) {
      const v = this.world.vehicles[i];
      const dx = this.pos.x - v.group.position.x;
      const dz = this.pos.z - v.group.position.z;
      const minDist = radius + v.radius * 0.72;
      const dSq = dx * dx + dz * dz;
      if (dSq < minDist * minDist && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const push = (minDist - d) * 0.65;
        this.pos.x += (dx / d) * push;
        this.pos.z += (dz / d) * push;
        if (this.driveMode !== 'foot') {
          if (this.speed > 8.0 && this.impactCooldown <= 0) {
            this.impactCooldown = 0.58;
            const dmg = Math.min(20, Math.round((this.speed - 7) * 0.65));
            this.applyVehicleDamage(dmg, (this.pos.x + v.group.position.x) * 0.5, (this.pos.z + v.group.position.z) * 0.5);
            if (!this.missions.isActive()) {
              const wRes = this.wantedSystem.addHeat(this.speed > 20 ? 58 : 34, this.pos.x, this.pos.z, this.speed > 14 ? 1 : 0);
              if (wRes.starChanged) {
                this.audio.playWantedStarUp(wRes.newStars);
                this.emitToast(
                  `★${wRes.newStars} Wanted · ${wRes.forceLabel}`,
                  wRes.newStars >= 5
                    ? 'BGB blocking major highway exits!'
                    : wRes.newStars >= 3
                    ? 'RAB-11 tactical jeeps & roadblocks incoming!'
                    : 'Reckless collision reported — evade Search Zone!',
                  'crimson'
                );
              }
            }
          }
          this.signedSpeed *= 0.82;
        }
      }
    }
  }

  private checkWaterRescue(): void {
    if (!this.isInDeepWater(this.pos.x, this.pos.z)) {
      // Save safe ground point (avoid saving ferry deck edge right over water)
      if (this.getActiveFerryDeckAt(this.pos.x, this.pos.z) === null && this.isGrounded) {
        this.lastSafePos.copy(this.pos);
      }
      return;
    }

    if (this.rescueCooldown > 0) return;
    this.rescueCooldown = 0.8;

    // Gently push back to nearest riverbank or last safe shore
    let rx = this.lastSafePos.x;
    let rz = this.lastSafePos.z;
    if (this.isInDeepWater(rx, rz)) {
      if (this.pos.x < 103) rx = 74;
      else if (this.pos.x < 200) rx = 132;
      else if (this.pos.x < 306) rx = 280;
      else {
        rx = 324;
        rz = 162;
      }
    }

    const gy = this.sampleGroundHeight(rx, rz, 1.5);
    this.pos.set(rx, gy, rz);
    this.velY = 0;
    this.signedSpeed = 0;
    this.speed = 0;
    this.isGrounded = true;
    this.spawnBurst(rx, gy + 0.5, rz, 0xbae6fd, 8);
    this.emitToast('Back on Shore', 'Use bridges, ferries, or speedboat to cross rivers', 'sky');
  }

  // =========================================================================
  // PLAYER MOVEMENT — ON FOOT
  // =========================================================================

  private readMoveInput(): { inputX: number; inputY: number; boost: boolean } {
    let ix = this.touchMoveX;
    let iy = this.touchMoveY;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iy += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iy -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }
    const boost =
      this.touchRunning ||
      this.keys.has('ShiftLeft') ||
      this.keys.has('ShiftRight');
    return { inputX: ix, inputY: iy, boost };
  }

  private updatePlayerOnFoot(dt: number): void {
    // Carry player if riding a live river ferry deck
    const deck = this.getActiveFerryDeckAt(this.pos.x, this.pos.z);
    if (deck) {
      this.pos.x += deck.dx;
      this.pos.z += deck.dz;
    }

    const { inputX, inputY, boost } = this.readMoveInput();
    const inputMag = Math.hypot(inputX, inputY);
    const chaaMult = this.chaaBoostTimer > 0 ? 1.24 : 1.0;
    const maxSpeed = (boost ? 10.4 : 5.8) * chaaMult;

    // Camera-relative horizontal forward/right
    _camForward.set(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw)).normalize();
    _camRight.set(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw)).normalize();
    _moveDir.set(0, 0, 0).addScaledVector(_camForward, inputY).addScaledVector(_camRight, inputX);
    if (_moveDir.lengthSq() > 0.0001) {
      _moveDir.normalize();
      const targetYaw = Math.atan2(_moveDir.x, _moveDir.z);
      this.facingYaw = lerpAngle(this.facingYaw, targetYaw, dt * 13);
    }

    const targetSpeed = inputMag > 0.05 ? maxSpeed * inputMag : 0;
    const accel = targetSpeed > this.speed ? 14 : 16;
    this.speed = THREE.MathUtils.lerp(this.speed, targetSpeed, Math.min(1, dt * accel));

    if (this.speed > 0.04) {
      this.pos.x += Math.sin(this.facingYaw) * this.speed * dt;
      this.pos.z += Math.cos(this.facingYaw) * this.speed * dt;
    }

    this.resolveCollisions(0.46);

    // Coyote time & jump buffer
    if (this.isGrounded) {
      this.coyoteTimer = 0.12;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }
    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.velY = 8.4;
      this.isGrounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.squashY = 1.16;
      this.audio.playJump();
      triggerHaptic(18);
      this.spawnDust(this.pos.x, this.pos.y + 0.05, this.pos.z, 4);
    }

    // Gravity & ground clamping
    this.velY -= 21.5 * dt;
    this.pos.y += this.velY * dt;
    const groundY = this.sampleGroundHeight(this.pos.x, this.pos.z, this.pos.y);

    if (this.pos.y <= groundY) {
      if (!this.isGrounded && this.velY < -3.5) {
        this.squashY = 0.84;
        this.audio.playLand();
        triggerHaptic(10);
        this.spawnDust(this.pos.x, groundY + 0.05, this.pos.z, 4);
      }
      this.pos.y = groundY;
      this.velY = 0;
      this.isGrounded = true;
    } else if (this.pos.y > groundY + 0.18) {
      this.isGrounded = false;
    }

    this.checkWaterRescue();
    this.animatePlayerRig(dt, boost);
  }

  private animatePlayerRig(dt: number, running: boolean): void {
    this.squashY = THREE.MathUtils.lerp(this.squashY, 1.0, Math.min(1, dt * 11));
    const invSq = 1 / Math.sqrt(this.squashY);

    this.player.root.position.copy(this.pos);
    this.player.root.rotation.set(0, this.facingYaw, 0);
    this.player.body.scale.set(invSq, this.squashY, invSq);

    const speedRatio = Math.min(1.3, this.speed / 5.8);
    if (this.isGrounded && this.speed > 0.25) {
      this.walkCycle += dt * (running ? 11.8 : 7.8) * Math.max(0.55, speedRatio);
      const s = Math.sin(this.walkCycle);
      const swing = (running ? 0.82 : 0.48) * Math.min(1, speedRatio);

      this.player.leftLeg.rotation.x = s * swing;
      this.player.rightLeg.rotation.x = -s * swing;
      this.player.leftShin.rotation.x = Math.max(0, -s) * (running ? 0.72 : 0.34);
      this.player.rightShin.rotation.x = Math.max(0, s) * (running ? 0.72 : 0.34);

      this.player.leftArm.rotation.x = -s * swing * 0.85;
      this.player.rightArm.rotation.x = s * swing * 0.85;
      this.player.leftForearm.rotation.x = -(running ? 0.55 : 0.2);
      this.player.rightForearm.rotation.x = -(running ? 0.55 : 0.2);

      this.player.body.position.y = Math.abs(Math.cos(this.walkCycle)) * (running ? 0.11 : 0.055);
      this.player.body.rotation.x = running ? 0.12 : 0.04;

      // Footstep ticks
      const stepPhase = Math.floor(this.walkCycle / Math.PI);
      if (stepPhase !== this.lastStepPhase) {
        this.lastStepPhase = stepPhase;
        this.audio.playFootstep(running, this.onGrass);
      }

      // Subtle running dust trail
      if (running && this.speed > 7.2) {
        this.runDustTimer -= dt;
        if (this.runDustTimer <= 0) {
          this.runDustTimer = 0.14;
          this.spawnDust(this.pos.x, this.pos.y + 0.06, this.pos.z, 1);
        }
      }
    } else if (!this.isGrounded) {
      this.player.leftLeg.rotation.x = THREE.MathUtils.lerp(this.player.leftLeg.rotation.x, 0.38, dt * 8);
      this.player.rightLeg.rotation.x = THREE.MathUtils.lerp(this.player.rightLeg.rotation.x, -0.28, dt * 8);
      this.player.leftArm.rotation.x = THREE.MathUtils.lerp(this.player.leftArm.rotation.x, -0.55, dt * 8);
      this.player.rightArm.rotation.x = THREE.MathUtils.lerp(this.player.rightArm.rotation.x, -0.42, dt * 8);
      this.player.body.rotation.x = 0.05;
    } else {
      const idle = Math.sin(this.elapsed * 2.1);
      this.player.leftLeg.rotation.x = THREE.MathUtils.lerp(this.player.leftLeg.rotation.x, 0, dt * 10);
      this.player.rightLeg.rotation.x = THREE.MathUtils.lerp(this.player.rightLeg.rotation.x, 0, dt * 10);
      this.player.leftShin.rotation.x = THREE.MathUtils.lerp(this.player.leftShin.rotation.x, 0, dt * 10);
      this.player.rightShin.rotation.x = THREE.MathUtils.lerp(this.player.rightShin.rotation.x, 0, dt * 10);
      this.player.leftArm.rotation.x = THREE.MathUtils.lerp(this.player.leftArm.rotation.x, idle * 0.04, dt * 8);
      this.player.rightArm.rotation.x = THREE.MathUtils.lerp(this.player.rightArm.rotation.x, -idle * 0.04, dt * 8);
      this.player.leftForearm.rotation.x = THREE.MathUtils.lerp(this.player.leftForearm.rotation.x, -0.06, dt * 8);
      this.player.rightForearm.rotation.x = THREE.MathUtils.lerp(this.player.rightForearm.rotation.x, -0.06, dt * 8);
      this.player.body.position.y = THREE.MathUtils.lerp(this.player.body.position.y, idle * 0.018, dt * 8);
      this.player.body.rotation.x = THREE.MathUtils.lerp(this.player.body.rotation.x, 0, dt * 8);
    }

    // Chaa sipping gesture with visible warm cup
    if (this.sipAnimTimer > 0) {
      this.sipAnimTimer = Math.max(0, this.sipAnimTimer - dt);
      this.player.teaCup.visible = true;
      this.player.rightArm.rotation.x = -1.15 + Math.sin(this.elapsed * 8) * 0.1;
      this.player.rightForearm.rotation.x = -0.85;
    } else {
      this.player.teaCup.visible = false;
    }

    // Grounded contact shadow scale based on height above surface
    const gH = this.sampleGroundHeight(this.pos.x, this.pos.z, this.pos.y);
    const heightGap = Math.max(0, this.pos.y - gH);
    const sScale = Math.max(0.45, 1 - heightGap * 0.18);
    this.player.shadow.position.y = -heightGap + 0.025;
    this.player.shadow.scale.setScalar(sScale);
  }

  // =========================================================================
  // PLAYER MOVEMENT — DRIVING (CNG & HIGHWAY CAR)
  // =========================================================================

  private updatePlayerDriving(dt: number): void {
    const deck = this.getActiveFerryDeckAt(this.pos.x, this.pos.z);
    if (deck) {
      this.pos.x += deck.dx;
      this.pos.z += deck.dz;
    }

    const { inputX, inputY, boost } = this.readMoveInput();
    const isSuper = this.driveMode === 'supercar';
    const isCar = this.driveMode === 'car' || isSuper;
    const chaaMult = this.chaaBoostTimer > 0 ? 1.12 : 1.0;

    // Nitro boost consumption & gentle recharge for GT Supercar
    const nitroActive = isSuper && boost && this.nitro > 2 && inputY > 0.05;
    if (nitroActive) {
      this.nitro = Math.max(0, this.nitro - dt * 26);
      if (this.nitroWhooshCooldown <= 0) {
        this.nitroWhooshCooldown = 1.1;
        this.audio.playNitroBoost();
      }
    } else if (isSuper) {
      this.nitro = Math.min(100, this.nitro + dt * 5.5);
    }

    // Subtle limp-mode speed reduction when vehicle health drops below 20%
    const vKey = this.driveMode === 'cng' ? 'cng' : isSuper ? 'supercar' : 'car';
    const vHp = this.vehicleHealthByMode[vKey];
    const dmgMult = vHp < 20 ? 0.76 : vHp < 50 ? 0.92 : 1.0;

    // Top speeds: CNG ~65 km/h, Car ~140 km/h, GT Supercar ~155 km/h (190 km/h w/ Nitro!)
    const maxFwd =
      (isSuper
        ? nitroActive
          ? 52.8
          : 42.2
        : this.driveMode === 'car'
        ? boost
          ? 38.9
          : 31.8
        : boost
        ? 21.0
        : 18.0) *
      chaaMult *
      dmgMult;
    const maxRev = isSuper ? -14.0 : isCar ? -11.0 : -7.5;
    const accelRate = isSuper ? (nitroActive ? 38 : 26) : isCar ? (boost ? 24 : 17.5) : 14.5;
    const brakeRate = isSuper ? 40 : isCar ? 30 : 22;
    const dragRate = isSuper ? 7.2 : isCar ? 6.5 : 8.2;

    if (inputY > 0.05) {
      if (this.signedSpeed < 0) {
        this.signedSpeed = Math.min(0, this.signedSpeed + brakeRate * dt);
      } else {
        this.signedSpeed = Math.min(maxFwd, this.signedSpeed + accelRate * inputY * dt);
      }
    } else if (inputY < -0.05) {
      if (this.signedSpeed > 0.3) {
        this.signedSpeed = Math.max(0, this.signedSpeed - brakeRate * dt);
      } else {
        this.signedSpeed = Math.max(maxRev, this.signedSpeed + accelRate * 0.65 * inputY * dt);
      }
    } else {
      if (Math.abs(this.signedSpeed) < 0.15) {
        this.signedSpeed = 0;
      } else {
        const sign = Math.sign(this.signedSpeed);
        this.signedSpeed = sign * Math.max(0, Math.abs(this.signedSpeed) - dragRate * dt);
      }
    }

    this.speed = Math.abs(this.signedSpeed);

    // Steering responds smoothly with speed
    const steerFactor = Math.min(1, this.speed / 4.0) * (this.signedSpeed >= -0.05 ? 1 : -1);
    const turnRate = isSuper ? 2.25 : isCar ? 1.95 : 2.55;
    const highSpeedDamp = isSuper
      ? Math.max(0.48, 1 - this.speed / 78)
      : isCar
      ? Math.max(0.45, 1 - this.speed / 62)
      : 0.85;
    this.facingYaw = normalizeAngle(
      this.facingYaw - inputX * turnRate * highSpeedDamp * steerFactor * dt
    );

    // Subtle chassis lean into turns
    const targetRoll = inputX * Math.min(1, this.speed / 16) * (isSuper ? 0.055 : isCar ? 0.048 : 0.085);
    this.steerRoll = THREE.MathUtils.lerp(this.steerRoll, targetRoll, Math.min(1, dt * 8));

    this.pos.x += Math.sin(this.facingYaw) * this.signedSpeed * dt;
    this.pos.z += Math.cos(this.facingYaw) * this.signedSpeed * dt;

    const colliderRadius = isSuper ? 1.48 : isCar ? 1.45 : 1.02;
    this.resolveCollisions(colliderRadius);

    // Follow terrain & arched bridge slopes cleanly
    const targetY = this.sampleGroundHeight(this.pos.x, this.pos.z, this.pos.y + 0.6);
    this.pos.y = THREE.MathUtils.lerp(this.pos.y, targetY, Math.min(1, dt * 18));
    this.isGrounded = true;

    this.checkWaterRescue();

    // Auto-align camera gently behind moving vehicle when user isn't dragging
    if (!this.cameraDragging && this.speed > 1.8) {
      const targetCamYaw = normalizeAngle(
        this.facingYaw + (this.signedSpeed >= 0 ? Math.PI : 0)
      );
      this.camYaw = lerpAngle(this.camYaw, targetCamYaw, dt * (isSuper ? 3.5 : isCar ? 2.8 : 2.3));
    }

    // Wheel spin, nitro flames & brake lights
    const rig = isSuper ? this.playerSupercar : this.driveMode === 'car' ? this.playerCar : this.playerCng;
    const wheelRadius = isCar ? 0.36 : 0.24;
    const wheelDelta = (this.signedSpeed / wheelRadius) * dt;
    for (let i = 0; i < rig.wheels.length; i++) {
      rig.wheels[i].rotation.x += wheelDelta;
    }

    if (isSuper) {
      for (const fl of this.playerSupercar.nitroFlames) {
        fl.visible = nitroActive;
        if (nitroActive) {
          fl.scale.set(0.9 + Math.random() * 0.35, 0.9 + Math.random() * 0.35, 0.8 + Math.random() * 0.9);
        }
      }
    }

    const braking = inputY < -0.1 && this.signedSpeed > 0.5;
    rig.taillightMat.emissiveIntensity = braking ? 3.4 : (isSuper ? 1.2 : 0.45) + this.nightBlend * 1.4;
    rig.headlightMat.emissiveIntensity = (isSuper ? 1.1 : 0.6) + this.nightBlend * 2.8;
    rig.headlightCone.visible = this.nightBlend > 0.22;
    const coneMat = rig.headlightCone.material as THREE.MeshBasicMaterial;
    if (coneMat && typeof coneMat.opacity === 'number') {
      coneMat.opacity = this.nightBlend * 0.16;
    }

    // Highway turbo dust / drift smoke puffs
    if (this.speed > (isCar ? 20 : 12)) {
      this.runDustTimer -= dt;
      if (this.runDustTimer <= 0) {
        this.runDustTimer = nitroActive ? 0.04 : boost ? 0.06 : 0.12;
        const bx = this.pos.x - Math.sin(this.facingYaw) * (isCar ? 2.2 : 1.4);
        const bz = this.pos.z - Math.cos(this.facingYaw) * (isCar ? 2.2 : 1.4);
        this.spawnDust(bx, this.pos.y + 0.12, bz, 1);
      }
    }

    // Vehicle Damage Visual Smoke & Sparks (<50% white smoke, <20% dark smoke + sparks!)
    if (vHp < 50) {
      const isCritical = vHp < 20;
      const hoodDist = isCar ? 1.55 : 0.85;
      const hx = this.pos.x + Math.sin(this.facingYaw) * hoodDist;
      const hz = this.pos.z + Math.cos(this.facingYaw) * hoodDist;
      const hy = this.pos.y + (isCar ? 1.15 : 1.05);

      this.smokeTimer -= dt;
      if (this.smokeTimer <= 0) {
        this.smokeTimer = isCritical ? 0.08 : 0.16;
        this.spawnEngineSmoke(hx, hy, hz, isCritical);
      }

      if (isCritical) {
        this.sparkTimer -= dt;
        if (this.sparkTimer <= 0) {
          this.sparkTimer = 0.24 + Math.random() * 0.28;
          this.spawnBurst(hx, hy + 0.08, hz, Math.random() > 0.4 ? 0xffae19 : 0xfef08a, 3);
        }
      }
    }

    this.syncActiveAvatarTransform();
  }

  /** Manual tactical Armored Speedboat piloting on the Shitalakshya River (Mission 2). */
  private updatePlayerArmoredBoat(dt: number): void {
    const { inputX, inputY, boost } = this.readMoveInput();
    const maxFwd = boost ? 32.0 : 23.5;
    const maxRev = -9.5;

    if (inputY > 0.05) {
      this.signedSpeed = Math.min(maxFwd, this.signedSpeed + (boost ? 24 : 17) * inputY * dt);
    } else if (inputY < -0.05) {
      this.signedSpeed = Math.max(maxRev, this.signedSpeed + 18 * inputY * dt);
    } else {
      this.signedSpeed *= Math.pow(0.18, dt);
      if (Math.abs(this.signedSpeed) < 0.15) this.signedSpeed = 0;
    }
    this.speed = Math.abs(this.signedSpeed);

    // Nimble water-jet steering (even at low speed!)
    const steerSign = this.signedSpeed >= -0.2 ? 1 : -1;
    this.facingYaw = normalizeAngle(this.facingYaw - inputX * 2.15 * steerSign * dt);
    this.steerRoll = THREE.MathUtils.lerp(
      this.steerRoll,
      inputX * Math.min(1, 0.35 + this.speed / 22) * 0.16,
      Math.min(1, dt * 6)
    );

    // Keep smoothly inside wide Shitalakshya River channel banks
    this.pos.x = THREE.MathUtils.clamp(
      this.pos.x + Math.sin(this.facingYaw) * this.signedSpeed * dt,
      81.5,
      124.5
    );
    this.pos.z = THREE.MathUtils.clamp(
      this.pos.z + Math.cos(this.facingYaw) * this.signedSpeed * dt,
      -210,
      200
    );
    const bob = Math.sin(this.elapsed * 4.2) * 0.09;
    this.pos.y = -1.15 + bob;

    // Flashing red/blue rescue patrol lightbar & water-cannon flash
    const flashOn = Math.sin(this.elapsed * 16) > 0;
    this.playerArmoredBoat.strobeRed.emissiveIntensity = flashOn ? 4.0 : 0.25;
    this.playerArmoredBoat.strobeBlue.emissiveIntensity = flashOn ? 0.25 : 4.0;
    this.playerArmoredBoat.muzzleFlash.visible = this.boatMuzzleTimer > 0;
    if (this.boatMuzzleTimer > 0) {
      this.playerArmoredBoat.muzzleFlash.scale.setScalar(1 + Math.random() * 0.9);
    }

    // White foam wake spray
    if (this.speed > 4) {
      this.wakeTimer -= dt;
      if (this.wakeTimer <= 0) {
        this.wakeTimer = 0.045;
        const wx = this.pos.x - Math.sin(this.facingYaw) * 3.5;
        const wz = this.pos.z - Math.cos(this.facingYaw) * 3.5;
        const sideX = Math.cos(this.facingYaw);
        const sideZ = -Math.sin(this.facingYaw);
        for (const s of [-1, 1]) {
          const mat = new THREE.MeshBasicMaterial({
            color: 0xe6f7ff,
            transparent: true,
            opacity: 0.72,
            depthWrite: false,
          });
          const mesh = new THREE.Mesh(this.wakeGeo, mat);
          mesh.position.set(wx + sideX * s * 0.9, -1.02, wz + sideZ * s * 0.9);
          this.scene.add(mesh);
          this.particles.push({
            mesh,
            vx: sideX * s * 2.2,
            vy: 0.65,
            vz: sideZ * s * 2.2,
            life: 0,
            maxLife: 0.62,
            scaleStart: 1.0,
            scaleEnd: 2.6,
          });
        }
      }
    }

    if (!this.cameraDragging && this.speed > 1.5) {
      const targetCamYaw = normalizeAngle(this.facingYaw + Math.PI);
      this.camYaw = lerpAngle(this.camYaw, targetCamYaw, dt * 2.6);
    }

    const bowPitch = -Math.min(0.14, this.speed * 0.0045);
    this.playerArmoredBoat.group.position.copy(this.pos);
    this.playerArmoredBoat.group.rotation.set(bowPitch, this.facingYaw, this.steerRoll);
  }

  /** Smooth, effortless 3D Extraction Helicopter flight across Narayanganj skyline (Mission 5). */
  private updatePlayerHelicopter(dt: number): void {
    const { inputX, inputY } = this.readMoveInput();
    const ascend = this.touchAscend || this.keys.has('Space') || this.keys.has('KeyQ');
    const descend =
      this.touchDescend ||
      this.keys.has('ShiftLeft') ||
      this.keys.has('ShiftRight') ||
      this.keys.has('KeyC');

    // Horizontal thrust & smooth yaw turn
    const maxCruise = 34.0;
    const targetSpeed = inputY > 0.05 ? maxCruise * inputY : inputY < -0.05 ? -14 * -inputY : 0;
    this.signedSpeed = THREE.MathUtils.lerp(this.signedSpeed, targetSpeed, Math.min(1, dt * 2.8));
    this.speed = Math.abs(this.signedSpeed);

    this.facingYaw = normalizeAngle(this.facingYaw - inputX * 1.85 * dt);
    this.pos.x += Math.sin(this.facingYaw) * this.signedSpeed * dt;
    this.pos.z += Math.cos(this.facingYaw) * this.signedSpeed * dt;

    // Keep inside district airspace
    const b = this.world.bounds;
    this.pos.x = THREE.MathUtils.clamp(this.pos.x, b.minX + 12, b.maxX - 12);
    this.pos.z = THREE.MathUtils.clamp(this.pos.z, b.minZ + 12, b.maxZ - 12);

    // Vertical climb / descend with gentle optional auto-assist toward upcoming sky ring
    let vyTarget = 0;
    if (ascend) vyTarget = 14.5;
    else if (descend) vyTarget = -13.5;
    else {
      const idealY = this.missions.getSuggestedSkyAltitude();
      if (idealY !== null && this.speed > 6) {
        const diff = idealY - this.pos.y;
        vyTarget = THREE.MathUtils.clamp(diff * 0.45, -4.2, 4.2);
      }
    }
    this.velY = THREE.MathUtils.lerp(this.velY, vyTarget, Math.min(1, dt * 4.5));
    this.pos.y += this.velY * dt;

    // Floor clamp against terrain / rooftop helipads
    const deckH = this.sampleGroundHeight(this.pos.x, this.pos.z, this.pos.y + 1.5);
    const minY = Math.max(deckH, 4.0);
    this.pos.y = THREE.MathUtils.clamp(this.pos.y, minY, 68);

    // Expressive helicopter pitch forward & bank roll into turns
    const targetPitch = (this.signedSpeed / maxCruise) * 0.22;
    const targetRoll = inputX * 0.28;
    this.heliPitch = THREE.MathUtils.lerp(this.heliPitch, targetPitch, Math.min(1, dt * 5));
    this.heliRoll = THREE.MathUtils.lerp(this.heliRoll, targetRoll, Math.min(1, dt * 5));

    const hoverBob = Math.sin(this.elapsed * 3.2) * 0.14;
    this.playerHelicopter.group.position.set(this.pos.x, this.pos.y + hoverBob, this.pos.z);
    this.playerHelicopter.group.rotation.set(this.heliPitch, this.facingYaw, this.heliRoll);

    // Fast spinning 4-blade main rotor & vertical tail rotor
    this.playerHelicopter.mainRotor.rotation.y += dt * 30;
    this.playerHelicopter.tailRotor.rotation.x += dt * 44;
    this.playerHelicopter.beaconMat.emissiveIntensity = Math.sin(this.elapsed * 9) > 0 ? 4.0 : 0.3;

    if (!this.cameraDragging) {
      const targetCamYaw = normalizeAngle(this.facingYaw + Math.PI);
      this.camYaw = lerpAngle(this.camYaw, targetCamYaw, dt * 2.5);
    }
  }

  private syncActiveAvatarTransform(): void {
    // Compute slight bridge pitch along forward axis
    const fx = Math.sin(this.facingYaw) * 1.4;
    const fz = Math.cos(this.facingYaw) * 1.4;
    const hFront = getBridgeElevation(this.world.bridges, this.pos.x + fx, this.pos.z + fz);
    const hBack = getBridgeElevation(this.world.bridges, this.pos.x - fx, this.pos.z - fz);
    let pitch = 0;
    if (hFront !== null && hBack !== null) {
      pitch = -Math.atan2(hFront - hBack, 2.8);
    }

    if (this.driveMode === 'cng') {
      this.playerCng.group.position.set(this.pos.x, this.pos.y + 0.02, this.pos.z);
      this.playerCng.group.rotation.set(pitch, this.facingYaw, this.steerRoll);
    } else if (this.driveMode === 'car') {
      this.playerCar.group.position.set(this.pos.x, this.pos.y + 0.02, this.pos.z);
      this.playerCar.group.rotation.set(pitch, this.facingYaw, this.steerRoll);
    } else if (this.driveMode === 'supercar') {
      this.playerSupercar.group.position.set(this.pos.x, this.pos.y + 0.02, this.pos.z);
      this.playerSupercar.group.rotation.set(pitch, this.facingYaw, this.steerRoll);
    } else if (this.driveMode === 'armored_boat') {
      this.playerArmoredBoat.group.position.copy(this.pos);
      this.playerArmoredBoat.group.rotation.set(0, this.facingYaw, this.steerRoll);
    } else if (this.driveMode === 'helicopter') {
      this.playerHelicopter.group.position.copy(this.pos);
      this.playerHelicopter.group.rotation.set(this.heliPitch, this.facingYaw, this.heliRoll);
    } else {
      this.player.root.position.copy(this.pos);
      this.player.root.rotation.set(0, this.facingYaw, 0);
    }
  }

  // =========================================================================
  // TRAFFIC VEHICLES & LIVE RIVER FERRIES
  // =========================================================================

  private updateVehicles(dt: number): void {
    const px = this.pos.x;
    const pz = this.pos.z;

    for (let i = 0; i < this.world.vehicles.length; i++) {
      const v = this.world.vehicles[i];
      if (v.hornCooldown > 0) v.hornCooldown -= dt;

      const a = v.waypoints[v.segmentIndex];
      const b = v.waypoints[(v.segmentIndex + 1) % v.waypoints.length];
      const segDx = b.x - a.x;
      const segDz = b.z - a.z;
      const segLen = Math.hypot(segDx, segDz) || 1;
      const dirX = segDx / segLen;
      const dirZ = segDz / segLen;

      const curX = THREE.MathUtils.lerp(a.x, b.x, v.segmentT);
      const curZ = THREE.MathUtils.lerp(a.z, b.z, v.segmentT);

      // Polite yield + horn/bell if player is directly in front
      const toPx = px - curX;
      const toPz = pz - curZ;
      const distPlayer = Math.hypot(toPx, toPz);
      let targetSpeed = v.baseSpeed;

      if (distPlayer < 9.5) {
        const forwardDot = (toPx * dirX + toPz * dirZ) / (distPlayer || 1);
        if (forwardDot > 0.55) {
          targetSpeed = distPlayer < 5.0 ? 0 : v.baseSpeed * 0.3;
          if (v.hornCooldown <= 0 && distPlayer < 8.0 && !this.activeRide) {
            v.hornCooldown = 4.5 + Math.random() * 2.5;
            if (v.kind === 'rickshaw') this.audio.playRickshawBell(distPlayer);
            else if (v.kind === 'cng') this.audio.playCngHorn(distPlayer);
            else this.audio.playCarHorn();
          }
        }
      }

      v.currentSpeed = THREE.MathUtils.lerp(v.currentSpeed, targetSpeed, Math.min(1, dt * 4.5));
      v.segmentT += (v.currentSpeed * dt) / segLen;
      if (v.segmentT >= 1) {
        v.segmentT -= 1;
        v.segmentIndex = (v.segmentIndex + 1) % v.waypoints.length;
      }

      const na = v.waypoints[v.segmentIndex];
      const nb = v.waypoints[(v.segmentIndex + 1) % v.waypoints.length];
      const nx = THREE.MathUtils.lerp(na.x, nb.x, v.segmentT);
      const nz = THREE.MathUtils.lerp(na.z, nb.z, v.segmentT);
      const bY = getBridgeElevation(this.world.bridges, nx, nz);
      const ny = bY !== null ? bY : 0.03;

      // Distance-cull far away traffic meshes for high FPS
      const visDistSq = (nx - px) * (nx - px) + (nz - pz) * (nz - pz);
      const maxVis = this.isSoftwareGl ? 190 : 250;
      const isVisible = visDistSq <= maxVis * maxVis;
      v.group.visible = isVisible;
      if (!isVisible) {
        v.group.position.set(nx, ny, nz);
        continue;
      }

      const yaw = Math.atan2(nb.x - na.x, nb.z - na.z);
      let pitch = 0;
      if (bY !== null) {
        const fx = Math.sin(yaw) * 1.4;
        const fz = Math.cos(yaw) * 1.4;
        const hf = getBridgeElevation(this.world.bridges, nx + fx, nz + fz);
        const hb = getBridgeElevation(this.world.bridges, nx - fx, nz - fz);
        if (hf !== null && hb !== null) pitch = -Math.atan2(hf - hb, 2.8);
      }

      v.group.position.set(nx, ny, nz);
      v.group.rotation.y = lerpAngle(v.group.rotation.y, yaw, Math.min(1, dt * 8));
      v.group.rotation.x = pitch;

      // Spin wheels & pedal legs
      const spin = v.currentSpeed * dt * (v.kind === 'car' ? 2.8 : 3.6);
      for (let w = 0; w < v.wheels.length; w++) {
        v.wheels[w].rotation.x += spin;
      }
      if (v.pullerLegs) {
        const ped = this.elapsed * (v.currentSpeed * 1.7 + 0.5);
        v.pullerLegs[0].rotation.x = Math.sin(ped) * 0.45;
        v.pullerLegs[1].rotation.x = -Math.sin(ped) * 0.45;
      }

      if (v.headlightMat) {
        v.headlightMat.emissiveIntensity = 0.45 + this.nightBlend * 2.5;
      }
      if (v.taillightMat) {
        v.taillightMat.emissiveIntensity = 0.35 + this.nightBlend * 1.4;
      }
      if (v.headlightCone) {
        v.headlightCone.visible = this.nightBlend > 0.25 && visDistSq < 110 * 110;
        const cm = v.headlightCone.material as THREE.MeshBasicMaterial;
        if (cm && typeof cm.opacity === 'number') {
          cm.opacity = this.nightBlend * 0.14;
        }
      }
    }
  }

  private updateFerries(dt: number): void {
    for (let i = 0; i < this.world.ferries.length; i++) {
      const f = this.world.ferries[i];
      f.lastX = f.group.position.x;
      f.lastZ = f.group.position.z;

      if (f.waitTimer > 0) {
        f.waitTimer -= dt;
      } else {
        const dist = Math.hypot(f.bx - f.ax, f.bz - f.az) || 1;
        f.t += ((f.speed * dt) / dist) * f.dir;
        if (f.t >= 1) {
          f.t = 1;
          f.dir = -1;
          f.waitTimer = f.waitDuration;
        } else if (f.t <= 0) {
          f.t = 0;
          f.dir = 1;
          f.waitTimer = f.waitDuration;
        }
      }

      const x = THREE.MathUtils.lerp(f.ax, f.bx, f.t);
      const z = THREE.MathUtils.lerp(f.az, f.bz, f.t);
      const bob = Math.sin(this.elapsed * 2.1 + i * 1.7) * 0.06;
      f.group.position.set(x, f.y + bob, z);

      if (f.kind === 'speedboat') {
        const yaw = f.dir === 1 ? Math.atan2(f.bx - f.ax, f.bz - f.az) : Math.atan2(f.ax - f.bx, f.az - f.bz);
        f.group.rotation.y = lerpAngle(f.group.rotation.y, yaw, Math.min(1, dt * 5));
      }

      if (f.lanternMat) {
        f.lanternMat.emissiveIntensity = 1.2 + this.nightBlend * 2.4;
      }
    }
  }

  // =========================================================================
  // AMBIENT ANIMATIONS, CHECKPOINTS & LIGHTING
  // =========================================================================

  private updateWorldAnimations(dt: number): void {
    // Animate custom GLSL alluvial Bangladeshi river water shaders (zero GC)
    for (let i = 0; i < this.world.riverUniforms.length; i++) {
      const ru = this.world.riverUniforms[i];
      ru.uTime.value = this.elapsed;
      ru.uNight.value = this.nightBlend;
      ru.uRain.value = this.rainBlend;
      ru.uFogColor.value.copy(this.fog.color);
      ru.uFogDensity.value = this.fog.density;
    }
    this.sky.uniforms.uRain.value = this.rainBlend;

    // Scroll any remaining water textures smoothly
    for (let i = 0; i < this.world.waterTextures.length; i++) {
      this.world.waterTextures[i].offset.y += dt * 0.12;
      this.world.waterTextures[i].offset.x += dt * 0.02;
    }

    // Gentle breeze on Bangladesh flags
    for (let i = 0; i < this.world.animatedFlags.length; i++) {
      const fl = this.world.animatedFlags[i];
      fl.rotation.y = Math.sin(this.elapsed * 4.5 + i * 1.3) * 0.14;
      fl.rotation.z = Math.cos(this.elapsed * 3.1 + i) * 0.04;
    }

    // Country boats gently bobbing on Shitalakshya & Meghna
    for (let i = 0; i < this.world.bobbingBoats.length; i++) {
      const b = this.world.bobbingBoats[i];
      b.obj.position.y = b.baseY + Math.sin(this.elapsed * 2.0 + b.phase) * 0.08;
      b.obj.rotation.z = Math.cos(this.elapsed * 1.6 + b.phase) * 0.045;
    }

    // Palm crowns swaying
    const palms = this.world.refs.palmCrowns;
    for (let i = 0; i < palms.length; i++) {
      palms[i].rotation.z = Math.sin(this.elapsed * 1.4 + i * 0.9) * 0.045;
      palms[i].rotation.x = Math.cos(this.elapsed * 1.1 + i * 0.7) * 0.03;
    }

    // Laundry clotheslines gentle sway
    const laundry = this.world.refs.laundryLines;
    for (let i = 0; i < laundry.length; i++) {
      laundry[i].rotation.x = Math.sin(this.elapsed * 2.2 + i) * 0.08;
    }

    // Mama keeper gentle sway at Mamar Tong Dokan
    if (this.world.refs.mamaKeeper) {
      this.world.refs.mamaKeeper.rotation.y = Math.sin(this.elapsed * 1.1) * 0.12;
    }

    // Flashing red/blue beacons on Fatullah Thana, Jalkuri BGB Camp & RAB-11 Camp + parked patrol units
    for (let i = 0; i < this.world.sirenBeacons.length; i++) {
      const bp = this.world.sirenBeacons[i];
      const on = Math.sin(this.elapsed * 7.5 + bp.phase) > 0;
      bp.red.emissiveIntensity = on ? 2.6 : 0.2;
      bp.blue.emissiveIntensity = on ? 0.2 : 2.6;
    }

    // Pulsing cyan ground ring at Chashara & Fatullah Repair & Paint Garages
    for (let i = 0; i < this.world.garageVisuals.length; i++) {
      const gv = this.world.garageVisuals[i];
      const pulse = 1 + Math.sin(this.elapsed * 3.8 + i) * 0.07;
      gv.padRing.scale.set(pulse, pulse, 1);
      gv.archMat.emissiveIntensity = 1.45 + Math.sin(this.elapsed * 2.8) * 0.45 + this.nightBlend * 0.9;
    }

    // Warm kettle steam puffs when player is near Mamar Tong Dokan
    if (this.pos.distanceToSquared(this.world.tongPosition) < 48 * 48) {
      this.steamTimer -= dt;
      if (this.steamTimer <= 0) {
        this.steamTimer = 0.24;
        const o = this.world.refs.steamOrigin;
        const mat = new THREE.MeshBasicMaterial({
          color: 0xfff6ea,
          transparent: true,
          opacity: 0.45,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(this.steamGeo, mat);
        mesh.position.set(
          o.x + (Math.random() - 0.5) * 0.18,
          o.y,
          o.z + (Math.random() - 0.5) * 0.18
        );
        this.scene.add(mesh);
        this.particles.push({
          mesh,
          vx: (Math.random() - 0.5) * 0.24,
          vy: 0.65 + Math.random() * 0.35,
          vz: (Math.random() - 0.5) * 0.24,
          life: 0,
          maxLife: 1.4,
          scaleStart: 0.45,
          scaleEnd: 2.1,
        });
      }
    }

    // Keep dust motes / fireflies hovering around the player across the whole district
    const attr = this.fireflies.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < this.fireflyBaseY.length; i++) {
      const ox = this.fireflyOffsets[i * 2] + Math.sin(this.elapsed * 0.4 + i) * 1.4;
      const oz = this.fireflyOffsets[i * 2 + 1] + Math.cos(this.elapsed * 0.35 + i * 1.2) * 1.4;
      arr[i * 3] = this.pos.x + ox;
      arr[i * 3 + 1] = this.pos.y + this.fireflyBaseY[i] + Math.sin(this.elapsed * 1.3 + i) * 0.45;
      arr[i * 3 + 2] = this.pos.z + oz;
    }
    attr.needsUpdate = true;
  }

  private updateCheckpoints(dt: number): void {
    const px = this.pos.x;
    const pz = this.pos.z;
    const collectRadius = this.driveMode === 'foot' ? 2.5 : 4.2;

    for (let i = 0; i < this.world.checkpoints.length; i++) {
      const cp = this.world.checkpoints[i];

      if (cp.cooldown > 0) {
        cp.cooldown = Math.max(0, cp.cooldown - dt);
        if (cp.cooldown <= 0 && cp.kind === 'chaa') {
          cp.collected = false;
        }
      }

      const missionLock = this.missions.isActive();
      const active = !missionLock && (cp.kind === 'chaa' ? cp.cooldown <= 0 : !cp.collected);
      const distSq = (cp.x - px) * (cp.x - px) + (cp.z - pz) * (cp.z - pz);
      const visible = active && distSq < 185 * 185;
      cp.group.visible = visible;

      if (!visible) continue;

      cp.iconGroup.rotation.y += dt * 1.8;
      cp.iconGroup.position.y = 1.35 + Math.sin(this.elapsed * 2.8 + i) * 0.18;
      const pulse = 1 + Math.sin(this.elapsed * 3.2 + i) * 0.08;
      cp.ringMesh.scale.set(pulse, pulse, 1);

      const beamMat = cp.beamMesh.material as THREE.MeshBasicMaterial;
      if (beamMat && typeof beamMat.opacity === 'number') {
        beamMat.opacity = 0.13 + this.nightBlend * 0.12;
      }

      // Auto-collect standard landmark spots when walking/driving close
      if (!this.activeRide && cp.kind === 'spot' && distSq <= collectRadius * collectRadius) {
        this.collectCheckpoint(cp, false);
      }
    }
  }

  private collectCheckpoint(cp: WorldBuildResult['checkpoints'][number], isTongOrder: boolean): void {
    if (cp.kind === 'chaa') {
      cp.cooldown = cp.maxCooldown;
      this.sipAnimTimer = 1.6;
      this.chaaBoostTimer = 15;
      const flavor = CHAA_FLAVORS[this.flavorIndex % CHAA_FLAVORS.length];
      this.flavorIndex++;
      this.taka += cp.taka;
      this.chaaPoints += cp.chaa;
      this.audio.playChaaSip();
      triggerHaptic([20, 35, 22]);
      this.spawnBurst(cp.x, cp.baseY + 1.1, cp.z, 0xffad42, 14);
      this.emitToast(
        isTongOrder ? `${flavor}` : 'Mamar Tong Chaa',
        `+৳${cp.taka} · +${cp.chaa} Chaa · Speed Boost 15s`,
        'amber'
      );
      this.emitHudSnapshot();
      return;
    }

    cp.collected = true;
    this.streak++;
    this.streakTimer = 28;
    const bonus = this.streak > 1 ? Math.min(50, (this.streak - 1) * 10) : 0;
    this.taka += cp.taka + bonus;
    this.chaaPoints += cp.chaa;

    this.audio.playCollect(this.streak);
    triggerHaptic([16, 26, 18]);
    this.spawnBurst(cp.x, cp.baseY + 1.3, cp.z, 0xffd24c, 16);

    const remaining = this.world.checkpoints.filter((c) => c.kind === 'spot' && !c.collected).length;
    if (remaining === 0) {
      // Completed the entire Narayanganj District tour! Celebrate & reset for next wave
      this.wave++;
      this.taka += 500;
      this.chaaPoints += 150;
      for (const c of this.world.checkpoints) {
        if (c.kind === 'spot') c.collected = false;
      }
      this.emitToast(
        `District Tour Complete!`,
        `+৳500 Bonus · Wave ${this.wave} landmarks refreshed`,
        'emerald'
      );
    } else {
      const streakText = bonus > 0 ? ` (+৳${bonus} streak)` : '';
      this.emitToast(
        cp.name,
        `+৳${cp.taka}${streakText} · +${cp.chaa} Chaa`,
        'gold'
      );
    }

    this.emitHudSnapshot();
  }

  private applyLightingBlend(n: number): void {
    this.sky.uniforms.uNight.value = n;
    this.sky.uniforms.uRain.value = this.rainBlend;

    _tmpColorA.copy(_sunsetFog).lerp(_nightFog, n);
    if (this.rainBlend > 0.01) {
      _tmpColorB.copy(_rainFog).lerp(_rainNightFog, n);
      _tmpColorA.lerp(_tmpColorB, this.rainBlend * 0.76);
    }
    this.fog.color.copy(_tmpColorA);
    this.fog.density = THREE.MathUtils.lerp(0.0035, 0.0044, n) + this.rainBlend * 0.0028;
    (this.scene.background as THREE.Color).copy(_tmpColorA);

    for (let i = 0; i < this.world.riverUniforms.length; i++) {
      const ru = this.world.riverUniforms[i];
      ru.uNight.value = n;
      ru.uRain.value = this.rainBlend;
      ru.uFogColor.value.copy(this.fog.color);
      ru.uFogDensity.value = this.fog.density;
    }

    this.keyLight.color.copy(_sunsetKey).lerp(_nightKey, n);
    this.keyLight.intensity = THREE.MathUtils.lerp(2.55, 0.95, n) * (1 - this.rainBlend * 0.45);

    this.hemiLight.color.copy(_sunsetHemiSky).lerp(_nightHemiSky, n);
    this.hemiLight.groundColor.copy(_sunsetHemiGround).lerp(_nightHemiGround, n);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.78, 0.45, n) * (1 - this.rainBlend * 0.18);

    this.rimLight.color.copy(_sunsetRim).lerp(_nightRim, n);
    this.rimLight.intensity = THREE.MathUtils.lerp(0.52, 0.34, n);

    this.scene.environmentIntensity = THREE.MathUtils.lerp(0.36, 0.15, n) + this.rainBlend * 0.14;
    this.renderer.toneMappingExposure = THREE.MathUtils.lerp(1.04, 0.98, n);

    // Building lit windows
    for (const mat of this.world.refs.nightEmissiveWindows) {
      mat.emissiveIntensity = THREE.MathUtils.lerp(0.08, 1.35, n);
    }
    // Streetlamp bulbs & additive halos
    for (const mat of this.world.refs.lampBulbMats) {
      mat.emissiveIntensity = THREE.MathUtils.lerp(0.35, 3.0, n);
    }
    for (const sp of this.world.refs.lampGlowSprites) {
      (sp.material as THREE.SpriteMaterial).opacity = THREE.MathUtils.lerp(0.07, 0.62, n);
    }
    // Tong stall warm light & glowing signboards
    if (this.world.refs.tongBulbMat) {
      this.world.refs.tongBulbMat.emissiveIntensity = THREE.MathUtils.lerp(1.3, 3.6, n);
    }
    if (this.world.refs.tongSignMat) {
      this.world.refs.tongSignMat.emissiveIntensity = THREE.MathUtils.lerp(0.35, 1.15, n);
    }
    for (const sm of this.world.refs.shopSignMats) {
      sm.emissiveIntensity = THREE.MathUtils.lerp(0.28, 1.05, n);
    }
    // Landmark emissive accents & stadium floodlight sprites
    for (const em of this.world.emissiveAccentMats) {
      em.emissiveIntensity = THREE.MathUtils.lerp(0.55, 2.2, n);
    }
    for (const fl of this.world.floodlightSprites) {
      (fl.material as THREE.SpriteMaterial).opacity = THREE.MathUtils.lerp(0.18, 0.85, n);
    }

    // Fireflies tint warmer/brighter at night
    _tmpColorB.setHex(0xffd680).lerp(new THREE.Color(0xc8ff7a), n);
    this.fireflyMat.color.copy(_tmpColorB);
    this.fireflyMat.opacity = THREE.MathUtils.lerp(0.32, 0.72, n);
  }

  // =========================================================================
  // PARTICLES
  // =========================================================================

  private spawnDust(x: number, y: number, z: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: this.onGrass ? 0xa3b18a : 0xd6c3ad,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this.dustGeo, mat);
      mesh.position.set(
        x + (Math.random() - 0.5) * 0.45,
        y,
        z + (Math.random() - 0.5) * 0.45
      );
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vx: (Math.random() - 0.5) * 1.2,
        vy: 0.45 + Math.random() * 0.65,
        vz: (Math.random() - 0.5) * 1.2,
        life: 0,
        maxLife: 0.52,
        scaleStart: 0.5,
        scaleEnd: 1.7,
      });
    }
  }

  private spawnBurst(x: number, y: number, z: number, hex: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 2.0 + Math.random() * 2.8;
      const mat = new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this.sparkGeo, mat);
      mesh.position.set(x, y, z);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vx: Math.cos(a) * spd,
        vy: 2.2 + Math.random() * 2.4,
        vz: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.68,
        scaleStart: 1.0,
        scaleEnd: 0.1,
      });
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.scene.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        this.particles.splice(i, 1);
        continue;
      }
      const t = p.life / p.maxLife;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.vy *= 0.96;
      const sc = THREE.MathUtils.lerp(p.scaleStart, p.scaleEnd, t);
      p.mesh.scale.setScalar(sc);
      const mat = p.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - t) * 0.72;
    }
  }

  // =========================================================================
  // CAMERA
  // =========================================================================

  private computeCameraGoals(outTarget: THREE.Vector3, outPos: THREE.Vector3): void {
    const lookH = this.activeRide
      ? 1.75
      : this.driveMode === 'car'
      ? 1.65
      : this.driveMode === 'cng'
      ? 1.6
      : 1.5;
    outTarget.set(this.pos.x, this.pos.y + lookH, this.pos.z);

    const speedPull =
      this.driveMode === 'supercar'
        ? Math.min(3.8, this.speed * 0.075)
        : this.driveMode === 'car'
        ? Math.min(2.6, this.speed * 0.065)
        : this.driveMode === 'armored_boat'
        ? Math.min(3.0, this.speed * 0.08)
        : this.driveMode === 'helicopter'
        ? Math.min(4.0, this.speed * 0.1)
        : this.driveMode === 'cng'
        ? Math.min(1.4, this.speed * 0.06)
        : 0;
    const dist = this.activeRide ? 11.2 : this.camDist + speedPull;
    const horiz = Math.cos(this.camPitch) * dist;
    const extraVert =
      this.driveMode === 'helicopter'
        ? 4.2
        : this.driveMode === 'armored_boat'
        ? 2.4
        : this.driveMode === 'foot'
        ? 0.55
        : 1.15;
    const vert = Math.sin(this.camPitch) * dist + extraVert;

    outPos.set(
      outTarget.x + Math.sin(this.camYaw) * horiz,
      Math.max(this.pos.y + 0.85, outTarget.y + vert),
      outTarget.z + Math.cos(this.camYaw) * horiz
    );
  }

  private updateCamera(dt: number): void {
    if (this.cinCamOverride) {
      this.smoothedCamPos.lerp(this.cinCamOverride.pos, Math.min(1, dt * 3.8));
      this.smoothedCamLook.lerp(this.cinCamOverride.look, Math.min(1, dt * 4.5));
      this.camera.position.copy(this.smoothedCamPos);
      this.camera.lookAt(this.smoothedCamLook);
      return;
    }

    this.camDist = THREE.MathUtils.lerp(this.camDist, this.targetCamDist, Math.min(1, dt * 6));
    this.computeCameraGoals(_camTarget, _camGoal);
    const smoothPos = Math.min(
      1,
      dt * (this.driveMode === 'supercar' ? 12 : this.driveMode === 'car' ? 10 : 8.5)
    );
    const smoothLook = Math.min(1, dt * 13);
    this.smoothedCamPos.lerp(_camGoal, smoothPos);
    this.smoothedCamLook.lerp(_camTarget, smoothLook);

    this.camera.position.copy(this.smoothedCamPos);
    if (this.shakeTimer > 0 && this.shakeIntensity > 0) {
      const amp = this.shakeIntensity * (this.shakeTimer / 0.28);
      this.camera.position.x += (Math.random() - 0.5) * amp;
      this.camera.position.y += (Math.random() - 0.5) * amp;
      this.camera.position.z += (Math.random() - 0.5) * amp;
    }
    this.camera.lookAt(this.smoothedCamLook);
  }

  // =========================================================================
  // INTERACT PROMPTS & HUD SNAPSHOT
  // =========================================================================

  private computeInteractPrompt(): InteractPrompt | null {
    if (this.activeRide) return null;
    const mPrompt = this.missions.getInteractPrompt();
    if (mPrompt) return mPrompt;
    if (this.missions.isActive()) return null;

    // 1. Mamar Tong Dokan Chaa
    const tongCp = this.world.checkpoints.find((c) => c.id === 'tong_main');
    if (tongCp) {
      const d = Math.hypot(this.pos.x - tongCp.x, this.pos.z - tongCp.z);
      if (d <= 5.8) {
        if (tongCp.cooldown > 0) {
          return {
            action: 'tong',
            label: `Fresh Chaa boiling · ${Math.ceil(tongCp.cooldown)}s`,
            disabled: true,
          };
        }
        return {
          action: 'tong',
          label: 'Press E · Order Special Chaa',
        };
      }
    }

    // 2. Shitalakshya River Ferry (Sadar ↔ Bandar Ghat)
    const dFerryW = Math.hypot(
      this.pos.x - this.world.shitalakshyaGhatWest.x,
      this.pos.z - this.world.shitalakshyaGhatWest.z
    );
    const dFerryE = Math.hypot(
      this.pos.x - this.world.shitalakshyaGhatEast.x,
      this.pos.z - this.world.shitalakshyaGhatEast.z
    );
    if (dFerryW <= 12.5) {
      return {
        action: 'ferry_shitalakshya',
        label: 'Press E · Board Ferry to Bandar',
      };
    }
    if (dFerryE <= 12.5) {
      return {
        action: 'ferry_shitalakshya',
        label: 'Press E · Board Ferry to Sadar',
      };
    }

    // 3. Mayadip Island Speedboat (Sonargaon ↔ Mayadip)
    const dBoatW = Math.hypot(
      this.pos.x - this.world.speedboatJettyWest.x,
      this.pos.z - this.world.speedboatJettyWest.z
    );
    const dBoatE = Math.hypot(
      this.pos.x - this.world.speedboatJettyEast.x,
      this.pos.z - this.world.speedboatJettyEast.z
    );
    if (dBoatW <= 13) {
      return {
        action: 'speedboat_mayadip',
        label: 'Press E · Ride Speedboat to Mayadip',
      };
    }
    if (dBoatE <= 13) {
      return {
        action: 'speedboat_mayadip',
        label: 'Press E · Speedboat to Sonargaon',
      };
    }

    // 4. Bishnandi Ferry Ghat (Meghna River Cruise)
    const dBish = Math.hypot(
      this.pos.x - this.world.bishnandiGhat.x,
      this.pos.z - this.world.bishnandiGhat.z
    );
    if (dBish <= 13) {
      return {
        action: 'ferry_bishnandi',
        label: 'Press E · Bishnandi Ferry Cruise',
      };
    }

    // 5. Glowing Repair & Paint Garages (Chashara & Fatullah)
    for (const g of this.world.garages) {
      if (Math.hypot(this.pos.x - g.x, this.pos.z - g.z) <= g.padRadius) {
        return {
          action: g.id,
          label: `Press E · ${g.name} (Repair & Paint)`,
          shortLabel: 'Garage',
        };
      }
    }

    // 6. Legal & Bail Desks (Narayanganj Judge Court & Fatullah Model Thana)
    for (const v of this.world.legalVenues) {
      if (Math.hypot(this.pos.x - v.x, this.pos.z - v.z) <= 8.5) {
        const cases = this.wantedSystem.getActiveCases().length;
        const fee = this.wantedSystem.getTotalBailFee(v.discountPct);
        return {
          action: v.id,
          label:
            cases > 0
              ? `Press E · Clear ${cases} Case (মামলা) · ৳${fee.toLocaleString()}`
              : `Press E · ${v.name} (Bail Desk)`,
          shortLabel: cases > 0 ? 'Bail' : 'Court',
        };
      }
    }

    return null;
  }

  private emitToast(title: string, detail: string, accent: HudToast['accent']): void {
    this.callbacks.onToast({
      id: this.toastId++,
      title,
      detail,
      accent,
    });
  }

  private emitHudSnapshot(): void {
    const spots = this.world.checkpoints.filter((c) => c.kind === 'spot');
    const collectedIds: string[] = [];
    for (const c of spots) {
      if (c.collected) collectedIds.push(c.id);
    }

    // Find nearest uncollected landmark (fallback to nearest landmark overall)
    let nearestLabel = 'Mamar Tong Dokan';
    let nearestDist = Infinity;
    for (const cp of this.world.checkpoints) {
      if (cp.kind === 'spot' && cp.collected) continue;
      if (cp.kind === 'chaa' && cp.cooldown > 0) continue;
      const d = Math.hypot(cp.x - this.pos.x, cp.z - this.pos.z);
      if (d < nearestDist) {
        nearestDist = d;
        nearestLabel = cp.name;
      }
    }
    if (!Number.isFinite(nearestDist)) {
      nearestDist = Math.round(this.pos.distanceTo(this.world.tongPosition));
    }

    const vKey = this.getActiveLandVehicleKey();
    const vHp = Math.round(this.vehicleHealthByMode[vKey]);
    const vehicleSmokeState: 'none' | 'white' | 'dark' =
      vHp < 20 ? 'dark' : vHp < 50 ? 'white' : 'none';

    this.callbacks.onHudUpdate({
      taka: this.taka,
      respect: this.respect,
      chaaPoints: this.chaaPoints,
      spotsFound: collectedIds.length,
      totalSpots: spots.length,
      wave: this.wave,
      chaaBoostLeft: this.chaaBoostTimer,
      lightingMode: this.lightingMode,
      weather: this.weather,
      audioEnabled: this.audio.isEnabled(),
      driveMode: this.driveMode,
      speedKmh: Math.round(this.speed * 3.6),
      altitudeM: Math.max(0, Math.round(this.pos.y)),
      vehicleHealth: vHp,
      vehiclePaintHex: this.vehiclePaintByMode[vKey],
      vehicleSmokeState,
      currentUpazila: this.currentUpazila,
      currentUpazilaName: UPAZILA_NAME_MAP[this.currentUpazila],
      nearestLabel,
      nearestDistance: Math.round(nearestDist),
      interactPrompt: this.computeInteractPrompt(),
      isRidingBoat: this.activeRide !== null,
      playerX: this.pos.x,
      playerZ: this.pos.z,
      playerYaw: this.facingYaw,
      collectedIds,
      completedMissions: this.missions.getCompletedIds(),
      activeMission: this.missions.buildHud(),
      missionBanner: this.missions.getBanner(),
      wanted: this.wantedSystem.buildSnapshot(),
      activeCases: [...this.wantedSystem.getActiveCases()],
      totalBailFee: this.wantedSystem.getTotalBailFee(0),
      bustedBanner: this.wantedSystem.getBustedBanner(),
      activeChunks: this.activeChunks,
      totalChunks: this.totalChunks,
      webglLost: this.webglLost,
    });
  }

  // =========================================================================
  // PLAYER-CENTERED RADAR MINI-MAP (180m LOCAL WINDOW)
  // =========================================================================

  private renderMinimap(): void {
    const canvas = this.minimapCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const halfW = w * 0.5;
    const halfH = h * 0.5;
    // Zoom out slightly when driving fast on highway
    const windowMeters =
      this.driveMode === 'helicopter'
        ? 340
        : this.driveMode === 'supercar'
        ? 275
        : this.driveMode === 'armored_boat'
        ? 250
        : this.driveMode === 'car'
        ? 230
        : this.driveMode === 'cng'
        ? 195
        : 165;
    const scale = w / windowMeters;
    const px = this.pos.x;
    const pz = this.pos.z;

    const toX = (wx: number) => halfW + (wx - px) * scale;
    const toY = (wz: number) => halfH + (wz - pz) * scale;

    // Land background
    ctx.fillStyle = this.nightBlend > 0.5 ? '#161b22' : '#26241f';
    ctx.fillRect(0, 0, w, h);

    // Subtle rivers (Shitalakshya & Meghna)
    ctx.fillStyle = this.nightBlend > 0.5 ? '#0e3648' : '#145369';
    for (const r of this.world.rivers) {
      const rx = toX(r.minX);
      const ry = toY(r.minZ);
      const rw = (r.maxX - r.minX) * scale;
      const rh = (r.maxZ - r.minZ) * scale;
      if (rx + rw < 0 || rx > w || ry + rh < 0 || ry > h) continue;
      ctx.fillRect(rx, ry, rw, rh);
    }

    // Mayadip Island on radar
    const isl = this.world.islandCenter;
    const ix = toX(isl.x);
    const iy = toY(isl.z);
    const ir = isl.radius * scale;
    if (ix + ir >= 0 && ix - ir <= w && iy + ir >= 0 && iy - ir <= h) {
      ctx.fillStyle = '#c2a679';
      ctx.beginPath();
      ctx.arc(ix, iy, ir, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2d6a4f';
      ctx.beginPath();
      ctx.arc(ix, iy, ir * 0.78, 0, Math.PI * 2);
      ctx.fill();
    }

    // Parks & green fields
    for (let i = 0; i < this.world.minimapParks.length; i++) {
      const p = this.world.minimapParks[i];
      const rx = toX(p.x - p.w * 0.5);
      const ry = toY(p.z - p.d * 0.5);
      const rw = p.w * scale;
      const rd = p.d * scale;
      if (rx + rw < 0 || rx > w || ry + rd < 0 || ry > h) continue;
      ctx.fillStyle = p.color;
      ctx.fillRect(rx, ry, rw, rd);
    }

    // Highways & roads
    for (let i = 0; i < this.world.minimapRoads.length; i++) {
      const r = this.world.minimapRoads[i];
      const rx = toX(r.x - r.w * 0.5);
      const ry = toY(r.z - r.d * 0.5);
      const rw = Math.max(1.5, r.w * scale);
      const rd = Math.max(1.5, r.d * scale);
      if (rx + rw < 0 || rx > w || ry + rd < 0 || ry > h) continue;
      ctx.fillStyle = r.color;
      ctx.fillRect(rx, ry, rw, rd);
    }

    // Arched Shitalakshya Bridges (crimson highlight)
    ctx.fillStyle = '#d94848';
    for (const b of this.world.bridges) {
      const rx = toX(b.xStart);
      const ry = toY(b.zCenter - b.halfWidth);
      const rw = (b.xEnd - b.xStart) * scale;
      const rd = Math.max(3, b.halfWidth * 2 * scale);
      if (rx + rw < 0 || rx > w || ry + rd < 0 || ry > h) continue;
      ctx.fillRect(rx, ry, rw, rd);
    }

    // Buildings
    for (let i = 0; i < this.world.minimapBuildings.length; i++) {
      const b = this.world.minimapBuildings[i];
      const rx = toX(b.x - b.w * 0.5);
      const ry = toY(b.z - b.d * 0.5);
      const rw = Math.max(1.5, b.w * scale);
      const rd = Math.max(1.5, b.d * scale);
      if (rx + rw < 0 || rx > w || ry + rd < 0 || ry > h) continue;
      ctx.fillStyle = b.color;
      ctx.fillRect(rx, ry, rw, rd);
    }

    // Live ferries (cyan bars)
    ctx.fillStyle = '#38bdf8';
    for (const f of this.world.ferries) {
      const fx = toX(f.group.position.x);
      const fy = toY(f.group.position.z);
      if (fx < -6 || fx > w + 6 || fy < -6 || fy > h + 6) continue;
      ctx.fillRect(fx - 3.5, fy - 2, 7, 4);
    }

    // Nearby traffic dots
    for (let i = 0; i < this.world.vehicles.length; i++) {
      const v = this.world.vehicles[i];
      const vx = toX(v.group.position.x);
      const vy = toY(v.group.position.z);
      if (vx < 0 || vx > w || vy < 0 || vy > h) continue;
      ctx.fillStyle = v.kind === 'cng' ? '#22c55e' : v.kind === 'car' ? '#f87171' : '#f472b6';
      ctx.fillRect(vx - 1.5, vy - 1.5, 3, 3);
    }

    // Zoom radar slightly wider for high-speed supercar / helicopter / mission awareness
    const missionActive = this.missions.isActive();

    // Free-roam landmark pins (dimmed/hidden during focused missions)
    if (!missionActive) {
      for (let i = 0; i < this.world.checkpoints.length; i++) {
        const cp = this.world.checkpoints[i];
        if (cp.kind === 'spot' && cp.collected) continue;
        const cx = toX(cp.x);
        const cy = toY(cp.z);
        const inView = cx >= 4 && cx <= w - 4 && cy >= 4 && cy <= h - 4;
        if (inView) {
          ctx.fillStyle = cp.kind === 'chaa' ? '#ff9f2e' : UPAZILA_COLOR_MAP[cp.upazila] || '#ffd24c';
          ctx.beginPath();
          ctx.arc(cx, cy, cp.kind === 'chaa' ? 3.5 : 3.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#fff8e7';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    // Dynamic AAA Mission Objectives, Guards, Enemies, Rivals & Edge-Clamped Target Arrow!
    const mBlips = this.missions.getBlips();
    for (let i = 0; i < mBlips.length; i++) {
      const b = mBlips[i];
      const bx = toX(b.x);
      const by = toY(b.z);
      const inView = bx >= 6 && bx <= w - 6 && by >= 6 && by <= h - 6;

      if (inView) {
        if (b.kind === 'guard' && typeof b.yaw === 'number') {
          const gAng = Math.atan2(Math.cos(b.yaw), Math.sin(b.yaw));
          ctx.fillStyle = 'rgba(245, 158, 11, 0.34)';
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.arc(bx, by, 10, gAng - 0.45, gAng + 0.45);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = b.color;
        ctx.beginPath();
        const r = b.kind === 'objective' || b.kind === 'gate' ? 4.4 : b.kind === 'ally' ? 4.2 : 3.2;
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fill();
        if (b.isPrimary || b.kind === 'ally') {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      } else if (b.isPrimary) {
        // Clamp crisp directional pointer along radar edge so objective is NEVER lost!
        const ang = Math.atan2(by - halfH, bx - halfW);
        const edgeR = halfW - 7;
        const ex = halfW + Math.cos(ang) * edgeR;
        const ey = halfH + Math.sin(ang) * edgeR;
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(ang);
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.moveTo(5, 0);
        ctx.lineTo(-3.5, -3.5);
        ctx.lineTo(-3.5, 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#14110f';
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Glowing Repair & Paint Garage icons (cyan wrench dots)
    for (const g of this.world.garages) {
      const gx = toX(g.x);
      const gy = toY(g.z);
      if (gx >= 3 && gx <= w - 3 && gy >= 3 && gy <= h - 3) {
        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(gx - 3.5, gy - 3.5, 7, 7);
        ctx.strokeStyle = '#ecfeff';
        ctx.lineWidth = 1;
        ctx.strokeRect(gx - 3.5, gy - 3.5, 7, 7);
      }
    }

    // Legal Bail Desks (Judge Court & Fatullah Thana — golden diamonds pulsing if active মামলা!)
    const hasCases = this.wantedSystem.getActiveCases().length > 0;
    for (const lv of this.world.legalVenues) {
      const lx = toX(lv.x);
      const ly = toY(lv.z);
      if (lx >= 4 && lx <= w - 4 && ly >= 4 && ly <= h - 4) {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = hasCases && Math.sin(this.elapsed * 8) > 0 ? '#fde047' : '#d97706';
        ctx.fillRect(-3.2, -3.2, 6.4, 6.4);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.9;
        ctx.strokeRect(-3.2, -3.2, 6.4, 6.4);
        ctx.restore();
      }
    }

    // GTA-Style Flashing Red / Blue Wanted Search Zone + Police / RAB-11 / BGB Unit Blips!
    const wSnap = this.wantedSystem.buildSnapshot();
    if (wSnap.stars > 0) {
      const redPhase = Math.sin(this.elapsed * 10) > 0;
      const sx = toX(wSnap.searchCenterX);
      const sy = toY(wSnap.searchCenterZ);
      const sr = wSnap.searchRadius * scale;

      ctx.save();
      ctx.fillStyle = redPhase ? 'rgba(239, 68, 68, 0.22)' : 'rgba(59, 130, 246, 0.22)';
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();

      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = redPhase ? 'rgba(248, 113, 113, 0.9)' : 'rgba(96, 165, 250, 0.9)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();

      // Roadblock red X markers
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 1.6;
      for (const rb of this.wantedSystem.getRoadblockBlips()) {
        const rx = toX(rb.x);
        const ry = toY(rb.z);
        if (rx < -4 || rx > w + 4 || ry < -4 || ry > h + 4) continue;
        ctx.beginPath();
        ctx.moveTo(rx - 3.5, ry - 3.5);
        ctx.lineTo(rx + 3.5, ry + 3.5);
        ctx.moveTo(rx + 3.5, ry - 3.5);
        ctx.lineTo(rx - 3.5, ry + 3.5);
        ctx.stroke();
      }

      // Flashing Police / RAB / BGB pursuit unit dots
      const uBlips = this.wantedSystem.getUnitBlips();
      for (let i = 0; i < uBlips.length; i++) {
        const u = uBlips[i];
        const ux = toX(u.x);
        const uy = toY(u.z);
        if (ux < 2 || ux > w - 2 || uy < 2 || uy > h - 2) continue;
        const alt = (redPhase && i % 2 === 0) || (!redPhase && i % 2 === 1);
        ctx.fillStyle =
          u.tier === 'bgb'
            ? alt
              ? '#ef4444'
              : '#fde047'
            : alt
            ? '#ef4444'
            : '#3b82f6';
        ctx.beginPath();
        ctx.arc(ux, uy, u.tier === 'bgb' ? 4.1 : 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = u.tier === 'rab' ? '#f59e0b' : '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // Camera view cone centered on player
    const lookAngle = Math.atan2(-Math.cos(this.camYaw), -Math.sin(this.camYaw));
    ctx.fillStyle = 'rgba(255, 240, 200, 0.14)';
    ctx.beginPath();
    ctx.moveTo(halfW, halfH);
    ctx.arc(halfW, halfH, 26, lookAngle - 0.45, lookAngle + 0.45);
    ctx.closePath();
    ctx.fill();

    // Player heading arrow (local +Z world forward = (sin(yaw), cos(yaw)))
    const headAngle = Math.atan2(Math.cos(this.facingYaw), Math.sin(this.facingYaw));
    ctx.save();
    ctx.translate(halfW, halfH);
    ctx.rotate(headAngle);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(5.8, 0);
    ctx.lineTo(-3.6, -3.5);
    ctx.lineTo(-2.0, 0);
    ctx.lineTo(-3.6, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#14110f';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();
  }

  // =========================================================================
  // DISPOSAL
  // =========================================================================

  dispose(): void {
    this.running = false;
    if (this.frameId) cancelAnimationFrame(this.frameId);
    if (this.syncTimerId) window.clearTimeout(this.syncTimerId);

    window.removeEventListener('resize', this.boundResize);
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    window.removeEventListener('blur', this.boundBlur);
    window.removeEventListener('pointermove', this.boundPointerMove);
    window.removeEventListener('pointerup', this.boundPointerUp);
    window.removeEventListener('pointercancel', this.boundPointerUp);

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.boundPointerDown);
    dom.removeEventListener('wheel', this.boundWheel);
    dom.removeEventListener('webglcontextlost', this.boundContextLost);
    dom.removeEventListener('webglcontextrestored', this.boundContextRestored);

    this.missions.dispose();
    this.npcSystem.dispose();
    this.wantedSystem.dispose();
    this.audio.dispose();

    for (const p of this.particles) {
      this.scene.remove(p.mesh);
      (p.mesh.material as THREE.Material).dispose();
    }
    this.particles = [];
    this.dustGeo.dispose();
    this.steamGeo.dispose();
    this.sparkGeo.dispose();
    this.wakeGeo.dispose();

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          for (const mat of m.material) mat.dispose();
        } else {
          m.material?.dispose();
        }
      } else if ((obj as THREE.Sprite).isSprite) {
        (obj as THREE.Sprite).material?.dispose();
      } else if ((obj as THREE.Line).isLine) {
        const l = obj as THREE.Line;
        l.geometry?.dispose();
        (l.material as THREE.Material)?.dispose();
      } else if ((obj as THREE.Points).isPoints) {
        const pts = obj as THREE.Points;
        pts.geometry?.dispose();
        (pts.material as THREE.Material)?.dispose();
      }
    });

    this.texLib.disposeAll();
    this.envTex.dispose();
    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
