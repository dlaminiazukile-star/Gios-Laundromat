import React, { useEffect } from 'react';
import { X, FileText } from 'lucide-react';
import { BUSINESS_INFO } from '../data/servicesData';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Terms of Service + the business information South African law expects an online business to show
 * (ECTA section 43). Fill in registrationNumber / vatNumber in src/data/servicesData.ts when you have them.
 * Have the wording checked by a South African attorney before relying on it.
 */
export const TermsModal: React.FC<TermsModalProps> = ({ isOpen, onClose }) => {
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
  const website = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-slate-950/70" role="dialog" aria-modal="true" aria-label="Terms of Service">
      <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-sky-600" />
            <h2 className="text-base font-black text-slate-900">Terms of Service &amp; Business Information</h2>
          </div>
          <button onClick={onClose} aria-label="Close" className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 pb-6 pt-2">
          <p className={`${p} mt-2`}>
            These terms apply to orders and memberships placed through this website. Last updated: November 2026.
          </p>

          <h3 className={h}>1. Who we are</h3>
          <ul className="list-disc pl-5 space-y-0.5">
            <li className={li}>Business name: {BUSINESS_INFO.name}</li>
            {BUSINESS_INFO.registrationNumber && <li className={li}>Registration number: {BUSINESS_INFO.registrationNumber}</li>}
            {BUSINESS_INFO.vatNumber && <li className={li}>VAT number: {BUSINESS_INFO.vatNumber}</li>}
            <li className={li}>Physical address: {BUSINESS_INFO.address}</li>
            <li className={li}>Phone / WhatsApp: {BUSINESS_INFO.phone}</li>
            <li className={li}>Email: {BUSINESS_INFO.email}</li>
            {website && <li className={li}>Website: {website}</li>}
          </ul>

          <h3 className={h}>2. Our services</h3>
          <p className={p}>
            We collect laundry and shoes from your address, clean them, and deliver them back. The services we offer, with
            their prices, are shown on this website&rsquo;s rate card and services sections.
          </p>

          <h3 className={h}>3. Prices and fees</h3>
          <ul className="list-disc pl-5 space-y-0.5">
            <li className={li}>All prices are in South African rand.</li>
            <li className={li}>Laundry sold per kg is weighed on a digital scale at pickup, and the final price is based on that weight.</li>
            <li className={li}>
              Pickup and delivery is free for first-time customers. For other customers it is R{BUSINESS_INFO.standardDeliveryFee} in
              PMB Central, and R{BUSINESS_INFO.extendedDeliveryFee} when the address is more than {BUSINESS_INFO.extendedDeliveryKm} km from PMB Central.
            </li>
            <li className={li}>If you book only Shoe Spa services, the minimum is 2 pairs of shoes.</li>
            <li className={li}>The total on the booking form is an estimate until your items have been weighed.</li>
          </ul>

          <h3 className={h}>4. Booking, pickup and delivery</h3>
          <p className={p}>
            Pickups are Monday to Saturday in the time windows shown on the booking form. Sundays are for deliveries only.
            Please make sure someone is available at the address, or tell us where to collect and leave your items.
            Turnaround is normally 24 to 48 hours from collection, or faster if you choose an express service.
          </p>

          <h3 className={h}>5. Payment</h3>
          <p className={p}>
            Payment is due on delivery, by card machine, cash or EFT, as shown on the booking form. Memberships are charged at
            the monthly fee shown for the plan you choose.
          </p>

          <h3 className={h}>6. Cancelling an order</h3>
          <p className={p}>
            You can cancel before we collect your items at no charge by messaging us on WhatsApp. Once cleaning has started,
            we may not be able to cancel or may charge for work already done. Nothing in these terms takes away your rights
            under the Consumer Protection Act or the Electronic Communications and Transactions Act, including any
            cooling-off rights that apply to you.
          </p>

          <h3 className={h}>7. Looking after your items</h3>
          <p className={p}>
            Please empty pockets, and tell us about delicate items, special care needs, stains or existing damage when you
            book. We take great care with every item. If you think something has been damaged, lost or not cleaned properly,
            please contact us as soon as possible after delivery so we can look into it and put it right where we are
            responsible. These terms do not limit any right you have under the law.
          </p>

          <h3 className={h}>8. Your personal information</h3>
          <p className={p}>
            We handle your personal information as set out in our Privacy Policy. Marketing messages are sent only if you
            ticked the optional marketing box, and you can opt out at any time.
          </p>

          <h3 className={h}>9. Complaints</h3>
          <p className={p}>
            If you have a complaint, please contact us first on {BUSINESS_INFO.phone} or {BUSINESS_INFO.email} and we will try
            to resolve it. You may also contact the National Consumer Commission or the Information Regulator, depending on the
            complaint.
          </p>

          <h3 className={h}>10. General</h3>
          <p className={p}>
            These terms are governed by the laws of the Republic of South Africa. We may update them from time to time. The
            version on this website when you place an order applies to that order.
          </p>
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
