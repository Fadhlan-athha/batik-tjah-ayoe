import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BatikArtwork from '../components/BatikArtwork';
import { formatRupiah, PRODUCTS } from '../data/products';
import {
  askChatbotApi,
  buildWhatsAppUrl,
  checkBackendHealth,
} from '../services/chatbotApi';
import { generateBotResponse } from '../utils/chatbotEngine';

const STORAGE_KEY = 'bta_chatbot_history_v2';

const SAMPLE_PROMPTS = [
  'Ada atasan di bawah 700 ribu ga?',
  'Rekomendasi outfit buat kondangan dong',
  'Ada koleksi khusus Sekar Ayu atau Vienna?',
  'Ukuran M itu lingkar dadanya berapa cm?',
  'Kalau Kebaya Janggan Parang ini habis, ada yang mirip?',
  'Bisa kirim ke luar negeri?',
];

// Kamus penerjemah kode teknis backend (BQ-01 s/d BQ-16) ke label ramah pelanggan
const FRIENDLY_INTENT_LABELS = {
  'BQ-01': 'Tentang Batik Tjah Ayoe',
  'BQ-02': 'Eksplorasi Koleksi',
  'BQ-03': 'Pilihan Sesuai Budget',
  'BQ-04': 'Pilihan Model Busana',
  'BQ-05': 'Rekomendasi Bahan',
  'BQ-06': 'Pilihan Motif Batik',
  'BQ-07': 'Pilihan Nuansa Warna',
  'BQ-08': 'Inspirasi Gaya & Acara',
  'BQ-09': 'Koleksi Spesial',
  'BQ-10': 'Info Stok & Pre-Order',
  'BQ-11': 'Rekomendasi Serupa',
  'BQ-12': 'Panduan Ukuran',
  'BQ-13': 'Info Pemesanan',
  'BQ-14': 'Cara Perawatan Batik',
  'BQ-15': 'Kebijakan Penukaran',
  'BQ-16': 'Bantuan Admin',
};

function formatCustomerBadge(rawIntent) {
  if (!rawIntent) return null;
  const bqMatch = String(rawIntent).match(/BQ-\d{2}/i);
  if (bqMatch) {
    return FRIENDLY_INTENT_LABELS[bqMatch[0].toUpperCase()] || 'Panduan Koleksi';
  }
  if (String(rawIntent).includes('Produk Pilihanmu')) {
    return 'Produk Pilihanmu';
  }
  return 'Panduan Koleksi & Gaya';
}

function createDefaultWelcomeMessage(activeProduct = null) {
  return {
    id: 'welcome',
    sender: 'bot',
    intent: 'Panduan Koleksi & Gaya',
    text: activeProduct
      ? `Halo! Lagi melihat-lihat **${activeProduct.name}** ya? Kalau mau tanya detail bahan, panduan ukuran, atau model lain yang senada, langsung tulis aja di bawah.`
      : 'Halo! Selamat datang di Batik Tjah Ayoe. Lagi cari batik buat kondangan, ke kantor, atau padu padan harian? Ceritakan aja acara, kisaran budget, atau warna favoritmu, nanti aku bantu pilihkan koleksi yang paling pas lengkap dengan detail bahan dan ukurannya.',
    recommendations: activeProduct
      ? [activeProduct]
      : [PRODUCTS[0], PRODUCTS[10], PRODUCTS[16]].filter(Boolean),
  };
}

function FormattedMessageText({ text }) {
  const tokenRegex = /(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;
  const parts = String(text || '').split(tokenRegex);

  return (
    <div className="whitespace-pre-line">
      {parts.map((part, index) => {
        if (!part) return null;

        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={index} className="font-semibold text-indigo-ink">
              {part.slice(2, -2)}
            </strong>
          );
        }

        const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
        if (linkMatch) {
          return (
            <a
              key={index}
              href={linkMatch[2]}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-paper-white/80 border border-biru-pesisir/30 px-2.5 py-0.5 text-caption font-medium text-biru-pesisir hover:bg-biru-pesisir hover:text-paper-white transition-colors align-baseline"
            >
              <span>{linkMatch[1]}</span>
              <span aria-hidden="true">↗</span>
            </a>
          );
        }

        return <span key={index}>{part}</span>;
      })}
    </div>
  );
}

export default function Chatbot() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeProductId = searchParams.get('product');
  const activeProduct = activeProductId
    ? PRODUCTS.find((p) => String(p.id).toUpperCase() === activeProductId.toUpperCase())
    : null;

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isBackendOnline, setIsBackendOnline] = useState(true);
  const chatContainerRef = useRef(null);

  const [messages, setMessages] = useState(() => {
    const freshWelcome = createDefaultWelcomeMessage(activeProduct);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((msg) => (msg.id === 'welcome' ? freshWelcome : msg));
        }
      }
    } catch {
      // Gunakan pesan awal default jika storage tidak tersedia
    }
    return [freshWelcome];
  });

  // Simpan riwayat percakapan secara otomatis setiap kali ada pesan baru
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Abaikan jika kapasitas storage penuh
    }
  }, [messages]);

  // Sisipkan konteks produk jika pengguna berpindah dari halaman DetailProduk
  useEffect(() => {
    if (!activeProduct) return;

    setMessages((prev) => {
      const alreadyMentioned = prev.some(
        (m) => m.contextProductId === activeProduct.id
      );
      if (alreadyMentioned) return prev;

      return [
        ...prev,
        {
          id: `ctx-${Date.now()}`,
          sender: 'bot',
          contextProductId: activeProduct.id,
          intent: 'Produk Pilihanmu',
          text: `Kamu lagi melihat-lihat **${activeProduct.name}** ya? Silakan tanya detail bahan, panduan ukuran, atau model lain yang senada.`,
          recommendations: [activeProduct],
        },
      ];
    });
  }, [activeProduct]);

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

  const handleResetChat = () => {
    const initial = [createDefaultWelcomeMessage(null)];
    setMessages(initial);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    } catch {
      // Abaikan error storage
    }
    if (activeProductId) {
      setSearchParams({});
    }
  };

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

    if (apiResult.ok && apiResult.detectedBq !== 'ERROR_FALLBACK') {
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

    if (!apiResult.ok) {
      setIsBackendOnline(false);
    }

    const fallbackReply = generateBotResponse(cleanText);
    setMessages((prev) => [
      ...prev,
      {
        id: `b-${Date.now()}`,
        sender: 'bot',
        ...fallbackReply,
        isAbstain: String(fallbackReply.intent || '').includes('BQ-16'),
        note: null,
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
    <div className="max-w-7xl w-full mx-auto px-gutter-lg md:px-section-md py-gutter-xl md:py-section-md">
      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-gutter-xl items-start">
        <aside className="flex flex-col">
          <span className="font-label text-label-md text-sogan-clay-text mb-gutter-sm">
            ASISTEN AYOE
          </span>
          <h1 className="font-headline text-headline-md text-indigo-ink mb-gutter-md">
            Tanya apa saja
            <em className="block italic text-biru-pesisir">kami pilihkan.</em>
          </h1>
          <p className="font-body text-body-sm text-ink-muted mb-gutter-lg">
            Ceritakan acara, anggaran, atau nuansa warna yang kamu cari. Kami bantu pilihkan potongan batik yang paling pas untuk gayamu.
          </p>

          {activeProduct && (
            <div className="rounded-sm border border-biru-pesisir/40 bg-warm-stone-1 p-gutter-md mb-gutter-lg flex flex-col gap-1">
              <span className="font-label text-label-md text-biru-pesisir">
                PRODUK PILIHANMU
              </span>
              <span className="font-body text-caption font-medium text-indigo-ink line-clamp-1">
                {activeProduct.name}
              </span>
            </div>
          )}

          <div className="flex flex-col gap-gutter-xs mb-gutter-xl">
            <span className="font-label text-label-md text-ink-muted mb-1">
              COBA TANYAKAN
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
          <div className="px-gutter-lg py-gutter-md border-b border-warm-stone-1 bg-paper-white flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <div className="h-10 w-10 rounded-full bg-indigo-ink text-paper-white font-display text-title-sm flex items-center justify-center">
                A
              </div>
              <div className="flex flex-col">
                <span className="font-body text-body-sm font-medium text-indigo-ink">
                  Asisten Ayoe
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
                      ? 'Online'
                      : 'Mode Lokal · asisten sedang offline'}
                  </span>
                </div>
              </div>
            </div>

            {messages.length > 1 && (
              <button
                type="button"
                onClick={handleResetChat}
                disabled={isTyping}
                className="rounded-full border border-warm-stone-1 px-gutter-md py-1.5 font-body text-caption text-ink-muted hover:border-indigo-ink hover:text-indigo-ink disabled:opacity-50 transition-colors"
              >
                Reset Chat
              </button>
            )}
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
                        {formatCustomerBadge(msg.intent)}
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
                placeholder="Tanya budget, motif, ukuran, bahan katun adem, atau cara rawat..."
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