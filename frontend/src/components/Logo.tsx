export default function Logo({ dark = false, size = 32, tagline = false }: { dark?: boolean; size?: number; tagline?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill={dark ? "#16A6A1" : "#142D4E"} />
        <path d="M32 12l14 5v11c0 9.5-5.8 17.6-14 21-8.2-3.4-14-11.5-14-21V17l14-5z" fill={dark ? "#ffffff" : "#16A6A1"} />
        <path d="M24.5 32.5l5.2 5.2 10-10.4" stroke={dark ? "#142D4E" : "#fff"} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="leading-tight">
        <span className={`block font-bold tracking-tight ${dark ? "text-white" : "text-navy"}`} style={{ fontSize: size * 0.56 }}>
          Aftercare<span className="text-teal">OS</span>
        </span>
        {tagline && <span className={`block text-[10px] ${dark ? "text-slate-400" : "text-slate-500"}`}>Service. Support. Satisfaction.</span>}
      </span>
    </span>
  );
}
