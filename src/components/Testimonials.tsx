import React from 'react';
import { Star, CheckCircle, MessageCircle } from 'lucide-react';
import { BUSINESS_INFO, REVIEWS } from '../data/servicesData';

export const Testimonials: React.FC = () => {
  const reviewUrl = `https://wa.me/${BUSINESS_INFO.whatsappRaw}?text=${encodeURIComponent(
    "Hi Gio's Laundromat! I'd like to share my experience: "
  )}`;

  return (
    <section id="reviews" className="py-16 sm:py-24 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-sky-600 mb-2">Customer Reviews</p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-display">What Our Customers Say</h2>
          <p className="text-slate-600 text-base mt-2">
            Your feedback helps us get better and helps your neighbours choose with confidence.
          </p>
        </div>

        {REVIEWS.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {REVIEWS.map((r) => (
              <div
                key={r.id}
                className="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 mb-4" aria-label={`${r.rating} out of 5 stars`}>
                    {Array.from({ length: Math.max(0, Math.min(5, r.rating)) }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-slate-700 text-sm leading-relaxed mb-6 italic">&ldquo;{r.quote}&rdquo;</p>
                </div>
                <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-1">
                      <span>{r.name}</span>
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 inline" />
                    </h3>
                    <p className="text-xs text-slate-500">{r.suburb}</p>
                  </div>
                  <span className="text-[11px] text-sky-700 font-medium bg-sky-50 px-2 py-0.5 rounded border border-sky-100">
                    {r.serviceUsed}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/60 p-8 text-center flex flex-col items-center justify-center min-h-[180px]"
              >
                <div className="flex items-center gap-1 mb-3" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((s) => (
                    <Star key={s} className="w-5 h-5 text-slate-300" />
                  ))}
                </div>
                <p className="text-sm font-semibold text-slate-600">Your review could be here</p>
                <p className="text-xs text-slate-500 mt-1">We&rsquo;d love to hear how we did.</p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-10 text-center space-y-3">
          <p className="text-sm text-slate-600">
            {REVIEWS.length > 0 ? 'Used our service? Tell us how it went.' : 'Be one of the first to review us.'}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={reviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Share Your Experience on WhatsApp</span>
            </a>
            {BUSINESS_INFO.googleReviewUrl && (
              <a
                href={BUSINESS_INFO.googleReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-800 font-bold text-sm transition-colors"
              >
                <Star className="w-4 h-4 text-amber-500" />
                <span>Review Us on Google</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
