import React, { useEffect } from 'react';
import { X, ShieldCheck } from 'lucide-react';
import { BUSINESS_INFO } from '../data/servicesData';

interface PrivacyPolicyProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const h = 'text-sm font-bold text-slate-900 mt-5 mb-1.5';
  const p = 'text-sm text-slate-600 leading-relaxed';
  const li = 'text-sm text-slate-600 leading-relaxed';

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-slate-950/70" role="dialog" aria-modal="true" aria-label="Privacy Policy">
      <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-sky-600" />
            <h2 className="text-base font-black text-slate-900">Privacy Policy</h2>
          </div>
          <button onClick={onClose} aria-label="Close" className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 pb-6 pt-2">
          <p className={`${p} mt-2`}>
            {BUSINESS_INFO.name} (&ldquo;we&rdquo;) respects your privacy and handles your personal information in line with
            the Protection of Personal Information Act (POPIA). Last updated: October 2026.
          </p>

          <h3 className={h}>Who we are</h3>
          <p className={p}>
            {BUSINESS_INFO.name}, {BUSINESS_INFO.address}. Phone / WhatsApp: {BUSINESS_INFO.phone}.
            {BUSINESS_INFO.registrationNumber ? <> Registration number: {BUSINESS_INFO.registrationNumber}.</> : null}
          </p>
          {BUSINESS_INFO.informationOfficer && (
            <p className={`${p} mt-1.5`}>
              Information Officer: {BUSINESS_INFO.informationOfficer}
              {BUSINESS_INFO.privacyEmail ? <> ({BUSINESS_INFO.privacyEmail})</> : <> ({BUSINESS_INFO.phone})</>}
            </p>
          )}

          <h3 className={h}>What we collect</h3>
          <ul className="list-disc pl-5 space-y-0.5">
            <li className={li}>Your name, phone number and (optionally) email address</li>
            <li className={li}>Your pickup and delivery address, suburb and pickup notes</li>
            <li className={li}>Your order details: services, weights, prices, invoices and payment method chosen</li>
            <li className={li}>Shoe photos, only if you upload them</li>
            <li className={li}>Membership details, if you join a plan</li>
          </ul>
          <p className={`${p} mt-1.5`}>We do not collect or store your card details. Card payments are taken on delivery.</p>

          <h3 className={h}>Why we use it</h3>
          <p className={p}>
            To collect, clean and deliver your items, to contact you about your order (by phone, WhatsApp or email), to
            issue invoices, to run your membership, and to keep the business records the law requires. We do not sell your
            information and we do not use it for advertising.
          </p>

          <h3 className={h}>Marketing messages</h3>
          <p className={p}>
            We only send offers and news if you tick the optional marketing box on the booking or membership form. Ticking it is
            never needed to place an order. You can withdraw your consent at any time by messaging us on {BUSINESS_INFO.phone},
            and we will stop. Messages about your order are not marketing and will still be sent.
          </p>

          <h3 className={h}>Who can see it</h3>
          <ul className="list-disc pl-5 space-y-0.5">
            <li className={li}>Our team, who need it to do your order</li>
            <li className={li}>Our web hosting provider and Supabase, our database provider, where the website and order information are stored</li>
            <li className={li}>An email service we use to send your invoice, if you gave an email address</li>
            <li className={li}>WhatsApp, when you message us or we message you there</li>
            <li className={li}>Google Fonts, which loads the site&rsquo;s fonts and so sees your IP address</li>
          </ul>

          <h3 className={h}>How we protect it</h3>
          <p className={p}>
            The site uses HTTPS, orders are stored in a protected database that only our signed-in staff can read. Customers can only look up an order with the order number and the phone number used to book.
          </p>

          <h3 className={h}>How long we keep it</h3>
          <p className={p}>
            We keep order and invoice records for as long as we need them to serve you and to meet legal and tax record-keeping
            requirements. After that we delete or anonymise them.
          </p>

          <h3 className={h}>Cookies</h3>
          <p className={p}>
            The public website does not use tracking, advertising or analytics cookies. A login cookie is used only when our
            staff sign in to the admin area.
          </p>

          <h3 className={h}>Your rights</h3>
          <p className={p}>
            You can ask us to show you the information we hold about you, correct it, or delete it, and you can object to us
            using it. To do this, {BUSINESS_INFO.privacyEmail ? (
              <>email <strong>{BUSINESS_INFO.privacyEmail}</strong> or </>
            ) : null}
            call or WhatsApp us on <strong>{BUSINESS_INFO.phone}</strong> and quote your order number. If you are unhappy with how
            we handle your information you may complain to the Information Regulator of South Africa
            (inforegulator.org.za).
          </p>

          <h3 className={h}>Changes</h3>
          <p className={p}>We may update this policy. The latest version is always on this website.</p>
        </div>

        <div className="px-5 py-3 border-t border-slate-200 text-right">
          <button onClick={onClose} className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold cursor-pointer">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
