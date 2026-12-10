import { ArrowRight } from 'lucide-react';

interface HowToPlayViewProps {
  onStartGame: () => void;
}

export function HowToPlayView({ onStartGame }: HowToPlayViewProps) {
  const pillars = [
    {
      num: '01.',
      title: 'Igraj',
      body: 'Uđi u četiri tematska poglavlja inspirisana savremenom umjetnom inteligencijom — od sintetičkih portreta i kloniranih glasova do halucinacija teksta i Turingovih dijaloga.',
    },
    {
      num: '02.',
      title: 'Razmišljaj',
      body: 'Pažljivo čitaj forenzičke tragove, spektralne profile i kontekst. Ako nisi siguran, otvori pomoćni trag (-30 bodova) umjesto nasumičnog pogađanja.',
    },
    {
      num: '03.',
      title: 'Otključaj',
      body: 'Svako završeno poglavlje otključava sljedeći slučaj, gradi tvoj niz množitelja (×1.25 i ×1.5) i vodi te od Posmatrača do titule Čuvara stvarnosti.',
    },
  ];

  const ranks = [
    { name: 'Posmatrač', req: 'Početni status svakog istražitelja' },
    { name: 'Tragač za istinom', req: '1 završeno poglavlje ili 200+ bodova' },
    { name: 'Forenzičar uma', req: '2 završena poglavlja ili 600+ bodova' },
    { name: 'Razbijač iluzija', req: '3 završena poglavlja ili 1000+ bodova' },
    { name: 'Čuvar stvarnosti', req: 'Sva 4 poglavlja i 1400+ bodova' },
  ];

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      <div className="pb-8 border-b border-white/10">
        <p className="text-xs tracking-[0.22em] text-cyan-300 uppercase mb-2">Pravila igre</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold title-crystal">
          Kako funkcioniše Iluzija il stvarnost
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
          Cilj igre je izoštriti sposobnost prepoznavanja sadržaja koji stvara umjetna inteligencija u odnosu na autentičan ljudski trag.
        </p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {pillars.map((p) => (
          <div key={p.num} className="space-y-2.5">
            <div className="font-mono text-sm text-cyan-300">{p.num}</div>
            <h2 className="font-display text-2xl font-semibold text-white">{p.title}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{p.body}</p>
          </div>
        ))}
      </section>

      <section className="border-t border-white/10 pt-10 grid grid-cols-1 md:grid-cols-2 gap-10">
        <div>
          <h2 className="font-display text-xl text-white mb-4">Bodovanje i prečice</h2>
          <ul className="space-y-3 text-sm text-slate-300 leading-relaxed">
            <li>Svaka tačna procjena donosi između 140 i 220 osnovnih bodova.</li>
            <li>Dva uzastopna tačna odgovora aktiviraju množitelj ×1.25, a tri uzastopna ×1.5.</li>
            <li>Korištenje forenzičkog traga umanjuje nagradu za to pitanje za 30 bodova.</li>
            <li>Na računaru možeš koristiti tipke 1–4 za izbor odgovora i Enter za prelazak na sljedeće pitanje.</li>
          </ul>
        </div>

        <div>
          <h2 className="font-display text-xl text-white mb-4">Titule istražitelja</h2>
          <dl className="divide-y divide-white/10 border-t border-b border-white/10 text-sm">
            {ranks.map((r) => (
              <div key={r.name} className="py-2.5 flex items-center justify-between gap-4">
                <dt className="font-medium text-white">{r.name}</dt>
                <dd className="text-xs text-slate-400 text-right">{r.req}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border border-white/12 bg-[#070716] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl text-white">Baza podataka i privatnost</h2>
          <p className="text-sm text-slate-300 mt-1 max-w-xl leading-relaxed">
            Prijavom putem Google računa tvoj napredak, historija poglavlja i dnevnik tragova čuvaju se u Firebase Firestore bazi. Tvoja e-mail adresa je dostupna isključivo tebi, a prikaz na rang listi možeš uključiti ili isključiti u bilo kojem trenutku.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartGame}
          className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white border border-cyan-400/65 bg-gradient-to-r from-cyan-500/25 to-fuchsia-500/25 hover:from-cyan-500/35 hover:to-fuchsia-500/35 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-neon"
        >
          Započni igru
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </main>
  );
}
