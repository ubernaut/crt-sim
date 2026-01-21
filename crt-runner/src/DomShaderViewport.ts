import * as THREE from 'three';
import { WebGPURenderer } from 'three/webgpu';
import html2canvas from 'html2canvas';
import { CRTScreenScene, type CRTScreenSceneParameters } from './CRTScreenScene';

export interface DomShaderViewportRenderer {
  init(canvas: HTMLCanvasElement): Promise<void>;
  setSource(source: CanvasImageSource): void;
  notifySourceUpdated?: () => void;
  update(deltaTime: number): void;
  render(): void;
  onResize(width: number, height: number): void;
  setViewportShape?: (width: number, height: number) => void;
  setUniforms?: (values: Record<string, number>) => void;
  setSceneParameters?: (params: Partial<CRTScreenSceneParameters>) => void;
  dispose(): void;
}

export type DomShaderViewportOptions = {
  rendererFactory?: (element: HTMLElement) => DomShaderViewportRenderer;
  captureIntervalMs?: number;
  captureScale?: number;
  maxCaptureScale?: number;
  observeMutations?: boolean;
  observeResize?: boolean;
  captureEvents?: string[];
};

type CaptureState = {
  width: number;
  height: number;
  scale: number;
};

const DEFAULT_CAPTURE_INTERVAL = 60;
const DEFAULT_MAX_CAPTURE_SCALE = 2;
const DEFAULT_CAPTURE_EVENTS = ['input', 'change', 'click', 'scroll'];

export class CRTViewportRenderer implements DomShaderViewportRenderer {
  private sceneParams: Partial<CRTScreenSceneParameters>;
  private readonly maxLogicalWidth: number;
  private readonly maxLogicalHeight: number;
  private readonly baseScreenHeight: number;
  private renderer: WebGPURenderer | null = null;
  private scene: CRTScreenScene | null = null;

  constructor(options?: {
    sceneParameters?: Partial<CRTScreenSceneParameters>;
    maxLogicalWidth?: number;
    maxLogicalHeight?: number;
    baseScreenHeight?: number;
  }) {
    this.sceneParams = { crtZoom: 1.05, ...options?.sceneParameters };
    this.maxLogicalWidth = options?.maxLogicalWidth ?? 640;
    this.maxLogicalHeight = options?.maxLogicalHeight ?? 480;
    this.baseScreenHeight = options?.baseScreenHeight ?? 72;
  }

  async init(canvas: HTMLCanvasElement): Promise<void> {
    const renderer = new WebGPURenderer({ canvas, antialias: true });
    renderer.setPixelRatio(1);
    await renderer.init();
    this.renderer = renderer;

    const scene = new CRTScreenScene();
    scene.updateParameters({
      displayMode: 'video',
      keyboardEnabled: false,
      ...this.sceneParams
    });
    await scene.init(canvas, renderer);
    this.scene = scene;
  }

  setSource(source: CanvasImageSource): void {
    if (!this.scene) {
      return;
    }
    this.scene.setContentSource(source);
  }

  notifySourceUpdated(): void {
    if (!this.scene) {
      return;
    }
    this.scene.markContentDirty();
  }

  update(deltaTime: number): void {
    this.scene?.update(deltaTime);
  }

  render(): void {
    this.scene?.render();
  }

  onResize(width: number, height: number): void {
    if (!this.renderer) {
      return;
    }
    this.renderer.setSize(width, height, false);
    this.scene?.onResize(width, height);
  }

  setViewportShape(width: number, height: number): void {
    if (!this.scene || width <= 0 || height <= 0) {
      return;
    }
    const aspect = width / height;
    const screenHeight = this.baseScreenHeight;
    const screenWidth = screenHeight * aspect;
    const scale = Math.min(
      this.maxLogicalWidth / Math.max(1, width),
      this.maxLogicalHeight / Math.max(1, height),
      1
    );
    const logicalWidth = Math.max(1, Math.round(width * scale));
    const logicalHeight = Math.max(1, Math.round(height * scale));
    this.scene.updateParameters({
      screenWidth,
      screenHeight,
      screenResolution: `${logicalWidth}x${logicalHeight}`
    });
  }

  setSceneParameters(params: Partial<CRTScreenSceneParameters>): void {
    this.sceneParams = { ...this.sceneParams, ...params };
    this.scene?.updateParameters(params);
  }

  dispose(): void {
    this.scene?.dispose();
    this.renderer?.dispose();
    this.scene = null;
    this.renderer = null;
  }
}

export type WebGLShaderViewportOptions = {
  fragmentShader: string;
  vertexShader?: string;
  uniforms?: Record<string, number>;
};

const DEFAULT_VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const DEFAULT_FRAGMENT_SHADER = `
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
varying vec2 vUv;
void main() {
  vec4 color = texture2D(uTexture, vUv);
  gl_FragColor = color;
}
`;

export class WebGLShaderViewportRenderer implements DomShaderViewportRenderer {
  private readonly fragmentShader: string;
  private readonly vertexShader: string;
  private readonly extraUniforms: Record<string, number>;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.OrthographicCamera | null = null;
  private material: THREE.ShaderMaterial | null = null;
  private mesh: THREE.Mesh | null = null;
  private texture: THREE.Texture | null = null;
  private time = 0;

  constructor(options: WebGLShaderViewportOptions) {
    this.fragmentShader = options.fragmentShader;
    this.vertexShader = options.vertexShader ?? DEFAULT_VERTEX_SHADER;
    this.extraUniforms = options.uniforms ?? {};
  }

  async init(canvas: HTMLCanvasElement): Promise<void> {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(1);
    renderer.setClearColor(0x000000, 1);
    this.renderer = renderer;

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms: Record<string, { value: number | THREE.Vector2 | THREE.Texture | null }> = {
      uTexture: { value: null },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 }
    };
    Object.entries(this.extraUniforms).forEach(([key, value]) => {
      if (!uniforms[key]) {
        uniforms[key] = { value };
      }
    });

    const material = new THREE.ShaderMaterial({
      vertexShader: this.vertexShader,
      fragmentShader: this.fragmentShader || DEFAULT_FRAGMENT_SHADER,
      uniforms
    });
    this.material = material;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    this.scene.add(this.mesh);
  }

  setSource(source: CanvasImageSource): void {
    if (!this.material) {
      return;
    }
    const existing = this.texture;
    if (existing) {
      existing.dispose();
    }
    let texture: THREE.Texture;
    if (source instanceof HTMLCanvasElement) {
      texture = new THREE.CanvasTexture(source);
    } else if (source instanceof HTMLVideoElement) {
      texture = new THREE.VideoTexture(source);
    } else {
      texture = new THREE.Texture(source as TexImageSource);
      texture.needsUpdate = true;
    }
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    this.texture = texture;
    this.material.uniforms.uTexture.value = texture;
  }

  notifySourceUpdated(): void {
    if (this.texture) {
      this.texture.needsUpdate = true;
    }
  }

  update(deltaTime: number): void {
    this.time += deltaTime;
    if (this.material) {
      this.material.uniforms.uTime.value = this.time;
    }
  }

  render(): void {
    if (!this.renderer || !this.scene || !this.camera) {
      return;
    }
    this.renderer.render(this.scene, this.camera);
  }

  onResize(width: number, height: number): void {
    if (!this.renderer) {
      return;
    }
    this.renderer.setSize(width, height, false);
    if (this.material) {
      this.material.uniforms.uResolution.value.set(width, height);
    }
  }

  setUniforms(values: Record<string, number>): void {
    if (!this.material) {
      return;
    }
    Object.entries(values).forEach(([key, value]) => {
      if (!this.material) {
        return;
      }
      if (!this.material.uniforms[key]) {
        this.material.uniforms[key] = { value };
      } else {
        this.material.uniforms[key].value = value;
      }
    });
  }

  dispose(): void {
    this.mesh?.geometry.dispose();
    this.material?.dispose();
    this.texture?.dispose();
    this.renderer?.dispose();
    this.scene = null;
    this.camera = null;
    this.mesh = null;
    this.material = null;
    this.texture = null;
    this.renderer = null;
  }
}

export class DomShaderViewport {
  private readonly element: HTMLElement;
  private readonly renderer: DomShaderViewportRenderer;
  private readonly captureIntervalMs: number;
  private readonly captureScale: number;
  private readonly maxCaptureScale: number;
  private readonly captureEvents: string[];
  private scrollTargets: HTMLElement[] = [];
  private overlayCanvas: HTMLCanvasElement | null = null;
  private captureCanvas: HTMLCanvasElement | null = null;
  private captureContext: CanvasRenderingContext2D | null = null;
  private mutationObserver: MutationObserver | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private rafId: number | null = null;
  private lastTime = 0;
  private lastCapture = 0;
  private captureInFlight = false;
  private dirty = true;
  private disposed = false;
  private size: CaptureState = { width: 0, height: 0, scale: 1 };
  private prevPosition = '';
  private prevOverflow = '';
  private readonly interactionHandler = () => {
    if (this.disposed) {
      return;
    }
    this.dirty = true;
    this.lastCapture = 0;
  };

  constructor(element: HTMLElement, options: DomShaderViewportOptions = {}) {
    this.element = element;
    this.renderer =
      options.rendererFactory?.(element) ?? new CRTViewportRenderer();
    this.captureIntervalMs = options.captureIntervalMs ?? DEFAULT_CAPTURE_INTERVAL;
    this.captureScale = options.captureScale ?? (window.devicePixelRatio || 1);
    this.maxCaptureScale = options.maxCaptureScale ?? DEFAULT_MAX_CAPTURE_SCALE;
    this.captureEvents = options.captureEvents ?? DEFAULT_CAPTURE_EVENTS;
    if (options.observeMutations !== false && typeof MutationObserver !== 'undefined') {
      this.mutationObserver = new MutationObserver(() => {
        this.dirty = true;
      });
    }
    if (options.observeResize !== false && typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.syncSize();
        this.dirty = true;
      });
    }
  }

  async start(): Promise<void> {
    if (this.overlayCanvas || this.disposed) {
      return;
    }

    const computed = window.getComputedStyle(this.element);
    this.prevPosition = this.element.style.position;
    this.prevOverflow = this.element.style.overflow;
    if (computed.position === 'static') {
      this.element.style.position = 'relative';
    }
    if (!computed.overflow || computed.overflow === 'visible') {
      this.element.style.overflow = 'hidden';
    }

    const overlayCanvas = document.createElement('canvas');
    overlayCanvas.dataset.crtOverlay = 'true';
    overlayCanvas.style.position = 'absolute';
    overlayCanvas.style.inset = '0';
    overlayCanvas.style.width = '100%';
    overlayCanvas.style.height = '100%';
    overlayCanvas.style.display = 'block';
    overlayCanvas.style.pointerEvents = 'none';
    overlayCanvas.style.zIndex = '1';
    this.element.appendChild(overlayCanvas);
    this.overlayCanvas = overlayCanvas;

    const captureCanvas = document.createElement('canvas');
    this.captureCanvas = captureCanvas;
    this.captureContext = captureCanvas.getContext('2d');

    await this.renderer.init(overlayCanvas);
    this.syncSize();

    if (this.captureCanvas) {
      this.renderer.setSource(this.captureCanvas);
    }

    if (this.mutationObserver) {
      this.mutationObserver.observe(this.element, {
        attributes: true,
        childList: true,
        subtree: true,
        characterData: true
      });
    }
    if (this.resizeObserver) {
      this.resizeObserver.observe(this.element);
    }
    this.captureEvents.forEach((eventName) => {
      const useCapture = eventName === 'scroll';
      this.element.addEventListener(eventName, this.interactionHandler, useCapture);
    });
    this.scrollTargets = Array.from(
      this.element.querySelectorAll<HTMLElement>('[data-crt-scroll]')
    );
    this.scrollTargets.forEach((target) => {
      target.addEventListener('scroll', this.interactionHandler);
    });

    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame((time) => this.tick(time));
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.mutationObserver?.disconnect();
    this.resizeObserver?.disconnect();
    this.mutationObserver = null;
    this.resizeObserver = null;
    this.captureEvents.forEach((eventName) => {
      const useCapture = eventName === 'scroll';
      this.element.removeEventListener(eventName, this.interactionHandler, useCapture);
    });
    this.scrollTargets.forEach((target) => {
      target.removeEventListener('scroll', this.interactionHandler);
    });
    this.scrollTargets = [];
    this.renderer.dispose();
    if (this.overlayCanvas && this.overlayCanvas.parentElement) {
      this.overlayCanvas.parentElement.removeChild(this.overlayCanvas);
    }
    this.overlayCanvas = null;
    this.captureCanvas = null;
    this.captureContext = null;
    this.element.style.position = this.prevPosition;
    this.element.style.overflow = this.prevOverflow;
  }

  private tick(time: number): void {
    if (this.disposed) {
      return;
    }
    const delta = (time - this.lastTime) / 1000;
    this.lastTime = time;
    this.renderer.update(delta);
    if (this.dirty && time - this.lastCapture >= this.captureIntervalMs) {
      this.capture().catch(() => {
        this.captureInFlight = false;
      });
    }
    this.renderer.render();
    this.rafId = requestAnimationFrame((next) => this.tick(next));
  }

  private syncSize(): void {
    if (!this.overlayCanvas || !this.captureCanvas) {
      return;
    }
    const rect = this.element.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    const scale = Math.min(this.captureScale, this.maxCaptureScale);
    const pixelWidth = Math.max(1, Math.round(width * scale));
    const pixelHeight = Math.max(1, Math.round(height * scale));

    if (this.overlayCanvas.width !== pixelWidth || this.overlayCanvas.height !== pixelHeight) {
      this.overlayCanvas.width = pixelWidth;
      this.overlayCanvas.height = pixelHeight;
    }
    if (this.captureCanvas.width !== pixelWidth || this.captureCanvas.height !== pixelHeight) {
      this.captureCanvas.width = pixelWidth;
      this.captureCanvas.height = pixelHeight;
    }
    this.renderer.onResize(pixelWidth, pixelHeight);
    if (this.renderer.setViewportShape) {
      this.renderer.setViewportShape(width, height);
    }
    this.overlayCanvas.style.borderRadius = window.getComputedStyle(this.element).borderRadius;

    this.size = { width, height, scale };
  }

  private async capture(): Promise<void> {
    if (this.captureInFlight || !this.captureCanvas || !this.captureContext) {
      return;
    }
    if (this.size.width <= 0 || this.size.height <= 0) {
      return;
    }
    this.captureInFlight = true;
    const snapshot = await html2canvas(this.element, {
      backgroundColor: null,
      scale: this.size.scale,
      width: Math.round(this.size.width),
      height: Math.round(this.size.height),
      logging: false,
      useCORS: true,
      allowTaint: false,
      ignoreElements: (element) =>
        element instanceof HTMLElement && element.dataset.crtOverlay === 'true'
    });
    this.captureContext.clearRect(0, 0, this.captureCanvas.width, this.captureCanvas.height);
    this.captureContext.drawImage(
      snapshot,
      0,
      0,
      this.captureCanvas.width,
      this.captureCanvas.height
    );
    this.renderer.notifySourceUpdated?.();
    this.dirty = false;
    this.lastCapture = performance.now();
    this.captureInFlight = false;
  }
}

export function initCrtViewports(
  selector = '.crt-viewport',
  options: DomShaderViewportOptions = {}
): DomShaderViewport[] {
  const elements = Array.from(document.querySelectorAll<HTMLElement>(selector));
  const viewports: DomShaderViewport[] = [];
  elements.forEach((element) => {
    if (element.dataset.crtViewportAttached === 'true') {
      return;
    }
    element.dataset.crtViewportAttached = 'true';
    const viewport = new DomShaderViewport(element, options);
    viewport.start().catch(() => {
      element.dataset.crtViewportAttached = 'false';
    });
    viewports.push(viewport);
  });
  return viewports;
}
