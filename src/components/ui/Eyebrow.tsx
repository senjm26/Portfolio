// Section heading. Large and plain so a recruiter skimming the page can find each
// section at a glance; renders as an h2 under the page's h1.
export default function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      <span className="laser-bar w-10 h-1 shrink-0 rounded-full" />
      <h2 className="font-display text-3xl md:text-4xl tracking-tight text-ink">{children}</h2>
    </div>
  );
}
