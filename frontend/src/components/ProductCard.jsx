import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatRupiah } from '../data/products';
import BatikArtwork from './BatikArtwork';

export default function ProductCard({
  product,
  showMotif = false,
  showFavorite = false,
  imageHeight = 'h-80',
}) {
  const [liked, setLiked] = useState(false);

  return (
    <Link to={`/produk/${product.slug}`} className="group flex flex-col">
      <div className={`relative ${imageHeight} rounded-sm overflow-hidden`}>
        <BatikArtwork product={product} />

        <span className="absolute top-4 left-4 rounded-full bg-paper-white/95 px-gutter-md py-gutter-xs font-label text-label-md text-indigo-ink">
          {product.collection.toUpperCase()}
        </span>

        {showFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setLiked((prev) => !prev);
            }}
            aria-label={`Simpan ${product.name}`}
            className={`absolute top-4 right-4 h-9 w-9 rounded-full bg-paper-white flex items-center justify-center transition-colors ${
              liked ? 'text-alert-clay' : 'text-indigo-ink hover:text-biru-pesisir'
            }`}
          >
            <span
              className="material-symbols-outlined text-body-md"
              style={{ fontVariationSettings: liked ? "'FILL' 1" : "'FILL' 0" }}
              aria-hidden="true"
            >
              favorite
            </span>
          </button>
        )}
      </div>

      <div className="pt-gutter-md flex flex-col gap-gutter-xs flex-1 justify-between">
        <div>
          <h3 className="font-body text-body-md font-medium text-indigo-ink group-hover:text-biru-pesisir line-clamp-1">
            {product.name}
          </h3>
          <p className="font-caption text-caption text-ink-muted">
            {showMotif
              ? `${product.category} · ${product.motif} · ${product.material}`
              : `${product.category} · ${product.color}`}
          </p>
        </div>

        <div className="flex items-center justify-between pt-gutter-xs">
          <span className="font-headline text-title-sm text-indigo-ink tabular-nums">
            {formatRupiah(product.price)}
          </span>
          <span
            className={`rounded-full bg-paper-white border border-warm-stone-1 px-gutter-sm py-gutter-xs font-label text-label-md ${
              product.isPreOrder ? 'text-sogan-clay-text' : 'text-hijau-daun'
            }`}
          >
            {product.isPreOrder ? 'PO 21 Hari' : `Ready (${product.stock})`}
          </span>
        </div>
      </div>
    </Link>
  );
}