/** Shared by the backdrop and the lenses, so both show the same picture in the same place. */
export const photoChunk = /* glsl */ `
  uniform sampler2D tA; uniform sampler2D tB;
  uniform float uMix, uBlur, uAspect, uBand, uZoomA, uZoomB, uScrim;
  uniform vec2 uFocusA, uFocusB;
  uniform vec3 uBlue;
  const float TEX = 1920.0 / 835.0;

  vec2 cover(vec2 s, vec2 focus, float zoom) {
    s.y = (s.y - (1.0 - uBand)) / uBand;
    float area = uAspect / uBand;
    vec2 size = area > TEX ? vec2(1.0, TEX / area) : vec2(area / TEX, 1.0);
    size /= zoom;
    vec2 c = clamp(focus, size * 0.5, 1.0 - size * 0.5);
    return clamp(c + (s - 0.5) * size, 0.002, 0.998);
  }
  vec3 soft(sampler2D t, vec2 uv, float blur) {
    if (blur < 0.01) return texture2D(t, uv).rgb;
    float lod = blur * 5.2;
    float r = blur * 0.021;
    vec3 sum = textureLod(t, uv, lod).rgb * 2.0;
    for (int i = 0; i < 12; i++) {
      float a = float(i) * 2.39996;
      float d = sqrt((float(i) + 0.5) / 12.0);
      sum += textureLod(t, uv + vec2(cos(a), sin(a) * TEX) * r * d, lod).rgb;
    }
    return sum / 14.0;
  }
  vec3 photo(vec2 s, float blur) {
    vec3 c = soft(tA, cover(s, uFocusA, uZoomA), blur);
    if (uMix > 0.001) c = mix(c, soft(tB, cover(s, uFocusB, uZoomB), blur), uMix);
    // Lower down the blue reaches further, so headings stay readable over the bright shop windows.
    float low = 0.2 * (1.0 - smoothstep(0.42, 0.62, s.y));
    float shade = uBand < 0.99
      ? 1.0 - smoothstep(1.0 - uBand, 1.0 - uBand + 0.16, s.y)
      : 0.93 * (1.0 - smoothstep(0.12 + low, 0.66 + low * 0.6, s.x));
    return mix(c, uBlue, shade * uScrim);
  }
`

export const backdropVertex = /* glsl */ `
  varying vec2 vS;
  void main() { vS = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.9999, 1.0); }
`

export const backdropFragment = /* glsl */ `
  varying vec2 vS;
  ${photoChunk}
  uniform float uStudio;
  uniform vec3 uInner, uOuter;
  uniform vec2 uLight;
  void main() {
    vec3 c = uInner;
    if (uStudio < 0.999) c = photo(vS, uBlur);
    if (uStudio > 0.001) {
      vec2 d = (vS - uLight) * vec2(uAspect, 1.0);
      float g = smoothstep(0.05, 1.15, length(d));
      vec3 st = mix(uInner, uOuter, g);
      float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
      c = mix(c, st + (n - 0.5) * 0.008, uStudio);
    }
    gl_FragColor = vec4(c, 1.0);
  }
`

export const lensVertex = /* glsl */ `
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  void main() {
    vUv = uv;
    vN = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`

export const lensFragment = /* glsl */ `
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  ${photoChunk}
  uniform vec2 uRes;
  uniform float uWindow, uBend, uSide;
  uniform float uDark, uBlueCut, uCoat, uBifocal, uTrifocal, uProgressive, uOpacity;

  float lineAt(float d) { return 1.0 - smoothstep(0.0, 0.022, abs(d)); }

  void main() {
    vec3 n = normalize(vN);
    float facing = abs(dot(n, vV));
    float rim = pow(1.0 - facing, 2.0);
    float edge = smoothstep(0.8, 1.0, length(vUv));

    // Reflection of a tall window, sliding as the glasses turn.
    float slide = n.x * 1.9 + vUv.x * 0.55 + vUv.y * 0.38;
    float glare = smoothstep(0.16, 0.26, slide) * (1.0 - smoothstep(0.42, 0.5, slide));
    glare += 0.6 * smoothstep(0.55, 0.6, slide) * (1.0 - smoothstep(0.66, 0.7, slide));
    float coated = uCoat * step(0.0, uSide);
    // To explain a coating, the reflection must be visible from any angle.
    float d = vUv.x * 0.7 + vUv.y;
    float fixedGlare = smoothstep(-0.12, 0.0, d) * (1.0 - smoothstep(0.34, 0.44, d)) + 0.8 * smoothstep(0.56, 0.62, d) * (1.0 - smoothstep(0.74, 0.8, d));
    glare = mix(glare, fixedGlare * 1.5, uCoat) * mix(1.0, 0.04, coated);
    glare = mix(glare, fixedGlare * 0.8, uBlueCut);

    vec3 tint = mix(mix(vec3(0.70, 0.86, 0.99), vec3(0.16, 0.45, 0.82), edge * 0.55 + rim * 0.4), vec3(0.10, 0.13, 0.17), uDark);
    float a = mix(0.36, 0.86 - 0.18 * smoothstep(0.4, -1.0, vUv.y), uDark);
    tint = mix(tint, vec3(0.93, 0.92, 0.80), uBlueCut * 0.8);
    a += uBlueCut * 0.16;
    vec3 glow = mix(vec3(1.0), vec3(0.30, 0.42, 1.0), uBlueCut);

    // Reading windows, seen from the front of the lens.
    vec2 p = vec2(vUv.x * uSide + 0.12, vUv.y);
    float mark = 0.0, fill = 0.0;
    if (uBifocal > 0.01) {
      float inside = max(p.y + 0.18, length((p - vec2(0.0, -0.18)) * vec2(1.0, 0.86)) - 0.46);
      mark += lineAt(inside) * uBifocal;
      fill += (1.0 - smoothstep(0.0, 0.01, inside)) * uBifocal;
    }
    if (uTrifocal > 0.01) {
      float body = max(p.y + 0.02, max(abs(p.x) - 0.5, -p.y - 0.78));
      mark += lineAt(body) * uTrifocal;
      mark += lineAt(p.y + 0.3) * step(abs(p.x), 0.5) * uTrifocal;
      fill += (1.0 - smoothstep(0.0, 0.01, body)) * uTrifocal * (p.y < -0.3 ? 1.0 : 0.5);
    }
    if (uProgressive > 0.01) {
      float corridor = 1.0 - smoothstep(0.1, 0.34 + 0.3 * smoothstep(-0.2, -0.8, p.y), abs(p.x));
      fill += smoothstep(0.35, -0.75, p.y) * corridor * uProgressive * 1.25;
    }
    tint = mix(tint, vec3(0.20, 0.52, 0.93), clamp(fill, 0.0, 1.0) * 0.75);
    a = clamp(a + fill * 0.3 + rim * 0.35 + edge * 0.24, 0.0, 1.0);

    vec3 real = mix(tint, glow, clamp(glare * mix(0.6, 0.35, uDark), 0.0, 1.0));
    real = mix(real, vec3(0.05, 0.27, 0.62), clamp(mark, 0.0, 1.0));
    a = clamp(a + glare * 0.5 + mark, 0.0, 1.0);

    vec2 s = gl_FragCoord.xy / uRes;
    if (uWindow > 0.001) {
      vec3 view = photo(s - vUv * uBend * 0.02, 0.0);
      view = mix(view, vec3(1.0), clamp(glare * 0.2 * uBend + rim * 0.1 * uBend, 0.0, 1.0));
      view *= 1.0 + 0.1 * uBend;
      real = mix(real, view, uWindow);
      a = mix(a, 1.0, uWindow);
    }
    gl_FragColor = vec4(real, a * uOpacity);
  }
`
