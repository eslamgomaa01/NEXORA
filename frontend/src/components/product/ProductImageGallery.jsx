'use client';

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { normalizeImageUrl, getCategoryFallbackImage } from '../../utils/imageHelper';

export default function ProductImageGallery({
  images = [],
  title = 'Product Image',
  categorySlug = '',
  activeImageOverride = null
}) {
  const fallback = getCategoryFallbackImage(categorySlug);

  // Normalize image objects
  const rawList = Array.isArray(images) && images.length > 0
    ? images.map((img) => ({
        url: normalizeImageUrl(img, categorySlug),
        alt: (typeof img === 'object' && img.alt) || title
      }))
    : [{ url: fallback, alt: title }];

  const [selectedIndex, setSelectedIndex] = useState(0);

  // When parent passes activeImageOverride (e.g. when variant changes)
  useEffect(() => {
    if (activeImageOverride) {
      const normalizedOverride = normalizeImageUrl(activeImageOverride, categorySlug);
      const foundIdx = rawList.findIndex((img) => img.url === normalizedOverride);
      if (foundIdx >= 0) {
        setSelectedIndex(foundIdx);
      }
    }
  }, [activeImageOverride, categorySlug]);

  const currentImage = rawList[selectedIndex] || rawList[0] || { url: fallback, alt: title };

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev === 0 ? rawList.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev === rawList.length - 1 ? 0 : prev + 1));
  };

  const handleImageError = (e) => {
    e.target.src = fallback;
  };

  return (
    <div className="space-y-4 select-none">
      {/* Main Large Image Container */}
      <div className="relative aspect-square w-full rounded-3xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden group shadow-sm">
        <img
          src={currentImage.url}
          alt={currentImage.alt || title}
          onError={handleImageError}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Prev / Next Controls */}
        {rawList.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              type="button"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 p-2.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 shadow-lg backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110"
              aria-label="Previous product image"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNext}
              type="button"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-2.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 shadow-lg backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110"
              aria-label="Next product image"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Counter Badge */}
        {rawList.length > 1 && (
          <span className="absolute bottom-3.5 right-3.5 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-950/70 text-white backdrop-blur-md border border-white/10 shadow-sm">
            {selectedIndex + 1} / {rawList.length}
          </span>
        )}
      </div>

      {/* Gallery Thumbnails Carousel */}
      {rawList.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-thin">
          {rawList.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedIndex(idx)}
              type="button"
              className={`relative w-20 h-20 rounded-2xl overflow-hidden shrink-0 border-2 transition-all duration-200 ${
                selectedIndex === idx
                  ? 'border-teal-600 ring-4 ring-teal-500/20 shadow-md scale-100'
                  : 'border-slate-200 dark:border-slate-800 opacity-60 hover:opacity-100 hover:border-slate-400 dark:hover:border-slate-600'
              }`}
            >
              <img
                src={img.url}
                alt={img.alt || `Thumbnail ${idx + 1}`}
                onError={handleImageError}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
