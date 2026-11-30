import { useState } from 'react';
import { getProductImagePath } from '../data/products';

export default function BatikArtwork({ product, className = 'h-full w-full', imageOverride = null }) {
  const [imgFailed, setImgFailed] = useState(false);
  const localSrc = imageOverride || getProductImagePath(product);

  if (!imgFailed && localSrc) {
    return (
      <img
        src={localSrc}
        alt={product.name}
        onError={() => setImgFailed(true)}
        loading="lazy"
        className={`${className} object-cover object-top transition-transform duration-surface-enter group-hover:scale-105`}
      />
    );
  }

  const motifLower = (product.motif || '').toLowerCase();
  const isLightBg = product.bgTone === 'bg-warm-stone-1' || product.bgTone === 'bg-nyonya-rose';
  const strokeColor = isLightBg ? '#1A2238' : '#FAF8F3';

  return (
    <div
      className={`${className} ${product.bgTone || 'bg-indigo-ink'} relative flex flex-col items-center justify-center p-6 select-none overflow-hidden`}
    >
      <svg
        viewBox="0 0 240 240"
        className="w-40 h-40 opacity-25 transition-transform duration-surface-enter group-hover:scale-110"
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        aria-hidden="true"
      >
        {motifLower.includes('parang') || motifLower.includes('lereng') ? (
          <>
            <path d="M-20 220 L220 -20 M20 260 L260 20 M-60 180 L180 -60 M60 300 L300 60" />
            <circle cx="70" cy="130" r="18" />
            <circle cx="120" cy="80" r="18" />
            <circle cx="170" cy="30" r="18" />
            <circle cx="110" cy="170" r="18" />
            <circle cx="160" cy="120" r="18" />
          </>
        ) : motifLower.includes('stripe') || motifLower.includes('grid') ? (
          <>
            <line x1="40" y1="20" x2="40" y2="220" />
            <line x1="80" y1="20" x2="80" y2="220" />
            <line x1="120" y1="20" x2="120" y2="220" />
            <line x1="160" y1="20" x2="160" y2="220" />
            <line x1="200" y1="20" x2="200" y2="220" />
            <circle cx="120" cy="120" r="46" />
          </>
        ) : (
          <>
            <circle cx="120" cy="120" r="85" />
            <circle cx="120" cy="120" r="55" />
            <ellipse cx="120" cy="65" rx="18" ry="34" />
            <ellipse cx="120" cy="175" rx="18" ry="34" />
            <ellipse cx="65" cy="120" rx="34" ry="18" />
            <ellipse cx="175" cy="120" rx="34" ry="18" />
          </>
        )}
      </svg>

      <div className="mt-3 text-center">
        <span
          className={`block font-label text-label-md tracking-widest uppercase ${
            isLightBg ? 'text-indigo-ink/75' : 'text-paper-white/80'
          }`}
        >
          {product.motif}
        </span>
        <span
          className={`mt-1 block font-caption text-caption ${
            isLightBg ? 'text-indigo-ink/60' : 'text-warm-stone-2'
          }`}
        >
          {product.technique} · {product.material}
        </span>
      </div>
    </div>
  );
}
