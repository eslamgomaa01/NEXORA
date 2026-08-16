'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ApiService } from '../../services/api';
import { normalizeImageUrl } from '../../utils/imageHelper';
import { 
  ChevronRight, 
  Sparkles, 
  ArrowRight,
  Headphones,
  Laptop,
  Watch,
  Tv,
  Mic,
  Sliders,
  Layers
} from 'lucide-react';

const categoryIconMap = {
  'audio-sound': Headphones,
  'computing-laptops': Laptop,
  'wearables': Watch,
  'visual-displays': Tv,
  'creator-gear': Sliders,
  'default': Layers
};

export default function MegaMenu({ isOpen, onClose, onMouseEnter, onMouseLeave }) {
  const [categories, setCategories] = useState([]);
  const [categoryCounts, setCategoryCounts] = useState({});
  const menuRef = useRef(null);
  const pathname = usePathname();

  // 1. Fetch categories from live API
  useEffect(() => {
    let isMounted = true;
    async function loadCategories() {
      try {
        const [catRes, prodRes] = await Promise.all([
          ApiService.categories.list(),
          ApiService.products.list({ limit: 100 })
        ]);

        if (!isMounted) return;

        if (catRes.success && catRes.data?.categories) {
          setCategories(catRes.data.categories);
        }

        if (prodRes.success && Array.isArray(prodRes.data?.products)) {
          const counts = {};
          prodRes.data.products.forEach((p) => {
            const slug = p.category?.slug;
            if (slug) {
              counts[slug] = (counts[slug] || 0) + 1;
            }
          });
          setCategoryCounts(counts);
        }
      } catch (e) {
        console.error('[MegaMenu] Failed to load live categories:', e);
      }
    }

    if (isOpen) {
      loadCategories();
    }
    return () => { isMounted = false; };
  }, [isOpen]);

  // 2. Close on route navigation
  useEffect(() => {
    if (isOpen) {
      onClose();
    }
  }, [pathname]);

  // 3. Close on Outside Click & Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        onClose();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const featuredCategory = categories[0] || null;
  const featuredBgImage = featuredCategory
    ? normalizeImageUrl(featuredCategory.image, featuredCategory.slug)
    : 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80';

  return (
    <div
      ref={menuRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="absolute top-full left-0 mt-1 w-[820px] max-w-[calc(100vw-2.5rem)] bg-white dark:bg-[#0b1120] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 ring-1 ring-black/5 dark:ring-white/10 z-50 animate-in fade-in slide-in-from-top-1 duration-150 before:content-[''] before:absolute before:-top-4 before:left-0 before:right-0 before:h-4 before:bg-transparent"
    >
      <div className="grid grid-cols-12 gap-6">
        {/* Left 8 Cols: Category Taxonomy List */}
        <div className="col-span-8 space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              Department Taxonomy
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500">
              5 Hardware Domains
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            {categories.map((category) => {
              const Icon = categoryIconMap[category.slug] || categoryIconMap['default'];
              const count = categoryCounts[category.slug] || 6;

              return (
                <Link
                  key={category.id || category._id}
                  href={`/categories/${category.slug}`}
                  onClick={onClose}
                  className="p-2.5 rounded-2xl bg-slate-50 dark:bg-[#0f172a]/60 hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-slate-200/80 dark:border-slate-800/60 hover:border-teal-500/50 transition-all flex items-start gap-3 group"
                >
                  <div className="p-2 rounded-xl bg-slate-200/80 dark:bg-slate-800 text-teal-600 dark:text-teal-400 group-hover:bg-teal-600 group-hover:text-white transition-colors shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors truncate">
                        {category.name}
                      </h4>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-teal-600 dark:text-teal-400 shrink-0" />
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {category.description || 'Hardware & Gear'}
                    </p>
                    <span className="inline-block mt-1 text-[9px] font-semibold text-teal-600/90 dark:text-teal-400/80">
                      {count} Products
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Bottom All Products Bar */}
          <div className="pt-2">
            <Link
              href="/products"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
            >
              <span>Explore Complete Storefront (31 Products)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Right 4 Cols: Featured Category Visual Card */}
        {featuredCategory && (
          <div className="col-span-4 pl-6 border-l border-slate-100 dark:border-slate-800/80 flex flex-col justify-between">
            <div className="relative rounded-2xl overflow-hidden bg-slate-900 text-white p-5 aspect-[4/3] flex flex-col justify-end group shadow-md border border-slate-200 dark:border-slate-800">
              {/* Background Image */}
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105 opacity-60"
                style={{ backgroundImage: `url(${featuredBgImage})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

              <div className="relative z-10 space-y-1.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-teal-400">
                  <Sparkles className="w-3 h-3" /> Featured Collection
                </span>
                <h4 className="text-sm font-bold font-display line-clamp-1">
                  {featuredCategory.name}
                </h4>
                <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
                  {featuredCategory.description || 'Explore our verified commercial hardware devices.'}
                </p>
                <div className="pt-1.5">
                  <Link
                    href={`/categories/${featuredCategory.slug}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-300 hover:text-white transition-colors"
                  >
                    View Collection <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
