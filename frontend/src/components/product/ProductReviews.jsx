'use client';

import React, { useState } from 'react';
import { formatDate } from '../../utils/formatters';
import { Star, ShieldCheck, ThumbsUp, MessageSquare } from 'lucide-react';

export default function ProductReviews({ reviews = [], averageRating = 4.9, totalCount = 128 }) {
  const [helpfulMap, setHelpfulMap] = useState({});

  const handleHelpful = (reviewId) => {
    setHelpfulMap((prev) => ({
      ...prev,
      [reviewId]: (prev[reviewId] || 0) + 1
    }));
  };

  // Distribution breakdown simulation
  const distribution = [
    { stars: 5, percentage: 84 },
    { stars: 4, percentage: 12 },
    { stars: 3, percentage: 3 },
    { stars: 2, percentage: 1 },
    { stars: 1, percentage: 0 }
  ];

  return (
    <div className="space-y-8">
      {/* Rating Overview Summary */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
        {/* Overall Score */}
        <div className="md:col-span-4 flex flex-col items-center justify-center text-center p-4 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800">
          <span className="text-5xl font-extrabold text-slate-900 dark:text-white font-display">
            {averageRating}
          </span>
          <div className="flex items-center gap-1 text-amber-400 my-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-current" />
            ))}
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Based on {totalCount} verified customer reviews
          </p>
        </div>

        {/* Rating Breakdown Bars */}
        <div className="md:col-span-8 flex flex-col justify-center space-y-2">
          {distribution.map((item) => (
            <div key={item.stars} className="flex items-center gap-3 text-xs">
              <span className="w-12 text-slate-600 dark:text-slate-400 font-medium flex items-center gap-1">
                {item.stars} <Star className="w-3 h-3 text-amber-400 fill-current" />
              </span>
              <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-amber-400"
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
              <span className="w-8 text-right text-slate-400 text-[11px] font-mono">
                {item.percentage}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        <h4 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-teal-600" /> Customer Feedback
        </h4>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {reviews.map((rev) => {
            const addedHelpful = helpfulMap[rev.id] || 0;
            return (
              <div key={rev.id} className="py-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={rev.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                      alt={rev.userName}
                      className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{rev.userName}</p>
                      {rev.isVerifiedPurchase && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                          <ShieldCheck className="w-3 h-3" /> Verified Purchase
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="text-[11px] text-slate-400">{formatDate(rev.date)}</span>
                </div>

                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>

                {rev.title && (
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white">{rev.title}</h5>
                )}

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {rev.comment}
                </p>

                <div className="pt-1 flex items-center gap-3">
                  <button
                    onClick={() => handleHelpful(rev.id)}
                    type="button"
                    className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
                  >
                    <ThumbsUp className="w-3 h-3" />
                    <span>Helpful ({rev.helpfulCount + addedHelpful})</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
