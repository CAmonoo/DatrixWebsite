"use client";

/**
 * Global Scale — "One Platform / Deployed Globally." section, Next.js edition.
 *
 * Datrix-branded rotating real-colour globe:
 *  - blue-marble ocean sphere + NASA land colours as dots (embedded compact
 *    RGBA map, see earthTexture.ts)
 *  - origin hub (Ghana, `hq: true`) with a bigger orange marker + HQ pill
 *  - Ghana's country outline drawn on the surface (orange border + soft fill,
 *    Natural Earth 50m data, see GHANA_BORDER below) — recolor via the
 *    --gs-ghana / --gs-ghana-core CSS variables, or set GHANA_BORDER = ""
 *  - animated service-flow arcs from the hub to every other market, with
 *    orange "service packets" comet-trailing along each route
 *  - pulsing destination pins + flag pills, auto-cycling highlight,
 *    scroll-reveal, off-screen pause, prefers-reduced-motion fallback
 *
 * Everything is scoped under .gs-root / gs- prefixed classes (global-scale.css).
 *
 * All props are optional; pass what you want to override:
 *  - dark ........... dark theme (default true); false = light Datrix look
 *  - badge/title/tagline/description ... copy block
 *  - markets ........ pins + auto-generated arcs; the pin with hq:true is the
 *                     origin. Pass a stable array (module constant or useMemo)
 *  - rotationSpeed .. globe spin, degrees per second (default 12)
 *  - startLon ....... longitude facing the viewer on load (default 8)
 *  - viewLat ........ camera tilt in degrees (default 16)
 *  - packetSpeed .... arc traversals per second (default 0.26 ≈ 3.8s per route)
 *  - packetsPerArc .. simultaneous packets per route (default 2)
 *  - arcLift ........ arc height above the surface × globe radius (default 0.085)
 *  - ariaLabel ...... accessible description of the stage
 */

import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import "./global-scale.css";
import { EARTH_MAP } from "./earthTexture";

export type GsMarket = {
  lat: number;
  lng: number;
  label: string;
  flag?: ReactNode;
  side?: "top" | "bottom" | "left";
  hq?: boolean;
  /** marker ping animation delay in seconds (default: staggered by index) */
  pingDelay?: number;
};

export type GlobalScaleProps = {
  dark?: boolean;
  badge?: string;
  title?: string;
  tagline?: string;
  description?: ReactNode;
  markets?: GsMarket[];
  rotationSpeed?: number;
  startLon?: number;
  viewLat?: number;
  packetSpeed?: number;
  packetsPerArc?: number;
  arcLift?: number;
  ariaLabel?: string;
  className?: string;
};

/* ------------------------------ flag SVGs ------------------------------ */

const flags = {
  gh: (
    <svg viewBox="0 0 18 12">
      <rect width="18" height="4" fill="#ce1126" />
      <rect y="4" width="18" height="4" fill="#fcd116" />
      <rect y="8" width="18" height="4" fill="#006b3f" />
      <polygon
        points="9,4.1 9.45,5.39 10.81,5.41 9.72,6.23 10.12,7.54 9,6.76 7.89,7.54 8.28,6.23 7.19,5.41 8.55,5.39"
        fill="#000"
      />
    </svg>
  ),
  us: (
    <svg viewBox="0 0 18 12">
      <rect width="18" height="12" fill="#fff" />
      <g fill="#b22234">
        <rect y="0" width="18" height="1.71" />
        <rect y="3.43" width="18" height="1.71" />
        <rect y="6.86" width="18" height="1.71" />
        <rect y="10.29" width="18" height="1.71" />
      </g>
      <rect width="8" height="6.86" fill="#3c3b6e" />
    </svg>
  ),
  uk: (
    <svg viewBox="0 0 18 12">
      <rect width="18" height="12" fill="#012169" />
      <path d="M0 0l18 12M18 0L0 12" stroke="#fff" strokeWidth="2.4" />
      <path d="M0 0l18 12M18 0L0 12" stroke="#c8102e" strokeWidth="1.2" />
      <path d="M9 0v12M0 6h18" stroke="#fff" strokeWidth="4" />
      <path d="M9 0v12M0 6h18" stroke="#c8102e" strokeWidth="2.2" />
    </svg>
  ),
  de: (
    <svg viewBox="0 0 18 12">
      <rect width="18" height="4" fill="#000" />
      <rect y="4" width="18" height="4" fill="#dd0000" />
      <rect y="8" width="18" height="4" fill="#ffce00" />
    </svg>
  ),
  br: (
    <svg viewBox="0 0 18 12">
      <rect width="18" height="12" fill="#009b3a" />
      <path d="M9 1.5 16.5 6 9 10.5 1.5 6z" fill="#fedf00" />
      <circle cx="9" cy="6" r="2.1" fill="#002776" />
      <path d="M7 5.4c1.3-.5 2.9-.3 4 .5" stroke="#fff" strokeWidth="0.5" fill="none" />
    </svg>
  ),
  ae: (
    <svg viewBox="0 0 18 12">
      <rect width="18" height="4" fill="#00843d" />
      <rect y="4" width="18" height="4" fill="#fff" />
      <rect y="8" width="18" height="4" fill="#000" />
      <rect width="5" height="12" fill="#ce1126" />
    </svg>
  ),
  in: (
    <svg viewBox="0 0 18 12">
      <rect width="18" height="4" fill="#ff9933" />
      <rect y="4" width="18" height="4" fill="#fff" />
      <rect y="8" width="18" height="4" fill="#138808" />
      <circle cx="9" cy="6" r="1.5" fill="none" stroke="#000080" strokeWidth="0.6" />
    </svg>
  ),
  jp: (
    <svg viewBox="0 0 18 12">
      <rect width="18" height="12" fill="#fff" />
      <circle cx="9" cy="6" r="3" fill="#bc002d" />
    </svg>
  ),
  au: (
    <svg viewBox="0 0 18 12">
      <rect width="18" height="12" fill="#00247d" />
      <path d="M0 0l9 6M9 0L0 6" stroke="#fff" strokeWidth="1.6" />
      <path d="M4.5 0v6M0 3h9" stroke="#fff" strokeWidth="2.2" />
      <path d="M4.5 0v6M0 3h9" stroke="#c8102e" strokeWidth="1.1" />
      <g fill="#fff">
        <circle cx="4.5" cy="9" r="0.9" />
        <circle cx="13" cy="3" r="0.7" />
        <circle cx="15" cy="6" r="0.7" />
        <circle cx="12" cy="8.5" r="0.7" />
        <circle cx="15.5" cy="9.8" r="0.4" />
      </g>
    </svg>
  ),
};

/* --------------------------- default content --------------------------- */

/** Ghana country outline (HQ silhouette): flat [lon, lat, ...] closed ring,
 *  simplified from Natural Earth 50m (73 vertices — keeps the Keta spur and
 *  the Volta estuary). Rendered on the globe as an orange border + soft fill.
 *  Set to "" to hide the outline; recolor via --gs-ghana / --gs-ghana-core. */
const GHANA_BORDER =
  "-0.07,11.116 0.009,11.021 -0.085,10.674 0.38,10.292 0.322,9.688 0.265,9.644 0.344,9.604 0.275,9.571 0.232,9.464 0.261,9.425 0.405,9.491 0.527,9.399 0.466,9.115 0.488,8.851 0.373,8.759 0.416,8.653 0.617,8.479 0.686,8.354 0.585,8.146 0.607,7.728 0.499,7.547 0.509,7.436 0.635,7.354 0.524,6.851 0.704,6.58 0.736,6.453 0.985,6.32 1.049,6.203 1.186,6.144 1.186,6.089 1.049,5.993 0.949,5.811 0.751,5.761 0.261,5.757 -0.347,5.5 -0.797,5.226 -1.503,5.039 -2.003,4.762 -2.09,4.764 -2.399,4.929 -3.112,5.089 -3.087,5.129 -2.817,5.153 -2.756,5.433 -2.795,5.599 -2.961,5.643 -2.997,5.712 -3.224,6.441 -3.235,6.807 -2.986,7.205 -2.896,7.684 -2.788,7.932 -2.612,8.047 -2.612,8.148 -2.507,8.208 -2.601,8.8 -2.648,8.957 -2.749,9.045 -2.673,9.283 -2.781,9.747 -2.749,9.797 -2.767,10.238 -2.821,10.323 -2.792,10.432 -2.914,10.592 -2.831,10.998 -1.042,11.01 -0.7,10.99 -0.628,10.927 -0.43,11.094 -0.347,11.088 -0.301,11.167";

/** flat [lon, lat, ...] number list parsed once at module load */
const GH_RING: number[] = GHANA_BORDER.trim()
  ? GHANA_BORDER.trim().split(/\s+/).flatMap((pair) => pair.split(",").map(Number))
  : [];

const DEFAULT_MARKETS: GsMarket[] = [
  { lat: 5.6, lng: -0.19, label: "Ghana", flag: flags.gh, hq: true, pingDelay: 0.2 },
  { lat: 39.8, lng: -98.6, label: "United States", flag: flags.us, pingDelay: 0 },
  { lat: 54.0, lng: -2.5, label: "United Kingdom", flag: flags.uk, side: "top", pingDelay: 0.4 },
  { lat: 51.2, lng: 10.4, label: "Germany", flag: flags.de, side: "bottom", pingDelay: 0.8 },
  { lat: -10.8, lng: -52.9, label: "Brazil", flag: flags.br, pingDelay: 1.2 },
  { lat: 23.9, lng: 54.3, label: "UAE", flag: flags.ae, pingDelay: 1.6 },
  { lat: 22.0, lng: 79.0, label: "India", flag: flags.in, pingDelay: 2.0 },
  { lat: 36.2, lng: 138.2, label: "Japan", flag: flags.jp, pingDelay: 2.4 },
  { lat: -25.3, lng: 133.8, label: "Australia", flag: flags.au, pingDelay: 2.8 },
];

const DEFAULT_DESCRIPTION: ReactNode =
  "From our headquarters in Accra, DATRIX delivers software, cloud and managed IT services to teams around the world — one platform, consistent delivery, and support that follows the sun from Ghana to every market we serve.";

/* ------------------------------ helpers ------------------------------- */

/** read an "r,g,b" triplet from a CSS custom property (theme-aware canvas colors) */
function cssRGB(root: HTMLElement, name: string, fallback: string): string {
  try {
    const v = getComputedStyle(root).getPropertyValue(name).trim();
    if (/^\d{1,3},\s*\d{1,3},\s*\d{1,3}$/.test(v)) return v;
  } catch {
    /* SSR / detached node — fall through */
  }
  return fallback;
}

/* ------------------------------ component ----------------------------- */

export default function GlobalScale({
  dark = true,
  title = "One Platform",
  tagline = "Deployed Globally.",
  description = DEFAULT_DESCRIPTION,
  markets = DEFAULT_MARKETS,
  rotationSpeed = 12,
  startLon = 8,
  viewLat = 16,
  packetSpeed = 0.26,
  packetsPerArc = 2,
  arcLift = 0.085,
  ariaLabel,
  className,
}: GlobalScaleProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  // canvas arc/outline palette, kept in sync with the active theme without re-binding the engine
  const colorsRef = useRef({
    arc: "125,197,243",
    pkt: "247,148,29",
    core: "255,199,115",
    gh: "247,148,29",
    ghCore: "255,199,115",
  });

  // refresh canvas arc + outline colors when the theme flips
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    colorsRef.current = {
      arc: cssRGB(root, "--gs-arc", "125,197,243"),
      pkt: cssRGB(root, "--gs-packet", "247,148,29"),
      core: cssRGB(root, "--gs-packet-core", "255,199,115"),
      gh: cssRGB(root, "--gs-ghana", "247,148,29"),
      ghCore: cssRGB(root, "--gs-ghana-core", "255,199,115"),
    };
  }, [dark]);

  // the globe engine — ported 1:1 from the vanilla snippet
  useEffect(() => {
    const rootEl = rootRef.current;
    const stageEl = stageRef.current;
    const canvasEl = canvasRef.current;
    if (!rootEl || !stageEl || !canvasEl) return;
    const ctx = canvasEl.getContext("2d");
    if (!ctx) return;

    const GS_ARC_POINTS = 56; // samples per arc
    const GS_TRAIL = 5; // comet-trail dots behind each packet
    const D2R = Math.PI / 180;

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    type Pin = {
      el: HTMLElement;
      lat: number;
      lng: number;
      label: Element | null;
      isHub: boolean;
    };
    const pins: Pin[] = [];
    rootEl.querySelectorAll<HTMLElement>(".gs-pin").forEach((el) => {
      pins.push({
        el,
        lat: parseFloat(el.getAttribute("data-lat") ?? "0"),
        lng: parseFloat(el.getAttribute("data-lng") ?? "0"),
        label: el.querySelector(".gs-label"),
        isHub: el.classList.contains("gs-hub"),
      });
    });
    const hubPin = pins.find((p) => p.isHub) ?? null;

    /* ----- service-flow arcs: great-circle slerp hub -> market, lifted off the surface ----- */
    const worldVec = (lat: number, lng: number, out: number[]) => {
      const la = lat * D2R;
      const lo = lng * D2R;
      const cl = Math.cos(la);
      out[0] = cl * Math.cos(lo);
      out[1] = Math.sin(la);
      out[2] = cl * Math.sin(lo);
    };
    type Arc = { pts: Float32Array; off: number };
    const arcs: Arc[] = [];
    if (hubPin) {
      const A = [0, 0, 0];
      const B = [0, 0, 0];
      worldVec(hubPin.lat, hubPin.lng, A);
      pins.forEach((p) => {
        if (p === hubPin) return;
        worldVec(p.lat, p.lng, B);
        const dot = A[0] * B[0] + A[1] * B[1] + A[2] * B[2];
        const om = Math.acos(Math.max(-1, Math.min(1, dot)));
        const arr = new Float32Array(GS_ARC_POINTS * 3);
        for (let k = 0; k < GS_ARC_POINTS; k++) {
          const t = k / (GS_ARC_POINTS - 1);
          let f1: number;
          let f2: number;
          if (om < 1e-4) {
            f1 = 1 - t;
            f2 = t;
          } else {
            const so = Math.sin(om);
            f1 = Math.sin((1 - t) * om) / so;
            f2 = Math.sin(t * om) / so;
          }
          const r = 1 + arcLift * Math.sin(Math.PI * t);
          arr[k * 3] = (A[0] * f1 + B[0] * f2) * r;
          arr[k * 3 + 1] = (A[1] * f1 + B[1] * f2) * r;
          arr[k * 3 + 2] = (A[2] * f1 + B[2] * f2) * r;
        }
        arcs.push({ pts: arr, off: (arcs.length * 0.61) % 1 });
      });
    }
    const ax = new Float32Array(GS_ARC_POINTS);
    const ay = new Float32Array(GS_ARC_POINTS);
    const az = new Float32Array(GS_ARC_POINTS);
    const arcState = { on: reduced, a: reduced ? 1 : 0 }; // fade in once the globe reveals

    /* ----- Ghana country outline (HQ silhouette on the surface) ----- */
    const ghN = GH_RING.length / 2;
    const ghVx = new Float32Array(ghN);
    const ghVy = new Float32Array(ghN);
    const ghVz = new Float32Array(ghN);
    const ghSx = new Float32Array(ghN);
    const ghSy = new Float32Array(ghN);
    const ghSz = new Float32Array(ghN);
    for (let k = 0; k < ghN; k++) {
      const v = [0, 0, 0];
      worldVec(GH_RING[k * 2 + 1], GH_RING[k * 2], v); // (lat, lng)
      ghVx[k] = v[0];
      ghVy[k] = v[1];
      ghVz[k] = v[2];
    }

    const drawGhana = (cx: number, cy: number, sinPhi0: number, cosPhi0: number) => {
      const { gh: GH_RGB, ghCore: GH_CORE_RGB } = colorsRef.current;
      const th = (startLon + rot) * D2R;
      const cth = Math.cos(th);
      const sth = Math.sin(th);
      const breath = 0.85 + 0.15 * Math.sin(elapsed * 2.6); // gentle pulse, ties into the HQ ping
      let vis = 0;
      for (let k = 0; k < ghN; k++) {
        const X = ghVx[k];
        const Y = ghVy[k];
        const Z = ghVz[k];
        const u = Z * cth - X * sth;
        const w = Z * sth + X * cth;
        const yy = cosPhi0 * Y - sinPhi0 * w;
        const zz = sinPhi0 * Y + cosPhi0 * w;
        ghSx[k] = cx + u * R;
        ghSy[k] = cy - yy * R;
        ghSz[k] = zz;
        if (zz > 0.05) vis++;
      }
      if (!vis || arcState.a <= 0.01) return;
      // soft tint over the country itself — only while the whole ring is on
      // the visible side, so the fill shape never clips at the horizon
      if (vis === ghN) {
        ctx.beginPath();
        ctx.moveTo(ghSx[0], ghSy[0]);
        for (let k = 1; k < ghN; k++) ctx.lineTo(ghSx[k], ghSy[k]);
        ctx.closePath();
        ctx.fillStyle = `rgba(${GH_RGB},${(arcState.a * 0.18 * breath).toFixed(3)})`;
        ctx.fill();
      }
      // orange border: glow pass + crisp pass, per visible segment (limb-safe)
      ctx.lineCap = "round";
      for (let k = 0; k < ghN; k++) {
        const k2 = (k + 1) % ghN;
        const z0 = ghSz[k];
        const z1 = ghSz[k2];
        if (z0 <= 0.05 || z1 <= 0.05) continue;
        const zm = (z0 + z1) * 0.5;
        const a = Math.min(1, arcState.a * (0.4 + 0.6 * zm));
        ctx.lineWidth = 4.2;
        ctx.strokeStyle = `rgba(${GH_RGB},${(a * 0.24 * breath).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(ghSx[k], ghSy[k]);
        ctx.lineTo(ghSx[k2], ghSy[k2]);
        ctx.stroke();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = `rgba(${GH_RGB},${(a * breath).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(ghSx[k], ghSy[k]);
        ctx.lineTo(ghSx[k2], ghSy[k2]);
        ctx.stroke();
      }
      // bright vertex dots — keeps the dotted-globe aesthetic
      for (let k = 0; k < ghN; k++) {
        const z = ghSz[k];
        if (z <= 0.05) continue;
        const rd = R * (0.0085 + 0.005 * z);
        ctx.fillStyle = `rgba(${GH_CORE_RGB},${(arcState.a * (0.4 + 0.6 * z)).toFixed(3)})`;
        ctx.fillRect(ghSx[k] - rd / 2, ghSy[k] - rd / 2, rd, rd);
      }
    };

    let size = 0;
    let R = 0;
    let rot = 0;
    let elapsed = 0;
    let onScreen = true;
    let raf: number | null = null;
    let last: number | null = null;
    let dotCount = 0;
    let dotLon = new Float32Array(0);
    let dotLat = new Float32Array(0);
    let dotSin = new Float32Array(0);
    let dotCos = new Float32Array(0);
    let dotGroup = new Uint16Array(0);
    let groupStyles: string[] = [];
    let groupDots: Uint16Array[] = [];

    const resize = () => {
      size = stageEl.clientWidth;
      if (!size) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasEl.width = Math.round(size * dpr);
      canvasEl.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = size * 0.3888; // matches the .gs-sphere inset (11.12%)
      if (reduced) draw();
    }

    const buildDots = (img: HTMLImageElement) => {
      const mw = 720;
      const mh = 360;
      const mc = document.createElement("canvas");
      mc.width = mw;
      mc.height = mh;
      const mx = mc.getContext("2d");
      if (!mx) return;
      mx.drawImage(img, 0, 0, mw, mh);
      const data = mx.getImageData(0, 0, mw, mh).data;
      const lonA: number[] = [];
      const latA: number[] = [];
      const colorA: number[] = [];
      const STEP = 2.6;
      const byColor: Record<string, number> = {}; // quantized "r,g,b" -> group index
      for (let lat = -84; lat <= 84; lat += STEP) {
        const cosLat = Math.cos(lat * D2R);
        const lonStep = Math.min(360, STEP / Math.max(0.12, cosLat));
        for (let lon = -180; lon < 180; lon += lonStep) {
          const u = Math.min(mw - 1, Math.max(0, Math.round(((lon + 180) / 360) * mw)));
          const v = Math.min(mh - 1, Math.max(0, Math.round(((90 - lat) / 180) * mh)));
          const o = (v * mw + u) * 4;
          if (data[o + 3] > 120) {
            // alpha channel = land mask
            const k = key(data, o);
            let gi = byColor[k];
            if (gi === undefined) {
              gi = groupStyles.length;
              byColor[k] = gi;
              groupStyles.push(`rgb(${k})`);
            }
            lonA.push(lon);
            latA.push(lat);
            colorA.push(gi);
          }
        }
      }
      dotCount = lonA.length;
      dotLon = new Float32Array(lonA);
      dotLat = new Float32Array(latA);
      dotGroup = new Uint16Array(colorA);
      dotSin = new Float32Array(dotCount);
      dotCos = new Float32Array(dotCount);
      for (let i = 0; i < dotCount; i++) {
        dotSin[i] = Math.sin(dotLat[i] * D2R);
        dotCos[i] = Math.cos(dotLat[i] * D2R);
      }
      const packed: number[][] = groupStyles.map(() => []);
      for (let i = 0; i < dotCount; i++) packed[dotGroup[i]].push(i);
      groupDots = packed.map((list) => Uint16Array.from(list));
      resize();
    }

    // quantize the sampled blue-marble color (with a brightness/saturation lift
    // so land reads clearly on the ocean) into 5 levels per channel — invisible
    // on ~2px dots, lets us batch thousands of dots into a few dozen fillStyle
    // changes per frame
    const key = (data: Uint8ClampedArray, o: number): string => {
      const r = Math.min(255, (data[o] * 1.45 + 14) | 0);
      const g = Math.min(255, (data[o + 1] * 1.45 + 14) | 0);
      const b = Math.min(255, (data[o + 2] * 1.45 + 14) | 0);
      return `${((r >> 5) << 5) | 16},${((g >> 5) << 5) | 16},${((b >> 5) << 5) | 16}`;
    }

    const drawArcs = (cx: number, cy: number, sinPhi0: number, cosPhi0: number) => {
      const { arc: ARC_RGB, pkt: PKT_RGB, core: PKT_CORE_RGB } = colorsRef.current;
      const th = (startLon + rot) * D2R;
      const cth = Math.cos(th);
      const sth = Math.sin(th);
      const n = GS_ARC_POINTS;
      ctx.lineCap = "round";
      for (let a = 0; a < arcs.length; a++) {
        const pts = arcs[a].pts;
        for (let k = 0; k < n; k++) {
          const wx = pts[k * 3];
          const wy = pts[k * 3 + 1];
          const wz = pts[k * 3 + 2];
          const u = wz * cth - wx * sth;
          const w = wz * sth + wx * cth;
          const yy = cosPhi0 * wy - sinPhi0 * w;
          const zz = sinPhi0 * wy + cosPhi0 * w;
          ax[k] = cx + u * R;
          ay[k] = cy - yy * R;
          az[k] = zz;
        }
        // base route line
        ctx.lineWidth = 1.4;
        for (let k = 0; k < n - 1; k++) {
          const z0 = az[k];
          const z1 = az[k + 1];
          if (z0 <= 0.02 || z1 <= 0.02) continue;
          const zm = (z0 + z1) / 2;
          ctx.strokeStyle = `rgba(${ARC_RGB},${(arcState.a * (0.16 + 0.34 * zm)).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(ax[k], ay[k]);
          ctx.lineTo(ax[k + 1], ay[k + 1]);
          ctx.stroke();
        }
        // service packets travelling hub -> destination, with comet trails
        for (let q = 0; q < packetsPerArc; q++) {
          const ph = (elapsed * packetSpeed + arcs[a].off + q / packetsPerArc) % 1;
          for (let s = 0; s <= GS_TRAIL; s++) {
            const pt = ph - s * 0.018;
            if (pt <= 0) continue;
            const fi = pt * (n - 1);
            let i0 = Math.floor(fi);
            let fr = fi - i0;
            if (i0 >= n - 1) {
              i0 = n - 2;
              fr = 1;
            }
            const zx = az[i0] * (1 - fr) + az[i0 + 1] * fr;
            if (zx <= 0.04) continue;
            const fade = arcState.a * Math.min(1, (zx - 0.04) / 0.22) * (1 - s / (GS_TRAIL + 1));
            const x = ax[i0] * (1 - fr) + ax[i0 + 1] * fr;
            const y = ay[i0] * (1 - fr) + ay[i0 + 1] * fr;
            const rad = R * 0.016 * (1 - s * 0.16) * (0.8 + 0.4 * zx);
            if (s === 0) {
              // glow halo on the head
              ctx.fillStyle = `rgba(${PKT_RGB},${(fade * 0.16).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(x, y, rad * 2.6, 0, 6.2832);
              ctx.fill();
              ctx.fillStyle = `rgba(${PKT_RGB},${(fade * 0.3).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(x, y, rad * 1.7, 0, 6.2832);
              ctx.fill();
              ctx.fillStyle = `rgba(${PKT_CORE_RGB},${fade.toFixed(3)})`;
            } else {
              ctx.fillStyle = `rgba(${PKT_RGB},${(fade * 0.8).toFixed(3)})`;
            }
            ctx.beginPath();
            ctx.arc(x, y, rad, 0, 6.2832);
            ctx.fill();
          }
        }
      }
    }

    const draw = () => {
      if (!size) return;
      const cx = size / 2;
      const cy = size / 2;
      ctx.clearRect(0, 0, size, size);
      const sinPhi0 = Math.sin(viewLat * D2R);
      const cosPhi0 = Math.cos(viewLat * D2R);
      for (let g = 0; g < groupDots.length; g++) {
        ctx.fillStyle = groupStyles[g];
        const list = groupDots[g];
        for (let j = 0; j < list.length; j++) {
          const i = list[j];
          const dl = (dotLon[i] - startLon) * D2R - rot * D2R;
          const x = dotCos[i] * Math.sin(dl);
          const y = cosPhi0 * dotSin[i] - sinPhi0 * dotCos[i] * Math.cos(dl);
          const z = sinPhi0 * dotSin[i] + cosPhi0 * dotCos[i] * Math.cos(dl);
          if (z <= 0.01) continue;
          const px = cx + x * R;
          const py = cy - y * R;
          ctx.globalAlpha = 0.5 + 0.45 * z; // brighter toward the sphere center
          const r = R * (0.0078 + 0.0054 * z);
          ctx.fillRect(px - r / 2, py - r / 2, r, r);
        }
      }
      ctx.globalAlpha = 1;
      if (ghN) drawGhana(cx, cy, sinPhi0, cosPhi0);
      if (arcs.length && arcState.a > 0.01) drawArcs(cx, cy, sinPhi0, cosPhi0);
      for (const p of pins) {
        const la = p.lat * D2R;
        const lo = p.lng * D2R;
        const dl = lo - startLon * D2R - rot * D2R;
        const x = Math.cos(la) * Math.sin(dl);
        const y = cosPhi0 * Math.sin(la) - sinPhi0 * Math.cos(la) * Math.cos(dl);
        const z = sinPhi0 * Math.sin(la) + cosPhi0 * Math.cos(la) * Math.cos(dl);
        const op = z <= 0.02 ? 0 : z >= 0.25 ? 1 : (z - 0.02) / 0.23;
        p.el.style.transform = `translate(${(cx + x * R).toFixed(1)}px,${(cy - y * R).toFixed(1)}px)`;
        p.el.style.opacity = op.toFixed(2);
        p.el.style.visibility = op <= 0.02 ? "hidden" : "visible";
      }
    }

    const frame = (ts: number) => {
      if (!onScreen) {
        raf = null;
        last = null;
        return;
      }
      if (last == null) last = ts;
      const dt = (ts - last) / 1000;
      last = ts;
      rot += rotationSpeed * dt;
      if (rot > 360) rot -= 360;
      elapsed += dt;
      if (arcState.on && arcState.a < 1) arcState.a = Math.min(1, arcState.a + dt / 1.1);
      draw();
      raf = requestAnimationFrame(frame);
    }

    const start = () => {
      if (reduced) {
        draw();
        return;
      }
      if (raf != null) return;
      last = null;
      raf = requestAnimationFrame(frame);
    }

    /* ----- observers ----- */
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(resize);
      ro.observe(stageEl);
    } else {
      window.addEventListener("resize", resize);
    }

    let ioPause: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      ioPause = new IntersectionObserver(
        (entries) => {
          onScreen = entries[0].isIntersecting;
          if (onScreen) start();
        },
        { threshold: 0 }
      );
      ioPause.observe(rootEl);
    } else {
      start();
    }

    // reveal-on-scroll for badge / heading / paragraph / globe
    let ioReveal: IntersectionObserver | null = null;
    const reveals = rootEl.querySelectorAll<HTMLElement>(".gs-reveal");
    if ("IntersectionObserver" in window) {
      ioReveal = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add("gs-in");
              if (en.target.classList.contains("gs-globe-col")) arcState.on = true;
              ioReveal?.unobserve(en.target);
            }
          });
        },
        { threshold: 0.15 }
      );
      reveals.forEach((el) => ioReveal?.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("gs-in"));
      arcState.on = true;
    }

    // gently cycle the "active" highlight across visible markets (hub included)
    let cycle: number | null = null;
    if (!reduced) {
      let ai = -1;
      cycle = window.setInterval(() => {
        const vis = pins.filter(
          (p) => p.el.style.visibility !== "hidden" && parseFloat(p.el.style.opacity) > 0.6
        );
        if (!vis.length) return;
        ai = (ai + 1) % vis.length;
        pins.forEach((p) => p.label?.removeAttribute("data-active"));
        vis[ai].label?.setAttribute("data-active", "true");
      }, 3200);
    }

    /* ----- load the embedded earth map, then go ----- */
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) {
        buildDots(img);
        start();
      }
    };
    img.src = EARTH_MAP;

    resize();

    return () => {
      cancelled = true;
      if (raf != null) cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      else window.removeEventListener("resize", resize);
      ioPause?.disconnect();
      ioReveal?.disconnect();
      if (cycle != null) window.clearInterval(cycle);
      img.onload = null;
    };
  }, [rotationSpeed, startLon, viewLat, packetSpeed, packetsPerArc, arcLift, markets]);

  const hub = markets.find((m) => m.hq);
  const ariaText =
    ariaLabel ??
    (hub
      ? `Rotating globe with animated routes showing services flowing from ${hub.label} to ${markets
          .filter((m) => !m.hq)
          .map((m) => m.label)
          .join(", ")} — Ghana highlighted in orange`
      : "Rotating globe");

  return (
    <section
      ref={rootRef}
      className={`gs-root${dark ? " gs-dark" : ""}${className ? ` ${className}` : ""}`}
    >
      <div className="gs-bg" aria-hidden="true">
        <div className="gs-bg-blob gs-tr" />
        <div className="gs-bg-blob gs-bl" />
      </div>
      <div className="gs-container">
        <div className="gs-grid">
          {/* rotating globe */}
          <div className="gs-globe-col gs-reveal">
            <div className="gs-globe">
              <div className="gs-stage" ref={stageRef} role="img" aria-label={ariaText}>
                <div className="gs-glow" aria-hidden="true" />
                <div className="gs-floor" aria-hidden="true" />
                <div className="gs-sphere" aria-hidden="true" />
                <canvas className="gs-canvas" ref={canvasRef} aria-hidden="true" />
                <div className="gs-shade" aria-hidden="true" />
                <div className="gs-pins">
                  {markets.map((m, i) => (
                    <span
                      key={`${m.label}-${i}`}
                      className={`gs-pin${m.hq ? " gs-hub" : ""}${
                        m.side ? ` gs-side-${m.side}` : ""
                      }`}
                      data-lat={m.lat}
                      data-lng={m.lng}
                    >
                      <span
                        className="gs-marker"
                        style={{ animationDelay: `${m.pingDelay ?? i * 1}s` }}
                      />
                      <span className="gs-label">
                        {m.flag}
                        {m.label}
                        {m.hq ? <span className="gs-hq">HQ</span> : null}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* copy */}
          <div className="gs-copy">
            <div className="gs-head gs-reveal" style={{ "--gs-d": "120ms" } as CSSProperties}>
              <h2 className="gs-title">{title}</h2>
              <p className="gs-tagline">{tagline}</p>
            </div>
            <p className="gs-desc gs-reveal" style={{ "--gs-d": "240ms" } as CSSProperties}>
              {description}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
