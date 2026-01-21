import './style.css';
import {
  CRTViewportRenderer,
  DomShaderViewport,
  WebGLShaderViewportRenderer,
  type DomShaderViewportRenderer
} from './DomShaderViewport';
import type { CRTScreenSceneParameters } from './CRTScreenScene';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) {
  throw new Error('Missing #app container');
}

app.innerHTML = `
  <div class="page">
    <header class="hero" box-="double">
      <div class="hero-top">
        <span is-="badge" variant-="mauve" cap-="round">CRT VIEWPORT</span>
        <span is-="badge" variant-="teal" cap-="round">WEBTUI</span>
      </div>
      <h1>Shader viewport for any DOM element.</h1>
      <p>
        CRT Runner captures a target element, renders it into a texture, and
        runs it through fragment shaders so you can wrap real, interactive DOM
        with CRT, refraction, and custom effects. The shader canvas stays fixed
        while the live content remains clickable, typable, and scrollable.
      </p>
      <div class="hero-actions">
        <button type="button" box-="square" size-="small" variant-="green">Launch Demo</button>
        <button type="button" box-="square" size-="small" variant-="blue">Read the Docs</button>
      </div>
      <div class="shader-picker" box-="square">
        <div class="shader-header">
          <span is-="badge" variant-="yellow" cap-="round">Viewport Shader</span>
          <span is-="badge" variant-="sky" cap-="round">Default: Refraction</span>
        </div>
        <div class="shader-buttons" role="radiogroup" aria-label="Shader selection">
          <label class="shader-option" box-="square">
            <input type="radio" name="shader" value="refraction" data-shader="refraction" checked />
            Refraction
          </label>
          <label class="shader-option" box-="square">
            <input type="radio" name="shader" value="wave" data-shader="wave" />
            Wave
          </label>
          <label class="shader-option" box-="square">
            <input type="radio" name="shader" value="pincushion" data-shader="pincushion" />
            Pincushion
          </label>
          <label class="shader-option" box-="square">
            <input type="radio" name="shader" value="chromatic" data-shader="chromatic" />
            Chromatic
          </label>
          <label class="shader-option" box-="square">
            <input type="radio" name="shader" value="halftone" data-shader="halftone" />
            Halftone
          </label>
          <label class="shader-option" box-="square">
            <input type="radio" name="shader" value="posterize" data-shader="posterize" />
            Posterize
          </label>
          <label class="shader-option" box-="square">
            <input type="radio" name="shader" value="glitch" data-shader="glitch" />
            Glitch
          </label>
          <label class="shader-option" box-="square">
            <input type="radio" name="shader" value="vhs" data-shader="vhs" />
            VHS
          </label>
          <label class="shader-option" box-="square">
            <input type="radio" name="shader" value="scanline" data-shader="scanline" />
            Scanline
          </label>
          <label class="shader-option" box-="square">
            <input type="radio" name="shader" value="pixelate" data-shader="pixelate" />
            Pixelate
          </label>
          <label class="shader-option" box-="square">
            <input type="radio" name="shader" value="edges" data-shader="edges" />
            Edges
          </label>
          <label class="shader-option" box-="square">
            <input type="radio" name="shader" value="tiltshift" data-shader="tiltshift" />
            TiltShift
          </label>
          <label class="shader-option" box-="square">
            <input type="radio" name="shader" value="crtcheap" data-shader="crtcheap" />
            CRT Cheap
          </label>
          <label class="shader-option" box-="square">
            <input type="radio" name="shader" value="crt" data-shader="crt" />
            CRT
          </label>
        </div>
      </div>
    </header>

    <main class="content-grid">
      <section class="crt-viewport" box-="double">
        <div class="crt-scroll" data-crt-scroll="true">
          <div class="target-content">
            <div class="panel-header">
              <div class="panel-title">
                <span is-="badge" variant-="sapphire" cap-="round">Target Element</span>
                <h2>Captured DOM Surface</h2>
              </div>
              <span is-="badge" variant-="green" cap-="round">Interactive</span>
            </div>
            <p>
              This panel is the live DOM being sampled. DomShaderViewport
              snapshots it into a texture and renders a fixed shader overlay,
              while the content scrolls behind it using native overflow. Use
              the controls below to verify pointer events pass through.
            </p>
            <div is-="separator"></div>
            <form class="control-form" autocomplete="off">
              <label class="form-field">
                <span is-="badge" variant-="background2" cap-="round">Target ID</span>
                <input type="text" name="callsign" value="crt-demo" />
              </label>
              <div class="field-row">
                <div class="radio-group" box-="square">
                  <span is-="badge" variant-="peach" cap-="round">Preset</span>
                  <label>
                    <input type="radio" name="mode" value="Documentation" checked />
                    Documentation
                  </label>
                  <label>
                    <input type="radio" name="mode" value="Dashboard" />
                    Dashboard
                  </label>
                  <label>
                    <input type="radio" name="mode" value="Story" />
                    Story
                  </label>
                </div>
                <div class="radio-group" box-="square">
                  <span is-="badge" variant-="peach" cap-="round">Profile</span>
                  <label>
                    <input type="radio" name="priority" value="Mid" checked />
                    Mid
                  </label>
                  <label>
                    <input type="radio" name="priority" value="Low" />
                    Low
                  </label>
                  <label>
                    <input type="radio" name="priority" value="High" />
                    High
                  </label>
                </div>
              </div>
              <label class="form-field">
                <span is-="badge" variant-="background2" cap-="round">Capture Budget</span>
                <input type="range" name="gain" min="0" max="100" value="72" bar-="thick" />
              </label>
              <label class="form-field">
                <span is-="badge" variant-="background2" cap-="round">Notes</span>
                <textarea name="notes" rows="3">Swap shaders or drop in your own fragment effect.</textarea>
              </label>
              <div class="toggle-row">
                <label>
                  <input type="checkbox" name="autolock" is-="switch" checked />
                  Keep interactions live
                </label>
                <label>
                  <input type="checkbox" name="beam" is-="switch" checked />
                  Prefer native scroll
                </label>
              </div>
              <div class="control-buttons">
                <button type="button" box-="square" size-="small" variant-="green" data-action="commit">Commit</button>
                <button type="button" box-="square" size-="small" variant-="red" data-action="clear">Clear</button>
              </div>
            </form>
            <div is-="separator"></div>
            <div class="live-echo" box-="square">
              <span is-="badge" variant-="peach" cap-="round">Live Inputs</span>
              <div is-="pre" size-="small" data-echo>Target crt-demo | Preset Documentation | Profile Mid | Budget 72%</div>
            </div>
            <table class="stat-table">
              <colgroup>
                <col style="width: 35%" />
                <col style="width: 25%" />
                <col style="width: 40%" />
              </colgroup>
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>Value</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Capture</td>
                  <td>92%</td>
                  <td>ready</td>
                </tr>
                <tr>
                  <td>Latency</td>
                  <td>-1.4</td>
                  <td>ms</td>
                </tr>
                <tr>
                  <td>Frame</td>
                  <td>8.7</td>
                  <td>fps</td>
                </tr>
              </tbody>
            </table>
            <div class="signal-row">
              <span is-="badge" variant-="sky" cap-="round">Capture Budget</span>
              <div
                is-="progress"
                data-signal
                style="--progress-value: 72; --progress-max: 100; --progress-value-background: var(--teal); --progress-empty-background: var(--background1);"
                role="progressbar"
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow="72"
              >72%</div>
            </div>
            <div is-="separator"></div>
            <div class="log" box-="square">
              <span is-="badge" variant-="mauve" cap-="round">Capture Log</span>
              <ul marker-="tree">
                <li><strong>09:41</strong> Target element registered for capture.</li>
                <li><strong>09:43</strong> DomShaderViewport started its render loop.</li>
                <li><strong>09:46</strong> Texture refresh triggered on input or scroll.</li>
                <li><strong>09:50</strong> Overlay canvas stays fixed and interactive.</li>
              </ul>
            </div>
            <div class="usage" box-="square">
              <span is-="badge" variant-="yellow" cap-="round">Usage Ideas</span>
              <ul marker-="tree">
                <li>Wrap product docs with cinematic shaders.</li>
                <li>Theme dashboards or data walls with refraction.</li>
                <li>Build interactive essays with scroll-driven visuals.</li>
                <li>Add CRT overlays to game HUDs or tools.</li>
                <li>Prototype shader effects on live UI.</li>
                <li>Switch shaders without breaking input handling.</li>
                <li>Keep native scroll for long-form content.</li>
                <li>Drop in custom fragment shaders at runtime.</li>
                <li>Use for onboarding, demos, or streaming overlays.</li>
                <li>Demonstrate WebGL effects on real HTML.</li>
                <li>Pair with performance stats for tuning.</li>
                <li>Ship themed experiences with minimal markup.</li>
              </ul>
            </div>
          </div>
        </div>
        <div
          class="scroll-indicator"
          data-scroll-indicator
          role="progressbar"
          aria-label="Scroll position"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="0"
        >
          <span class="scroll-track"></span>
          <span class="scroll-thumb" data-scroll-thumb></span>
        </div>
      </section>

      <section class="shader-controls" box-="double">
        <div class="panel-header">
          <div class="panel-title">
            <span is-="badge" variant-="lavender" cap-="round">Shader Controls</span>
            <h3>Active Shader Tuning</h3>
          </div>
          <span is-="badge" variant-="green" cap-="round" data-active-shader>Refraction</span>
        </div>
        <p class="panel-copy" data-control-description>
          Adjust the look of the active shader. Switch shaders above to load new controls.
        </p>
        <div is-="separator"></div>
        <div class="shader-form" data-control-stack></div>
      </section>
    </main>
  </div>
`;

const REFRACTION_SHADER = `
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
uniform float uStrength;
uniform float uSpeed;
uniform float uScale;
uniform float uMix;
varying vec2 vUv;

void main() {
  vec2 center = vec2(0.5);
  vec2 uv = vUv;
  vec2 dir = uv - center;
  float dist = length(dir);
  float frequency = mix(8.0, 32.0, clamp(uScale, 0.0, 1.0));
  float ripple =
    sin(dist * frequency - uTime * (0.8 + uSpeed * 2.2)) * (0.003 + 0.022 * uStrength);
  vec2 offset = dir / max(dist, 0.0001) * ripple;
  vec2 refracted = clamp(uv + offset, 0.0, 1.0);
  vec3 base = texture2D(uTexture, uv).rgb;
  vec3 warped = texture2D(uTexture, refracted).rgb;
  vec3 color = mix(base, warped, clamp(uMix, 0.0, 1.0));
  gl_FragColor = vec4(color, 1.0);
}
`;

const CHROMATIC_SHADER = `
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
uniform float uStrength;
uniform float uSpeed;
uniform float uMix;
uniform float uSpin;
varying vec2 vUv;

void main() {
  vec2 center = vec2(0.5);
  vec2 dir = vUv - center;
  float angle = (uSpin - 0.5) * 1.8;
  float s = sin(angle);
  float c = cos(angle);
  vec2 rotated = vec2(dir.x * c - dir.y * s, dir.x * s + dir.y * c);
  float dist = length(rotated);
  float shiftBase = mix(0.0015, 0.008, clamp(uStrength, 0.0, 1.0));
  float pulse = 0.7 + 0.3 * sin(uTime * (0.8 + uSpeed * 1.6));
  vec2 shift = rotated / max(dist, 0.0001) * shiftBase * pulse;

  vec4 base = texture2D(uTexture, vUv);
  float r = texture2D(uTexture, vUv + shift).r;
  float b = texture2D(uTexture, vUv - shift).b;
  vec3 split = vec3(r, base.g, b);
  vec3 color = mix(base.rgb, split, clamp(uMix, 0.0, 1.0));

  gl_FragColor = vec4(color, 1.0);
}
`;

const WAVE_SHADER = `
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
uniform float uAmplitude;
uniform float uFrequency;
uniform float uSpeed;
uniform float uMix;
varying vec2 vUv;

void main() {
  vec2 uv = vUv;
  float frequency = mix(3.0, 14.0, clamp(uFrequency, 0.0, 1.0));
  float amplitude = mix(0.0015, 0.02, clamp(uAmplitude, 0.0, 1.0));
  float speed = mix(0.4, 2.8, clamp(uSpeed, 0.0, 1.0));
  uv.x += sin((uv.y + uTime * speed) * frequency) * amplitude;
  uv.y += cos((uv.x + uTime * speed) * frequency) * amplitude * 0.6;
  uv = clamp(uv, 0.0, 1.0);

  vec3 base = texture2D(uTexture, vUv).rgb;
  vec3 warped = texture2D(uTexture, uv).rgb;
  vec3 color = mix(base, warped, clamp(uMix, 0.0, 1.0));
  gl_FragColor = vec4(color, 1.0);
}
`;

const HALFTONE_SHADER = `
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
uniform float uDotSize;
uniform float uContrast;
uniform float uMix;
varying vec2 vUv;

void main() {
  vec3 base = texture2D(uTexture, vUv).rgb;
  float luma = dot(base, vec3(0.299, 0.587, 0.114));
  float dotSize = mix(6.0, 20.0, clamp(uDotSize, 0.0, 1.0));
  vec2 grid = (vUv * uResolution) / dotSize;
  vec2 cell = fract(grid) - 0.5;
  float dist = length(cell);
  float radius = mix(0.48, 0.12, luma);
  float dot = 1.0 - smoothstep(radius - 0.08, radius + 0.08, dist);
  float contrast = mix(0.7, 1.5, clamp(uContrast, 0.0, 1.0));
  vec3 halftone = mix(vec3(0.02), base * contrast, dot);
  vec3 color = mix(base, halftone, clamp(uMix, 0.0, 1.0));
  gl_FragColor = vec4(color, 1.0);
}
`;

const POSTERIZE_SHADER = `
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
uniform float uLevels;
uniform float uContrast;
uniform float uMix;
varying vec2 vUv;

void main() {
  vec3 base = texture2D(uTexture, vUv).rgb;
  float levels = mix(2.0, 12.0, clamp(uLevels, 0.0, 1.0));
  vec3 poster = floor(base * levels) / levels;
  float contrast = mix(0.8, 1.4, clamp(uContrast, 0.0, 1.0));
  poster = (poster - 0.5) * contrast + 0.5;
  vec3 color = mix(base, poster, clamp(uMix, 0.0, 1.0));
  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

const GLITCH_SHADER = `
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
uniform float uAmount;
uniform float uBlockSize;
uniform float uSpeed;
uniform float uChromatic;
uniform float uMix;
varying vec2 vUv;

float rand(vec2 co) {
  return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 uv = vUv;
  float amount = clamp(uAmount, 0.0, 1.0);
  float speed = mix(0.4, 3.0, clamp(uSpeed, 0.0, 1.0));
  float block = mix(8.0, 90.0, clamp(uBlockSize, 0.0, 1.0));
  float line = floor(uv.y * uResolution.y / block);
  float n = rand(vec2(line, uTime * speed));
  float offset = (n - 0.5) * amount * 0.08;
  uv.x += offset;
  float slice = step(0.92, rand(vec2(uTime * speed, line))) * amount;
  uv.y += (rand(vec2(line, uTime)) - 0.5) * 0.02 * slice;
  uv = clamp(uv, 0.0, 1.0);

  vec3 base = texture2D(uTexture, vUv).rgb;
  float chroma = (0.6 + 2.0 * uChromatic) / max(uResolution.x, 1.0);
  float r = texture2D(uTexture, clamp(uv + vec2(chroma, 0.0), 0.0, 1.0)).r;
  float g = texture2D(uTexture, uv).g;
  float b = texture2D(uTexture, clamp(uv - vec2(chroma, 0.0), 0.0, 1.0)).b;
  vec3 glitch = vec3(r, g, b);
  vec3 color = mix(base, glitch, clamp(uMix, 0.0, 1.0));
  gl_FragColor = vec4(color, 1.0);
}
`;

const VHS_SHADER = `
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
uniform float uStrength;
uniform float uNoise;
uniform float uScanline;
uniform float uChroma;
varying vec2 vUv;

float rand(vec2 co) {
  return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 uv = vUv;
  float wobble = sin(uv.y * 30.0 + uTime * 2.0) * (0.002 + 0.004 * uStrength);
  float jitter = (rand(vec2(uTime, uv.y)) - 0.5) * (0.004 + 0.008 * uStrength);
  uv.x += wobble + jitter;
  uv.y += (rand(vec2(uTime * 0.5, uv.x * 5.0)) - 0.5) * (0.001 + 0.003 * uStrength);
  uv = clamp(uv, 0.0, 1.0);

  float chroma = (0.8 + 1.6 * uChroma) / max(uResolution.x, 1.0);
  vec4 base = texture2D(uTexture, uv);
  float r = texture2D(uTexture, uv + vec2(chroma, 0.0)).r;
  float b = texture2D(uTexture, uv - vec2(chroma, 0.0)).b;

  float scanAmp = mix(0.04, 0.24, clamp(uScanline, 0.0, 1.0));
  float scan = 1.0 - scanAmp + scanAmp * sin(uv.y * uResolution.y * 3.14159);
  float noise = rand(uv * uResolution + uTime);
  vec3 color = vec3(r, base.g, b);
  color += (noise - 0.5) * (0.02 + 0.08 * uNoise);
  color *= scan;

  gl_FragColor = vec4(color, 1.0);
}
`;

const SCANLINE_SHADER = `
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
uniform float uIntensity;
uniform float uFlicker;
uniform float uBrightness;
uniform float uMask;
varying vec2 vUv;

void main() {
  vec2 uv = vUv;
  vec3 color = texture2D(uTexture, uv).rgb;
  float intensity = clamp(uIntensity, 0.0, 1.0);
  float scanAmp = mix(0.12, 0.38, intensity);
  float scanBase = 1.0 - scanAmp;
  float scan = scanBase + scanAmp * sin(uv.y * uResolution.y * 3.14159);
  float phase = uv.x * uResolution.x * 2.094;
  float maskAmp = mix(0.06, 0.28, clamp(uMask, 0.0, 1.0));
  vec3 mask = vec3(
    1.0 - maskAmp + maskAmp * sin(phase),
    1.0 - maskAmp + maskAmp * sin(phase + 2.094),
    1.0 - maskAmp + maskAmp * sin(phase + 4.188)
  );
  float flicker = 1.0 + sin(uTime * 2.4) * uFlicker * 0.04;
  vec3 flickerColor = vec3(
    1.0 + sin(uTime * 1.8 + 0.6) * uFlicker * 0.025,
    1.0 + sin(uTime * 2.1 + 1.9) * uFlicker * 0.02,
    1.0 + sin(uTime * 1.5 + 2.7) * uFlicker * 0.03
  );
  float brightness = mix(0.75, 1.35, clamp(uBrightness, 0.0, 1.0));
  color *= scan;
  color *= mask;
  color *= flicker * flickerColor;
  color *= brightness;
  gl_FragColor = vec4(color, 1.0);
}
`;

const PIXELATE_SHADER = `
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
uniform float uPixelSize;
uniform float uMix;
uniform float uSharp;
varying vec2 vUv;

void main() {
  float size = max(uPixelSize, 1.0);
  vec2 pixel = vec2(size) / max(uResolution, vec2(1.0));
  vec2 uv = floor(vUv / pixel) * pixel + pixel * 0.5;
  vec3 base = texture2D(uTexture, vUv).rgb;
  vec3 center = texture2D(uTexture, uv).rgb;
  vec3 left = texture2D(uTexture, uv - vec2(pixel.x, 0.0)).rgb;
  vec3 right = texture2D(uTexture, uv + vec2(pixel.x, 0.0)).rgb;
  vec3 up = texture2D(uTexture, uv + vec2(0.0, pixel.y)).rgb;
  vec3 down = texture2D(uTexture, uv - vec2(0.0, pixel.y)).rgb;
  float sharp = clamp(uSharp, 0.0, 1.0);
  vec3 sharpen = center * (1.0 + 0.7 * sharp) - (left + right + up + down) * (0.12 + 0.18 * sharp);
  vec3 pixelColor = mix(center, sharpen, 0.6 + 0.3 * sharp);
  vec3 color = mix(base, pixelColor, clamp(uMix, 0.0, 1.0));
  color = clamp(color, 0.0, 1.0);
  gl_FragColor = vec4(color, 1.0);
}
`;

const EDGE_GLOW_SHADER = `
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
uniform float uGlow;
uniform float uThreshold;
uniform float uMix;
varying vec2 vUv;

float lum(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

void main() {
  vec2 t = 1.0 / max(uResolution, vec2(1.0));
  float tl = lum(texture2D(uTexture, vUv + vec2(-t.x, t.y)).rgb);
  float tc = lum(texture2D(uTexture, vUv + vec2(0.0, t.y)).rgb);
  float tr = lum(texture2D(uTexture, vUv + vec2(t.x, t.y)).rgb);
  float ml = lum(texture2D(uTexture, vUv + vec2(-t.x, 0.0)).rgb);
  float mc = lum(texture2D(uTexture, vUv).rgb);
  float mr = lum(texture2D(uTexture, vUv + vec2(t.x, 0.0)).rgb);
  float bl = lum(texture2D(uTexture, vUv + vec2(-t.x, -t.y)).rgb);
  float bc = lum(texture2D(uTexture, vUv + vec2(0.0, -t.y)).rgb);
  float br = lum(texture2D(uTexture, vUv + vec2(t.x, -t.y)).rgb);

  float gx = -tl + tr - 2.0 * ml + 2.0 * mr - bl + br;
  float gy = -bl - 2.0 * bc - br + tl + 2.0 * tc + tr;
  float edge = clamp(length(vec2(gx, gy)) * 1.6, 0.0, 1.0);
  float threshold = mix(0.05, 0.45, clamp(uThreshold, 0.0, 1.0));
  edge = smoothstep(threshold, threshold + 0.35, edge);

  vec3 base = texture2D(uTexture, vUv).rgb;
  vec3 glow = vec3(0.2, 1.0, 0.6);
  vec3 highlighted = base + edge * (0.12 + 0.6 * uGlow) * glow;
  vec3 color = mix(base, highlighted, clamp(uMix, 0.0, 1.0));
  color = clamp(color, 0.0, 1.0);
  gl_FragColor = vec4(color, 1.0);
}
`;

const TILTSHIFT_SHADER = `
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
uniform float uFocus;
uniform float uBlur;
uniform float uBand;
uniform float uMix;
varying vec2 vUv;

void main() {
  vec2 texel = 1.0 / max(uResolution, vec2(1.0));
  float focus = mix(0.35, 0.65, clamp(uFocus, 0.0, 1.0));
  float band = mix(0.12, 0.4, clamp(uBand, 0.0, 1.0));
  float blurScale = mix(1.5, 5.0, clamp(uBlur, 0.0, 1.0));
  float dist = abs(vUv.y - focus);
  float blurAmt = smoothstep(band, band + 0.18, dist);

  vec3 sharp = texture2D(uTexture, vUv).rgb;
  vec3 blur =
    texture2D(uTexture, vUv + vec2(0.0, texel.y * 2.0 * blurScale)).rgb +
    texture2D(uTexture, vUv - vec2(0.0, texel.y * 2.0 * blurScale)).rgb +
    texture2D(uTexture, vUv + vec2(0.0, texel.y * 4.0 * blurScale)).rgb +
    texture2D(uTexture, vUv - vec2(0.0, texel.y * 4.0 * blurScale)).rgb +
    sharp;
  blur *= 0.2;

  vec3 effect = mix(blur, sharp, 1.0 - blurAmt);
  vec3 color = mix(sharp, effect, clamp(uMix, 0.0, 1.0));
  gl_FragColor = vec4(color, 1.0);
}
`;

const PINCUSHION_SHADER = `
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
uniform float uDistortion;
uniform float uZoom;
uniform float uVignette;
varying vec2 vUv;

void main() {
  float zoom = mix(0.9, 1.12, clamp(uZoom, 0.0, 1.0));
  vec2 centered = (vUv * 2.0 - 1.0) / zoom;
  float aspect = max(uResolution.x / max(uResolution.y, 1.0), 0.0001);
  centered.x *= aspect;
  float r2 = dot(centered, centered);
  float k = mix(0.04, 0.2, clamp(uDistortion, 0.0, 1.0));
  vec2 distorted = centered * (1.0 + k * r2);
  distorted.x /= aspect;
  vec2 uv = distorted * 0.5 + 0.5;

  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
  } else {
    vec3 color = texture2D(uTexture, uv).rgb;
    float vignette = smoothstep(1.2, 0.2, r2);
    color *= mix(1.0, vignette, clamp(uVignette, 0.0, 1.0));
    gl_FragColor = vec4(color, 1.0);
  }
}
`;

const CRT_CHEAP_SHADER = `
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
uniform float uDistortion;
uniform float uScanline;
uniform float uChromatic;
uniform float uVignette;
varying vec2 vUv;

void main() {
  vec2 centered = vUv * 2.0 - 1.0;
  float aspect = max(uResolution.x / max(uResolution.y, 1.0), 0.0001);
  centered.x *= aspect;
  float r2 = dot(centered, centered);
  float k = mix(0.08, 0.28, clamp(uDistortion, 0.0, 1.0));
  vec2 distorted = centered * (1.0 + k * r2);
  distorted.x /= aspect;
  vec2 uv = distorted * 0.5 + 0.5;

  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  vec3 base = texture2D(uTexture, uv).rgb;
  vec2 chroma = vec2((0.8 + 2.2 * uChromatic) / max(uResolution.x, 1.0), 0.0);
  float r = texture2D(uTexture, uv + chroma).r;
  float b = texture2D(uTexture, uv - chroma).b;
  vec3 color = vec3(r, base.g, b);

  float scanAmp = mix(0.08, 0.22, clamp(uScanline, 0.0, 1.0));
  float scan = 0.9 - scanAmp + scanAmp * sin(uv.y * uResolution.y * 3.14159);
  float vignette = smoothstep(1.3, 0.2, r2);
  color *= scan * mix(1.0, vignette, clamp(uVignette, 0.0, 1.0));

  gl_FragColor = vec4(color, 1.0);
}
`;

type ShaderId =
  | 'refraction'
  | 'wave'
  | 'pincushion'
  | 'chromatic'
  | 'halftone'
  | 'posterize'
  | 'glitch'
  | 'vhs'
  | 'scanline'
  | 'pixelate'
  | 'edges'
  | 'tiltshift'
  | 'crtcheap'
  | 'crt';

type ShaderControlTarget = 'uniform' | 'crt';

type ShaderControl = {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  target: ShaderControlTarget;
  key: string;
};

type ShaderControlConfig = {
  label: string;
  description: string;
  controls: ShaderControl[];
};

const SHADER_CONTROL_CONFIG: Record<ShaderId, ShaderControlConfig> = {
  refraction: {
    label: 'Refraction',
    description: 'Warp the captured DOM with a watery refraction ripple.',
    controls: [
      {
        id: 'refraction-strength',
        label: 'Warp Strength',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.6,
        target: 'uniform',
        key: 'uStrength'
      },
      {
        id: 'refraction-speed',
        label: 'Ripple Speed',
        min: 0.2,
        max: 3,
        step: 0.05,
        defaultValue: 1.2,
        target: 'uniform',
        key: 'uSpeed'
      },
      {
        id: 'refraction-scale',
        label: 'Wave Scale',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.55,
        target: 'uniform',
        key: 'uScale'
      },
      {
        id: 'refraction-mix',
        label: 'Mix',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.85,
        target: 'uniform',
        key: 'uMix'
      }
    ]
  },
  wave: {
    label: 'Wave',
    description: 'Directional wave distortion with adjustable frequency.',
    controls: [
      {
        id: 'wave-amplitude',
        label: 'Amplitude',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.55,
        target: 'uniform',
        key: 'uAmplitude'
      },
      {
        id: 'wave-frequency',
        label: 'Frequency',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.45,
        target: 'uniform',
        key: 'uFrequency'
      },
      {
        id: 'wave-speed',
        label: 'Wave Speed',
        min: 0.2,
        max: 3,
        step: 0.05,
        defaultValue: 1.25,
        target: 'uniform',
        key: 'uSpeed'
      },
      {
        id: 'wave-mix',
        label: 'Mix',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.85,
        target: 'uniform',
        key: 'uMix'
      }
    ]
  },
  pincushion: {
    label: 'Pincushion',
    description: 'Barrel distortion with adjustable curvature.',
    controls: [
      {
        id: 'pincushion-distortion',
        label: 'Barrel Amount',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.55,
        target: 'uniform',
        key: 'uDistortion'
      },
      {
        id: 'pincushion-zoom',
        label: 'Zoom',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.5,
        target: 'uniform',
        key: 'uZoom'
      },
      {
        id: 'pincushion-vignette',
        label: 'Vignette',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.35,
        target: 'uniform',
        key: 'uVignette'
      }
    ]
  },
  chromatic: {
    label: 'Chromatic',
    description: 'RGB split with a pulsing drift.',
    controls: [
      {
        id: 'chromatic-strength',
        label: 'Split Strength',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.55,
        target: 'uniform',
        key: 'uStrength'
      },
      {
        id: 'chromatic-speed',
        label: 'Pulse Speed',
        min: 0.2,
        max: 3,
        step: 0.05,
        defaultValue: 1.1,
        target: 'uniform',
        key: 'uSpeed'
      },
      {
        id: 'chromatic-spin',
        label: 'Spin',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.5,
        target: 'uniform',
        key: 'uSpin'
      },
      {
        id: 'chromatic-mix',
        label: 'Mix',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.75,
        target: 'uniform',
        key: 'uMix'
      }
    ]
  },
  halftone: {
    label: 'Halftone',
    description: 'Dot-screen texture that keeps the original colors.',
    controls: [
      {
        id: 'halftone-dot-size',
        label: 'Dot Size',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.5,
        target: 'uniform',
        key: 'uDotSize'
      },
      {
        id: 'halftone-contrast',
        label: 'Contrast',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.6,
        target: 'uniform',
        key: 'uContrast'
      },
      {
        id: 'halftone-mix',
        label: 'Mix',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.85,
        target: 'uniform',
        key: 'uMix'
      }
    ]
  },
  posterize: {
    label: 'Posterize',
    description: 'Reduce color levels for punchy graphic output.',
    controls: [
      {
        id: 'posterize-levels',
        label: 'Levels',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.5,
        target: 'uniform',
        key: 'uLevels'
      },
      {
        id: 'posterize-contrast',
        label: 'Contrast',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.4,
        target: 'uniform',
        key: 'uContrast'
      },
      {
        id: 'posterize-mix',
        label: 'Mix',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.9,
        target: 'uniform',
        key: 'uMix'
      }
    ]
  },
  glitch: {
    label: 'Glitch',
    description: 'Blocky glitch offsets with chromatic tearing.',
    controls: [
      {
        id: 'glitch-amount',
        label: 'Glitch Amount',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.4,
        target: 'uniform',
        key: 'uAmount'
      },
      {
        id: 'glitch-block-size',
        label: 'Block Size',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.5,
        target: 'uniform',
        key: 'uBlockSize'
      },
      {
        id: 'glitch-speed',
        label: 'Jitter Speed',
        min: 0.2,
        max: 3,
        step: 0.05,
        defaultValue: 1.2,
        target: 'uniform',
        key: 'uSpeed'
      },
      {
        id: 'glitch-chroma',
        label: 'Chroma Split',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.6,
        target: 'uniform',
        key: 'uChromatic'
      },
      {
        id: 'glitch-mix',
        label: 'Mix',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.85,
        target: 'uniform',
        key: 'uMix'
      }
    ]
  },
  vhs: {
    label: 'VHS',
    description: 'Analog wobble with drifting chroma noise.',
    controls: [
      {
        id: 'vhs-strength',
        label: 'Wobble',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.6,
        target: 'uniform',
        key: 'uStrength'
      },
      {
        id: 'vhs-noise',
        label: 'Noise',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.4,
        target: 'uniform',
        key: 'uNoise'
      },
      {
        id: 'vhs-scanline',
        label: 'Scanline',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.55,
        target: 'uniform',
        key: 'uScanline'
      },
      {
        id: 'vhs-chroma',
        label: 'Chroma',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.6,
        target: 'uniform',
        key: 'uChroma'
      }
    ]
  },
  scanline: {
    label: 'Scanline',
    description: 'Heavier scanlines with a subtle color throb.',
    controls: [
      {
        id: 'scanline-intensity',
        label: 'Line Intensity',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.75,
        target: 'uniform',
        key: 'uIntensity'
      },
      {
        id: 'scanline-flicker',
        label: 'Color Flicker',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.25,
        target: 'uniform',
        key: 'uFlicker'
      },
      {
        id: 'scanline-mask',
        label: 'Mask Depth',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.7,
        target: 'uniform',
        key: 'uMask'
      },
      {
        id: 'scanline-brightness',
        label: 'Brightness',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.55,
        target: 'uniform',
        key: 'uBrightness'
      }
    ]
  },
  pixelate: {
    label: 'Pixelate',
    description: 'Chunkier pixels with a sharpened center sample.',
    controls: [
      {
        id: 'pixelate-size',
        label: 'Pixel Size',
        min: 1,
        max: 10,
        step: 1,
        defaultValue: 3,
        target: 'uniform',
        key: 'uPixelSize'
      },
      {
        id: 'pixelate-sharp',
        label: 'Sharpen',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.5,
        target: 'uniform',
        key: 'uSharp'
      },
      {
        id: 'pixelate-mix',
        label: 'Mix',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.9,
        target: 'uniform',
        key: 'uMix'
      }
    ]
  },
  edges: {
    label: 'Edges',
    description: 'Edge glow highlighting for high-contrast layouts.',
    controls: [
      {
        id: 'edges-glow',
        label: 'Glow Strength',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.6,
        target: 'uniform',
        key: 'uGlow'
      },
      {
        id: 'edges-threshold',
        label: 'Threshold',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.35,
        target: 'uniform',
        key: 'uThreshold'
      },
      {
        id: 'edges-mix',
        label: 'Mix',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.8,
        target: 'uniform',
        key: 'uMix'
      }
    ]
  },
  tiltshift: {
    label: 'TiltShift',
    description: 'Focus band position with adjustable blur falloff.',
    controls: [
      {
        id: 'tiltshift-focus',
        label: 'Focus Position',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.5,
        target: 'uniform',
        key: 'uFocus'
      },
      {
        id: 'tiltshift-blur',
        label: 'Blur Amount',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.55,
        target: 'uniform',
        key: 'uBlur'
      },
      {
        id: 'tiltshift-band',
        label: 'Focus Band',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.5,
        target: 'uniform',
        key: 'uBand'
      },
      {
        id: 'tiltshift-mix',
        label: 'Mix',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.9,
        target: 'uniform',
        key: 'uMix'
      }
    ]
  },
  crtcheap: {
    label: 'CRT Cheap',
    description: 'Low-cost CRT pass with distortion and scanlines.',
    controls: [
      {
        id: 'crtcheap-distortion',
        label: 'Distortion',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.6,
        target: 'uniform',
        key: 'uDistortion'
      },
      {
        id: 'crtcheap-scanline',
        label: 'Scanline',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.6,
        target: 'uniform',
        key: 'uScanline'
      },
      {
        id: 'crtcheap-chroma',
        label: 'Chroma',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.6,
        target: 'uniform',
        key: 'uChromatic'
      },
      {
        id: 'crtcheap-vignette',
        label: 'Vignette',
        min: 0,
        max: 1,
        step: 0.01,
        defaultValue: 0.6,
        target: 'uniform',
        key: 'uVignette'
      }
    ]
  },
  crt: {
    label: 'CRT',
    description: 'Full CRT pipeline with adjustable curvature and glow.',
    controls: [
      {
        id: 'crt-curvature',
        label: 'Curvature',
        min: 0,
        max: 0.35,
        step: 0.01,
        defaultValue: 0.18,
        target: 'crt',
        key: 'crtBarrel'
      },
      {
        id: 'crt-bloom',
        label: 'Bloom',
        min: 0,
        max: 1.2,
        step: 0.05,
        defaultValue: 0.45,
        target: 'crt',
        key: 'bloomStrength'
      },
      {
        id: 'crt-vignette',
        label: 'Vignette',
        min: 0,
        max: 1,
        step: 0.02,
        defaultValue: 0.35,
        target: 'crt',
        key: 'vignetteStrength'
      },
      {
        id: 'crt-moire',
        label: 'Moire',
        min: 0,
        max: 1,
        step: 0.02,
        defaultValue: 0.25,
        target: 'crt',
        key: 'moireStrength'
      },
      {
        id: 'crt-brightness',
        label: 'Brightness',
        min: 0.6,
        max: 1.6,
        step: 0.05,
        defaultValue: 1.05,
        target: 'crt',
        key: 'brightness'
      }
    ]
  }
};

const shaderControlState = {} as Record<ShaderId, Record<string, number>>;
const shaderControlStack = document.querySelector<HTMLElement>('[data-control-stack]');
const shaderControlDescription = document.querySelector<HTMLElement>('[data-control-description]');
const activeShaderChip = document.querySelector<HTMLElement>('[data-active-shader]');

(Object.keys(SHADER_CONTROL_CONFIG) as ShaderId[]).forEach((shader) => {
  const config = SHADER_CONTROL_CONFIG[shader];
  const values: Record<string, number> = {};
  config.controls.forEach((control) => {
    values[control.key] = control.defaultValue;
  });
  shaderControlState[shader] = values;
});

const formatControlValue = (control: ShaderControl, value: number) => {
  if (control.step >= 1) {
    return Math.round(value).toString();
  }
  const decimals = Math.min(2, Math.max(0, Math.ceil(-Math.log10(control.step))));
  return value.toFixed(decimals);
};

const collectShaderSettings = (shader: ShaderId, target: ShaderControlTarget) => {
  const config = SHADER_CONTROL_CONFIG[shader];
  const values = shaderControlState[shader];
  return config.controls.reduce<Record<string, number>>((acc, control) => {
    if (control.target === target) {
      acc[control.key] = values[control.key];
    }
    return acc;
  }, {});
};

const renderShaderControls = (
  shader: ShaderId,
  applySettings: (shader: ShaderId) => void
) => {
  const config = SHADER_CONTROL_CONFIG[shader];
  if (!shaderControlStack || !config) {
    return;
  }
  if (activeShaderChip) {
    activeShaderChip.textContent = config.label;
  }
  if (shaderControlDescription) {
    shaderControlDescription.textContent = config.description;
  }

  const rows = config.controls.map((control) => {
    const value = shaderControlState[shader][control.key];
    return `
      <tr>
        <td>${control.label}</td>
        <td>
          <input
            type="range"
            min="${control.min}"
            max="${control.max}"
            step="${control.step}"
            value="${value}"
            data-control-id="${control.id}"
          />
        </td>
        <td>
          <span is-="badge" variant-="background2" cap-="round" data-control-value="${control.id}">
            ${formatControlValue(control, value)}
          </span>
        </td>
      </tr>
    `;
  });

  shaderControlStack.innerHTML = `
    <table class="shader-control-table">
      <colgroup>
        <col style="width: 36%" />
        <col style="width: 44%" />
        <col style="width: 20%" />
      </colgroup>
      <thead>
        <tr>
          <th>Control</th>
          <th>Adjust</th>
          <th>Value</th>
        </tr>
      </thead>
      <tbody>
        ${rows.join('')}
      </tbody>
    </table>
  `;

  config.controls.forEach((control) => {
    const input = shaderControlStack.querySelector<HTMLInputElement>(
      `[data-control-id="${control.id}"]`
    );
    const valueLabel = shaderControlStack.querySelector<HTMLElement>(
      `[data-control-value="${control.id}"]`
    );
    if (!input) {
      return;
    }
    input.addEventListener('input', () => {
      const value = Number(input.value);
      shaderControlState[shader][control.key] = value;
      if (valueLabel) {
        valueLabel.textContent = formatControlValue(control, value);
      }
      applySettings(shader);
    });
  });
};

const shaderInputs = Array.from(
  document.querySelectorAll<HTMLInputElement>('[data-shader]')
);
const target = document.querySelector<HTMLElement>('.crt-viewport');
if (!target) {
  throw new Error('Missing .crt-viewport target');
}

let viewport: DomShaderViewport | null = null;
let activeRenderer: DomShaderViewportRenderer | null = null;
let activeShader: ShaderId = 'refraction';

const getUniformValuesForShader = (shader: ShaderId) =>
  collectShaderSettings(shader, 'uniform');

const getCrtParametersForShader = (shader: ShaderId): Partial<CRTScreenSceneParameters> =>
  collectShaderSettings(shader, 'crt') as Partial<CRTScreenSceneParameters>;

const applyRendererSettings = (
  shader: ShaderId,
  renderer: DomShaderViewportRenderer | null = activeRenderer
) => {
  if (!renderer) {
    return;
  }
  const uniformValues = getUniformValuesForShader(shader);
  const crtValues = getCrtParametersForShader(shader);
  if (Object.keys(uniformValues).length > 0) {
    renderer.setUniforms?.(uniformValues);
  }
  if (Object.keys(crtValues).length > 0) {
    renderer.setSceneParameters?.(crtValues);
  }
};

const createRenderer = (shader: ShaderId) => {
  const uniforms = getUniformValuesForShader(shader);
  if (shader === 'crt') {
    return new CRTViewportRenderer({ sceneParameters: getCrtParametersForShader(shader) });
  }
  if (shader === 'wave') {
    return new WebGLShaderViewportRenderer({ fragmentShader: WAVE_SHADER, uniforms });
  }
  if (shader === 'vhs') {
    return new WebGLShaderViewportRenderer({ fragmentShader: VHS_SHADER, uniforms });
  }
  if (shader === 'scanline') {
    return new WebGLShaderViewportRenderer({ fragmentShader: SCANLINE_SHADER, uniforms });
  }
  if (shader === 'halftone') {
    return new WebGLShaderViewportRenderer({ fragmentShader: HALFTONE_SHADER, uniforms });
  }
  if (shader === 'posterize') {
    return new WebGLShaderViewportRenderer({ fragmentShader: POSTERIZE_SHADER, uniforms });
  }
  if (shader === 'glitch') {
    return new WebGLShaderViewportRenderer({ fragmentShader: GLITCH_SHADER, uniforms });
  }
  if (shader === 'pixelate') {
    return new WebGLShaderViewportRenderer({ fragmentShader: PIXELATE_SHADER, uniforms });
  }
  if (shader === 'edges') {
    return new WebGLShaderViewportRenderer({ fragmentShader: EDGE_GLOW_SHADER, uniforms });
  }
  if (shader === 'tiltshift') {
    return new WebGLShaderViewportRenderer({ fragmentShader: TILTSHIFT_SHADER, uniforms });
  }
  if (shader === 'crtcheap') {
    return new WebGLShaderViewportRenderer({ fragmentShader: CRT_CHEAP_SHADER, uniforms });
  }
  if (shader === 'pincushion') {
    return new WebGLShaderViewportRenderer({ fragmentShader: PINCUSHION_SHADER, uniforms });
  }
  if (shader === 'chromatic') {
    return new WebGLShaderViewportRenderer({ fragmentShader: CHROMATIC_SHADER, uniforms });
  }
  return new WebGLShaderViewportRenderer({ fragmentShader: REFRACTION_SHADER, uniforms });
};

const applyShader = (shader: ShaderId) => {
  activeShader = shader;
  shaderInputs.forEach((input) => {
    const isActive = input.dataset.shader === shader;
    input.checked = isActive;
  });
  renderShaderControls(shader, applyRendererSettings);
  if (viewport) {
    viewport.dispose();
  }
  const renderer = createRenderer(shader);
  activeRenderer = renderer;
  viewport = new DomShaderViewport(target, {
    rendererFactory: () => renderer
  });
  viewport.start().then(() => {
    if (activeRenderer === renderer && activeShader === shader) {
      applyRendererSettings(shader, renderer);
    }
  }).catch(() => {
    // no-op
  });
};

shaderInputs.forEach((input) => {
  input.addEventListener('change', () => {
    const shader = input.dataset.shader as ShaderId | undefined;
    if (!shader || shader === activeShader) {
      return;
    }
    applyShader(shader);
  });
});

applyShader('refraction');

const scrollContainer = document.querySelector<HTMLElement>('.crt-scroll');
const scrollIndicator = document.querySelector<HTMLElement>('[data-scroll-indicator]');
const scrollThumb = document.querySelector<HTMLElement>('[data-scroll-thumb]');

const updateScrollIndicator = () => {
  if (!scrollContainer || !scrollIndicator || !scrollThumb) {
    return;
  }
  const maxScroll = scrollContainer.scrollHeight - scrollContainer.clientHeight;
  const ratio = maxScroll > 0 ? scrollContainer.scrollTop / maxScroll : 0;
  const thumbRatio = maxScroll > 0
    ? scrollContainer.clientHeight / scrollContainer.scrollHeight
    : 1;
  const clampedThumb = Math.max(0.12, Math.min(1, thumbRatio));
  const maxOffset = 1 - clampedThumb;
  scrollThumb.style.height = `${(clampedThumb * 100).toFixed(2)}%`;
  scrollThumb.style.top = `${(ratio * maxOffset * 100).toFixed(2)}%`;
  scrollIndicator.setAttribute('aria-valuenow', Math.round(ratio * 100).toString());
};

scrollContainer?.addEventListener('scroll', updateScrollIndicator);
scrollContainer?.addEventListener('input', updateScrollIndicator, true);
scrollContainer?.addEventListener('change', updateScrollIndicator, true);
window.addEventListener('resize', updateScrollIndicator);
updateScrollIndicator();

const callsignInput = document.querySelector<HTMLInputElement>('input[name="callsign"]');
const modeInputs = Array.from(document.querySelectorAll<HTMLInputElement>('input[name="mode"]'));
const priorityInputs = Array.from(
  document.querySelectorAll<HTMLInputElement>('input[name="priority"]')
);
const gainInput = document.querySelector<HTMLInputElement>('input[name="gain"]');
const notesInput = document.querySelector<HTMLTextAreaElement>('textarea[name="notes"]');
const echoOutput = document.querySelector<HTMLElement>('[data-echo]');
const signalProgress = document.querySelector<HTMLElement>('[data-signal]');
const commitButton = document.querySelector<HTMLButtonElement>('[data-action="commit"]');
const clearButton = document.querySelector<HTMLButtonElement>('[data-action="clear"]');

const getCheckedValue = (inputs: HTMLInputElement[]) =>
  inputs.find((input) => input.checked)?.value ?? '';

const defaults = {
  callsign: callsignInput?.value ?? '',
  mode: getCheckedValue(modeInputs),
  priority: getCheckedValue(priorityInputs),
  gain: gainInput?.value ?? '0',
  notes: notesInput?.value ?? ''
};

let statusLabel = '';

const updateEcho = () => {
  if (!echoOutput) {
    return;
  }
  const callsign = callsignInput?.value.trim() || 'n/a';
  const mode = getCheckedValue(modeInputs) || 'n/a';
  const priority = getCheckedValue(priorityInputs) || 'n/a';
  const gain = gainInput?.value ?? '0';
  const base = `Target ${callsign} | Preset ${mode} | Profile ${priority} | Budget ${gain}%`;
  echoOutput.textContent = statusLabel ? `${base} | ${statusLabel}` : base;
};

const updateSignal = () => {
  if (!signalProgress || !gainInput) {
    return;
  }
  const value = Math.max(0, Math.min(100, Number(gainInput.value)));
  signalProgress.style.setProperty('--progress-value', value.toString());
  signalProgress.textContent = `${value}%`;
  signalProgress.setAttribute('aria-valuenow', value.toString());
};

const setStatus = (label: string) => {
  statusLabel = label;
  updateEcho();
  window.setTimeout(() => {
    if (statusLabel === label) {
      statusLabel = '';
      updateEcho();
    }
  }, 1200);
};

callsignInput?.addEventListener('input', updateEcho);
modeInputs.forEach((input) => input.addEventListener('change', updateEcho));
priorityInputs.forEach((input) => input.addEventListener('change', updateEcho));
notesInput?.addEventListener('input', updateEcho);
gainInput?.addEventListener('input', () => {
  updateSignal();
  updateEcho();
});

commitButton?.addEventListener('click', () => setStatus('Committed'));
clearButton?.addEventListener('click', () => {
  if (callsignInput) callsignInput.value = defaults.callsign;
  modeInputs.forEach((input) => {
    input.checked = input.value === defaults.mode;
  });
  priorityInputs.forEach((input) => {
    input.checked = input.value === defaults.priority;
  });
  if (gainInput) gainInput.value = defaults.gain;
  if (notesInput) notesInput.value = defaults.notes;
  updateSignal();
  updateEcho();
  setStatus('Cleared');
});

updateSignal();
updateEcho();
