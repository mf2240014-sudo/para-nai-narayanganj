import * as THREE from 'three';

export interface RiverWaterUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uNight: THREE.IUniform<number>;
  uRain: THREE.IUniform<number>;
  uSunDir: THREE.IUniform<THREE.Vector3>;
  uMoonDir: THREE.IUniform<THREE.Vector3>;
  uFogColor: THREE.IUniform<THREE.Color>;
  uFogDensity: THREE.IUniform<number>;
  uMinX: THREE.IUniform<number>;
  uMaxX: THREE.IUniform<number>;
}

/**
 * Custom GLSL shader simulating realistic Bangladeshi alluvial river water
 * (Shitalakshya & Meghna): murky greenish-brown silt color, muddy shoreline
 * shallow blend, gentle flowing multi-layer ripples, monsoon raindrop rings,
 * Fresnel sky reflection, golden-hour specular sun glitter, and matching FogExp2 haze.
 */
export function createBangladeshiRiverMaterial(
  minX: number,
  maxX: number,
  initialFogColor: THREE.Color,
  initialFogDensity: number
): { material: THREE.ShaderMaterial; uniforms: RiverWaterUniforms } {
  const uniforms: RiverWaterUniforms = {
    uTime: { value: 0 },
    uNight: { value: 0 },
    uRain: { value: 0 },
    uSunDir: { value: new THREE.Vector3(-0.62, 0.22, -0.75).normalize() },
    uMoonDir: { value: new THREE.Vector3(0.42, 0.56, -0.71).normalize() },
    uFogColor: { value: initialFogColor.clone() },
    uFogDensity: { value: initialFogDensity },
    uMinX: { value: minX },
    uMaxX: { value: maxX },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;

      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        // Subtle slow river swell
        float swell = sin(wp.z * 0.08 + uTime * 1.15) * 0.045
                    + cos(wp.x * 0.14 - uTime * 0.85) * 0.03;
        wp.y += swell;
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      precision highp float;

      uniform float uTime;
      uniform float uNight;
      uniform float uRain;
      uniform vec3 uSunDir;
      uniform vec3 uMoonDir;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform float uMinX;
      uniform float uMaxX;

      varying vec3 vWorldPos;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      // Multi-directional flowing river wave height
      float waveHeight(vec2 p, float t) {
        float flow = t * 1.25;
        float h = 0.0;
        // Broad river current swells (flowing south along +Z)
        h += sin(p.x * 0.42 + p.y * 0.24 - flow * 0.9) * 0.26;
        h += sin(p.x * -0.28 + p.y * 0.56 - flow * 1.35) * 0.20;
        // Layered wind ripples via cheap value noise
        h += (vnoise(p * vec2(0.55, 0.34) + vec2(t * 0.18, -flow * 0.42)) - 0.5) * 0.38;
        h += (vnoise(p * vec2(1.45, 1.05) + vec2(-t * 0.36, -flow * 0.85)) - 0.5) * 0.22;
        h += (vnoise(p * vec2(3.1, 2.5) + vec2(t * 0.52, -flow * 1.25)) - 0.5) * 0.10;

        // Monsoon raindrop concentric rings when raining
        if (uRain > 0.02) {
          vec2 cell = floor(p * 0.72);
          vec2 local = fract(p * 0.72) - 0.5;
          float rnd = hash21(cell);
          float phase = fract(t * 1.45 + rnd * 6.28);
          float dist = length(local);
          float ring = sin((dist - phase * 0.48) * 38.0) * exp(-dist * 7.5) * (1.0 - phase);
          h += ring * 0.22 * uRain;
        }
        return h;
      }

      void main() {
        vec2 wp = vWorldPos.xz;
        float distCam = length(cameraPosition - vWorldPos);

        // Analytic-style finite-difference normal perturbation (attenuated gently with distance to prevent aliasing)
        float eps = mix(0.18, 0.55, clamp(distCam / 180.0, 0.0, 1.0));
        float hC = waveHeight(wp, uTime);
        float hX = waveHeight(wp + vec2(eps, 0.0), uTime);
        float hZ = waveHeight(wp + vec2(0.0, eps), uTime);
        float slope = mix(0.28, 0.09, clamp(distCam / 210.0, 0.0, 1.0));
        vec3 N = normalize(vec3((hC - hX) * slope / eps, 1.0, (hC - hZ) * slope / eps));

        vec3 V = normalize(cameraPosition - vWorldPos);
        float NoV = max(dot(N, V), 0.001);

        // Distance to nearest riverbank for realistic muddy silt & subtle bank foam
        float edgeDist = min(abs(vWorldPos.x - uMinX), abs(uMaxX - vWorldPos.x));
        float shallow = 1.0 - smoothstep(0.0, 8.5, edgeDist);
        float bankFoam = (1.0 - smoothstep(0.0, 1.45, edgeDist))
                       * smoothstep(0.08, 0.42, hC + 0.25);

        // Authentic Shitalakshya / Meghna murky greenish-brown alluvial river colors
        float siltPatch = vnoise(wp * 0.055 + vec2(0.0, -uTime * 0.08));
        vec3 deepDay = mix(vec3(0.075, 0.135, 0.105), vec3(0.115, 0.155, 0.095), siltPatch);
        vec3 shallowDay = vec3(0.205, 0.188, 0.118); // Muddy khaki-brown silt along embankments
        vec3 baseDay = mix(deepDay, shallowDay, shallow * 0.78);

        // Slightly more muted olive-brown under overcast monsoon rain
        baseDay = mix(baseDay, vec3(0.085, 0.105, 0.085), uRain * 0.45);

        vec3 baseNight = mix(vec3(0.014, 0.026, 0.032), vec3(0.025, 0.028, 0.024), shallow);
        vec3 waterCol = mix(baseDay, baseNight, uNight);

        // Schlick Fresnel sky reflection
        float fresnel = 0.03 + 0.78 * pow(1.0 - NoV, 3.6);
        vec3 R = reflect(-V, N);
        float skyH = clamp(R.y, 0.0, 1.0);

        vec3 skyDayRefl = mix(vec3(0.84, 0.56, 0.34), vec3(0.28, 0.34, 0.42), smoothstep(0.0, 0.55, skyH));
        skyDayRefl = mix(skyDayRefl, vec3(0.32, 0.37, 0.42), uRain * 0.72);
        vec3 skyNightRefl = mix(vec3(0.11, 0.11, 0.15), vec3(0.03, 0.05, 0.11), smoothstep(0.0, 0.5, skyH));
        vec3 reflCol = mix(skyDayRefl, skyNightRefl, uNight);

        vec3 col = mix(waterCol, reflCol, fresnel * 0.76);

        // Warm subsurface murky scatter on backlit wave crests
        float crest = clamp((hC + 0.22) * 1.4, 0.0, 1.0);
        col += vec3(0.14, 0.15, 0.06) * crest * (1.0 - uNight) * (1.0 - uRain * 0.7) * 0.18;

        // Golden-hour specular sun reflection track (broad amber sheen + crisp water glitter)
        vec3 L = normalize(uSunDir);
        vec3 H = normalize(L + V);
        float NoH = max(dot(N, H), 0.0);
        float sunVis = (1.0 - uNight) * (1.0 - uRain * 0.8);
        float specBroad = pow(NoH, 24.0) * 0.42;
        float specSharp = pow(NoH, 190.0) * 2.1;
        col += vec3(1.0, 0.76, 0.44) * (specBroad + specSharp) * sunVis;

        // Subtle cool moon reflection + distant warm bank-lamp shimmer at night
        vec3 Lm = normalize(uMoonDir);
        vec3 Hm = normalize(Lm + V);
        float moonSpec = pow(max(dot(N, Hm), 0.0), 85.0) * 0.55 * uNight * (1.0 - uRain * 0.6);
        col += vec3(0.72, 0.82, 0.98) * moonSpec;

        float cityShimmer = smoothstep(0.22, 0.55, sin(wp.y * 0.22) * 0.5 + 0.5)
                          * (1.0 - smoothstep(0.0, 16.0, edgeDist))
                          * pow(clamp(hC + 0.45, 0.0, 1.0), 3.0) * uNight;
        col += vec3(0.95, 0.62, 0.25) * cityShimmer * 0.22;

        // Gentle muddy beige waterline ripple foam along embankment edges
        vec3 foamCol = mix(vec3(0.56, 0.52, 0.42), vec3(0.12, 0.14, 0.15), uNight);
        col = mix(col, foamCol, bankFoam * 0.34);

        // Exponential distance fog matching scene.fog (FogExp2)
        float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * distCam * distCam);
        col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  return { material, uniforms };
}
