import {
  ShieldCheck, Package, FileCheck2, ClipboardList, Wrench, Users, Store, Bell, BarChart3,
} from "lucide-react";

/**
 * Isometric 3D hero composition for AftercareOS.
 * Pure inline SVG (no external assets, no WebGL) so it stays lightweight,
 * scales crisply on every screen and respects reduced-motion preferences.
 */

const OX = 360;
const OY = 430;
const S = 62; // iso unit scale

type P = [number, number, number];

function iso(gx: number, gy: number, gz = 0): [number, number] {
  return [OX + (gx - gy) * S, OY + (gx + gy) * S * 0.5 - gz * S];
}

function poly(pts: P[]): string {
  return pts.map(([x, y, z]) => iso(x, y, z).join(",")).join(" ");
}

/** An isometric box: top, left and right faces with distinct shading. */
function IsoBox({
  x, y, w, d, h, z = 0, top, left, right, stroke = "rgba(23,36,58,0.10)",
}: {
  x: number; y: number; w: number; d: number; h: number; z?: number;
  top: string; left: string; right: string; stroke?: string;
}) {
  const x2 = x + w, y2 = y + d;
  return (
    <g>
      {/* soft ground shadow */}
      <polygon points={poly([[x - 0.12, y - 0.12, z], [x2 + 0.12, y - 0.12, z], [x2 + 0.12, y2 + 0.12, z], [x - 0.12, y2 + 0.12, z]])} fill="rgba(23,36,58,0.10)" />
      <polygon points={poly([[x, y, z + h], [x2, y, z + h], [x2, y2, z + h], [x, y2, z + h]])} fill={top} stroke={stroke} strokeWidth="0.8" />
      <polygon points={poly([[x, y2, z], [x2, y2, z], [x2, y2, z + h], [x, y2, z + h]])} fill={left} stroke={stroke} strokeWidth="0.8" />
      <polygon points={poly([[x2, y, z], [x2, y2, z], [x2, y2, z + h], [x2, y, z + h]])} fill={right} stroke={stroke} strokeWidth="0.8" />
    </g>
  );
}

/** A floating glass panel with an icon, anchored in iso space. */
function Panel({
  x, y, z, w = 1.5, h = 1.0, icon, label, accent = "#4169E1", delay = "0s",
}: {
  x: number; y: number; z: number; w?: number; h?: number;
  icon: React.ReactNode; label: string; accent?: string; delay?: string;
}) {
  const [px, py] = iso(x, y, z);
  const W = w * S * 1.15;
  const H = h * S * 0.78;
  return (
    <g className="hero-float" style={{ animationDelay: delay }}>
      <rect x={px - W / 2} y={py - H / 2} width={W} height={H} rx="12" fill="rgba(255,255,255,0.92)" stroke="rgba(23,36,58,0.10)" />
      <rect x={px - W / 2} y={py - H / 2} width="4" height={H} rx="2" fill={accent} />
      <g transform={`translate(${px - W / 2 + 14}, ${py - H / 2 + 12})`} color={accent}>{icon}</g>
      <text x={px - W / 2 + 14} y={py + H / 2 - 12} fontSize="10.5" fontWeight="600" fill="#17243A" fontFamily="Inter, system-ui, sans-serif">{label}</text>
    </g>
  );
}

export default function HeroScene() {
  const nodes: { x: number; y: number; label: string; icon: React.ReactNode; color: string }[] = [
    { x: -2.6, y: -1.9, label: "Dealer", icon: <Store size={15} />, color: "#4169E1" },
    { x: 2.4, y: -2.0, label: "Customer", icon: <Users size={15} />, color: "#6C8FFF" },
    { x: -2.7, y: 1.7, label: "Technician", icon: <Wrench size={15} />, color: "#4169E1" },
    { x: 2.5, y: 1.6, label: "Service centre", icon: <ClipboardList size={15} />, color: "#6C8FFF" },
  ];

  return (
    <div className="hero-scene" aria-hidden="true">
      <svg viewBox="0 0 720 640" role="presentation" className="w-full h-auto">
        <defs>
          <linearGradient id="hs-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EEF3FF" />
            <stop offset="100%" stopColor="#F6F8FC" />
          </linearGradient>
          <radialGradient id="hs-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#6C8FFF" stopOpacity="0.30" />
            <stop offset="100%" stopColor="#6C8FFF" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hs-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E8EEFB" />
          </linearGradient>
          <linearGradient id="hs-left" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D7E1F7" />
            <stop offset="100%" stopColor="#C3D0EE" />
          </linearGradient>
          <linearGradient id="hs-right" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B9C8E8" />
            <stop offset="100%" stopColor="#A6B8DE" />
          </linearGradient>
          <linearGradient id="hs-hub-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#5B7FF0" />
            <stop offset="100%" stopColor="#4169E1" />
          </linearGradient>
          <linearGradient id="hs-hub-left" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3558C9" />
            <stop offset="100%" stopColor="#2A47A8" />
          </linearGradient>
          <linearGradient id="hs-hub-right" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2A47A8" />
            <stop offset="100%" stopColor="#1F3785" />
          </linearGradient>
          <linearGradient id="hs-card" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F1F5FF" />
          </linearGradient>
        </defs>

        {/* ambient backdrop */}
        <rect x="0" y="0" width="720" height="640" fill="url(#hs-bg)" rx="28" />
        <ellipse cx="360" cy="360" rx="300" ry="250" fill="url(#hs-glow)" />

        {/* base platform */}
        <IsoBox x={-3.4} y={-3.4} w={6.8} d={6.8} h={0.28} top="url(#hs-top)" left="url(#hs-left)" right="url(#hs-right)" />
        {/* inner raised platform */}
        <IsoBox x={-2.2} y={-2.2} w={4.4} d={4.4} h={0.22} z={0.28} top="#F7FAFF" left="#DCE5F8" right="#CBD8F2" />

        {/* connection lines from hub to nodes */}
        {nodes.map((n) => {
          const [hx, hy] = iso(0, 0, 0.5);
          const [nx, ny] = iso(n.x, n.y, 0.5);
          return (
            <g key={n.label}>
              <line x1={hx} y1={hy} x2={nx} y2={ny} stroke="#6C8FFF" strokeWidth="1.6" strokeDasharray="5 6" opacity="0.55" className="hero-dash" />
              <circle cx={nx} cy={ny} r="4" fill={n.color} />
            </g>
          );
        })}

        {/* central hub */}
        <IsoBox x={-1.15} y={-1.15} w={2.3} d={2.3} h={1.5} z={0.5} top="url(#hs-hub-top)" left="url(#hs-hub-left)" right="url(#hs-hub-right)" stroke="rgba(255,255,255,0.25)" />
        {/* hub top emblem */}
        <g transform={`translate(${iso(0, 0, 2.0)[0] - 26}, ${iso(0, 0, 2.0)[1] - 26})`} color="#FFFFFF">
          <ShieldCheck size={52} strokeWidth={1.6} />
        </g>
        <text x={iso(0, 0, 0.5)[0]} y={iso(0, 0, 0.5)[1] + 34} textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF" fontFamily="Inter, system-ui, sans-serif" letterSpacing="0.4">AftercareOS</text>

        {/* product package (left back) */}
        <IsoBox x={-2.9} y={-2.9} w={1.0} d={1.0} h={0.95} z={0.5} top="#FFFFFF" left="#DCE5F8" right="#C6D4F0" />
        <g transform={`translate(${iso(-2.4, -2.4, 1.45)[0] - 11}, ${iso(-2.4, -2.4, 1.45)[1] - 11})`} color="#4169E1"><Package size={22} /></g>

        {/* warranty card (right back) */}
        <IsoBox x={1.7} y={-2.9} w={1.3} d={0.85} h={0.16} z={0.5} top="url(#hs-card)" left="#DCE5F8" right="#C6D4F0" />
        <g transform={`translate(${iso(2.35, -2.45, 0.66)[0] - 12}, ${iso(2.35, -2.45, 0.66)[1] - 12})`} color="#4169E1"><FileCheck2 size={24} /></g>

        {/* service ticket (left front) */}
        <IsoBox x={-2.9} y={1.5} w={1.2} d={0.8} h={0.16} z={0.5} top="url(#hs-card)" left="#DCE5F8" right="#C6D4F0" />
        <g transform={`translate(${iso(-2.3, 1.9, 0.66)[0] - 12}, ${iso(-2.3, 1.9, 0.66)[1] - 12})`} color="#4169E1"><ClipboardList size={24} /></g>

        {/* repair tool block (right front) */}
        <IsoBox x={1.8} y={1.4} w={1.0} d={1.0} h={0.7} z={0.5} top="#FFFFFF" left="#DCE5F8" right="#C6D4F0" />
        <g transform={`translate(${iso(2.3, 1.9, 1.2)[0] - 11}, ${iso(2.3, 1.9, 1.2)[1] - 11})`} color="#4169E1"><Wrench size={22} /></g>

        {/* floating glass panels */}
        <Panel x={-3.6} y={-0.4} z={2.5} icon={<ShieldCheck size={16} />} label="Warranty active" delay="0s" />
        <Panel x={2.6} y={-0.6} z={2.7} icon={<BarChart3 size={16} />} label="Service insights" accent="#6C8FFF" delay="0.8s" />
        <Panel x={0.2} y={3.0} z={2.2} icon={<Bell size={16} />} label="Customer notified" accent="#4169E1" delay="1.6s" />

        {/* node labels */}
        {nodes.map((n) => {
          const [nx, ny] = iso(n.x, n.y, 0.5);
          return (
            <g key={`lbl-${n.label}`}>
              <rect x={nx - 44} y={ny + 10} width="88" height="22" rx="11" fill="rgba(255,255,255,0.94)" stroke="rgba(23,36,58,0.08)" />
              <text x={nx} y={ny + 25} textAnchor="middle" fontSize="10" fontWeight="600" fill="#17243A" fontFamily="Inter, system-ui, sans-serif">{n.label}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
