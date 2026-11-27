// src/pages/About.jsx
export default function About() {
  return (
    <>
      <section className="max-w-7xl mx-auto px-gutter-lg md:px-section-md pt-section-lg pb-section-md grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl lg:gap-16 items-center">
        <div className="flex flex-col gap-gutter-md">
          <span className="font-label text-label-md text-sogan-clay-text">TENTANG BATIK TJAH AYOE</span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-indigo-ink text-balance">
            Kami percaya batik <em className="italic text-biru-pesisir">terlalu hidup</em> untuk hanya tergantung di lemari.
          </h1>
          <p className="font-body text-body-lg text-ink-muted max-w-prose">
            Didirikan di Pekalongan pada 2018 oleh Riana Kusuma, Tjah Ayoe membuat batik yang bisa dipakai dari meja ke makan malam, dari kuliah ke konser, dari rumah ke pergi — tanpa harus menjelaskan diri.
          </p>
        </div>

        <div className="relative overflow-hidden rounded-sm bg-indigo-ink p-gutter-xl md:p-12 text-paper-white">
          <span className="font-display text-display-xl text-nyonya-rose leading-none mb-gutter-sm block tabular-nums">8</span>
          <span className="font-label text-label-md text-warm-stone-2 mb-gutter-xl block">TAHUN DI PEKALONGAN</span>
          <div className="grid grid-cols-2 gap-gutter-lg">
            <div>
              <span className="font-display text-headline-md text-paper-white block tabular-nums">120+</span>
              <span className="font-body text-label-md text-warm-stone-2">Perajin mitra</span>
            </div>
            <div>
              <span className="font-display text-headline-md text-paper-white block tabular-nums">15K</span>
              <span className="font-body text-label-md text-warm-stone-2">Perempuan pemakai</span>
            </div>
            <div>
              <span className="font-display text-headline-md text-paper-white block tabular-nums">100%</span>
              <span className="font-body text-label-md text-warm-stone-2">Katun Jawa</span>
            </div>
            <div>
              <span className="font-display text-headline-md text-paper-white block tabular-nums">0</span>
              <span className="font-body text-label-md text-warm-stone-2">Alat tenun diesel</span>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-gutter-lg md:px-section-md py-section-lg">
        <div className="flex flex-col gap-gutter-sm mb-14">
          <span className="font-label text-label-md text-sogan-clay-text">PRINSIP KAMI</span>
          <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-indigo-ink">
            Tiga hal yang tidak kami tawar.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          <article className="rounded-sm bg-warm-stone-1 p-gutter-xl flex flex-col gap-gutter-md">
            <span className="font-display text-display-lg text-sogan-clay-text leading-none tabular-nums">01</span>
            <h3 className="font-headline text-title-lg text-indigo-ink">Perajin dibayar adil</h3>
            <p className="font-body text-body-sm text-ink-muted">
              Kami bayar 40% dari harga jual kembali ke perajin — angka yang kami buka kapanpun ditanya.
            </p>
          </article>
          <article className="rounded-sm bg-nyonya-rose p-gutter-xl flex flex-col gap-gutter-md">
            <span className="font-display text-display-lg text-indigo-ink leading-none tabular-nums">02</span>
            <h3 className="font-headline text-title-lg text-indigo-ink">Katun, selalu katun</h3>
            <p className="font-body text-body-sm text-indigo-ink">
              Hanya katun primissima Jawa. Yang bernapas, yang tahan dicuci, yang bertahan dua puluh tahun.
            </p>
          </article>
          <article className="rounded-sm bg-biru-pesisir text-paper-white p-gutter-xl flex flex-col gap-gutter-md">
            <span className="font-display text-display-lg text-nyonya-rose leading-none tabular-nums">03</span>
            <h3 className="font-headline text-title-lg text-paper-white">Pelan-pelan saja</h3>
            <p className="font-body text-body-sm text-paper-white">
              Dua musim setahun. Empat minggu per helai. Fast fashion bukan rumah kami.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}