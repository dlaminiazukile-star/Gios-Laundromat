import { ServiceItem, SuburbCoverage, LaundryOrder, MembershipPackage, MemberSubscription } from '../types';

export const BUSINESS_INFO = {
  name: "Gio's Laundromat",
  brandSubtitle: "Clean Without Limits",
  tagline: "Clean Without Limits · We Pick Up, We Clean, We Deliver",
  phone: "081 299 0443",
  whatsappRaw: "27812990443",
  email: "gioslaundromat@gmail.com",
  // Dedicated business email for privacy requests. Leave empty until it exists; the policy then shows phone/WhatsApp only.
  privacyEmail: "",
  // Fill these in once you have them. They then appear automatically in the Terms and Privacy Policy
  // (South African law expects a business to publish them - see COMPLIANCE.md).
  registrationNumber: "", // company / CC registration number, if registered
  vatNumber: "", // only if VAT registered
  informationOfficer: "", // name of the person registered as Information Officer (usually the owner)
  googleReviewUrl: "", // link to your Google Business Profile review page, once you have one
  address: "Shop 4, Victoria Centre, 170 Victoria Rd, Pietermaritzburg, 3201",
  hours: "Monday – Saturday: 09h00 – 12h00 & 14h00 – 17h00 | Sunday: Deliveries Only (No Pickups)",
  pickupSchedule: "Mon – Sat: Morning 09h00–12h00 | Afternoon 14h00–17h00 (Sundays: Deliveries Only)",
  // Pickup & delivery fee for returning customers (first-time customers are free)
  standardDeliveryFee: 50, // PMB Central and surrounds (within 12 km of PMB Central)
  extendedDeliveryFee: 80, // more than 12 km from PMB Central
  extendedDeliveryKm: 12,
  firstTimeCustomerFree: true,
  eftBankDetails: {
    bank: 'FNB',
    accountType: 'Gold Business Account',
    accountHolder: "Gio’s Laundromat",
    accountNumber: '63111341466',
    branchCode: '250655',
  },
};

export const DELIVERY_FEE_NOTE =
  'Pickup & delivery in PMB Central is R50, adjusted to R80 once the address is more than 12 km from PMB Central. Free for first-time customers.';

export const MEMBERSHIP_PACKAGES: MembershipPackage[] = [
  {
    id: 'essential',
    name: "Gio's Essential",
    subtitle: 'Student & Individual Wash Plan',
    targetAudience: 'For students and individuals',
    monthlyFee: 299,
    monthlyKgAllowance: 8,
    maxBookingsPerMonth: 2,
    priorityScheduling: false,
    memberOverAllowanceRate: 25,
    features: [
      'Up to 8 kg of wash-and-fold laundry per month',
      'Maximum 2 bookings per month',
      'Member pricing on additional laundry (R25/kg vs R29/kg standard)',
      'Whites and darks separated',
      'Eco-friendly enzyme wash & neatly folded',
    ],
    terms: [
      'Collection and delivery charged separately',
      'Unused allowance expires monthly',
    ],
    popular: false,
  },
  {
    id: 'comfort',
    name: "Gio's Comfort",
    subtitle: 'Professional & Couple Wash Plan',
    targetAudience: 'For busy professionals and couples',
    monthlyFee: 599,
    monthlyKgAllowance: 20,
    maxBookingsPerMonth: null,
    priorityScheduling: true,
    memberOverAllowanceRate: 24,
    features: [
      'Up to 20 kg of wash-and-fold laundry per month',
      'Priority booking windows & express dispatch queue',
      'Member pricing on additional laundry (R24/kg vs R29/kg standard)',
      'Dedicated timeslot reservation',
      'Delicate fabric care & steam press freshening',
    ],
    terms: [
      'Collection and delivery charged separately',
      'Unused allowance expires monthly',
    ],
    popular: true,
  },
  {
    id: 'family',
    name: "Gio's Family",
    subtitle: 'Family & High-Volume Wash Plan',
    targetAudience: 'For families and high-volume clients',
    monthlyFee: 999,
    monthlyKgAllowance: 35,
    maxBookingsPerMonth: 4,
    priorityScheduling: true,
    memberOverAllowanceRate: 23,
    features: [
      'Up to 35 kg of wash-and-fold laundry per month',
      'Maximum 4 bookings per month',
      'Priority collection and delivery scheduling',
      'Member pricing on additional laundry (R23/kg vs R29/kg standard)',
      'Dedicated family hampers & VIP steam finish',
    ],
    terms: [
      'Collection and delivery charged separately',
      'Unused allowance expires monthly',
    ],
    popular: false,
  },
];

export const PICKUP_TIME_SLOTS = [
  { value: 'Morning (09h00 – 12h00)', label: 'Morning Pickup (09h00 – 12h00)' },
  { value: 'Afternoon (14h00 – 17h00)', label: 'Afternoon Pickup (14h00 – 17h00)' },
] as const;

export const SERVICES: ServiceItem[] = [
  // Essential Services (Per KG)
  {
    id: 'wash-dry-iron',
    name: 'Wash, Dry, Iron',
    category: 'laundry',
    shortDesc: 'Full premium treatment: deep drum washing, tumble drying, and crisp hand ironing.',
    unit: 'kg',
    pricePerUnit: 37,
    minUnit: 4,
    popular: true,
    features: [
      'Eco-friendly enzyme washing',
      'Gentle tumble drying',
      'Crisp hand steam ironing & on hangers',
      'R37 / kg',
    ],
    iconName: 'Sparkles',
  },
  {
    id: 'wash-dry',
    name: 'Wash and Dry',
    category: 'laundry',
    shortDesc: 'Everyday casual clothes, sportswear, towels & linens washed, dried, and neatly folded.',
    unit: 'kg',
    pricePerUnit: 29,
    minUnit: 4,
    popular: true,
    features: [
      'Whites and darks separated',
      'Hypoallergenic fragrance-free option',
      'Tumble dried & neatly packaged',
      'R29 / kg',
    ],
    iconName: 'Shirt',
  },
  {
    id: 'dry-only',
    name: 'Dry Only',
    category: 'laundry',
    shortDesc: 'Stuck with wet laundry on damp PMB rainy days? Fast industrial heated tumble dry.',
    unit: 'kg',
    pricePerUnit: 20,
    minUnit: 4,
    popular: false,
    features: [
      'Fast high-capacity moisture extraction',
      'Fluffy towel finish',
      'Neatly folded on removal',
      'R20 / kg',
    ],
    iconName: 'Wind',
  },

  // Blanket Bundles (Fixed Per Item)
  {
    id: 'blanket-luxury',
    name: 'Luxury Blanket – King & Queen Size',
    category: 'home_fabrics',
    shortDesc: 'Heavy oversized 2-ply mink blankets and king/queen winter blankets sanitized and fluffed.',
    unit: 'blanket',
    pricePerUnit: 180,
    minUnit: 1,
    popular: false,
    features: [
      'Deep fiber dust mite sanitization',
      'Plush softness restoration',
      'Protective clear storage bag included',
      'R180 each',
    ],
    iconName: 'Bed',
  },
  {
    id: 'blanket-snuggle',
    name: 'Snuggle Blanket – Double Size',
    category: 'home_fabrics',
    shortDesc: 'Double bed blankets, comforters, and fleece layers thoroughly laundered and scented.',
    unit: 'blanket',
    pricePerUnit: 150,
    minUnit: 1,
    popular: false,
    features: [
      'Thermal drum deep wash',
      'Gentle fabric conditioning',
      'Spring fresh aroma',
      'R150 each',
    ],
    iconName: 'Bed',
  },
  {
    id: 'blanket-cozy',
    name: 'Cozy Blanket – Single Size',
    category: 'home_fabrics',
    shortDesc: 'Single bed blankets, kids blankets, and travel throws washed and tumble fluffed.',
    unit: 'blanket',
    pricePerUnit: 110,
    minUnit: 1,
    popular: false,
    features: [
      'Gentle hypoallergenic cycle',
      'Quick hygienic dry',
      'R110 each',
    ],
    iconName: 'Bed',
  },
  {
    id: 'blanket-duvet',
    name: 'Duvet Inner / Comforter',
    category: 'home_fabrics',
    shortDesc: 'Feather or microfibre duvet inners revitalized, sanitized, and loft restored.',
    unit: 'duvet',
    pricePerUnit: 100,
    minUnit: 1,
    popular: true,
    features: [
      'Feather & loft clumping prevention',
      'Thermal mite sanitization at 60°C',
      'R100 each',
    ],
    iconName: 'Bed',
  },

  // Dry Cleaning & Uniforms
  {
    id: 'dc-blazer',
    name: 'School Blazer Dry Clean',
    category: 'dry_cleaning',
    shortDesc: 'Specialist care for school blazers (Maritzburg College, Girls High, St Charles, Epworth, etc.).',
    unit: 'blazer',
    pricePerUnit: 70,
    minUnit: 1,
    popular: true,
    features: [
      'Fabric structure & badge preservation',
      'Stain spot lifting & collar care',
      'Delivered on hanger with shoulder guard',
      'R70 each',
    ],
    iconName: 'Briefcase',
  },
  {
    id: 'dc-uniform',
    name: 'Trousers & Uniforms (Per KG)',
    category: 'dry_cleaning',
    shortDesc: 'Work suits, school trousers, corporate tunics, and formal trousers pressed and cleaned.',
    unit: 'kg',
    pricePerUnit: 25,
    minUnit: 2,
    popular: false,
    features: [
      'Permanent crease pressing',
      'Wrinkle-resistant finish',
      'R25 / kg',
    ],
    iconName: 'Briefcase',
  },
  {
    id: 'dc-lab-chef',
    name: 'Lab Coats & Chef Coats (Per KG)',
    category: 'dry_cleaning',
    shortDesc: 'Medical lab coats, hospitality chef whites, and industrial jackets with grease-lifting treatment.',
    unit: 'kg',
    pricePerUnit: 19,
    minUnit: 2,
    popular: false,
    features: [
      'High-temperature grease & oil removal',
      'Brightening white-restoration rinse',
      'R19 / kg',
    ],
    iconName: 'ShieldCheck',
  },

  // Shoe Spa (From Only R50)
  {
    id: 'shoe-spa-essential',
    name: 'Shoe Spa Quick Refresh',
    category: 'shoe_spa',
    shortDesc: 'Surface dirt removal, midsole scrub, lace freshening, and botanical deodorizing chamber.',
    unit: 'pair',
    pricePerUnit: 50,
    minUnit: 1,
    popular: true,
    features: [
      'Hand brush upper cleaning',
      'Midsole scrubbing & lace clean',
      'Interior sanitizing deodorizer',
      'From only R50 / pair',
    ],
    iconName: 'Footprints',
  },
  {
    id: 'shoe-spa-deep',
    name: 'Shoe Spa Deep Restoration',
    category: 'shoe_spa',
    shortDesc: 'Signature deep clean: foaming shampoo on canvas/mesh, sole scrub, lace soak & UV-C sterilizer.',
    unit: 'pair',
    pricePerUnit: 90,
    minUnit: 1,
    popular: true,
    features: [
      'Horsehair brush deep cleanse',
      'Stain lifting on mesh, canvas & knit',
      'UV antimicrobial sanitization',
      'R90 / pair',
    ],
    iconName: 'Footprints',
  },
];

export const SUBURBS_COVERAGE: SuburbCoverage[] = [
  // Pietermaritzburg Suburbs & Surrounding Districts
  { name: 'PMB Central', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Mon – Sat (Daily)', turnaroundHours: '24-48 hrs', freePickupEligible: true },
  { name: 'Imbali', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Mon – Sat (Daily)', turnaroundHours: '24-48 hrs', freePickupEligible: true },
  { name: 'Scottsville', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Mon – Sat (Daily)', turnaroundHours: '24-48 hrs', freePickupEligible: true },
  { name: 'Hayfields', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Mon – Sat (Daily)', turnaroundHours: '24-48 hrs', freePickupEligible: true },
  { name: 'Clarendon', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Mon – Sat (Daily)', turnaroundHours: '24-48 hrs', freePickupEligible: true },
  { name: 'Chase Valley', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Mon – Sat (Daily)', turnaroundHours: '24-48 hrs', freePickupEligible: true },
  { name: 'Montrose', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Mon – Sat (Daily)', turnaroundHours: '24-48 hrs', freePickupEligible: true },
  { name: 'Athlone', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Mon, Wed, Fri, Sat', turnaroundHours: '24-48 hrs', freePickupEligible: true },
  { name: 'Pelham', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Mon – Sat (Daily)', turnaroundHours: '24-48 hrs', freePickupEligible: true },
  { name: 'Hilton', city: 'Pietermaritzburg', postalCode: '3245', pickupDays: 'Mon – Sat (Daily)', turnaroundHours: '24-48 hrs', freePickupEligible: true, beyond12km: true },
  { name: 'Prestbury', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Mon, Wed, Fri, Sat', turnaroundHours: '24-48 hrs', freePickupEligible: true },
  { name: 'Lincoln Meade', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Mon, Wed, Fri', turnaroundHours: '24-48 hrs', freePickupEligible: true },
  { name: 'Wembley', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Mon – Sat (Daily)', turnaroundHours: '24-48 hrs', freePickupEligible: true },
  { name: 'Woodlands', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Tue, Thu, Sat', turnaroundHours: '24-48 hrs', freePickupEligible: true },
  { name: 'Bisley', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Mon, Wed, Fri', turnaroundHours: '24-48 hrs', freePickupEligible: true },
  { name: 'Boughton & Blackridge', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Tue, Thu, Sat', turnaroundHours: '24-48 hrs', freePickupEligible: true },
  { name: 'Town Hill', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Mon, Wed, Fri', turnaroundHours: '24-48 hrs', freePickupEligible: true },
  { name: 'Willowton Industrial', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Mon – Fri (Daily)', turnaroundHours: '24-48 hrs', freePickupEligible: true },
  { name: 'Epworth', city: 'Pietermaritzburg', postalCode: '3201', pickupDays: 'Mon – Sat (Daily)', turnaroundHours: '24-48 hrs', freePickupEligible: true },
];

export interface CustomerReview {
  id: string;
  name: string;
  suburb: string;
  rating: number; // 1 - 5
  quote: string;
  serviceUsed: string;
}

// Real reviews only. Add each genuine review here (with the customer's permission) and it appears on the site.
// Example:
// { id: 'r1', name: 'Name S.', suburb: 'Scottsville', rating: 5, quote: 'What the customer said.', serviceUsed: 'Wash and Dry' },
export const REVIEWS: CustomerReview[] = [];

export const FAQS = [
  {
    q: 'Is there a minimum for Shoe Spa?',
    a: 'Yes. If you only book Shoe Spa (Essential or Deep Restoration), the minimum is 2 pairs of shoes. There is no minimum when you add Shoe Spa to a laundry order.',
  },
  {
    q: 'What is your turnaround time in Pietermaritzburg?',
    a: 'Our standard turnaround is 24 to 48 hours from the time of doorstep pickup anywhere in Pietermaritzburg. If you require your laundry or sneakers back within the same day or under 24 hours, select our Express Same-Day Service when scheduling.',
  },
  {
    q: 'How does payment work? Do I have to pay online?',
    a: 'No online payment is required! Convenience is our promise. Payment is collected upon delivery at your doorstep via our mobile card machine (Speedpoint accepting Visa, Mastercard, Apple Pay, Samsung Pay) or cash. Once our driver picks up and weighs your laundry on certified digital scales, our staff issues your verified official tax invoice which you can view or download.',
  },
  {
    q: 'What are your rates for blankets and school blazers?',
    a: 'Our Blanket Bundles are flat-rate: Duvet inners R100, Cozy Single size R110, Snuggle Double size R150, and Luxury King & Queen size R180. School blazers are R70 each.',
  },
  {
    q: 'How does the Shoe Spa work from only R50?',
    a: 'Our Shoe Spa starts at R50 per pair for a quick exterior refresh, lace cleanse, and deodorizing bath. Deep restoration with foaming cleansers and UV antimicrobial sanitization is R90. Every pair is hand-cleaned—never in a machine!',
  },
  {
    q: 'What kind of detergents do you use on clothes?',
    a: 'At Gio’s, we use premium, hypoallergenic, and eco-friendly enzyme detergents that are tough on perspiration and stains while gentle on sensitive skin and baby clothing. Fabric softener is optional at no extra cost.',
  },
  {
    q: 'What are your pickup operating hours and time slots in Pietermaritzburg?',
    a: 'We operate Monday to Saturday with two dedicated pickup windows: Morning pickups from 09h00 to 12h00, and Afternoon pickups from 14h00 to 17h00. Sundays are strictly reserved for deliveries only—no collections or pickups take place on Sundays.',
  },
  {
    q: 'How much is pickup and delivery in Pietermaritzburg?',
    a: 'Doorstep pick up and delivery are 100% FREE for all first-time customers! For returning customers, pickup and delivery in PMB Central is R50, which is adjusted to R80 once your address is more than 12 km from PMB Central.',
  },
];

// Helper for today's date string in PMB
const getTodayDate = () => new Date().toISOString().split('T')[0];

/** Pickup & delivery fee: free for first-time customers, R50 in/near PMB Central, R80 beyond 12 km. */
export const getDeliveryFee = (suburbName: string | undefined, isFirstTimeCustomer: boolean): number => {
  if (isFirstTimeCustomer) return 0;
  const sub = SUBURBS_COVERAGE.find((s) => s.name === suburbName);
  return sub?.beyond12km ? BUSINESS_INFO.extendedDeliveryFee : BUSINESS_INFO.standardDeliveryFee;
};
