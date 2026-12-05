/*
 * Local illustrated placeholders for property photos (no remote images). Flat, architectural-drawing style:
 * façades per property type, three interiors, a floor plan and a mountain view. Six muted palettes.
 */
import type { ArtKind, PropertyType } from "@/lib/types";

const PAL = [
  { sky: "#e4ebf2", wall: "#f4efe7", main: "#c8734a", dark: "#2a3850", soft: "#d8c6ae", leaf: "#6f8f6a", glass: "#b9cddd" },
  { sky: "#e8eef0", wall: "#efeae3", main: "#5f7f8e", dark: "#243245", soft: "#cdbfa8", leaf: "#7d9a6f", glass: "#c3d5de" },
  { sky: "#f1ebe3", wall: "#f7f3ee", main: "#b5674b", dark: "#33302d", soft: "#dcc9b2", leaf: "#88a07a", glass: "#cbd8de" },
  { sky: "#e6ecea", wall: "#f2efe9", main: "#7c8c6a", dark: "#2c3a33", soft: "#d4c7b0", leaf: "#5f8264", glass: "#bfd2cf" },
  { sky: "#ebe8f0", wall: "#f5f2ee", main: "#9a6b78", dark: "#2f2f3c", soft: "#d9c9b8", leaf: "#7b9675", glass: "#c9d2e0" },
  { sky: "#e9eef4", wall: "#f3f0ea", main: "#d08b3e", dark: "#26344a", soft: "#dbc8aa", leaf: "#71906b", glass: "#bdd0e0" },
];

export function PropertyArt({ kind, type = "apartment", palette = 0, className, label }: { kind: ArtKind; type?: PropertyType; palette?: number; className?: string; label?: string }) {
  const c = PAL[((palette % PAL.length) + PAL.length) % PAL.length];
  return (
    <svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMid slice" className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {kind === "facade" && (type === "house" ? <House c={c} /> : type === "commercial" ? <Shop c={c} /> : <Block c={c} />)}
      {kind === "living" && <Living c={c} office={type === "commercial"} />}
      {kind === "kitchen" && <Kitchen c={c} />}
      {kind === "bedroom" && <Bedroom c={c} />}
      {kind === "plan" && <Plan c={c} land={type === "land"} />}
      {kind === "view" && <View c={c} />}
    </svg>
  );
}
type P = { c: (typeof PAL)[number] };

function Ground({ c }: P) {
  return <><rect width="400" height="280" fill={c.sky} /><circle cx="330" cy="62" r="26" fill="#fff" opacity="0.7" /><rect y="236" width="400" height="44" fill={c.soft} opacity="0.55" /><rect y="236" width="400" height="3" fill={c.dark} opacity="0.12" /></>;
}
function Tree({ x, c, s = 1 }: { x: number; c: P["c"]; s?: number }) {
  return <g transform={`translate(${x} 236) scale(${s})`}><rect x="-2.5" y="-30" width="5" height="30" fill={c.dark} opacity="0.55" /><circle cx="0" cy="-44" r="20" fill={c.leaf} /><circle cx="-11" cy="-34" r="12" fill={c.leaf} opacity="0.85" /></g>;
}
function Block({ c }: P) {
  const wins = [];
  for (let r = 0; r < 7; r++) for (let k = 0; k < 5; k++) wins.push(<rect key={`${r}-${k}`} x={135 + k * 27} y={62 + r * 24} width="16" height="13" rx="1.5" fill={(r * 5 + k) % 7 === 2 ? "#fff6dc" : c.glass} />);
  return (
    <>
      <Ground c={c} />
      <rect x="60" y="120" width="62" height="116" fill={c.soft} />
      {[0, 1, 2, 3].map((r) => <rect key={r} x="72" y={134 + r * 24} width="38" height="12" rx="1.5" fill={c.glass} opacity="0.8" />)}
      <rect x="122" y="46" width="160" height="190" fill={c.wall} />
      <rect x="122" y="46" width="160" height="8" fill={c.main} />
      {wins}
      {[0, 2, 4, 6].map((r) => <rect key={r} x="128" y={76 + r * 24} width="148" height="2.5" fill={c.dark} opacity="0.12" />)}
      <rect x="190" y="212" width="24" height="24" fill={c.dark} />
      <rect x="186" y="208" width="32" height="4" fill={c.main} />
      <rect x="282" y="150" width="56" height="86" fill={c.main} opacity="0.75" />
      {[0, 1, 2].map((r) => <rect key={r} x="292" y={162 + r * 22} width="36" height="11" rx="1.5" fill={c.glass} />)}
      <Tree x={40} c={c} s={0.9} />
      <Tree x={360} c={c} />
    </>
  );
}
function House({ c }: P) {
  return (
    <>
      <Ground c={c} />
      <rect x="40" y="226" width="320" height="10" fill={c.leaf} opacity="0.35" />
      <polygon points="96,128 200,62 304,128" fill={c.main} />
      <rect x="112" y="126" width="176" height="110" fill={c.wall} />
      <rect x="112" y="126" width="176" height="6" fill={c.dark} opacity="0.12" />
      <rect x="132" y="146" width="40" height="32" rx="2" fill={c.glass} />
      <rect x="228" y="146" width="40" height="32" rx="2" fill={c.glass} />
      <rect x="132" y="190" width="40" height="30" rx="2" fill={c.glass} />
      <rect x="186" y="184" width="30" height="52" rx="2" fill={c.dark} />
      <circle cx="210" cy="212" r="2" fill={c.soft} />
      <rect x="228" y="190" width="40" height="30" rx="2" fill="#fff6dc" />
      <rect x="182" y="96" width="36" height="22" rx="2" fill={c.glass} />
      <rect x="252" y="72" width="16" height="34" fill={c.dark} opacity="0.7" />
      <Tree x={56} c={c} s={1.1} />
      <Tree x={344} c={c} s={0.85} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <rect key={k} x={20 + k * 12} y="222" width="3" height="14" fill="#fff" opacity="0.8" />)}
    </>
  );
}
function Shop({ c }: P) {
  return (
    <>
      <Ground c={c} />
      <rect x="54" y="40" width="292" height="196" fill={c.wall} />
      {[0, 1, 2].map((r) => [0, 1, 2, 3, 4, 5].map((k) => <rect key={`${r}${k}`} x={72 + k * 45} y={58 + r * 34} width="30" height="20" rx="1.5" fill={c.glass} />))}
      <rect x="54" y="160" width="292" height="12" fill={c.dark} />
      <rect x="54" y="172" width="292" height="10" fill={c.main} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <rect key={k} x={54 + k * 36.5} y="172" width="18" height="10" fill="#fff" opacity="0.55" />)}
      <rect x="70" y="190" width="120" height="46" fill={c.glass} />
      <rect x="210" y="190" width="40" height="46" fill={c.dark} />
      <rect x="264" y="190" width="66" height="46" fill={c.glass} />
      <rect x="70" y="210" width="120" height="2" fill="#fff" opacity="0.7" />
      <Tree x={30} c={c} s={0.8} />
      <Tree x={372} c={c} s={0.75} />
    </>
  );
}
function Room({ c, children }: P & { children: React.ReactNode }) {
  return <><rect width="400" height="280" fill={c.wall} /><rect y="208" width="400" height="72" fill={c.soft} /><rect y="206" width="400" height="4" fill={c.dark} opacity="0.1" />{children}</>;
}
function Living({ c, office }: P & { office?: boolean }) {
  return (
    <Room c={c}>
      <rect x="226" y="40" width="130" height="120" rx="3" fill={c.sky} />
      <rect x="226" y="40" width="130" height="120" rx="3" fill="none" stroke="#fff" strokeWidth="6" />
      <rect x="288" y="40" width="6" height="120" fill="#fff" />
      <path d="M232 140 L268 104 L292 126 L314 108 L350 140 Z" fill={c.leaf} opacity="0.5" />
      {office ? (
        <>
          <rect x="40" y="150" width="170" height="10" rx="2" fill={c.dark} />
          <rect x="50" y="160" width="6" height="48" fill={c.dark} />
          <rect x="194" y="160" width="6" height="48" fill={c.dark} />
          <rect x="78" y="112" width="56" height="36" rx="2" fill={c.dark} opacity="0.85" />
          <rect x="82" y="116" width="48" height="28" rx="1" fill={c.glass} />
          <rect x="250" y="170" width="44" height="38" rx="4" fill={c.main} />
          <rect x="304" y="170" width="44" height="38" rx="4" fill={c.main} opacity="0.8" />
        </>
      ) : (
        <>
          <rect x="36" y="150" width="176" height="46" rx="10" fill={c.main} />
          <rect x="36" y="130" width="176" height="34" rx="10" fill={c.main} opacity="0.85" />
          <rect x="46" y="196" width="6" height="12" fill={c.dark} />
          <rect x="196" y="196" width="6" height="12" fill={c.dark} />
          <rect x="60" y="138" width="34" height="24" rx="6" fill={c.wall} opacity="0.8" />
          <ellipse cx="200" cy="236" rx="120" ry="16" fill={c.main} opacity="0.18" />
          <rect x="236" y="182" width="90" height="8" rx="2" fill={c.dark} />
          <rect x="246" y="190" width="5" height="18" fill={c.dark} />
          <rect x="312" y="190" width="5" height="18" fill={c.dark} />
        </>
      )}
      <rect x="372" y="150" width="6" height="58" fill={c.dark} opacity="0.6" />
      <circle cx="375" cy="140" r="16" fill={c.leaf} />
      <rect x="104" y="40" width="2" height="40" fill={c.dark} opacity="0.5" />
      <path d="M90 80 h32 l-6 16 h-20 z" fill="#fff6dc" />
    </Room>
  );
}
function Kitchen({ c }: P) {
  return (
    <Room c={c}>
      <rect x="30" y="44" width="200" height="60" rx="3" fill={c.main} opacity="0.9" />
      {[0, 1, 2, 3].map((k) => <rect key={k} x={34 + k * 49} y="48" width="45" height="52" rx="2" fill={c.main} />)}
      <rect x="30" y="136" width="340" height="12" fill={c.dark} />
      <rect x="30" y="148" width="340" height="60" fill={c.main} opacity="0.85" />
      {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={36 + k * 56} y="154" width="50" height="48" rx="2" fill={c.main} />)}
      {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={56 + k * 56} y="160" width="12" height="2.5" rx="1" fill={c.wall} />)}
      <rect x="252" y="40" width="110" height="80" rx="3" fill={c.sky} stroke="#fff" strokeWidth="5" />
      <rect x="120" y="116" width="34" height="20" rx="3" fill={c.glass} />
      <rect x="290" y="0" width="2" height="60" fill={c.dark} opacity="0.5" />
      <path d="M278 60 h26 l-4 12 h-18 z" fill="#fff6dc" />
      <circle cx="60" cy="124" r="10" fill={c.leaf} />
    </Room>
  );
}
function Bedroom({ c }: P) {
  return (
    <Room c={c}>
      <rect x="30" y="44" width="110" height="100" rx="3" fill={c.sky} stroke="#fff" strokeWidth="5" />
      <rect x="140" y="104" width="200" height="56" rx="6" fill={c.main} />
      <rect x="130" y="150" width="220" height="44" rx="8" fill="#fff" />
      <rect x="130" y="172" width="220" height="22" rx="6" fill={c.glass} />
      <rect x="156" y="132" width="60" height="22" rx="8" fill={c.wall} />
      <rect x="254" y="132" width="60" height="22" rx="8" fill={c.wall} />
      <rect x="138" y="194" width="6" height="14" fill={c.dark} />
      <rect x="336" y="194" width="6" height="14" fill={c.dark} />
      <rect x="356" y="160" width="32" height="48" rx="3" fill={c.soft} stroke={c.dark} strokeOpacity="0.2" />
      <rect x="366" y="138" width="12" height="22" rx="2" fill="#fff6dc" />
      <circle cx="54" cy="190" r="16" fill={c.leaf} />
      <rect x="50" y="192" width="8" height="16" fill={c.dark} opacity="0.6" />
    </Room>
  );
}
function Plan({ c, land }: P & { land?: boolean }) {
  if (land) {
    return (
      <>
        <rect width="400" height="280" fill="#fbfaf7" />
        {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 32} y1="0" x2={i * 32} y2="280" stroke={c.glass} strokeWidth="1" />)}
        {Array.from({ length: 9 }, (_, i) => <line key={`h${i}`} x1="0" y1={i * 32} x2="400" y2={i * 32} stroke={c.glass} strokeWidth="1" />)}
        <polygon points="70,60 320,44 340,226 84,240" fill={c.leaf} opacity="0.18" stroke={c.dark} strokeWidth="3" strokeDasharray="10 6" />
        <rect x="150" y="110" width="90" height="70" fill="none" stroke={c.main} strokeWidth="2" strokeDasharray="4 4" />
        <text x="200" y="150" textAnchor="middle" fontSize="16" fontWeight="600" fill={c.dark}>1 200 m²</text>
        <path d="M30 250 h40 M30 250 v-6 M70 250 v-6" stroke={c.dark} strokeWidth="2" />
      </>
    );
  }
  const W = c.dark;
  return (
    <>
      <rect width="400" height="280" fill="#fbfaf7" />
      <rect x="40" y="30" width="320" height="220" fill={c.wall} stroke={W} strokeWidth="6" />
      <path d="M190 30 v90 M40 140 h150 M190 160 v90 M250 140 h110 M250 140 v-40" stroke={W} strokeWidth="5" fill="none" />
      <path d="M190 120 a20 20 0 0 1 20 20" stroke={W} strokeWidth="1.5" fill="none" />
      <rect x="60" y="56" width="70" height="44" rx="4" fill={c.main} opacity="0.35" />
      <rect x="216" y="168" width="110" height="56" rx="6" fill={c.main} opacity="0.3" />
      <rect x="60" y="168" width="44" height="64" rx="3" fill={c.glass} />
      <rect x="270" y="50" width="70" height="40" rx="3" fill={c.soft} />
      <rect x="40" y="70" width="6" height="40" fill={c.glass} />
      <rect x="354" y="170" width="6" height="50" fill={c.glass} />
      <rect x="120" y="244" width="50" height="6" fill={c.glass} />
    </>
  );
}
function View({ c }: P) {
  return (
    <>
      <rect width="400" height="280" fill={c.sky} />
      <circle cx="80" cy="64" r="22" fill="#fff" opacity="0.75" />
      <polygon points="160,190 262,58 300,96 330,70 400,160 400,200 160,200" fill={c.glass} />
      <polygon points="248,76 262,58 278,78 268,74 258,82" fill="#fff" />
      <polygon points="0,200 70,130 130,170 190,120 270,180 340,140 400,180 400,280 0,280" fill={c.leaf} opacity="0.55" />
      <polygon points="0,230 90,190 180,220 260,196 400,226 400,280 0,280" fill={c.leaf} />
      <rect y="250" width="400" height="30" fill={c.soft} opacity="0.6" />
      <Tree x={340} c={c} s={0.9} />
    </>
  );
}
