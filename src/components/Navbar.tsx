import React, { useState } from 'react';
import { Phone, MessageCircle, Menu, X, Sparkles, Package } from 'lucide-react';
import { BUSINESS_INFO } from '../data/servicesData';
import { GioLogo } from './GioLogo';

interface NavbarProps {
  onOpenBooking: () => void;
  onOpenTracking: () => void;
}

// Section links open in a new tab, so visitors can always close it and be back where they were.
// The Rate Card is deliberately last.
const NAV_LINKS: { href: string; label: string; mobileLabel: string }[] = [
  { href: '#about', label: 'About Us', mobileLabel: 'About Us' },
  { href: '#services', label: 'Services', mobileLabel: 'Services & Rates' },
  { href: '#memberships', label: 'Memberships', mobileLabel: 'Clean Without Limits Memberships' },
  { href: '#calculator', label: 'Price Calculator', mobileLabel: 'Instant Price Calculator' },
  { href: '#shoe-spa', label: 'Shoe Spa', mobileLabel: 'Sneaker & Shoe Spa' },
  { href: '#how-it-works', label: 'How It Works', mobileLabel: 'How It Works (3 Steps)' },
  { href: '#coverage', label: 'PMB Suburbs', mobileLabel: 'Pietermaritzburg Suburbs Covered' },
  { href: '#faq', label: 'FAQ', mobileLabel: 'FAQ & Payment Methods' },
  { href: '#pricing-card', label: 'Rate Card', mobileLabel: 'Rate Card & Specials' },
];

export const Navbar: React.FC<NavbarProps> = ({ onOpenBooking, onOpenTracking }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const whatsappUrl = `https://wa.me/${BUSINESS_INFO.whatsappRaw}?text=${encodeURIComponent(
    "Hi Gio's Laundromat! I would like to schedule a laundry or sneaker spa pickup in Pietermaritzburg."
  )}`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* Top Announcement Bar */}
      <div className="bg-[#00AEEF] text-white text-xs font-medium py-1.5 px-4 text-center flex items-center justify-center gap-3">
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>FREE Pickup &amp; Delivery for first-time customers across Pietermaritzburg</span>
        </span>
        <span className="hidden sm:inline text-sky-100">|</span>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-flex items-center gap-1 hover:text-amber-200 transition-colors"
        >
          <MessageCircle className="w-3 h-3 text-emerald-300" />
          <span>WhatsApp: {BUSINESS_INFO.phone}</span>
        </a>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
        {/* Logo (plain, not clickable) with a readable slogan */}
        <div className="flex items-center py-1 shrink-0" aria-label="Gio's Laundromat - Clean Without Limits">
          <GioLogo size="lg" variant="dark" tagline="html" />
        </div>

        {/* Section links (each opens in a new tab) */}
        <nav className="hidden xl:flex items-center gap-6 text-sm font-medium text-slate-600">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#00AEEF] transition-colors whitespace-nowrap"
            >
              {l.label}
            </a>
          ))}
        </nav>

        {/* Customer actions */}
        <div className="flex items-center gap-1 sm:gap-3">
          <button
            onClick={onOpenTracking}
            className="flex items-center gap-1.5 px-2 sm:px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:text-[#00AEEF] hover:bg-sky-50 rounded-lg transition-colors whitespace-nowrap"
            aria-label="Track order"
          >
            <Package className="w-4 h-4 text-[#00AEEF]" />
            <span className="hidden sm:inline">Track Order</span>
          </button>

          <button
            onClick={onOpenBooking}
            className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#00AEEF] hover:bg-sky-500 active:bg-sky-600 rounded-lg shadow-sm shadow-sky-200 transition-colors whitespace-nowrap"
          >
            Book Pickup
          </button>

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-3 max-h-[70vh] overflow-y-auto">
          <div className="flex flex-col space-y-1 text-base font-medium text-slate-700">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-sky-50 hover:text-sky-600 transition-colors"
              >
                {l.mobileLabel}
              </a>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-medium text-sm transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
            <a
              href={`tel:${BUSINESS_INFO.phone}`}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium text-sm transition-colors"
            >
              <Phone className="w-4 h-4 text-slate-600" />
              <span>Call Us: {BUSINESS_INFO.phone}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
