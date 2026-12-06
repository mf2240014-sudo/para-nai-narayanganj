import * as THREE from 'three';

export interface SignboardSpec {
  bn: string;
  en: string;
  sub: string;
  bg: string;
  border: string;
  text: string;
  accent: string;
}

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

/**
 * High-resolution procedural Canvas PBR texture generator for authentic,
 * weathered Bangladeshi urban & riverine surfaces (Narayanganj aesthetic).
 * Zero external image dependencies. Color maps use SRGBColorSpace;
 * bump/roughness data maps remain in linear NoColorSpace.
 */
export class ProceduralTextureLibrary {
  private textures: THREE.Texture[] = [];
  private maxAniso: number;
  private isCompact: boolean;

  constructor(maxAnisotropy: number, isCompact = false) {
    this.maxAniso = Math.max(1, Math.min(maxAnisotropy, 16));
    this.isCompact = isCompact;
  }

  private dim(base: number): number {
    return this.isCompact ? Math.max(128, base >> 1) : base;
  }

  private register(
    canvas: HTMLCanvasElement,
    repeatX = 1,
    repeatY = 1,
    isColor = true,
    alwaysRepeat = false
  ): THREE.CanvasTexture {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = alwaysRepeat || repeatX !== 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.wrapT = alwaysRepeat || repeatY !== 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    if (repeatX !== 1 || repeatY !== 1) {
      tex.repeat.set(repeatX, repeatY);
    }
    tex.anisotropy = this.maxAniso;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    this.textures.push(tex);
    return tex;
  }

  private makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    return [canvas, ctx];
  }

  private seededRandom(seed: number): () => number {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  private drawOrganicBlobs(
    ctx: CanvasRenderingContext2D,
    size: number,
    rand: () => number,
    count: number,
    colorRgba: (alpha: number) => string,
    minR: number,
    maxR: number,
    alphaMin: number,
    alphaMax: number
  ): void {
    for (let i = 0; i < count; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = minR + rand() * (maxR - minR);
      const a = alphaMin + rand() * (alphaMax - alphaMin);
      const g = ctx.createRadialGradient(x, y, r * 0.08, x, y, r);
      g.addColorStop(0, colorRgba(a));
      g.addColorStop(0.6, colorRgba(a * 0.45));
      g.addColorStop(1, colorRgba(0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawCracks(
    ctx: CanvasRenderingContext2D,
    size: number,
    rand: () => number,
    count: number,
    strokeStyle: string,
    width: number,
    steps = 10
  ): void {
    ctx.strokeStyle = strokeStyle;
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      let x = rand() * size;
      let y = rand() * size;
      let ang = rand() * Math.PI * 2;
      ctx.lineWidth = width * (0.6 + rand() * 0.8);
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < steps; s++) {
        ang += (rand() - 0.5) * 0.95;
        const len = (size / 26) * (0.45 + rand() * 0.95);
        x += Math.cos(ang) * len;
        y += Math.sin(ang) * len;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  // -------------------------------------------------------------------------
  // 1. ROUGH WEATHERED ASPHALT & FADED HIGHWAY TEXTURES (+ BUMP)
  // -------------------------------------------------------------------------
  createAsphaltTexture(repeatX = 1, repeatY = 1): THREE.CanvasTexture {
    const s = this.dim(512);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(101);
    ctx.fillStyle = '#2d2f31';
    ctx.fillRect(0, 0, s, s);

    // Subtle patched bitumen repairs & dark oil/damp patches
    this.drawOrganicBlobs(ctx, s, rand, 24, (a) => `rgba(22, 22, 24, ${a})`, s * 0.06, s * 0.22, 0.14, 0.34);
    this.drawOrganicBlobs(ctx, s, rand, 18, (a) => `rgba(116, 102, 82, ${a})`, s * 0.05, s * 0.18, 0.08, 0.22);

    // Occasional rectangular road patch (classic Narayanganj repair!)
    for (let p = 0; p < 3; p++) {
      const pw = s * (0.14 + rand() * 0.18);
      const ph = s * (0.1 + rand() * 0.16);
      const px = rand() * (s - pw);
      const py = rand() * (s - ph);
      ctx.fillStyle = 'rgba(34, 35, 38, 0.52)';
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = 'rgba(15, 15, 16, 0.65)';
      ctx.lineWidth = 2;
      ctx.strokeRect(px, py, pw, ph);
    }

    // Fine crushed-stone bitumen aggregate
    const speckCount = Math.floor(s * s * 0.095);
    for (let i = 0; i < speckCount; i++) {
      const v = 24 + Math.floor(rand() * 54);
      const warm = rand() > 0.72 ? 5 : 0;
      ctx.fillStyle = `rgb(${v + warm},${v + Math.floor(warm * 0.6)},${v + 1})`;
      const sz = rand() > 0.82 ? 2 : 1;
      ctx.fillRect(rand() * s, rand() * s, sz, sz);
    }

    // Tar-sealed cracks
    this.drawCracks(ctx, s, rand, 7, 'rgba(12, 12, 13, 0.72)', 1.5, 11);
    this.drawCracks(ctx, s, rand, 5, 'rgba(128, 112, 92, 0.24)', 0.9, 8);

    // Baked subtle warm sunlit center sheen & soft edge AO so roads pop without dynamic shadows
    const baked = ctx.createRadialGradient(s * 0.5, s * 0.5, s * 0.08, s * 0.5, s * 0.5, s * 0.65);
    baked.addColorStop(0, 'rgba(255, 224, 185, 0.07)');
    baked.addColorStop(0.7, 'rgba(0, 0, 0, 0)');
    baked.addColorStop(1, 'rgba(8, 8, 10, 0.2)');
    ctx.fillStyle = baked;
    ctx.fillRect(0, 0, s, s);

    return this.register(c, repeatX, repeatY, true, true);
  }

  createAsphaltBumpTexture(repeatX = 1, repeatY = 1): THREE.CanvasTexture {
    const s = this.dim(256);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(109);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < s * s * 0.14; i++) {
      const v = 86 + Math.floor(rand() * 98);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rand() * s, rand() * s, rand() > 0.8 ? 2 : 1, 1);
    }
    this.drawCracks(ctx, s, rand, 6, 'rgba(20, 20, 20, 0.85)', 1.4, 9);
    return this.register(c, repeatX, repeatY, false, true);
  }

  createHighwayTexture(repeatX = 1, repeatY = 16, lanes: 2 | 4 | 6 = 2): THREE.CanvasTexture {
    const s = this.dim(512);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(lanes === 6 ? 123 : lanes === 4 ? 119 : 115);

    ctx.fillStyle = '#2d2f32';
    ctx.fillRect(0, 0, s, s);

    // Subtle longitudinal dark tire-wear tracks (realistic busy BD highway!)
    const trackCols =
      lanes === 6
        ? [0.12, 0.21, 0.28, 0.36, 0.42, 0.58, 0.64, 0.72, 0.79, 0.88]
        : lanes === 4
        ? [0.16, 0.28, 0.37, 0.63, 0.72, 0.84]
        : [0.24, 0.36, 0.64, 0.76];
    for (const tc of trackCols) {
      const tx = tc * s;
      const g = ctx.createLinearGradient(tx - s * 0.05, 0, tx + s * 0.05, 0);
      g.addColorStop(0, 'rgba(16,16,18,0)');
      g.addColorStop(0.5, 'rgba(16,16,18,0.34)');
      g.addColorStop(1, 'rgba(16,16,18,0)');
      ctx.fillStyle = g;
      ctx.fillRect(tx - s * 0.05, 0, s * 0.1, s);
    }

    // Dusty ochre-brown brick sand accumulating along both road edges
    const leftDust = ctx.createLinearGradient(0, 0, s * 0.14, 0);
    leftDust.addColorStop(0, 'rgba(134, 114, 88, 0.62)');
    leftDust.addColorStop(0.45, 'rgba(122, 105, 82, 0.25)');
    leftDust.addColorStop(1, 'rgba(122, 105, 82, 0)');
    ctx.fillStyle = leftDust;
    ctx.fillRect(0, 0, s * 0.14, s);

    const rightDust = ctx.createLinearGradient(s, 0, s * 0.86, 0);
    rightDust.addColorStop(0, 'rgba(134, 114, 88, 0.62)');
    rightDust.addColorStop(0.45, 'rgba(122, 105, 82, 0.25)');
    rightDust.addColorStop(1, 'rgba(122, 105, 82, 0)');
    ctx.fillStyle = rightDust;
    ctx.fillRect(s * 0.86, 0, s * 0.14, s);

    // Weathered blotches & coarse stone aggregate
    this.drawOrganicBlobs(ctx, s, rand, 18, (a) => `rgba(88, 78, 66, ${a})`, s * 0.04, s * 0.14, 0.06, 0.18);
    const specks = Math.floor(s * s * 0.075);
    for (let i = 0; i < specks; i++) {
      const v = 25 + Math.floor(rand() * 52);
      ctx.fillStyle = `rgb(${v},${v},${v + 2})`;
      ctx.fillRect(rand() * s, rand() * s, rand() > 0.78 ? 2 : 1, rand() > 0.85 ? 2 : 1);
    }

    // Helper for faded, chipped, tire-scuffed lane paint
    const drawWornStripe = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.save();
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(x, y, w, h);
      // Chipped/scuffed holes punched across the paint
      ctx.fillStyle = '#2f3134';
      const chips = Math.max(12, Math.floor((w * h) / 14));
      for (let i = 0; i < chips; i++) {
        ctx.globalAlpha = 0.25 + rand() * 0.6;
        ctx.fillRect(x + rand() * w, y + rand() * h, 1 + rand() * Math.max(2, w * 0.45), 1 + rand() * 4);
      }
      ctx.restore();
    };

    const shoulderW = Math.max(3, s * 0.018);
    drawWornStripe(s * 0.045, 0, shoulderW, s, '#d1c7b0');
    drawWornStripe(s * 0.955 - shoulderW, 0, shoulderW, s, '#d1c7b0');

    if (lanes === 6) {
      const yw = Math.max(3, s * 0.015);
      // Wide bold double-yellow median stripe for 6-lane national highway
      drawWornStripe(s * 0.474, 0, yw, s, '#d9a922');
      drawWornStripe(s * 0.511, 0, yw, s, '#d9a922');
      const dashStep = s * 0.25;
      const dashLen = s * 0.13;
      for (let y = s * 0.05; y < s; y += dashStep) {
        drawWornStripe(s * 0.188, y, yw * 0.82, dashLen, '#e2d9c5');
        drawWornStripe(s * 0.332, y, yw * 0.82, dashLen, '#e2d9c5');
        drawWornStripe(s * 0.654, y, yw * 0.82, dashLen, '#e2d9c5');
        drawWornStripe(s * 0.798, y, yw * 0.82, dashLen, '#e2d9c5');
      }
    } else if (lanes === 4) {
      const yw = Math.max(3, s * 0.017);
      drawWornStripe(s * 0.476, 0, yw, s, '#c89a24');
      drawWornStripe(s * 0.508, 0, yw, s, '#c89a24');
      const dashStep = s * 0.25;
      const dashLen = s * 0.125;
      for (let y = s * 0.05; y < s; y += dashStep) {
        drawWornStripe(s * 0.248, y, yw * 0.85, dashLen, '#d4cab6');
        drawWornStripe(s * 0.738, y, yw * 0.85, dashLen, '#d4cab6');
      }
    } else {
      const cw = Math.max(4, s * 0.02);
      const dashStep = s * 0.25;
      const dashLen = s * 0.13;
      for (let y = s * 0.05; y < s; y += dashStep) {
        drawWornStripe(s * 0.49, y, cw, dashLen, '#d8ceb8');
      }
    }

    // Subtle tar cracks running over the faded paint too
    this.drawCracks(ctx, s, rand, 6, 'rgba(14, 14, 15, 0.72)', 1.5, 10);

    // Baked curb contact-shadow AO along both shoulders + sunlit road crown sheen
    const crown = ctx.createLinearGradient(0, 0, s, 0);
    crown.addColorStop(0, 'rgba(10, 9, 8, 0.42)');
    crown.addColorStop(0.08, 'rgba(10, 9, 8, 0.08)');
    crown.addColorStop(0.5, 'rgba(255, 224, 186, 0.08)');
    crown.addColorStop(0.92, 'rgba(10, 9, 8, 0.08)');
    crown.addColorStop(1, 'rgba(10, 9, 8, 0.42)');
    ctx.fillStyle = crown;
    ctx.fillRect(0, 0, s, s);

    return this.register(c, repeatX, repeatY, true, true);
  }

  // -------------------------------------------------------------------------
  // 2. DUSTY SIDEWALKS / INTERLOCKING CONCRETE SLABS (+ BUMP)
  // -------------------------------------------------------------------------
  createFootpathTexture(repeatX = 4, repeatY = 4): THREE.CanvasTexture {
    const s = this.dim(512);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(202);
    ctx.fillStyle = '#62594d';
    ctx.fillRect(0, 0, s, s);

    const grid = 4;
    const tile = s / grid;
    for (let row = 0; row < grid; row++) {
      for (let col = 0; col < grid; col++) {
        const shade = Math.floor((rand() - 0.5) * 26);
        const warm = Math.floor((rand() - 0.35) * 14);
        const r = 138 + shade + warm;
        const g = 130 + shade + Math.floor(warm * 0.5);
        const b = 116 + shade;
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(col * tile + 3, row * tile + 3, tile - 6, tile - 6);

        // Chipped edge bevel highlight / shadow
        ctx.fillStyle = 'rgba(225, 214, 195, 0.18)';
        ctx.fillRect(col * tile + 3, row * tile + 3, tile - 6, 3);
        ctx.fillStyle = 'rgba(38, 34, 28, 0.25)';
        ctx.fillRect(col * tile + 3, (row + 1) * tile - 6, tile - 6, 3);

        // Occasional cracked slab
        if (rand() < 0.32) {
          ctx.strokeStyle = 'rgba(42, 37, 30, 0.52)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(col * tile + rand() * tile * 0.4, row * tile + 3);
          ctx.lineTo(col * tile + tile * (0.4 + rand() * 0.2), row * tile + tile * 0.52);
          ctx.lineTo(col * tile + tile * (0.55 + rand() * 0.4), (row + 1) * tile - 3);
          ctx.stroke();
        }
      }
    }

    // Damp algae in slab seams & reddish-brown street dust drifts
    this.drawOrganicBlobs(ctx, s, rand, 18, (a) => `rgba(54, 62, 42, ${a})`, s * 0.03, s * 0.12, 0.08, 0.26);
    this.drawOrganicBlobs(ctx, s, rand, 16, (a) => `rgba(148, 114, 82, ${a})`, s * 0.04, s * 0.14, 0.07, 0.2);

    // Fine sandy surface grit
    for (let i = 0; i < s * s * 0.06; i++) {
      const v = 76 + Math.floor(rand() * 96);
      ctx.fillStyle = `rgba(${v + 8},${v + 2},${v - 8},0.34)`;
      ctx.fillRect(rand() * s, rand() * s, 2, 1);
    }

    return this.register(c, repeatX, repeatY, true, true);
  }

  createFootpathBumpTexture(repeatX = 4, repeatY = 4): THREE.CanvasTexture {
    const s = this.dim(256);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(209);
    ctx.fillStyle = '#303030';
    ctx.fillRect(0, 0, s, s);
    const tile = s / 4;
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 4; col++) {
        const v = 165 + Math.floor((rand() - 0.5) * 32);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(col * tile + 2, r * tile + 2, tile - 4, tile - 4);
      }
    }
    for (let i = 0; i < s * s * 0.08; i++) {
      const v = 90 + Math.floor(rand() * 110);
      ctx.fillStyle = `rgba(${v},${v},${v},0.4)`;
      ctx.fillRect(rand() * s, rand() * s, 2, 1);
    }
    return this.register(c, repeatX, repeatY, false, true);
  }

  // -------------------------------------------------------------------------
  // 3. WEATHERED RED BANGLADESHI BRICKS (+ BUMP)
  // -------------------------------------------------------------------------
  createBrickTexture(tintHex = '#8f3f2c', seed = 404, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
    const s = this.dim(512);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(seed);
    const base = new THREE.Color(tintHex);
    const br = Math.floor(base.r * 255);
    const bg = Math.floor(base.g * 255);
    const bb = Math.floor(base.b * 255);

    // Aged sandy-grey mortar bed
    ctx.fillStyle = '#6c6358';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < s * 10; i++) {
      const mv = 76 + Math.floor(rand() * 44);
      ctx.fillStyle = `rgba(${mv},${mv - 5},${mv - 12},0.45)`;
      ctx.fillRect(rand() * s, rand() * s, 2, 2);
    }

    const rows = 20;
    const cols = 8;
    const bh = s / rows;
    const bw = s / cols;
    const mortar = Math.max(1.8, s * 0.006);

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (bw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const bx = col * bw + offset + mortar;
        const by = r * bh + mortar;
        const w = bw - mortar * 2;
        const h = bh - mortar * 2;

        // Kiln-fired color variation (warm orange-red, deep terracotta, burnt clinker!)
        const kilnRoll = rand();
        let dr = Math.floor((rand() - 0.5) * 44);
        let dg = Math.floor(dr * 0.62 + (rand() - 0.5) * 14);
        let db = Math.floor(dr * 0.45 + (rand() - 0.5) * 10);
        if (kilnRoll < 0.14) {
          // Over-fired dark purplish-charcoal jhama brick (very common in BD!)
          dr -= 44;
          dg -= 38;
          db -= 26;
        } else if (kilnRoll > 0.88) {
          // Pale dusty under-fired ochre brick
          dr += 28;
          dg += 26;
          db += 14;
        }

        const cr = Math.max(36, Math.min(205, br + dr));
        const cg = Math.max(28, Math.min(165, bg + dg));
        const cb = Math.max(22, Math.min(138, bb + db));
        ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
        ctx.fillRect(bx, by, w, h);

        // Internal kiln shading & subtle upper lip highlight
        ctx.fillStyle = 'rgba(255, 224, 194, 0.09)';
        ctx.fillRect(bx, by, w, h * 0.22);
        ctx.fillStyle = 'rgba(24, 16, 12, 0.22)';
        ctx.fillRect(bx, by + h * 0.78, w, h * 0.22);

        // Chipped porous clay pitting on individual bricks
        for (let k = 0; k < 5; k++) {
          ctx.fillStyle = rand() > 0.4 ? 'rgba(28, 18, 14, 0.26)' : 'rgba(218, 198, 174, 0.16)';
          ctx.fillRect(bx + rand() * (w - 3), by + rand() * (h - 2), 2 + rand() * 5, 1 + rand() * 3);
        }

        // Occasional salty white efflorescence patch (humid delta climate)
        if (rand() < 0.08) {
          ctx.fillStyle = 'rgba(222, 218, 206, 0.22)';
          ctx.fillRect(bx + rand() * w * 0.3, by + rand() * h * 0.2, w * 0.55, h * 0.6);
        }
      }
    }

    // Monsoon vertical water-drip grime streaks & green-black moss near top/bottom
    for (let i = 0; i < 36; i++) {
      const sx = rand() * s;
      const sh = s * (0.14 + rand() * 0.42);
      const sw = 2 + rand() * (s * 0.025);
      const sg = ctx.createLinearGradient(0, 0, 0, sh);
      sg.addColorStop(0, `rgba(28, 36, 24, ${0.22 + rand() * 0.26})`);
      sg.addColorStop(1, 'rgba(28, 36, 24, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(sx, 0, sw, sh);
    }

    // Rising damp moss patches
    this.drawOrganicBlobs(ctx, s, rand, 20, (a) => `rgba(38, 52, 28, ${a})`, s * 0.04, s * 0.16, 0.12, 0.34);

    // Baked top-eave & bottom-ground-contact AO gradient (gives rich depth without shadow maps!)
    const damp = ctx.createLinearGradient(0, 0, 0, s);
    damp.addColorStop(0, 'rgba(16, 18, 12, 0.56)');
    damp.addColorStop(0.16, 'rgba(20, 24, 16, 0.16)');
    damp.addColorStop(0.32, 'rgba(255, 222, 188, 0.06)');
    damp.addColorStop(0.72, 'rgba(22, 26, 16, 0.05)');
    damp.addColorStop(0.9, 'rgba(18, 24, 14, 0.34)');
    damp.addColorStop(1, 'rgba(12, 16, 10, 0.68)');
    ctx.fillStyle = damp;
    ctx.fillRect(0, 0, s, s);

    return this.register(c, repeatX, repeatY, true, true);
  }

  createBrickBumpTexture(repeatX = 1, repeatY = 1): THREE.CanvasTexture {
    const s = this.dim(256);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(412);
    // Deep recessed mortar lines
    ctx.fillStyle = '#242424';
    ctx.fillRect(0, 0, s, s);

    const rows = 20;
    const cols = 8;
    const bh = s / rows;
    const bw = s / cols;
    const m = Math.max(1.2, s * 0.007);
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (bw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const v = 165 + Math.floor((rand() - 0.5) * 65);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(col * bw + off + m, r * bh + m, bw - m * 2, bh - m * 2);
      }
    }
    for (let i = 0; i < s * s * 0.06; i++) {
      const v = 80 + Math.floor(rand() * 140);
      ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      ctx.fillRect(rand() * s, rand() * s, 2, 1);
    }
    return this.register(c, repeatX, repeatY, false, true);
  }

  // -------------------------------------------------------------------------
  // 4. DAMP STAINED CONCRETE & WEATHERED PLASTER (+ MOSS / PEELING / BUMP)
  // -------------------------------------------------------------------------
  createPlasterTexture(baseHex: string, seed = 505): THREE.CanvasTexture {
    const s = this.dim(512);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(seed);

    // Slightly desaturate & warm base plaster so buildings never look toy-bright
    const base = new THREE.Color(baseHex);
    const hsl = { h: 0, s: 0, l: 0 };
    base.getHSL(hsl);
    base.setHSL(hsl.h, hsl.s * 0.68, Math.min(0.76, hsl.l * 0.92));
    ctx.fillStyle = `#${base.getHexString()}`;
    ctx.fillRect(0, 0, s, s);

    // Mottled humid plaster tonal patching
    this.drawOrganicBlobs(ctx, s, rand, 45, (a) => `rgba(54, 48, 40, ${a})`, s * 0.04, s * 0.2, 0.05, 0.16);
    this.drawOrganicBlobs(ctx, s, rand, 28, (a) => `rgba(244, 236, 222, ${a})`, s * 0.03, s * 0.14, 0.04, 0.12);

    // Authentic subtle green-grey monsoon moss & fungal humidity blotches
    this.drawOrganicBlobs(ctx, s, rand, 24, (a) => `rgba(42, 54, 34, ${a})`, s * 0.03, s * 0.15, 0.08, 0.28);

    // Heavy rainwater runoff streaks dripping down from roof parapet & window chajjas
    for (let i = 0; i < 48; i++) {
      const x = rand() * s;
      const startY = rand() < 0.72 ? 0 : rand() * s * 0.55;
      const h = s * (0.12 + rand() * 0.48);
      const w = 2 + rand() * (s * 0.022);
      const sg = ctx.createLinearGradient(0, startY, 0, startY + h);
      const col = rand() > 0.35 ? '36, 42, 32' : '48, 44, 38';
      sg.addColorStop(0, `rgba(${col}, ${0.18 + rand() * 0.24})`);
      sg.addColorStop(0.55, `rgba(${col}, ${0.08 + rand() * 0.1})`);
      sg.addColorStop(1, `rgba(${col}, 0)`);
      ctx.fillStyle = sg;
      ctx.fillRect(x, startY, w, h);
    }

    // Subtle peeling plaster patch revealing worn cement / brick undercoat
    for (let p = 0; p < 4; p++) {
      const px = rand() * s * 0.85 + s * 0.06;
      const py = rand() * s * 0.75 + s * 0.12;
      const pw = 10 + rand() * 28;
      const ph = 8 + rand() * 20;
      ctx.fillStyle = rand() > 0.45 ? 'rgba(116, 62, 46, 0.34)' : 'rgba(92, 88, 80, 0.38)';
      ctx.beginPath();
      ctx.ellipse(px, py, pw * 0.5, ph * 0.5, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hairline plaster cracks
    this.drawCracks(ctx, s, rand, 6, 'rgba(42, 38, 34, 0.36)', 1.0, 9);

    // Fine cement sand grain
    for (let i = 0; i < s * s * 0.055; i++) {
      const dark = rand() > 0.48;
      ctx.fillStyle = dark ? 'rgba(38, 34, 28, 0.14)' : 'rgba(255, 248, 236, 0.1)';
      ctx.fillRect(rand() * s, rand() * s, 2, 1);
    }

    // Baked top-parapet & bottom-ground-contact AO gradient + subtle warm mid-wall lift
    const vGrad = ctx.createLinearGradient(0, 0, 0, s);
    vGrad.addColorStop(0, 'rgba(18, 20, 14, 0.48)');
    vGrad.addColorStop(0.15, 'rgba(22, 24, 18, 0.12)');
    vGrad.addColorStop(0.38, 'rgba(255, 232, 204, 0.07)');
    vGrad.addColorStop(0.78, 'rgba(22, 24, 18, 0.04)');
    vGrad.addColorStop(0.92, 'rgba(18, 24, 14, 0.32)');
    vGrad.addColorStop(1, 'rgba(14, 18, 12, 0.62)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, s, s);

    return this.register(c, 1, 1, true, true);
  }

  createConcreteTexture(repeatX = 1, repeatY = 1, seed = 533): THREE.CanvasTexture {
    const s = this.dim(512);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(seed);
    ctx.fillStyle = '#7e786e';
    ctx.fillRect(0, 0, s, s);

    // Board-formed subtle shuttering bands
    for (let y = 0; y < s; y += Math.max(16, s / 8)) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(48,46,42,0.08)' : 'rgba(215,208,196,0.06)';
      ctx.fillRect(0, y, s, s / 8);
      ctx.fillStyle = 'rgba(30,28,26,0.18)';
      ctx.fillRect(0, y, s, 1.5);
    }

    this.drawOrganicBlobs(ctx, s, rand, 32, (a) => `rgba(38, 48, 32, ${a})`, s * 0.03, s * 0.18, 0.1, 0.3);
    this.drawOrganicBlobs(ctx, s, rand, 24, (a) => `rgba(42, 38, 34, ${a})`, s * 0.04, s * 0.18, 0.08, 0.24);
    this.drawCracks(ctx, s, rand, 7, 'rgba(26, 25, 23, 0.45)', 1.2, 8);

    for (let i = 0; i < s * s * 0.08; i++) {
      const v = 72 + Math.floor(rand() * 90);
      ctx.fillStyle = `rgba(${v},${v - 2},${v - 6},0.28)`;
      ctx.fillRect(rand() * s, rand() * s, 2, 1);
    }

    // Baked vertical AO for crisp non-shadowed concrete piers & walls
    const cAo = ctx.createLinearGradient(0, 0, 0, s);
    cAo.addColorStop(0, 'rgba(18, 18, 16, 0.38)');
    cAo.addColorStop(0.18, 'rgba(18, 18, 16, 0)');
    cAo.addColorStop(0.82, 'rgba(18, 18, 16, 0)');
    cAo.addColorStop(1, 'rgba(14, 16, 12, 0.5)');
    ctx.fillStyle = cAo;
    ctx.fillRect(0, 0, s, s);

    return this.register(c, repeatX, repeatY, true, true);
  }

  createConcreteBumpTexture(repeatX = 1, repeatY = 1): THREE.CanvasTexture {
    const s = this.dim(256);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(541);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    this.drawOrganicBlobs(ctx, s, rand, 26, (a) => `rgba(40,40,40,${a})`, 8, 34, 0.15, 0.35);
    this.drawOrganicBlobs(ctx, s, rand, 22, (a) => `rgba(220,220,220,${a})`, 6, 28, 0.12, 0.3);
    for (let i = 0; i < s * s * 0.1; i++) {
      const v = 70 + Math.floor(rand() * 120);
      ctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
      ctx.fillRect(rand() * s, rand() * s, 2, 1);
    }
    this.drawCracks(ctx, s, rand, 6, 'rgba(18,18,18,0.75)', 1.2, 8);
    return this.register(c, repeatX, repeatY, false, true);
  }

  createEmbankmentTexture(repeatX = 40, repeatY = 1): THREE.CanvasTexture {
    const s = this.dim(256);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(577);
    ctx.fillStyle = '#686155';
    ctx.fillRect(0, 0, s, s);

    // Concrete riprap block joints
    for (let y = 0; y < s; y += 32) {
      const off = ((y / 32) % 2) * 24;
      for (let x = -24; x < s; x += 48) {
        const d = Math.floor((rand() - 0.5) * 26);
        ctx.fillStyle = `rgb(${102 + d},${95 + d},${82 + d})`;
        ctx.fillRect(x + off + 1, y + 1, 46, 30);
      }
    }
    // Green river algae & wet dark tidal waterline near lower half
    const tide = ctx.createLinearGradient(0, s * 0.32, 0, s);
    tide.addColorStop(0, 'rgba(34, 46, 28, 0)');
    tide.addColorStop(0.35, 'rgba(34, 54, 28, 0.58)');
    tide.addColorStop(0.68, 'rgba(20, 26, 18, 0.78)');
    tide.addColorStop(1, 'rgba(12, 16, 12, 0.9)');
    ctx.fillStyle = tide;
    ctx.fillRect(0, 0, s, s);
    return this.register(c, repeatX, repeatY, true, true);
  }

  // -------------------------------------------------------------------------
  // 5. NATURAL SOUTH ASIAN GRASS & ALLUVIAL SOIL / PADDY FIELDS
  // -------------------------------------------------------------------------
  createGrassTexture(repeatX = 6, repeatY = 6): THREE.CanvasTexture {
    const s = this.dim(512);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(303);
    // Earthy humid olive-green (not toy neon green!)
    ctx.fillStyle = '#435432';
    ctx.fillRect(0, 0, s, s);

    // Patchy dry soil, dusty earth, and rich shaded monsoon moss patches
    this.drawOrganicBlobs(ctx, s, rand, 32, (a) => `rgba(92, 82, 58, ${a})`, s * 0.05, s * 0.22, 0.14, 0.36);
    this.drawOrganicBlobs(ctx, s, rand, 28, (a) => `rgba(48, 70, 34, ${a})`, s * 0.05, s * 0.2, 0.18, 0.38);
    this.drawOrganicBlobs(ctx, s, rand, 18, (a) => `rgba(116, 118, 62, ${a})`, s * 0.04, s * 0.15, 0.1, 0.24);

    // Thousands of tiny grass blades & dry straw flecks
    const count = Math.floor(s * s * 0.085);
    for (let i = 0; i < count; i++) {
      const dry = rand() < 0.22;
      if (dry) {
        const v = 96 + Math.floor(rand() * 42);
        ctx.fillStyle = `rgb(${v},${Math.floor(v * 0.84)},${Math.floor(v * 0.56)})`;
      } else {
        const g = 62 + Math.floor(rand() * 48);
        ctx.fillStyle = `rgb(${Math.floor(g * 0.72)},${g},${Math.floor(g * 0.44)})`;
      }
      ctx.fillRect(rand() * s, rand() * s, 2, 2 + Math.floor(rand() * 2));
    }

    // Soft baked dappled ground shadow patches so wide terrain feels organic without shadow maps
    this.drawOrganicBlobs(ctx, s, rand, 14, (a) => `rgba(18, 28, 14, ${a})`, s * 0.08, s * 0.24, 0.12, 0.26);

    return this.register(c, repeatX, repeatY, true, true);
  }

  createPaddyFieldTexture(repeatX = 4, repeatY = 4): THREE.CanvasTexture {
    const s = this.dim(256);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(344);
    ctx.fillStyle = '#5c4e38';
    ctx.fillRect(0, 0, s, s);

    const half = s / 2;
    const patches = [
      { x: 0, y: 0, w: half - 4, h: half - 4, col: '#4f6e2d' },
      { x: half + 4, y: 0, w: half - 4, h: half - 4, col: '#788534' },
      { x: 0, y: half + 4, w: half - 4, h: half - 4, col: '#85913a' },
      { x: half + 4, y: half + 4, w: half - 4, h: half - 4, col: '#416127' },
    ];
    for (const p of patches) {
      ctx.fillStyle = p.col;
      ctx.fillRect(p.x + 2, p.y + 2, p.w - 4, p.h - 4);
      ctx.fillStyle = 'rgba(215, 200, 120, 0.15)';
      for (let ry = p.y + 6; ry < p.y + p.h - 4; ry += 8) {
        ctx.fillRect(p.x + 4, ry, p.w - 8, 2);
      }
      // Subtle murky irrigation water gleam between stalks
      ctx.fillStyle = 'rgba(42, 48, 34, 0.22)';
      for (let ry = p.y + 10; ry < p.y + p.h - 4; ry += 8) {
        ctx.fillRect(p.x + 4, ry, p.w - 8, 2);
      }
    }
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(186,192,102,0.18)' : 'rgba(28,44,18,0.18)';
      ctx.fillRect(rand() * s, rand() * s, 3, 2);
    }

    return this.register(c, repeatX, repeatY, true, true);
  }

  // Fallback muddy greenish-brown water texture (river itself also uses custom GLSL shader)
  createWaterTexture(repeatX = 4, repeatY = 24): THREE.CanvasTexture {
    const s = this.dim(256);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(388);
    const grad = ctx.createLinearGradient(0, 0, s, 0);
    grad.addColorStop(0, '#363b2a');
    grad.addColorStop(0.5, '#22332a');
    grad.addColorStop(1, '#363b2a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);

    for (let i = 0; i < 240; i++) {
      const x = rand() * s;
      const y = rand() * s;
      const w = 12 + rand() * 36;
      ctx.fillStyle = rand() > 0.48 ? 'rgba(148, 152, 118, 0.14)' : 'rgba(16, 24, 18, 0.24)';
      ctx.fillRect(x, y, w, 2);
    }

    return this.register(c, repeatX, repeatY, true, true);
  }

  createMarbleTexture(repeatX = 2, repeatY = 2): THREE.CanvasTexture {
    const s = this.dim(256);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(419);
    ctx.fillStyle = '#e5ded2';
    ctx.fillRect(0, 0, s, s);

    ctx.strokeStyle = 'rgba(148, 140, 128, 0.36)';
    ctx.lineWidth = 1.5;
    for (let k = 0; k < 16; k++) {
      let x = rand() * s;
      let y = rand() * s;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let st = 0; st < 6; st++) {
        x += (rand() - 0.3) * 40;
        y += (rand() - 0.5) * 32;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    this.drawOrganicBlobs(ctx, s, rand, 10, (a) => `rgba(92, 86, 74, ${a})`, 14, 42, 0.05, 0.12);
    ctx.strokeStyle = 'rgba(116, 108, 96, 0.28)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= s; i += s / 4) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, s);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(s, i);
      ctx.stroke();
    }
    return this.register(c, repeatX, repeatY, true, true);
  }

  createSandstoneTexture(repeatX = 4, repeatY = 4): THREE.CanvasTexture {
    const s = this.dim(256);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(461);
    ctx.fillStyle = '#7c6648';
    ctx.fillRect(0, 0, s, s);
    const rows = 12;
    const rh = s / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (s / 8);
      for (let col = -1; col < 5; col++) {
        const d = Math.floor((rand() - 0.5) * 26);
        ctx.fillStyle = `rgb(${176 + d},${144 + Math.floor(d * 0.85)},${96 + Math.floor(d * 0.6)})`;
        ctx.fillRect(col * (s / 4) + off + 1, r * rh + 1, s / 4 - 2, rh - 2);
      }
    }
    this.drawOrganicBlobs(ctx, s, rand, 14, (a) => `rgba(60, 52, 36, ${a})`, 10, 32, 0.08, 0.2);
    return this.register(c, repeatX, repeatY, true, true);
  }

  // -------------------------------------------------------------------------
  // 6. WEATHERED GRILLED WINDOWS & CORRUGATED RUSTED TIN ROOFS (+ BUMP)
  // -------------------------------------------------------------------------
  createWindowTexture(litSeed: number): { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
    const [c, ctx] = this.makeCanvas(256, 256);
    const [ec, ectx] = this.makeCanvas(256, 256);
    const rand = this.seededRandom(litSeed);

    // Concrete weathered window frame with top drip shadow
    ctx.fillStyle = '#2d2926';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#5a544c';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 248, 248);

    // Dusty dark reflective glass pane with subtle warm interior curtain silhouette
    const g = ctx.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, '#32424f');
    g.addColorStop(0.45, '#1e2730');
    g.addColorStop(0.75, '#2b2a29');
    g.addColorStop(1, '#4c3e34');
    ctx.fillStyle = g;
    ctx.fillRect(14, 14, 228, 228);

    // Subtle interior curtain folds on one side
    if (rand() > 0.3) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(130, 108, 86, 0.26)' : 'rgba(62, 82, 92, 0.28)';
      ctx.fillRect(16, 16, 56, 224);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.fillRect(34, 16, 10, 224);
      ctx.fillRect(54, 16, 8, 224);
    }

    // Subtle sky sheen streak across glass
    ctx.fillStyle = 'rgba(255, 220, 178, 0.08)';
    ctx.beginPath();
    ctx.moveTo(16, 16);
    ctx.lineTo(132, 16);
    ctx.lineTo(54, 240);
    ctx.lineTo(16, 240);
    ctx.closePath();
    ctx.fill();

    // Emissive warm interior lighting (tube-light white-cool or warm tungsten!)
    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, 256, 256);
    const warmChoice = rand();
    const glowColor = warmChoice < 0.62 ? '#ffba5c' : warmChoice < 0.84 ? '#ffe0a3' : '#cfe5f7';
    const eg = ectx.createLinearGradient(0, 16, 0, 240);
    eg.addColorStop(0, glowColor);
    eg.addColorStop(1, warmChoice < 0.84 ? '#b86a24' : '#7398ba');
    ectx.fillStyle = eg;
    ectx.fillRect(18, 18, 220, 220);

    // Subtle curtain darkening in emissive map
    ectx.fillStyle = 'rgba(20, 12, 8, 0.45)';
    ectx.fillRect(18, 18, 48, 220);

    // Authentic Bangladeshi MS iron security window grill
    const drawGrill = (target: CanvasRenderingContext2D, color: string) => {
      target.strokeStyle = color;
      target.lineWidth = 6;
      for (const x of [68, 128, 188]) {
        target.beginPath();
        target.moveTo(x, 14);
        target.lineTo(x, 242);
        target.stroke();
      }
      for (const y of [76, 172]) {
        target.beginPath();
        target.moveTo(14, y);
        target.lineTo(242, y);
        target.stroke();
      }
      target.lineWidth = 3.5;
      for (const cx of [68, 128, 188]) {
        target.beginPath();
        target.moveTo(cx, 102);
        target.lineTo(cx + 22, 124);
        target.lineTo(cx, 146);
        target.lineTo(cx - 22, 124);
        target.closePath();
        target.stroke();
      }
      // Center sliding mullion
      target.lineWidth = 9;
      target.beginPath();
      target.moveTo(128, 14);
      target.lineTo(128, 242);
      target.stroke();
    };

    drawGrill(ctx, '#1b1a19');
    drawGrill(ectx, '#0c0907');

    // Dust along bottom window sill
    ctx.fillStyle = 'rgba(130, 118, 98, 0.32)';
    ctx.fillRect(14, 224, 228, 18);

    return {
      map: this.register(c, 1, 1, true),
      emissiveMap: this.register(ec, 1, 1, true),
    };
  }

  createCorrugatedTinTexture(): THREE.CanvasTexture {
    const s = this.dim(512);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(606);

    // Deep galvanized sinusoidal steel ridges (Bangladeshi dhou-tin!)
    for (let x = 0; x < s; x++) {
      const wave = Math.sin((x / s) * Math.PI * 2 * 22);
      const ridge = wave * 0.5 + 0.5;
      const v = Math.floor(68 + Math.pow(ridge, 0.85) * 86);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
      ctx.fillRect(x, 0, 1, s);
    }

    // Horizontal overlapping sheet seams & rusted rivet nails
    for (const sy of [s * 0.34, s * 0.68]) {
      ctx.fillStyle = 'rgba(20, 18, 16, 0.55)';
      ctx.fillRect(0, sy, s, 3);
      ctx.fillStyle = 'rgba(118, 52, 24, 0.38)';
      ctx.fillRect(0, sy - 4, s, 10);
      for (let rx = 10; rx < s; rx += s / 22) {
        ctx.fillStyle = '#3a2216';
        ctx.beginPath();
        ctx.arc(rx, sy - 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Oxidized orange-brown rust streaks & dark monsoon corrosion patches
    for (let i = 0; i < 65; i++) {
      const x = rand() * s;
      const y = rand() * s;
      const rx = 6 + rand() * 24;
      const ry = 16 + rand() * 68;
      const g = ctx.createRadialGradient(x, y, 2, x, y, Math.max(rx, ry));
      const darkRust = rand() > 0.45;
      g.addColorStop(0, darkRust ? 'rgba(104, 44, 22, 0.56)' : 'rgba(146, 68, 30, 0.44)');
      g.addColorStop(1, 'rgba(110, 48, 22, 0)');
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(rx, ry), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Chalky zinc oxidation patina
    this.drawOrganicBlobs(ctx, s, rand, 18, (a) => `rgba(182, 186, 182, ${a})`, 12, 42, 0.08, 0.22);

    return this.register(c, 2, 1, true, true);
  }

  createTinBumpTexture(): THREE.CanvasTexture {
    const s = this.dim(256);
    const [c, ctx] = this.makeCanvas(s, s);
    for (let x = 0; x < s; x++) {
      const v = Math.floor(128 + Math.sin((x / s) * Math.PI * 2 * 22) * 118);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, 0, 1, s);
    }
    ctx.fillStyle = '#202020';
    ctx.fillRect(0, s * 0.34, s, 2);
    ctx.fillRect(0, s * 0.68, s, 2);
    return this.register(c, 2, 1, false, true);
  }

  createShutterTexture(baseHex: string): THREE.CanvasTexture {
    const [c, ctx] = this.makeCanvas(256, 256);
    const rand = this.seededRandom(baseHex.charCodeAt(1) * 17 + baseHex.charCodeAt(3));
    const col = new THREE.Color(baseHex);
    const hsl = { h: 0, s: 0, l: 0 };
    col.getHSL(hsl);
    col.setHSL(hsl.h, hsl.s * 0.72, hsl.l * 0.85);
    ctx.fillStyle = `#${col.getHexString()}`;
    ctx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 10) {
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.fillRect(0, y, 256, 2.5);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(0, y + 3, 256, 2);
    }
    // Lower splash dust & rust along rolling shutter bottom
    const grime = ctx.createLinearGradient(0, 160, 0, 256);
    grime.addColorStop(0, 'rgba(92, 66, 44, 0)');
    grime.addColorStop(1, 'rgba(84, 52, 32, 0.56)');
    ctx.fillStyle = grime;
    ctx.fillRect(0, 160, 256, 96);

    // Subtle faded torn street poster scrap (quintessential Narayanganj detail!)
    if (rand() > 0.35) {
      const px = 28 + rand() * 140;
      const py = 72 + rand() * 90;
      ctx.fillStyle = 'rgba(224, 214, 192, 0.35)';
      ctx.fillRect(px, py, 44, 54);
      ctx.fillStyle = 'rgba(160, 42, 36, 0.32)';
      ctx.fillRect(px + 4, py + 6, 36, 10);
    }

    ctx.strokeStyle = 'rgba(18,16,14,0.58)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 250, 250);
    return this.register(c, 1, 1, true);
  }

  // -------------------------------------------------------------------------
  // 7. SIGNBOARDS, RICKSHAW ART & AUTHENTIC TREE BARK / LAYERED LEAVES
  // -------------------------------------------------------------------------
  createSignboardTexture(spec: SignboardSpec): THREE.CanvasTexture {
    const [c, ctx] = this.makeCanvas(512, 176);

    const bg = ctx.createLinearGradient(0, 0, 0, 176);
    bg.addColorStop(0, spec.bg);
    bg.addColorStop(1, '#0b1018');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 176);

    const hl = ctx.createRadialGradient(256, 80, 10, 256, 80, 260);
    hl.addColorStop(0, 'rgba(255,245,220,0.12)');
    hl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hl;
    ctx.fillRect(0, 0, 512, 176);

    ctx.strokeStyle = spec.border;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 160);
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(18, 18, 476, 140);

    ctx.fillStyle = spec.accent;
    for (const [cx, cy] of [
      [26, 26],
      [486, 26],
      [26, 150],
      [486, 150],
    ]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = spec.accent;
    ctx.font = 'bold 31px "Noto Sans Bengali", "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(spec.bn, 256, 54, 448);

    ctx.fillStyle = spec.text;
    ctx.font = '800 30px "Bricolage Grotesque", "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(spec.en, 256, 102, 448);

    ctx.fillStyle = 'rgba(255,244,218,0.92)';
    ctx.font = '600 16px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(spec.sub, 256, 140, 448);

    // Subtle weather/dust patina near signboard frame edges so it sits naturally in the world
    const edgeGrime = ctx.createLinearGradient(0, 0, 0, 176);
    edgeGrime.addColorStop(0, 'rgba(28, 22, 16, 0.24)');
    edgeGrime.addColorStop(0.15, 'rgba(28, 22, 16, 0)');
    edgeGrime.addColorStop(0.85, 'rgba(28, 22, 16, 0)');
    edgeGrime.addColorStop(1, 'rgba(28, 22, 16, 0.28)');
    ctx.fillStyle = edgeGrime;
    ctx.fillRect(0, 0, 512, 176);

    return this.register(c, 1, 1, true);
  }

  createRickshawArtTexture(paletteIndex: number): THREE.CanvasTexture {
    const palettes = [
      { bg: '#a81941', accent1: '#e6b830', accent2: '#0f8c56', accent3: '#196da3' },
      { bg: '#0c684b', accent1: '#e08916', accent2: '#c41d31', accent3: '#ece9e2' },
      { bg: '#1a4273', accent1: '#d97a45', accent2: '#e2b54d', accent3: '#cc3b5e' },
      { bg: '#7f1852', accent1: '#09a87d', accent2: '#e2b54d', accent3: '#ece8df' },
    ];
    const p = palettes[paletteIndex % palettes.length];
    const [c, ctx] = this.makeCanvas(256, 256);

    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, 256, 256);

    ctx.save();
    ctx.translate(128, 128);
    for (let i = 0; i < 16; i++) {
      ctx.rotate((Math.PI * 2) / 16);
      ctx.fillStyle = i % 2 === 0 ? p.accent1 : p.accent2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-10, -100);
      ctx.lineTo(10, -100);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = p.accent3;
    ctx.beginPath();
    ctx.arc(128, 128, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(128, 128);
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = i % 2 === 0 ? '#d92f58' : '#e6ba35';
      ctx.beginPath();
      ctx.ellipse(0, -28, 11, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#0b5d3b';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff0a8';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#e6ba35';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 246, 246);
    ctx.strokeStyle = '#efeae0';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(16, 16, 224, 224);
    ctx.setLineDash([]);

    // Light road-dust patina
    ctx.fillStyle = 'rgba(54, 42, 28, 0.14)';
    ctx.fillRect(0, 0, 256, 256);

    return this.register(c, 1, 1, true);
  }

  createCngGrilleTexture(): THREE.CanvasTexture {
    const [c, ctx] = this.makeCanvas(128, 128);
    ctx.clearRect(0, 0, 128, 128);
    ctx.strokeStyle = '#0c4e31';
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, 122, 122);
    ctx.strokeStyle = '#122f22';
    ctx.lineWidth = 3;
    for (let i = 16; i < 128; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 128);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(128, i);
      ctx.stroke();
    }
    return this.register(c, 1, 1, true);
  }

  createLicensePlateTexture(code: string): THREE.CanvasTexture {
    const [c, ctx] = this.makeCanvas(192, 64);
    ctx.fillStyle = '#145a32';
    ctx.fillRect(0, 0, 192, 64);
    ctx.strokeStyle = '#e8e5dc';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 184, 56);
    ctx.fillStyle = '#f2efe6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 16px "JetBrains Mono", monospace';
    ctx.fillText('NARAYANGANJ', 96, 23);
    ctx.font = 'bold 19px "JetBrains Mono", monospace';
    ctx.fillText(code, 96, 45);
    return this.register(c, 1, 1, true);
  }

  createBdFlagTexture(): THREE.CanvasTexture {
    const [c, ctx] = this.makeCanvas(160, 96);
    ctx.fillStyle = '#006247';
    ctx.fillRect(0, 0, 160, 96);
    ctx.fillStyle = '#dc263b';
    ctx.beginPath();
    ctx.arc(72, 48, 30, 0, Math.PI * 2);
    ctx.fill();
    // Subtle cloth weave
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let y = 0; y < 96; y += 3) ctx.fillRect(0, y, 160, 1);
    return this.register(c, 1, 1, true);
  }

  createBarkTexture(): THREE.CanvasTexture {
    const w = this.dim(256);
    const h = this.dim(512);
    const [c, ctx] = this.makeCanvas(w, h);
    const rand = this.seededRandom(707);
    ctx.fillStyle = '#403429';
    ctx.fillRect(0, 0, w, h);

    // Deep vertical wavy bark ridges & fissures
    for (let i = 0; i < 180; i++) {
      let x = rand() * w;
      ctx.strokeStyle =
        rand() > 0.48
          ? `rgba(22, 16, 12, ${0.35 + rand() * 0.45})`
          : `rgba(98, 84, 68, ${0.22 + rand() * 0.34})`;
      ctx.lineWidth = 1.5 + rand() * 4.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      for (let y = 0; y <= h; y += 32) {
        x += (rand() - 0.5) * 6;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Humid tropical grey-green moss & lichen patches on bark
    for (let i = 0; i < 24; i++) {
      const mx = rand() * w;
      const my = rand() * h;
      const r = 8 + rand() * 26;
      const g = ctx.createRadialGradient(mx, my, 1, mx, my, r);
      g.addColorStop(0, rand() > 0.35 ? 'rgba(54, 72, 42, 0.42)' : 'rgba(128, 134, 114, 0.28)');
      g.addColorStop(1, 'rgba(54, 72, 42, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
    }

    return this.register(c, 1, 2, true, true);
  }

  createBarkBumpTexture(): THREE.CanvasTexture {
    const w = this.dim(128);
    const h = this.dim(256);
    const [c, ctx] = this.makeCanvas(w, h);
    const rand = this.seededRandom(719);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      let x = rand() * w;
      const v = rand() > 0.5 ? 25 + Math.floor(rand() * 35) : 185 + Math.floor(rand() * 55);
      ctx.strokeStyle = `rgba(${v},${v},${v},0.65)`;
      ctx.lineWidth = 1.2 + rand() * 3.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      for (let y = 0; y <= h; y += 24) {
        x += (rand() - 0.5) * 4;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    return this.register(c, 1, 2, false, true);
  }

  createPalmBarkTexture(): THREE.CanvasTexture {
    const w = this.dim(128);
    const h = this.dim(256);
    const [c, ctx] = this.makeCanvas(w, h);
    const rand = this.seededRandom(733);
    ctx.fillStyle = '#5e5244';
    ctx.fillRect(0, 0, w, h);
    // Horizontal ringed coconut leaf-scar bands!
    for (let y = 0; y < h; y += 11) {
      const shade = Math.floor((rand() - 0.5) * 20);
      ctx.fillStyle = `rgb(${84 + shade},${74 + shade},${62 + shade})`;
      ctx.fillRect(0, y, w, 7);
      ctx.fillStyle = 'rgba(28, 22, 16, 0.55)';
      ctx.fillRect(0, y + 8, w, 2.5);
    }
    for (let i = 0; i < 200; i++) {
      ctx.fillStyle = 'rgba(54, 66, 40, 0.16)';
      ctx.fillRect(rand() * w, rand() * h, 6, 3);
    }
    return this.register(c, 1, 3, true, true);
  }

  /**
   * Dense, layered South Asian foliage texture (hundreds of overlapping pointed leaves)
   * applied to multi-tiered banyan/mango/krishnachura crowns so they read as realistic foliage,
   * never flat low-poly balls.
   */
  createLeafCanopyTexture(palette: 'mango' | 'banyan' | 'krishnachura'): THREE.CanvasTexture {
    const s = this.dim(256);
    const [c, ctx] = this.makeCanvas(s, s);
    const rand = this.seededRandom(palette === 'mango' ? 811 : palette === 'banyan' ? 823 : 839);

    const baseBg =
      palette === 'mango' ? '#1c3318' : palette === 'banyan' ? '#172b15' : '#2a2a14';
    ctx.fillStyle = baseBg;
    ctx.fillRect(0, 0, s, s);

    const colors =
      palette === 'mango'
        ? ['#23421e', '#2d5224', '#38632b', '#447032', '#1a3016', '#567a34']
        : palette === 'banyan'
        ? ['#1e381b', '#264721', '#2f5628', '#3a6430', '#162913', '#496e35']
        : ['#a82414', '#c93418', '#de4e1c', '#eb6d22', '#26471f', '#355c28', '#8f1d12'];

    const leafCount = 920;
    for (let i = 0; i < leafCount; i++) {
      const lx = rand() * s;
      const ly = rand() * s;
      const ang = rand() * Math.PI * 2;
      const len = (palette === 'mango' ? 10 : 8) + rand() * 10;
      const wid = len * (palette === 'mango' ? 0.34 : 0.5);
      const col = colors[Math.floor(rand() * colors.length)];

      // Draw wrapped slightly for seamless tiling
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgba(8, 14, 7, 0.35)';
      ctx.beginPath();
      ctx.ellipse(1.5, 1.5, len * 0.5, wid * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(0, 0, len * 0.5, wid * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sunlit leaf midrib highlight on outer layer
      if (i > leafCount * 0.58) {
        ctx.strokeStyle =
          palette === 'krishnachura' && col.startsWith('#') && !col.startsWith('#2') && !col.startsWith('#3')
            ? 'rgba(255, 198, 120, 0.32)'
            : 'rgba(154, 186, 98, 0.25)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-len * 0.38, 0);
        ctx.lineTo(len * 0.38, 0);
        ctx.stroke();
      }
      ctx.restore();
    }

    return this.register(c, 2, 2, true, true);
  }

  /**
   * Alpha-cutout feathered pinnate coconut palm frond texture!
   * Renders individual curving leaflets fanning out from a central wooden rachis spine.
   */
  createPalmFrondTexture(): THREE.CanvasTexture {
    const w = this.dim(256);
    const h = this.dim(512);
    const [c, ctx] = this.makeCanvas(w, h);
    const rand = this.seededRandom(857);
    ctx.clearRect(0, 0, w, h);

    // Central rachis stem running bottom -> top
    ctx.strokeStyle = '#5c6b2e';
    ctx.lineWidth = Math.max(4, w * 0.032);
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h);
    ctx.lineTo(w * 0.5, h * 0.04);
    ctx.stroke();

    const pairs = 28;
    for (let i = 1; i <= pairs; i++) {
      const t = i / (pairs + 1); // 0 = base, 1 = tip
      const y = h * (1 - t * 0.94);
      const env = Math.sin(t * Math.PI);
      const leafLen = w * (0.14 + env * 0.36) * (0.9 + rand() * 0.16);
      const leafW = Math.max(3, (h / pairs) * 0.34);

      for (const side of [-1, 1]) {
        const greenShade = 64 + Math.floor(rand() * 38 + t * 18);
        ctx.fillStyle = `rgb(${Math.floor(greenShade * 0.58)},${greenShade},${Math.floor(greenShade * 0.34)})`;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, y);
        const midX = w * 0.5 + side * leafLen * 0.55;
        const midY = y - leafLen * 0.18;
        const tipX = w * 0.5 + side * leafLen;
        const tipY = y - leafLen * 0.08 + (rand() - 0.35) * 10;
        ctx.quadraticCurveTo(midX, midY - leafW, tipX, tipY);
        ctx.quadraticCurveTo(midX, midY + leafW * 0.65, w * 0.5, y + leafW * 0.55);
        ctx.closePath();
        ctx.fill();
      }
    }

    const tex = this.register(c, 1, 1, true, false);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  /**
   * Subtle grayscale cotton/linen fabric weave bump map for natural player & NPC clothing shading.
   */
  createFabricBumpTexture(): THREE.CanvasTexture {
    const s = 128;
    const [c, ctx] = this.makeCanvas(s, s);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      for (let x = 0; x < s; x += 2) {
        const checker = ((x + y) / 2) % 2 === 0;
        ctx.fillStyle = checker ? '#a4a4a4' : '#5e5e5e';
        ctx.fillRect(x, y, 2, 2);
      }
    }
    // Soft subtle cloth fold waves
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, 'rgba(255,255,255,0.12)');
    g.addColorStop(0.5, 'rgba(0,0,0,0.12)');
    g.addColorStop(1, 'rgba(255,255,255,0.12)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    return this.register(c, 3, 3, false, true);
  }

  createKerbTexture(repeatX = 8): THREE.CanvasTexture {
    const [c, ctx] = this.makeCanvas(256, 64);
    const rand = this.seededRandom(901);
    ctx.fillStyle = '#c49b28';
    ctx.fillRect(0, 0, 128, 64);
    ctx.fillStyle = '#252628';
    ctx.fillRect(128, 0, 128, 64);
    // Scuffed chips & lower dusty splatter
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(130, 118, 98, 0.35)' : 'rgba(28, 26, 24, 0.32)';
      ctx.fillRect(rand() * 256, rand() * 64, 3 + rand() * 5, 2 + rand() * 3);
    }
    const dust = ctx.createLinearGradient(0, 36, 0, 64);
    dust.addColorStop(0, 'rgba(116, 100, 78, 0)');
    dust.addColorStop(1, 'rgba(116, 100, 78, 0.65)');
    ctx.fillStyle = dust;
    ctx.fillRect(0, 36, 256, 28);
    const tex = this.register(c, repeatX, 1, true);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  createContactShadowTexture(): THREE.CanvasTexture {
    const [c, ctx] = this.makeCanvas(128, 128);
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    g.addColorStop(0, 'rgba(8, 6, 5, 0.74)');
    g.addColorStop(0.45, 'rgba(10, 8, 7, 0.44)');
    g.addColorStop(0.75, 'rgba(10, 8, 7, 0.14)');
    g.addColorStop(1, 'rgba(10, 8, 7, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return this.register(c, 1, 1, true);
  }

  /**
   * Compact baked facade texture (weathered plaster + grilled windows + top/bottom AO)
   * for GPU-instanced background neighborhood apartment blocks.
   */
  createCityBlockFacadeTexture(): { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
    const w = this.dim(256);
    const h = this.dim(256);
    const [c, ctx] = this.makeCanvas(w, h);
    const [ec, ectx] = this.makeCanvas(w, h);
    const rand = this.seededRandom(947);

    // Neutral light warm plaster base (tinted per-instance via InstancedMesh.setColorAt!)
    ctx.fillStyle = '#d4cabd';
    ctx.fillRect(0, 0, w, h);
    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, w, h);

    // Subtle horizontal floor slab ledges & rainwater streaks
    const floors = 4;
    const cols = 4;
    const fh = h / floors;
    const cw = w / cols;

    for (let i = 0; i < 24; i++) {
      const sx = rand() * w;
      const sh = h * (0.18 + rand() * 0.45);
      const sg = ctx.createLinearGradient(0, 0, 0, sh);
      sg.addColorStop(0, `rgba(28, 34, 24, ${0.14 + rand() * 0.16})`);
      sg.addColorStop(1, 'rgba(28, 34, 24, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(sx, 0, 2 + rand() * 5, sh);
    }

    for (let f = 0; f < floors; f++) {
      const fy = f * fh;
      // Floor slab ledge highlight + baked underside shadow
      ctx.fillStyle = 'rgba(245, 238, 226, 0.25)';
      ctx.fillRect(0, fy, w, 2);
      ctx.fillStyle = 'rgba(22, 18, 14, 0.36)';
      ctx.fillRect(0, fy + 2, w, Math.max(3, fh * 0.09));

      for (let col = 0; col < cols; col++) {
        const wx = col * cw + cw * 0.18;
        const wy = fy + fh * 0.24;
        const ww = cw * 0.64;
        const wh = fh * 0.54;

        // Concrete sunshade chajja shadow above window
        ctx.fillStyle = 'rgba(18, 16, 14, 0.48)';
        ctx.fillRect(wx - 2, wy - 3, ww + 4, 4);

        // Dark recessed glass pane
        ctx.fillStyle = '#1f2933';
        ctx.fillRect(wx, wy, ww, wh);
        ctx.strokeStyle = '#5e564c';
        ctx.lineWidth = 2;
        ctx.strokeRect(wx, wy, ww, wh);

        // Mullion + security grill cross
        ctx.fillStyle = '#15181c';
        ctx.fillRect(wx + ww * 0.48, wy, 2, wh);
        ctx.fillRect(wx, wy + wh * 0.48, ww, 1.5);

        // Randomly lit warm/cool apartments for nighttime city skyline glow
        if (rand() < 0.56) {
          ectx.fillStyle = rand() < 0.72 ? '#ffbe62' : '#cbe4f9';
          ectx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
          ectx.fillStyle = '#0f0c0a';
          ectx.fillRect(wx + ww * 0.48, wy, 2, wh);
        }
      }
    }

    // Strong baked roof-eave & ground-contact AO gradient
    const ao = ctx.createLinearGradient(0, 0, 0, h);
    ao.addColorStop(0, 'rgba(14, 16, 12, 0.52)');
    ao.addColorStop(0.14, 'rgba(14, 16, 12, 0.08)');
    ao.addColorStop(0.8, 'rgba(14, 16, 12, 0.04)');
    ao.addColorStop(1, 'rgba(10, 14, 10, 0.68)');
    ctx.fillStyle = ao;
    ctx.fillRect(0, 0, w, h);

    return {
      map: this.register(c, 1, 1, true, true),
      emissiveMap: this.register(ec, 1, 1, true, true),
    };
  }

  createSoftGlowTexture(hex: string): THREE.CanvasTexture {
    const [c, ctx] = this.makeCanvas(128, 128);
    const col = new THREE.Color(hex);
    const r = Math.floor(col.r * 255);
    const g = Math.floor(col.g * 255);
    const b = Math.floor(col.b * 255);
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    grad.addColorStop(0, `rgba(${r},${g},${b},0.92)`);
    grad.addColorStop(0.35, `rgba(${r},${g},${b},0.4)`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    return this.register(c, 1, 1, true);
  }

  /**
   * Realistic non-cartoon South Asian human face map mapped onto UV sphere (front at u=0.25 -> rotateY(-PI/2) or u=0.5).
   * Note: Three.js SphereGeometry places +Z seam-center at u = 0.25, so we center facial features at u = 0.25!
   */
  createSouthAsianFaceTexture(
    skinHex: string,
    beardStyle: 'none' | 'stubble' | 'trimmed' | 'mustache' = 'none',
    female = false
  ): THREE.CanvasTexture {
    const w = 256;
    const h = 256;
    const [c, ctx] = this.makeCanvas(w, h);
    const base = new THREE.Color(skinHex);
    const r = Math.round(base.r * 255);
    const g = Math.round(base.g * 255);
    const b = Math.round(base.b * 255);

    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, 0, w, h);

    // Subtle organic skin pore tone variation & forehead/chin baked AO
    const vGrad = ctx.createLinearGradient(0, 0, 0, h);
    vGrad.addColorStop(0, 'rgba(26, 16, 10, 0.42)');
    vGrad.addColorStop(0.22, 'rgba(255, 236, 214, 0.12)');
    vGrad.addColorStop(0.55, 'rgba(255, 224, 194, 0.04)');
    vGrad.addColorStop(0.76, 'rgba(0, 0, 0, 0.05)');
    vGrad.addColorStop(1, 'rgba(30, 16, 9, 0.48)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, w, h);

    // Three.js SphereGeometry places +Z center at u = 0.25
    const cx = w * 0.25;
    const eyeY = h * 0.455;
    const eyeSpan = 16.4;

    // Brow ridge highlight & forehead shading
    const browLit = ctx.createRadialGradient(cx, eyeY - 17, 2, cx, eyeY - 17, 26);
    browLit.addColorStop(0, 'rgba(255, 238, 216, 0.18)');
    browLit.addColorStop(1, 'rgba(255, 238, 216, 0)');
    ctx.fillStyle = browLit;
    ctx.beginPath();
    ctx.ellipse(cx, eyeY - 17, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    for (const side of [-1, 1]) {
      const ex = cx + side * eyeSpan;
      // Orbital socket depth shadow
      const orb = ctx.createRadialGradient(ex, eyeY + 2, 1.5, ex, eyeY + 2, 12.8);
      orb.addColorStop(0, 'rgba(42, 22, 13, 0.30)');
      orb.addColorStop(1, 'rgba(42, 22, 13, 0)');
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(ex, eyeY + 2, 12.8, 0, Math.PI * 2);
      ctx.fill();

      // Natural almond sclera
      ctx.fillStyle = '#ece5da';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 6.4, 3.1, side * -0.06, 0, Math.PI * 2);
      ctx.fill();

      // Rich dark brown South Asian iris + deeper pupil + crisp daylight specular catchlight
      ctx.fillStyle = '#332016';
      ctx.beginPath();
      ctx.arc(ex, eyeY, 2.95, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0e0907';
      ctx.beginPath();
      ctx.arc(ex, eyeY, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(ex - 0.9, eyeY - 0.9, 0.72, 0, Math.PI * 2);
      ctx.fill();

      // Upper eyelid lash crease & lower lid contour
      ctx.strokeStyle = '#140e0a';
      ctx.lineWidth = female ? 3.1 : 2.2;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY - 0.5, 6.8, 3.0, side * -0.06, Math.PI * 1.06, Math.PI * 1.94);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(46, 26, 16, 0.34)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY - 4.0, 6.4, 2.6, side * -0.05, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();

      // Sculpted realistic eyebrow (tapered outer tail)
      ctx.strokeStyle = '#140f0c';
      ctx.lineWidth = female ? 2.8 : 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - side * 7.4, eyeY - 8.8);
      ctx.quadraticCurveTo(ex + side * 0.5, eyeY - 12.2, ex + side * 8.2, eyeY - 8.2);
      ctx.stroke();
    }

    // Optional small traditional tip (bindi) for select saree/salwar female NPCs
    if (female && ((r + g) % 3 === 0)) {
      ctx.fillStyle = '#8f1d24';
      ctx.beginPath();
      ctx.arc(cx, eyeY - 10.5, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sculpted nose bridge highlight, side planes & distinct nostrils
    ctx.strokeStyle = 'rgba(255, 236, 212, 0.28)';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(cx, eyeY + 2);
    ctx.lineTo(cx, h * 0.585);
    ctx.stroke();

    ctx.fillStyle = 'rgba(38, 20, 12, 0.38)';
    ctx.beginPath();
    ctx.ellipse(cx, h * 0.605, 7.8, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(22, 11, 7, 0.56)';
    ctx.beginPath();
    ctx.ellipse(cx - 3.6, h * 0.606, 2.0, 1.15, -0.2, 0, Math.PI * 2);
    ctx.ellipse(cx + 3.6, h * 0.606, 2.0, 1.15, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Subtle nasolabial & cheekbone contour shading
    for (const side of [-1, 1]) {
      const ch = ctx.createRadialGradient(cx + side * 24, h * 0.57, 2, cx + side * 24, h * 0.57, 14);
      ch.addColorStop(0, female ? 'rgba(130, 58, 48, 0.14)' : 'rgba(42, 24, 14, 0.22)');
      ch.addColorStop(1, 'rgba(42, 24, 14, 0)');
      ctx.fillStyle = ch;
      ctx.beginPath();
      ctx.arc(cx + side * 24, h * 0.57, 14, 0, Math.PI * 2);
      ctx.fill();

      // Jaw edge contour
      ctx.strokeStyle = 'rgba(34, 18, 10, 0.16)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(cx + side * 9, h * 0.62);
      ctx.quadraticCurveTo(cx + side * 14, h * 0.67, cx + side * 11, h * 0.72);
      ctx.stroke();
    }

    // Realistic beard / stubble / mustache shading along male jawline
    if (!female && beardStyle !== 'none') {
      if (beardStyle === 'stubble') {
        ctx.fillStyle = 'rgba(24, 17, 13, 0.28)';
        ctx.beginPath();
        ctx.ellipse(cx, h * 0.735, 31, 22, 0, 0, Math.PI);
        ctx.fill();
        ctx.fillRect(cx - 15, h * 0.638, 30, 5.2);
        // Fine stubble dots
        ctx.fillStyle = 'rgba(18, 13, 10, 0.24)';
        for (let i = 0; i < 95; i++) {
          const sx = cx + ((i * 37) % 52) - 26;
          const sy = h * 0.64 + ((i * 29) % 44);
          ctx.fillRect(sx, sy, 1.3, 1.3);
        }
      } else if (beardStyle === 'trimmed') {
        ctx.fillStyle = 'rgba(18, 13, 10, 0.76)';
        ctx.beginPath();
        ctx.moveTo(cx - 34, h * 0.57);
        ctx.quadraticCurveTo(cx - 28, h * 0.85, cx, h * 0.885);
        ctx.quadraticCurveTo(cx + 28, h * 0.85, cx + 34, h * 0.57);
        ctx.lineTo(cx + 24, h * 0.645);
        ctx.quadraticCurveTo(cx, h * 0.76, cx - 24, h * 0.645);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(16, 12, 9, 0.82)';
        ctx.beginPath();
        ctx.ellipse(cx, h * 0.652, 13.5, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (beardStyle === 'mustache') {
        ctx.fillStyle = 'rgba(18, 13, 10, 0.84)';
        ctx.beginPath();
        ctx.ellipse(cx, h * 0.652, 14.5, 4.0, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Natural sculpted lips (upper bow + lower fuller lip + subtle highlight)
    ctx.fillStyle = female ? '#8c3939' : '#764336';
    ctx.beginPath();
    ctx.moveTo(cx - 10.5, h * 0.695);
    ctx.quadraticCurveTo(cx - 4.5, h * 0.676, cx, h * 0.686);
    ctx.quadraticCurveTo(cx + 4.5, h * 0.676, cx + 10.5, h * 0.695);
    ctx.quadraticCurveTo(cx, h * 0.718, cx - 10.5, h * 0.695);
    ctx.fill();

    ctx.strokeStyle = 'rgba(34, 15, 11, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - 10.2, h * 0.695);
    ctx.lineTo(cx + 10.2, h * 0.695);
    ctx.stroke();

    ctx.fillStyle = female ? 'rgba(255, 224, 224, 0.25)' : 'rgba(255, 228, 206, 0.14)';
    ctx.beginPath();
    ctx.ellipse(cx, h * 0.704, 4.4, 1.3, 0, 0, Math.PI * 2);
    ctx.fill();

    return this.register(c, 1, 1, true, false);
  }

  /**
   * Authentic Bangladeshi woven clothing textures (256x256) with zippers, collars, buttons, denim seams & fabric AO.
   */
  createClothingTexture(
    style: 'shirt' | 'panjabi' | 'denim' | 'saree' | 'salwar' | 'lungi' | 'jacket',
    baseHex: string,
    accentHex = '#d9b56c'
  ): THREE.CanvasTexture {
    const s = 256;
    const [c, ctx] = this.makeCanvas(s, s);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, s, s);

    if (style === 'jacket') {
      // Matte street leather / heavy canvas bomber weave + vertical zipper + pocket seams + lapels
      ctx.fillStyle = 'rgba(255,255,255,0.035)';
      for (let i = 0; i < s; i += 4) ctx.fillRect(0, i, s, 1);
      // Center seam & metallic zipper (u = 0.25 on Lathe/Cylinder front or 0.5 -> draw both subtle or center 0.25+0.5)
      for (const zx of [s * 0.25, s * 0.5]) {
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.fillRect(zx - 5, 0, 10, s);
        ctx.fillStyle = 'rgba(218, 224, 232, 0.75)';
        for (let y = 10; y < s - 12; y += 7) {
          ctx.fillRect(zx - 1.5, y, 3, 3.5);
        }
      }
      // Subtle stitched side pockets & shoulder yoke
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(18, s * 0.14, s - 36, 1);
      ctx.strokeRect(s * 0.08, s * 0.54, 42, 48);
      ctx.strokeRect(s * 0.36, s * 0.54, 42, 48);
      ctx.setLineDash([]);
      // Ribbed bottom hem
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(0, s - 22, s, 22);
      for (let x = 0; x < s; x += 6) {
        ctx.fillStyle = 'rgba(255,255,255,0.07)';
        ctx.fillRect(x, s - 22, 2, 22);
      }
    } else if (style === 'lungi') {
      ctx.fillStyle = 'rgba(248, 244, 232, 0.34)';
      for (let i = 0; i < s; i += 32) {
        ctx.fillRect(i, 0, 6, s);
        ctx.fillRect(0, i, s, 6);
      }
      ctx.fillStyle = 'rgba(12, 16, 22, 0.36)';
      for (let i = 16; i < s; i += 32) {
        ctx.fillRect(i, 0, 10, s);
        ctx.fillRect(0, i, s, 8);
      }
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.28;
      for (let i = 0; i < s; i += 64) {
        ctx.fillRect(i + 8, 0, 4, s);
        ctx.fillRect(0, i + 8, s, 4);
      }
      ctx.globalAlpha = 1;
    } else if (style === 'shirt') {
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      for (let x = 0; x < s; x += 14) ctx.fillRect(x, 0, 2, s);
      ctx.fillStyle = 'rgba(0,0,0,0.07)';
      for (let y = 0; y < s; y += 18) ctx.fillRect(0, y, s, 2);
      // Button placket along front seam + crisp stitching & chest pocket
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(s * 0.47, 0, 14, s);
      ctx.fillStyle = 'rgba(248,244,234,0.82)';
      for (let by = 28; by < s - 18; by += 32) {
        ctx.beginPath();
        ctx.arc(s * 0.5, by, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(s * 0.58, s * 0.22, 34, 38);
      // Collar fold shading at top
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(0, 0, s, 14);
    } else if (style === 'panjabi') {
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      for (let y = 0; y < s; y += 6) ctx.fillRect(0, y, s, 1.5);
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.78;
      ctx.fillRect(s * 0.44, 0, 28, s * 0.54);
      ctx.globalAlpha = 1;
      ctx.fillStyle = baseHex;
      ctx.fillRect(s * 0.465, 8, 16, s * 0.46);
      ctx.fillStyle = accentHex;
      for (let by = 22; by < s * 0.48; by += 20) {
        ctx.fillRect(s * 0.485, by, 6, 6);
      }
    } else if (style === 'denim') {
      // Diagonal twill denim weave + subtle vertical thigh fade + double amber outseam stitch
      ctx.strokeStyle = 'rgba(220, 232, 248, 0.08)';
      ctx.lineWidth = 1.5;
      for (let i = -s; i < s * 2; i += 6) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i - s, s);
        ctx.stroke();
      }
      const wear = ctx.createLinearGradient(0, 0, s, 0);
      wear.addColorStop(0, 'rgba(0,0,0,0.24)');
      wear.addColorStop(0.5, 'rgba(224,236,252,0.13)');
      wear.addColorStop(1, 'rgba(0,0,0,0.24)');
      ctx.fillStyle = wear;
      ctx.fillRect(0, 0, s, s);
      // Contrast amber denim side seam & knee crease
      ctx.strokeStyle = 'rgba(202, 148, 72, 0.48)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(s * 0.04, 0);
      ctx.lineTo(s * 0.04, s);
      ctx.moveTo(s * 0.96, 0);
      ctx.lineTo(s * 0.96, s);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (style === 'saree') {
      ctx.fillStyle = accentHex;
      ctx.fillRect(0, s - 44, s, 36);
      ctx.fillStyle = 'rgba(20,10,8,0.34)';
      ctx.fillRect(0, s - 48, s, 6);
      ctx.fillRect(0, s - 28, s, 4);
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.48;
      for (let y = 32; y < s - 56; y += 44) {
        for (let x = (y % 88 === 32 ? 16 : 40); x < s; x += 48) {
          ctx.beginPath();
          ctx.moveTo(x, y - 8);
          ctx.lineTo(x + 8, y);
          ctx.lineTo(x, y + 8);
          ctx.lineTo(x - 8, y);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    } else if (style === 'salwar') {
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.56;
      ctx.fillRect(0, s - 28, s, 20);
      ctx.fillRect(s * 0.35, 0, s * 0.30, 58);
      for (let y = 74; y < s - 36; y += 34) {
        for (let x = 24; x < s; x += 42) {
          ctx.beginPath();
          ctx.arc(x, y, 4.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    // Subtle fabric fold wrinkles + vertical AO shading
    ctx.strokeStyle = 'rgba(0,0,0,0.09)';
    ctx.lineWidth = 3;
    for (let w = 0; w < 5; w++) {
      const wy = s * (0.28 + w * 0.14);
      ctx.beginPath();
      ctx.moveTo(s * 0.12, wy);
      ctx.quadraticCurveTo(s * 0.5, wy + (w % 2 === 0 ? 7 : -6), s * 0.88, wy + 2);
      ctx.stroke();
    }

    const ao = ctx.createLinearGradient(0, 0, 0, s);
    ao.addColorStop(0, 'rgba(255,255,255,0.09)');
    ao.addColorStop(0.5, 'rgba(0,0,0,0)');
    ao.addColorStop(1, 'rgba(0,0,0,0.32)');
    ctx.fillStyle = ao;
    ctx.fillRect(0, 0, s, s);

    return this.register(c, 1, 1, true, false);
  }

  /** Weathered striped poly-tarpaulin texture for GPU-instanced Bangladeshi footpath hawker awnings. */
  createTarpaulinTexture(): THREE.CanvasTexture {
    const s = 128;
    const [c, ctx] = this.makeCanvas(s, s);
    ctx.fillStyle = '#ececec';
    ctx.fillRect(0, 0, s, s);
    for (let x = 0; x < s; x += 16) {
      ctx.fillStyle = x % 32 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(20,24,28,0.22)';
      ctx.fillRect(x, 0, 16, s);
    }
    // Woven HDPE crosshatch lines + dust at edges
    ctx.strokeStyle = 'rgba(0,0,0,0.09)';
    ctx.lineWidth = 1;
    for (let i = 0; i < s; i += 8) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(s, i);
      ctx.stroke();
    }
    const edge = ctx.createLinearGradient(0, 0, 0, s);
    edge.addColorStop(0, 'rgba(30,24,18,0.34)');
    edge.addColorStop(0.2, 'rgba(0,0,0,0)');
    edge.addColorStop(0.8, 'rgba(0,0,0,0)');
    edge.addColorStop(1, 'rgba(30,24,18,0.42)');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, s, s);
    return this.register(c, 1, 1, true, true);
  }

  /** Traditional Bengali 21st February Alpana walkway motif for Central Shaheed Minar steps. */
  createAlpanaTexture(): THREE.CanvasTexture {
    const [c, ctx] = this.makeCanvas(256, 256);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#f8f5ec';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, 236, 236);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(20, 20, 216, 216);

    // Central lotus mandala
    ctx.save();
    ctx.translate(128, 128);
    for (let i = 0; i < 12; i++) {
      ctx.rotate((Math.PI * 2) / 12);
      ctx.fillStyle = i % 2 === 0 ? '#f8f5ec' : '#fde68a';
      ctx.beginPath();
      ctx.ellipse(0, -56, 12, 28, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fffbeb';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
    return this.register(c, 1, 1, true, false);
  }

  /** Brightly lit crimson-velvet gold jewelry showcase texture for Kalir Bazar Swarnapatti shops. */
  createGoldDisplayTexture(): THREE.CanvasTexture {
    const [c, ctx] = this.makeCanvas(256, 128);
    const bg = ctx.createLinearGradient(0, 0, 0, 128);
    bg.addColorStop(0, '#5a1118');
    bg.addColorStop(1, '#2c060a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 128);

    // Warm overhead LED strip sheen
    const led = ctx.createLinearGradient(0, 0, 0, 36);
    led.addColorStop(0, 'rgba(255, 242, 188, 0.55)');
    led.addColorStop(1, 'rgba(255, 242, 188, 0)');
    ctx.fillStyle = led;
    ctx.fillRect(0, 0, 256, 36);

    // Gold necklace busts & shimmering bangle rows
    for (let x = 28; x < 240; x += 50) {
      ctx.fillStyle = '#3b090f';
      ctx.beginPath();
      ctx.moveTo(x - 16, 108);
      ctx.lineTo(x - 10, 44);
      ctx.lineTo(x + 10, 44);
      ctx.lineTo(x + 16, 108);
      ctx.closePath();
      ctx.fill();

      // Layered 22K gold haar (bridal necklace)
      ctx.strokeStyle = '#ffd54f';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(x, 48, 12, 0.25, Math.PI - 0.25);
      ctx.stroke();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(x, 54, 15, 0.2, Math.PI - 0.2);
      ctx.stroke();

      // Pendant glint
      ctx.fillStyle = '#fff7cc';
      ctx.beginPath();
      ctx.arc(x, 70, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle glass frame & diagonal reflection
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 252, 124);
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(75, 0);
    ctx.lineTo(35, 128);
    ctx.lineTo(0, 128);
    ctx.closePath();
    ctx.fill();

    return this.register(c, 1, 1, true, false);
  }

  disposeAll(): void {
    for (const tex of this.textures) {
      tex.dispose();
    }
    this.textures = [];
  }
}
