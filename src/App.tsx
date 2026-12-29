import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { HowItWorks } from './components/HowItWorks';
import { PricingBoard } from './components/PricingBoard';
import { ServicesSection } from './components/ServicesSection';
import { PriceCalculator } from './components/PriceCalculator';
import { ShoeSpaGallery } from './components/ShoeSpaGallery';
import { WhyUs } from './components/WhyUs';
import { BookingForm } from './components/BookingForm';
import { TrackingDashboard } from './components/TrackingDashboard';
import { CoverageChecker } from './components/CoverageChecker';
import { Testimonials } from './components/Testimonials';
import { FAQSection } from './components/FAQSection';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { InvoiceModal } from './components/InvoiceModal';
import { AdminPortal } from './components/AdminPortal';
import { StaffAuthModal } from './components/StaffAuthModal';
import { PrivacyPolicy } from './components/PrivacyPolicy';
import { TermsModal } from './components/TermsModal';
import { AboutUs } from './components/AboutUs';
import { MembershipSection } from './components/MembershipSection';
import { SERVICES } from './data/servicesData';
import { LaundryOrder, OrderItem, MemberSubscription } from './types';
import { api, ApiError } from './services/api';

export default function App() {
  // Orders and subscriptions live on the server. In the public site `orders` only ever holds orders the visitor
  // placed or tracked; once the admin logs in it holds the full list. Nothing is kept in the browser's storage.
  const [orders, setOrders] = useState<LaundryOrder[]>([]);
  const [subscriptions, setSubscriptions] = useState<MemberSubscription[]>([]);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Remove data older versions of the site stored in this browser
  useEffect(() => {
    try {
      localStorage.removeItem('fresh_fly_orders');
      localStorage.removeItem('gio_subscriptions');
      sessionStorage.removeItem('gio_staff_session');
      sessionStorage.removeItem('gio_staff_authenticated');
    } catch {
      /* ignore */
    }
  }, []);

  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [activeInvoiceOrder, setActiveInvoiceOrder] = useState<LaundryOrder | null>(null);
  const [isAdminViewOpen, setIsAdminViewOpen] = useState<boolean>(false);
  const [isStaffAuthModalOpen, setIsStaffAuthModalOpen] = useState<boolean>(false);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState<boolean>(false);
  const [isTermsOpen, setIsTermsOpen] = useState<boolean>(false);

  // Preselected items passed from calculator or service card to booking form
  const [bookingPrefillItems, setBookingPrefillItems] = useState<OrderItem[]>([]);
  const [bookingPrefillExpress, setBookingPrefillExpress] = useState<boolean>(false);
  const [bookingMemberNumber, setBookingMemberNumber] = useState<string>('');

  // ---- Staff / admin access (server session) ----
  const handleOpenStaffAccess = async () => {
    if (await api.session()) {
      setIsAdminViewOpen(true);
    } else {
      setIsStaffAuthModalOpen(true);
    }
  };

  const handleStaffAuthSuccess = () => {
    setSessionNotice(null);
    setIsStaffAuthModalOpen(false);
    setIsAdminViewOpen(true);
  };

  const handleStaffLogout = () => {
    void api.logout();
    setIsAdminViewOpen(false);
    setOrders([]);
    setSubscriptions([]);
    setSyncError(null);
  };

  const handleSessionExpired = () => {
    handleStaffLogout();
    setSessionNotice('You were logged out after 30 minutes of inactivity. Please sign in again.');
    setIsStaffAuthModalOpen(true);
  };

  // Load the shared orders + members when the admin portal opens, and refresh every 20 seconds
  useEffect(() => {
    if (!isAdminViewOpen) return;
    let cancelled = false;

    const load = async (background: boolean) => {
      try {
        const [o, s] = await Promise.all([api.listOrders(background), api.listSubscriptions(background)]);
        if (cancelled) return;
        setOrders(o);
        setSubscriptions(s);
        setSyncError(null);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          handleSessionExpired();
        } else {
          setSyncError(err instanceof Error ? err.message : 'Could not load orders.');
        }
      }
    };

    void load(false);
    const timer = window.setInterval(() => void load(true), 20000);

    // Real user activity keeps the 30-minute inactivity timer alive (checked on the server)
    let lastPing = 0;
    const onActivity = () => {
      const now = Date.now();
      if (now - lastPing > 60000) {
        lastPing = now;
        api.ping().catch((err) => {
          if (err instanceof ApiError && err.status === 401) handleSessionExpired();
        });
      }
    };
    const events: (keyof WindowEventMap)[] = ['mousedown', 'keydown', 'touchstart', 'click'];
    events.forEach((ev) => window.addEventListener(ev, onActivity, { passive: true }));

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      events.forEach((ev) => window.removeEventListener(ev, onActivity));
    };
  }, [isAdminViewOpen]);

  // Direct links: #privacy, #terms, the private staff link, and section links opened in a new tab.
  // The staff link is not shown anywhere on the site. You can change it with VITE_ADMIN_PATH in .env.
  // Real protection is the login itself (Supabase), not the secrecy of this link.
  useEffect(() => {
    const ADMIN_HASH = `#${(import.meta.env.VITE_ADMIN_PATH as string | undefined) || 'staff-3eeb4aed03'}`.toLowerCase();

    const handleHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (!hash) return;
      if (hash === '#privacy') {
        setIsPrivacyOpen(true);
        return;
      }
      if (hash === '#terms') {
        setIsTermsOpen(true);
        return;
      }
      if (hash === ADMIN_HASH) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        void handleOpenStaffAccess();
        return;
      }
      // A section link opened in a new tab: scroll to that section once the page is drawn
      const el = document.getElementById(hash.slice(1));
      if (el) window.setTimeout(() => el.scrollIntoView(), 80);
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const scrollToBooking = () => {
    const el = document.getElementById('booking-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToTracking = () => {
    const el = document.getElementById('tracking');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToCalculator = () => {
    const el = document.getElementById('calculator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCalculatorLoad = (items: OrderItem[], isExpress: boolean) => {
    setBookingPrefillItems(items);
    setBookingPrefillExpress(isExpress);
    scrollToBooking();
  };

  const handleSelectServiceForCalculator = (_serviceId: string) => {
    scrollToCalculator();
  };

  const handleOpenBookingWithService = (serviceId: string) => {
    const s = SERVICES.find((item) => item.id === serviceId);
    if (s) {
      // kg laundry is weighed at pickup; a Shoe Spa-only booking starts at the 2-pair minimum
      const initialQty = s.unit === 'kg' ? 0 : s.category === 'shoe_spa' ? 2 : 1;
      setBookingPrefillItems([
        {
          serviceId: s.id,
          serviceName: s.name,
          quantity: initialQty,
          unitPrice: s.pricePerUnit,
          unit: s.unit,
          total: initialQty * s.pricePerUnit,
        },
      ]);
    }
    scrollToBooking();
  };

  const reportSyncError = (err: unknown, fallback: string) => {
    if (err instanceof ApiError && err.status === 401) {
      handleSessionExpired();
      return;
    }
    setSyncError(err instanceof Error ? err.message : fallback);
  };

  // Customer places an order: it must reach the server before we tell them it worked
  const handleOrderCreated = async (newOrder: LaundryOrder): Promise<LaundryOrder> => {
    const saved = await api.createOrder(newOrder);
    setOrders((prev) => [saved, ...prev.filter((o) => o.id !== saved.id)]);
    setSelectedOrderId(saved.id);
    return saved;
  };

  // Customer looks up an order with the order number + phone number used at booking
  const handleTrackSearch = async (id: string, phone: string): Promise<boolean> => {
    try {
      const found = await api.trackOrder(id, phone);
      setOrders((prev) => [found, ...prev.filter((o) => o.id !== found.id)]);
      setSelectedOrderId(found.id);
      return true;
    } catch {
      return false;
    }
  };

  const handleUpdateOrder = (updatedOrder: LaundryOrder) => {
    setOrders((prev) => prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o)));
    api.saveOrder(updatedOrder).catch((err) => reportSyncError(err, 'Could not save the order change.'));
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    api.deleteOrder(orderId).catch((err) => reportSyncError(err, 'Could not delete the order.'));
  };

  const handleAddOrder = (newOrder: LaundryOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    api.saveOrder(newOrder).catch((err) => reportSyncError(err, 'Could not save the new order.'));
  };

  const handleViewInvoice = (order: LaundryOrder) => {
    setActiveInvoiceOrder(order);
  };

  const handleTrackOrder = (orderId: string) => {
    setSelectedOrderId(orderId);
    scrollToTracking();
  };

  // Subscription management (admin)
  const handleUpdateSubscription = (updatedSub: MemberSubscription) => {
    setSubscriptions((prev) =>
      prev.map((s) => (s.membershipNumber === updatedSub.membershipNumber ? updatedSub : s))
    );
    api.saveSubscription(updatedSub).catch((err) => reportSyncError(err, 'Could not save the member change.'));
  };

  const handleAddSubscription = (newSub: MemberSubscription) => {
    setSubscriptions((prev) => [newSub, ...prev]);
    api.saveSubscription(newSub).catch((err) => reportSyncError(err, 'Could not save the new member.'));
  };

  const handleDeleteSubscription = (memberNumber: string) => {
    setSubscriptions((prev) => prev.filter((s) => s.membershipNumber !== memberNumber));
    api.deleteSubscription(memberNumber).catch((err) => reportSyncError(err, 'Could not delete the member.'));
  };

  // Public: a visitor joins a membership plan (the server issues the membership number)
  const handlePublicSignup = async (newSub: MemberSubscription): Promise<MemberSubscription> => {
    const saved = await api.signupMember(newSub);
    setSubscriptions((prev) => [saved, ...prev.filter((s) => s.membershipNumber !== saved.membershipNumber)]);
    return saved;
  };

  // Public: check a membership number (the server returns no personal contact details)
  const handleLookupMember = async (number: string): Promise<MemberSubscription | null> => {
    try {
      const found = await api.lookupMember(number);
      setSubscriptions((prev) => [found, ...prev.filter((s) => s.membershipNumber !== found.membershipNumber)]);
      return found;
    } catch {
      return null;
    }
  };

  // If in Admin Mode, show full operations dashboard
  if (isAdminViewOpen) {
    return (
      <div className="min-h-screen bg-slate-100 selection:bg-sky-200 selection:text-sky-900">
        {syncError && (
          <div role="alert" className="fixed top-3 left-1/2 -translate-x-1/2 z-[70] max-w-[92vw] px-4 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-semibold shadow-2xl">
            {syncError}
          </div>
        )}
        <AdminPortal
          orders={orders}
          subscriptions={subscriptions}
          onUpdateOrder={handleUpdateOrder}
          onDeleteOrder={handleDeleteOrder}
          onAddOrder={handleAddOrder}
          onViewInvoice={handleViewInvoice}
          onCloseAdmin={() => {
            setIsAdminViewOpen(false);
            setOrders([]);
            setSubscriptions([]);
          }}
          onLogoutAdmin={handleStaffLogout}
          onUpdateSubscription={handleUpdateSubscription}
          onAddSubscription={handleAddSubscription}
          onDeleteSubscription={handleDeleteSubscription}
        />

        {/* View Printable Invoice Modal */}
        <InvoiceModal
          order={activeInvoiceOrder}
          onClose={() => setActiveInvoiceOrder(null)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 selection:bg-sky-200 selection:text-sky-900">
      {/* Navigation (Customer clean navigation, no public admin button) */}
      <Navbar
        onOpenBooking={scrollToBooking}
        onOpenTracking={scrollToTracking}
      />

      {/* Main Content */}
      <main className="flex-grow">
        {/* 1. Hero Section */}
        <Hero
          onOpenBooking={scrollToBooking}
          onOpenCalculator={scrollToCalculator}
        />

        {/* About Us */}
        <AboutUs onOpenBooking={scrollToBooking} />

        {/* 2. How It Works (3 Steps) */}
        <HowItWorks onOpenBooking={scrollToBooking} />

        {/* 4. Core Services & Rates */}
        <ServicesSection
          onSelectServiceForCalculator={handleSelectServiceForCalculator}
          onOpenBookingWithService={handleOpenBookingWithService}
        />

        {/* 5. GIO'S LAUNDROMAT: Clean Without Limit Membership Packages */}
        <MembershipSection
          subscriptions={subscriptions}
          onAddSubscription={handlePublicSignup}
          onLookupMember={handleLookupMember}
          onOpenPrivacy={() => setIsPrivacyOpen(true)}
          onOpenTerms={() => setIsTermsOpen(true)}
          onOpenBookingWithMember={(memberNum) => {
            setBookingMemberNumber(memberNum);
            scrollToBooking();
          }}
        />

        {/* 6. Interactive Price Calculator */}
        <PriceCalculator
          onLoadIntoBooking={handleCalculatorLoad}
        />

        {/* 7. Shoe Spa Before/After Interactive Restoration Gallery */}
        <ShoeSpaGallery onBookShoeSpa={scrollToBooking} />

        {/* 8. Why Us / Trust Proposition */}
        <WhyUs />

        {/* 9. Online Booking Form with Shoe Photo Upload, Member Allowance, & WhatsApp Link */}
        <BookingForm
          key={`${bookingPrefillItems.length}-${bookingPrefillExpress}-${bookingMemberNumber}`}
          initialItems={bookingPrefillItems}
          initialExpress={bookingPrefillExpress}
          subscriptions={subscriptions}
          initialMemberNumber={bookingMemberNumber}
          onOrderCreated={handleOrderCreated}
          onTrackOrder={handleTrackOrder}
          onLookupMember={handleLookupMember}
          onOpenPrivacy={() => setIsPrivacyOpen(true)}
          onOpenTerms={() => setIsTermsOpen(true)}
        />

        {/* 8. User Dashboard to Track Order Status in Real Time */}
        <TrackingDashboard
          orders={orders}
          selectedOrderId={selectedOrderId}
          onSearchOrder={handleTrackSearch}
          onViewInvoice={handleViewInvoice}
        />

        {/* 9. Suburb Coverage Checker (Pietermaritzburg) */}
        <CoverageChecker />

        {/* Customer reviews (real reviews only; room for new ones) */}
        <Testimonials />

        {/* 3. Official Rate Card & Transparent Rates (from flyer/image) */}
        <PricingBoard
          onSelectService={handleOpenBookingWithService}
          onOpenBooking={scrollToBooking}
        />

        {/* 11. Frequently Asked Questions */}
        <FAQSection />
      </main>

      {/* Footer (No public admin button, discreet lock only) */}
      <Footer
        onOpenBooking={scrollToBooking}
        onOpenTracking={scrollToTracking}
        onOpenPrivacy={() => setIsPrivacyOpen(true)}
        onOpenTerms={() => setIsTermsOpen(true)}
      />

      {/* Floating WhatsApp Action Button */}
      <FloatingWhatsApp />

      {/* Staff & Admin Access Passcode Gate Modal */}
      <StaffAuthModal
        isOpen={isStaffAuthModalOpen}
        notice={sessionNotice}
        onClose={() => {
          setIsStaffAuthModalOpen(false);
          setSessionNotice(null);
        }}
        onSuccess={handleStaffAuthSuccess}
      />

      <PrivacyPolicy isOpen={isPrivacyOpen} onClose={() => setIsPrivacyOpen(false)} />
      <TermsModal isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)} />

      {/* View Printable Invoice Modal */}
      <InvoiceModal
        order={activeInvoiceOrder}
        onClose={() => setActiveInvoiceOrder(null)}
      />
    </div>
  );
}
