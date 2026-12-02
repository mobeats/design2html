import React from 'react';
import Studio from '@/components/site/Studio';

const FEATURES = [
  ['01', 'Vision', 'Die KI sieht dein Design und erkennt Struktur, Typografie, Farben und UI-Komponenten.'],
  ['02', 'Code', 'Sie erzeugt vollständiges HTML5 und CSS mit responsive Layout und sauberer Struktur.'],
  ['03', 'Preview', 'Das Ergebnis wird direkt in einem sicheren Vorschau-Frame dargestellt.'],
];

export default function Home() {
  return (
    <div className="mx-auto max-w-[1240px] px-6">
      <nav className="flex h-[76px] items-center justify-between border-b border-border">
        <a href={import.meta.env.BASE_URL} className="text-[21px] font-black tracking-[-0.06em]">Design<span className="text-primary">2</span>html.de</a>
        <span className="rounded-full border border-border px-3.5 py-2 text-[13px]">KI Design → HTML/CSS</span>
      </nav>

      <header className="py-14 text-center lg:py-20">
        <div className="inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-2 text-xs">
          <span className="h-[7px] w-[7px] rounded-full bg-primary" /> Echte KI-Analyse
        </div>
        <h1 className="mx-auto mt-7 text-[clamp(50px,8vw,100px)] font-black leading-[0.9] tracking-[-0.08em]">
          Screenshot rein.<br /><span className="text-primary">Website raus.</span>
        </h1>
        <p className="mx-auto mt-7 max-w-[690px] text-lg leading-relaxed text-muted-foreground">
          Lade dein Design hoch. Die KI analysiert Layout, Farben, Typografie und Komponenten und erzeugt daraus direkt HTML und CSS.
        </p>
      </header>

      <Studio />

      <section className="border-t border-border py-14 lg:py-20">
        <h2 className="text-3xl font-black tracking-[-0.06em] lg:text-5xl">Vom Bild zum Code.</h2>
        <div className="mt-7 grid gap-3.5 sm:grid-cols-3">
          {FEATURES.map(([n, t, d]) => (
            <div key={n} className="rounded-2xl border border-border bg-card p-6">
              <b className="text-primary">{n}</b>
              <h3 className="mb-2 mt-5 text-lg font-bold">{t}</h3>
              <p className="leading-relaxed text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="flex justify-between border-t border-border py-6 text-xs text-muted-foreground/70">
        <span>© 2026 design2html.de</span>
        <span>Design → KI → HTML/CSS</span>
      </footer>
    </div>
  );
}