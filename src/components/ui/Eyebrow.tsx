// Section label. It's the section's heading as far as screen readers and search
// engines are concerned, so it renders as an h2 under the page's h1. `light` is
// for dark sections like the Contact blueprint.
export default function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <div className="flex items-center gap-4">
      <span className={`w-6 h-[3px] shrink-0 ${light ? "bg-white" : "bg-accent"}`} />
      <h2
        className={`font-mono text-[11px] font-medium tracking-[0.4em] uppercase ${light ? "text-white/70" : "text-ink/60"}`}
      >
        {children}
      </h2>
    </div>
  );
}
