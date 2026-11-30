import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RevealOnScroll, StaggerContainer, StaggerItem, FadeIn, SlideIn } from '../components/motion';
import BatikArtwork from '../components/BatikArtwork';
import { formatRupiah, PRODUCTS } from '../data/products';
import {
  askChatbotApi,
  buildWhatsAppUrl,
  checkBackendHealth,
} from '../services/chatbotApi';
import { generateBotResponse } from '../utils/chatbotEngine';

const SAMPLE_PROMPTS = [
  'Ada atasan di bawah 700 ribu ga?',
  'Rekomendasi outfit buat kondangan dong',
  'Ada koleksi khusus Sekar Ayu atau Vienna?',
  'Ukuran M itu lingkar dadanya berapa cm?',
  'Kalau Kebaya Janggan Parang ini habis, ada yang mirip?',
  'Bisa kirim ke luar negeri?',
];

function FormattedMessageText({ text }) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return (
    <div className="whitespace-pre-line">
      {parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={index} className="font-semibold text-indigo-ink">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </div>
  );
}

export default function Chatbot() {
  const [searchParams] = useSearchParams();
  const activeProductId = searchParams.get('product');
  const activeProduct = activeProductId
    ? PRODUCTS.find((p) => String(p.id).toUpperCase() === activeProductId.toUpperCase())
    : null;

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isBackendOnline, setIsBackendOnline] = useState(true);
  const chatContainerRef = useRef(null);

  const [messages, setMessages] = useState(() => [
    {
      id: 'welcome',
      sender: 'bot',
      intent: 'BQ-01 & BQ-02 · Hybrid RAG AI',
      text: activeProduct
        ? `Halo! Saya Asisten Motif Batik Tjah Ayoe. Saya lihat Anda sedang meninjau **${activeProduct.name}**. Ada yang ingin ditanyakan seputar ukuran, bahan, atau alternatif produk yang mirip?`
        : 'Halo! Saya Asisten Motif Batik Tjah Ayoe (by Riana Kesuma). Saya siap bantu carikan dari 33 produk katalog kami — mulai dari filter budget, bahan katun adem, motif Parang/Buketan, size chart cm, hingga alternatif produk.',
      recommendations: activeProduct
        ? [activeProduct]
        : [PRODUCTS[0], PRODUCTS[10], PRODUCTS[16]].filter(Boolean),
    },
  ]);

  useEffect(() => {
    let isMounted = true;
    checkBackendHealth().then((online) => {
      if (isMounted) setIsBackendOnline(online);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const sendMessage = async (textToSend) => {
    const cleanText = textToSend.trim();
    if (!cleanText || isTyping) return;

    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: cleanText };
    const updatedHistory = [...messages, userMsg];

    setMessages(updatedHistory);
    setInput('');
    setIsTyping(true);

    const apiResult = await askChatbotApi({
      message: cleanText,
      messages: updatedHistory,
      activeProductId: activeProduct?.id || activeProductId || null,
    });

    setIsTyping(false);

    if (apiResult.ok) {
      setIsBackendOnline(true);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: 'bot',
          intent: apiResult.intent,
          text: apiResult.text,
          recommendations: apiResult.recommendations,
          isAbstain: apiResult.isAbstain,
          note: apiResult.note,
        },
      ]);
      return;
    }

    // Fallback ke engine lokal jika server FastAPI belum dinyalakan
    setIsBackendOnline(false);
    const fallbackReply = generateBotResponse(cleanText);
    setMessages((prev) => [
      ...prev,
      {
        id: `b-${Date.now()}`,
        sender: 'bot',
        ...fallbackReply,
        note: 'Mode Offline Lokal (Server FastAPI http://localhost:8000 belum terhubung).',
      },
    ]);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-lg md:px-section-md pt-gutter-xl pb-section-lg">
      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-gutter-xl items-start">
        <aside className="flex flex-col">
          <span className="font-label text-label-md text-sogan-clay-text mb-gutter-sm">
            ASISTEN MOTIF AI
          </span>
          <h1 className="font-headline text-headline-md text-indigo-ink mb-gutter-md">
            Tanya apa saja — <em className="italic text-biru-pesisir">kami pilihkan.</em>
          </h1>
          <p className="font-body text-body-sm text-ink-muted mb-gutter-lg">
            Terhubung langsung dengan database 33 produk katalog dan 35 FAQ resmi Batik Tjah Ayoe.
          </p>

          {activeProduct && (
            <div className="rounded-sm border border-biru-pesisir/40 bg-warm-stone-1 p-gutter-md mb-gutter-lg flex flex-col gap-1">
              <span className="font-label text-label-md text-biru-pesisir">
                KONTEKS PRODUK AKTIF
              </span>
              <span className="font-body text-caption font-medium text-indigo-ink line-clamp-1">
                {activeProduct.name}
              </span>
            </div>
          )}

          <div className="flex flex-col gap-gutter-xs mb-gutter-xl">
            <span className="font-label text-label-md text-ink-muted mb-1">
              UJI PERTANYAAN BISNIS
            </span>
            {SAMPLE_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isTyping}
                onClick={() => sendMessage(prompt)}
                className="text-left rounded-sm border border-warm-stone-1 bg-paper-white px-gutter-md py-gutter-sm font-body text-caption text-indigo-ink hover:border-biru-pesisir disabled:opacity-50 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="rounded-sm bg-nyonya-rose p-gutter-lg flex flex-col items-start gap-gutter-xs">
            <span className="font-label text-label-md text-indigo-ink">KONFIRMASI PO & CUSTOM</span>
            <h2 className="font-headline text-title-sm text-indigo-ink">
              Chat langsung admin Batik Tjah Ayoe
            </h2>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noreferrer"
              className="mt-1 font-body text-label-md text-indigo-ink border-b border-indigo-ink pb-0.5 hover:text-biru-pesisir"
            >
              WhatsApp 6281 3961 0577
            </a>
          </div>
        </aside>

        <section className="rounded-md bg-paper-white border border-warm-stone-1 overflow-hidden flex flex-col h-[760px]">
          <div className="px-gutter-lg py-gutter-md border-b border-warm-stone-1 bg-paper-white flex items-center justify-between">
            <div className="flex items-center gap-gutter-sm">
              <div className="h-10 w-10 rounded-full bg-indigo-ink text-paper-white font-display text-title-sm flex items-center justify-center">
                A
              </div>
              <div className="flex flex-col">
                <span className="font-body text-body-sm font-medium text-indigo-ink">
                  Asisten Motif Ayoe
                </span>
                <div
                  className={`flex items-center gap-1.5 font-body text-label-md ${
                    isBackendOnline ? 'text-hijau-daun' : 'text-sogan-clay-text'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isBackendOnline ? 'bg-hijau-daun' : 'bg-sogan-clay-text'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {isBackendOnline
                      ? 'Online · Hybrid RAG AI (33 Produk & 35 FAQ Aktif)'
                      : 'Mode Lokal · Jalankan FastAPI di Port 8000 untuk AI Penuh'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div
            ref={chatContainerRef}
            className="flex-1 p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg bg-paper-white overflow-y-auto"
          >
            {messages.map((msg) =>
              msg.sender === 'user' ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-lg rounded-md bg-biru-pesisir text-paper-white px-gutter-lg py-gutter-md font-body text-body-sm whitespace-pre-line">
                    {msg.text}
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex items-start gap-gutter-sm">
                  <div className="h-8 w-8 shrink-0 rounded-full bg-indigo-ink text-paper-white font-display text-body-sm flex items-center justify-center">
                    A
                  </div>
                  <div className="max-w-2xl flex flex-col gap-gutter-md">
                    {msg.intent && (
                      <span className="self-start rounded-full bg-warm-stone-1 px-gutter-sm py-0.5 font-label text-label-md text-sogan-clay-text">
                        {msg.intent}
                      </span>
                    )}

                    <div className="rounded-md bg-warm-stone-1 px-gutter-lg py-gutter-md font-body text-body-sm text-indigo-ink leading-relaxed">
                      <FormattedMessageText text={msg.text} />

                      {msg.isAbstain && (
                        <div className="mt-gutter-md pt-gutter-sm border-t border-warm-stone-2/30">
                          <a
                            href={buildWhatsAppUrl()}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-sm bg-indigo-ink text-paper-white px-gutter-md py-1.5 font-body text-caption hover:bg-biru-pesisir transition-colors"
                          >
                            <span>Hubungi Admin WhatsApp (6281 3961 0577)</span>
                          </a>
                        </div>
                      )}
                    </div>

                    {msg.recommendations && msg.recommendations.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                        {msg.recommendations.map((rec) => (
                          <Link
                            key={rec.id}
                            to={`/produk/${rec.slug}`}
                            className="group rounded-sm bg-paper-white border border-warm-stone-1 overflow-hidden flex flex-col hover:border-biru-pesisir transition-colors"
                          >
                            <div className="h-40 overflow-hidden">
                              <BatikArtwork product={rec} />
                            </div>
                            <div className="p-gutter-sm flex flex-col gap-0.5">
                              <span className="font-body text-label-md text-sogan-clay-text tabular-nums">
                                ★ {rec.rating} · {rec.isPreOrder ? 'PO 21 Hari' : 'Ready'}
                              </span>
                              <span className="font-body text-label-md font-medium text-indigo-ink group-hover:text-biru-pesisir line-clamp-1">
                                {rec.name}
                              </span>
                              <span className="font-display text-body-md text-indigo-ink tabular-nums">
                                {formatRupiah(rec.price)}
                              </span>
                              {rec.alasanRekomendasi && (
                                <span className="mt-1 font-body text-[11px] text-biru-pesisir line-clamp-2">
                                  {rec.alasanRekomendasi}
                                </span>
                              )}
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}

                    {msg.note && (
                      <div className="rounded-md bg-warm-stone-1 px-gutter-lg py-gutter-md font-body text-caption text-ink-muted">
                        {msg.note}
                      </div>
                    )}
                  </div>
                </div>
              )
            )}

            {isTyping && (
              <div className="flex items-start gap-gutter-sm">
                <div className="h-8 w-8 shrink-0 rounded-full bg-indigo-ink text-paper-white font-display text-body-sm flex items-center justify-center">
                  A
                </div>
                <div className="rounded-md bg-warm-stone-1 px-gutter-lg py-gutter-md flex items-center gap-1.5">
                  <span className="animate-dot-1 h-2 w-2 rounded-full bg-warm-stone-2" />
                  <span className="animate-dot-2 h-2 w-2 rounded-full bg-warm-stone-2" />
                  <span className="animate-dot-3 h-2 w-2 rounded-full bg-warm-stone-2" />
                </div>
              </div>
            )}
          </div>

          <div className="px-gutter-lg py-gutter-md border-t border-warm-stone-1 bg-paper-white">
            <div className="rounded-full bg-warm-stone-1 pl-gutter-lg pr-1.5 py-1.5 flex items-center gap-gutter-sm">
              <input
                type="text"
                value={input}
                disabled={isTyping}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Tanya budget, motif, size cm, bahan adem, atau cara rawat..."
                className="flex-1 border-0 bg-transparent font-body text-body-sm text-indigo-ink placeholder:text-ink-muted focus:ring-0 disabled:opacity-60"
              />
              <button
                type="button"
                disabled={isTyping || !input.trim()}
                onClick={() => sendMessage(input)}
                aria-label="Kirim pesan"
                className="h-11 w-11 rounded-full bg-indigo-ink text-paper-white flex items-center justify-center hover:bg-biru-pesisir disabled:opacity-40 transition-colors"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  arrow_upward
                </span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}