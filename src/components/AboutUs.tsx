import React from 'react';
import { Sparkles, Scale, Clock, HeartHandshake, Calendar, MessageCircle } from 'lucide-react';
import { BUSINESS_INFO } from '../data/servicesData';

interface AboutUsProps {
  onOpenBooking: () => void;
}

const PILLARS = [
  {
    icon: Sparkles,
    title: 'Quality you can see and feel',
    text: 'Every load is sorted, washed and dried with care, then folded neatly and returned fresh. Our shoe spa cleans sneakers by hand, with attention to the materials and the finish, so your favourite pair looks its best again.',
  },
  {
    icon: Scale,
    title: 'Honest, transparent pricing',
    text: 'Your laundry is weighed on a digital scale at your door, so you know the weight and the price before we leave. Our rates are published on the rate card, with no hidden extras.',
  },
  {
    icon: Clock,
    title: 'Reliable and on time',
    text: 'You choose a pickup window that suits you. We aim to bring your items back within 24 to 48 hours, and you can follow your order online from collection to delivery.',
  },
  {
    icon: HeartHandshake,
    title: 'Care for your things, and for you',
    text: 'We treat every garment and every pair of shoes as if it were our own, and we only use your personal details to look after your order. If anything is not right, speak to us and we will sort it out.',
  },
];

export const AboutUs: React.FC<AboutUsProps> = ({ onOpenBooking }) => {
  const whatsappUrl = `https://wa.me/${BUSINESS_INFO.whatsappRaw}?text=${encodeURIComponent(
    "Hi Gio's Laundromat! I'd like to know more about your service."
  )}`;

  return (
    <section id="about" className="py-16 sm:py-24 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-sky-600 mb-2">About Us</p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-display">
            Laundry and shoe care, done properly, right to your door
          </h2>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-5">
            {BUSINESS_INFO.name} is a locally run laundry and shoe-care service in Pietermaritzburg. We started with a
            simple belief: your time is valuable, and getting your laundry done should never take it from you. So we
            come to you. We collect your laundry and shoes from your doorstep, clean them with care, and bring them back
            fresh, neatly folded and ready to wear.
          </p>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
            Our goal is simple: to give every customer a result they are happy with, every single time. That means
            careful handling, fair prices, clear communication and service you can count on.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {PILLARS.map((p) => (
            <div key={p.title} className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex gap-4">
              <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                <p.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 font-display">{p.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed mt-1.5">{p.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={onOpenBooking}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-base shadow-lg shadow-sky-600/20 transition-colors"
          >
            <Calendar className="w-5 h-5" />
            <span>Book a Pickup</span>
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-base transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            <span>Talk to Us on WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
};
