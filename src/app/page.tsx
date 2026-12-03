const STATUS = [
  { label: "Next.js 16.4.6 · App Router", value: "siap" },
  { label: "React 19.3 · TypeScript strict", value: "siap" },
  { label: "Tailwind CSS 4.3.3", value: "siap" },
  { label: "Supabase (database · auth · storage)", value: "belum dikonfigurasi" },
] as const;

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-6 py-8 sm:px-10 sm:py-12">
      <header className="flex items-baseline justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
        <span>Eky Baroon</span>
        <span>Fase 1 / 9</span>
      </header>

      <section className="flex-1 py-20 sm:py-28">
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-accent">
          Fondasi
        </p>
        <h1 className="mt-6 max-w-2xl text-balance text-4xl leading-[1.06] font-medium tracking-tight sm:text-6xl">
          Struktur baru siap. Konten menyusul.
        </h1>
        <p className="mt-6 max-w-xl text-pretty text-sm leading-relaxed text-muted">
          Ini halaman sementara fase 1, bukan konten final. Belum ada data pribadi,
          sertifikat, pencapaian, atau angka apa pun yang ditampilkan.
        </p>
      </section>

      <section aria-labelledby="status-heading" className="border-t border-line pt-6">
        <h2
          id="status-heading"
          className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted"
        >
          Status fondasi
        </h2>
        <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {STATUS.map((item) => (
            <div key={item.label} className="flex items-baseline justify-between gap-4">
              <dt className="text-sm text-ink/85">{item.label}</dt>
              <dd className="shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <footer className="mt-14 border-t border-line pt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        <p>Berikutnya: fase 2 — design system</p>
      </footer>
    </main>
  );
}
