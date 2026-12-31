import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { jsPDF } from 'jspdf';
import {
  Globe,
  Plane,
  Ship,
  Truck,
  FileCheck2,
  Warehouse,
  Package,
  ShieldCheck,
  Search,
  Download,
  LogOut,
  Settings,
  Trash2,
  CheckCircle2,
  KeyRound,
  Phone,
  Mail,
  Clock,
  ChevronDown,
  Inbox,
  ArrowRight,
  Menu,
  X,
  Bell,
  MapPin,
  User,
  HelpCircle,
  Star,
  Check,
  Network,
  Quote,
} from 'lucide-react';
import ShipmentForm from './ShipmentForm';
import {
  buildPublicShipmentPayload,
  buildPrivateShipmentPayload,
  normalizeTrackingId,
  TRACKING_STATUSES,
} from './shipmentSchema';

const ADMIN_EMAILS = ['globalflexlogistics@gmail.com'];

const INITIAL_SITE_SETTINGS = {
  brandName: 'Global Flex Logistics Agency',
  tagline: 'Precision Freight. Borderless Reach.',
  supportEmail: 'globalflexlogistics@gmail.com',
  phone: '+1 (332) 280-8176',
  hours: 'Mon–Sat: 7:00 AM – 8:00 PM',
  policyNote:
    'All international cargo is subject to customs inspection, carrier schedules, and verification.',
};

const SHIPMENT_STAGES = [
  'Booking Confirmed',
  'Picked Up',
  'Origin Hub Processed',
  'Export Customs Cleared',
  'In Transit (Air / Ocean / Land)',
  'Import Customs Cleared',
  'Out for Delivery',
  'Delivered',
];

const PROGRESS_STEPS = [
  { key: 'Order Confirmed', label: 'Order Confirmed', icon: CheckCircle2 },
  { key: 'Picked by Courier', label: 'Picked by Courier', icon: Package },
  { key: 'On The Way', label: 'On The Way', icon: Truck },
  { key: 'Custom Hold', label: 'Custom Hold', icon: ShieldCheck },
  { key: 'Delivered', label: 'Delivered', icon: Check },
];

const EDITORIAL_HIGHLIGHTS = [
  {
    title: 'Freight Forwarding',
    desc: 'We handle the coordination and management of your freight shipments, whether by air, sea, or land. Our team ensures efficient customs clearance, documentation, and timely delivery to the desired destination.',
  },
  {
    title: 'Warehousing and Distribution',
    desc: 'We offer secure and strategically located warehousing facilities to store your goods. Our experts manage inventory, pick and pack, and provide efficient distribution services so products reach recipients promptly.',
  },
  {
    title: 'Express Delivery',
    desc: 'If you have time-sensitive shipments requiring urgent delivery, our express delivery services are designed to meet tight deadlines with expedited shipping options and real-time milestone visibility.',
  },
];

const SERVICES = [
  {
    icon: Plane,
    title: 'Air Freight',
    desc: 'Priority door-to-airport and door-to-door air cargo for time-sensitive commercial and personal shipments.',
    tag: '2–5 Days Typical',
    image:
      'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1000&q=80',
  },
  {
    icon: Ship,
    title: 'Ocean Freight & Cargo',
    desc: 'Comprehensive cargo protection and container shipping (FCL/LCL) connecting major global ports reliably.',
    tag: 'Cost-Effective Scale',
    image:
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1000&q=80',
  },
  {
    icon: Truck,
    title: 'Trucking & Land Freight',
    desc: 'An extensive network of trusted carriers for reliable cross-border trucking, FTL, and LTL ground delivery.',
    tag: 'Door-to-Door Ground',
    image:
      'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=1000&q=80',
  },
  {
    icon: Package,
    title: 'Packaging & Labeling',
    desc: 'Custom packaging solutions and international labeling guidance designed to protect fragile and high-value cargo.',
    tag: 'Export Ready',
    image:
      'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=1000&q=80',
  },
  {
    icon: Warehouse,
    title: 'Warehousing & Storage',
    desc: '24/7 monitored storage facilities with strict access control for short-term staging and long-term inventory.',
    tag: 'Verified Hubs',
    image:
      'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=1000&q=80',
  },
  {
    icon: FileCheck2,
    title: 'Customs Clearance',
    desc: 'Documentation review, HS classification, duties guidance, and compliance support across international borders.',
    tag: 'End-to-End Docs',
    image:
      'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=1000&q=80',
  },
];

const GLOBAL_NETWORK_POINTS = [
  'Our extensive network of partners and carriers offers comprehensive coverage across major countries and regions.',
  'Established carrier relationships ensure efficient transportation to virtually any international destination.',
  'We reach major commercial cities, regional hubs, and hard-to-access destinations with live milestone tracking.',
];

const TESTIMONIALS = [
  {
    name: 'Michael Rodriguez',
    role: 'Supply Chain Manager',
    quote:
      'Global Flex Logistics has streamlined our international shipping operations. Their real-time tracking system and reliable delivery times have helped us cut delays significantly.',
  },
  {
    name: 'Sarah Jenkins',
    role: 'Operations Director',
    quote:
      'Customs clearance and documentation used to slow down every shipment. Their dispatch team keeps us informed at every stage until final handoff.',
  },
  {
    name: 'David Okafor',
    role: 'Import/Export Coordinator',
    quote:
      'From air cargo to last-mile trucking, having live location updates and printable shipment receipts in one portal makes client reporting effortless.',
  },
];

const PROCESS_STEPS = [
  { step: '01', title: 'Request & Book', text: 'Submit cargo specs or receive your tracking code from dispatch.' },
  { step: '02', title: 'Pickup & Hub Check', text: 'Items are inspected, weighed, and processed at origin.' },
  { step: '03', title: 'Customs & Transit', text: 'Clearance and live milestone updates across air, sea, or land legs.' },
  { step: '04', title: 'Delivery & Receipt', text: 'Final handoff with a printable shipment record.' },
];

const FAQS = [
  {
    q: 'Can I ship items of any size internationally?',
    a: 'We support small parcels, palletized cargo, and full containers (FCL/LCL). Share your dimensions on the Quote page and dispatch will confirm the best transport mode.',
  },
  {
    q: 'Do you provide insurance for international shipments?',
    a: 'Yes. Comprehensive cargo protection options are available against loss, damage, or theft during transit.',
  },
  {
    q: 'Is tracking available for international shipments?',
    a: 'Yes. Enter your tracking number on the Home page to view all 8 milestones, the live map, and a printable receipt—or sign in to receive live in-app status updates.',
  },
  {
    q: 'How long does international shipping typically take?',
    a: 'Express air freight typically takes 2–5 business days depending on customs clearance and destination. Ocean and ground transit times vary by route.',
  },
  {
    q: 'What documents are required for international shipping?',
    a: 'Requirements depend on cargo type and destination, typically including a commercial invoice, packing list, and customs declaration. Our team guides you through every form.',
  },
];

const NAV_ITEMS = [
  { label: 'Home', hash: '#/' },
  { label: 'About Us', hash: '#/about' },
  { label: 'Services', hash: '#/services' },
  { label: 'How It Works', hash: '#/process' },
  { label: 'Get a Quote', hash: '#/quote' },
  { label: 'FAQ', hash: '#/faq' },
  { label: 'Sign In', hash: '#/portal' },
];

const firebaseConfig = {
  apiKey: 'AIzaSyDfc1zKX7sB-1gJcYjFn-nhvxavXGOf7SI',
  authDomain: 'global-flex-logistics.firebaseapp.com',
  projectId: 'global-flex-logistics',
  storageBucket: 'global-flex-logistics.firebasestorage.app',
  messagingSenderId: '423511282761',
  appId: '1:423511282761:web:b773aa845486918752db98',
  measurementId: 'G-LB1K5C8GLE',
};
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

function normalizeEmail(value = '') {
  return String(value).trim().toLowerCase();
}

function formatTimestamp(val, fallback = '') {
  if (!val) return fallback;
  try {
    const date =
      typeof val?.toDate === 'function'
        ? val.toDate()
        : typeof val?.seconds === 'number'
        ? new Date(val.seconds * 1000)
        : new Date(val);
    if (Number.isNaN(date.getTime())) return String(val);
    return date.toLocaleString();
  } catch {
    return String(val);
  }
}

function mapStageIndexFromStatus(status = '') {
  const normalized = status.toLowerCase();
  if (normalized.includes('delivered')) return 7;
  if (normalized.includes('out for delivery')) return 6;
  if (normalized.includes('import') || normalized.includes('destination')) return 5;
  if (normalized.includes('transit') || normalized.includes('facility')) return 4;
  if (normalized.includes('customs')) return 3;
  if (normalized.includes('processing')) return 2;
  if (normalized.includes('received') || normalized.includes('picked')) return 1;
  return 0;
}

function getProgressIndex(status = '') {
  const s = status.toLowerCase();
  if (s.includes('deliver')) return 4;
  if (s.includes('custom') || s.includes('hold')) return 3;
  if (s.includes('way') || s.includes('transit')) return 2;
  if (s.includes('pick') || s.includes('courier')) return 1;
  return 0;
}

function formatPartyLocation(party = {}, fallback = {}) {
  const cityState = [party.city || fallback.city, party.state || fallback.state]
    .filter(Boolean)
    .join(', ');
  const countryZip = [
    party.country || fallback.country,
    party.postalCode || fallback.postalCode,
  ]
    .filter(Boolean)
    .join(' ');
  return [cityState, countryZip].filter(Boolean).join(' • ');
}

function safePdfText(val, fallback = '—') {
  if (val === null || val === undefined || val === '') return fallback;
  return String(val);
}

function downloadShipmentReceiptPdf({ shipment, history = [], siteSettings = {} }) {
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  const navy = [11, 31, 58];
  const amber = [245, 158, 11];
  const slate = [71, 85, 105];
  const border = [226, 232, 240];
  const lightBg = [248, 250, 252];

  const trackingId = safePdfText(shipment.trackingNumber || shipment.id, 'RECEIPT');
  const sender = shipment.parties?.sender || {};
  const receiver = shipment.parties?.receiver || {};
  const general = shipment.general || {};
  const pet = shipment.categoryDetails || {};

  const ensureSpace = (needed = 60) => {
    if (y + needed > pageHeight - 54) {
      pdf.addPage();
      y = 48;
    }
  };

  // Header banner
  pdf.setFillColor(...navy);
  pdf.rect(0, 0, pageWidth, 96, 'F');
  pdf.setFillColor(...amber);
  pdf.rect(0, 96, pageWidth, 5, 'F');

  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(17);
  pdf.text(
    safePdfText(siteSettings.brandName, 'Global Flex Logistics Agency'),
    margin,
    38
  );

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9.5);
  pdf.setTextColor(253, 230, 138);
  pdf.text('OFFICIAL SHIPMENT & PAYMENT RECEIPT', margin, 56);

  pdf.setTextColor(226, 232, 240);
  pdf.setFontSize(8.5);
  pdf.text(
    `${safePdfText(siteSettings.supportEmail)}  |  ${safePdfText(siteSettings.phone)}`,
    margin,
    76
  );

  // Tracking badge
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.5);
  pdf.setTextColor(253, 230, 138);
  pdf.text('TRACKING NUMBER', pageWidth - margin, 38, { align: 'right' });
  pdf.setFontSize(12.5);
  pdf.setTextColor(255, 255, 255);
  pdf.text(trackingId, pageWidth - margin, 56, { align: 'right' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(203, 213, 225);
  pdf.text(`Issued: ${formatTimestamp(new Date())}`, pageWidth - margin, 76, {
    align: 'right',
  });

  y = 122;

  const drawSectionTitle = (title) => {
    ensureSpace(32);
    pdf.setFillColor(...navy);
    pdf.rect(margin, y, 4, 16, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10.5);
    pdf.setTextColor(...navy);
    pdf.text(title.toUpperCase(), margin + 10, y + 12);
    y += 24;
  };

  const drawKeyValueGrid = (rows) => {
    const colGap = 14;
    const colW = (contentWidth - colGap) / 2;
    const rowH = 38;

    for (let i = 0; i < rows.length; i += 2) {
      ensureSpace(rowH + 8);
      const pair = [rows[i], rows[i + 1]].filter(Boolean);

      pair.forEach(([label, value], idx) => {
        const x = margin + idx * (colW + colGap);
        pdf.setFillColor(...lightBg);
        pdf.setDrawColor(...border);
        pdf.roundedRect(x, y, colW, rowH, 4, 4, 'FD');

        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(7.5);
        pdf.setTextColor(...slate);
        pdf.text(String(label).toUpperCase(), x + 10, y + 13);

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9.2);
        pdf.setTextColor(...navy);
        const lines = pdf.splitTextToSize(safePdfText(value), colW - 20);
        pdf.text(lines.slice(0, 2), x + 10, y + 27);
      });

      y += rowH + 8;
    }
  };

  drawKeyValueGrid([
    ['Tracking Status', safePdfText(shipment.status || shipment.stageLabel, 'Booking Confirmed')],
    ['Payment Status', safePdfText(shipment.paymentStatus, 'Paid')],
    ['Current Location', safePdfText(shipment.currentLocation || shipment.origin, '—')],
    ['Delivery Mode', safePdfText(shipment.mode || shipment.shippingMethod, 'Air Freight')],
    ['Origin', safePdfText(shipment.origin || shipment.originCity)],
    ['Destination', safePdfText(shipment.destination || shipment.destinationCity)],
  ]);

  // Sender & Receiver cards
  drawSectionTitle('Sender & Receiver Information');
  ensureSpace(128);
  const cardGap = 14;
  const cardW = (contentWidth - cardGap) / 2;
  const cardH = 120;

  const senderLines = [
    safePdfText(sender.name || shipment.senderName || shipment.senderDisplayName),
    sender.company || shipment.senderCompany
      ? `Company: ${sender.company || shipment.senderCompany}`
      : null,
    sender.email || shipment.senderEmail
      ? `Email: ${sender.email || shipment.senderEmail}`
      : null,
    sender.phone || shipment.senderPhone
      ? `Phone: ${sender.phone || shipment.senderPhone}`
      : null,
    sender.address || shipment.pickupAddress || shipment.senderAddress
      ? `Address: ${sender.address || shipment.pickupAddress || shipment.senderAddress}`
      : null,
    formatPartyLocation(sender, {
      city: shipment.senderCity,
      state: shipment.senderState,
      country: shipment.senderCountry,
      postalCode: shipment.senderPostalCode,
    }) || null,
  ].filter(Boolean);

  const receiverLines = [
    safePdfText(receiver.name || shipment.receiverName || shipment.receiverDisplayName),
    receiver.company || shipment.receiverCompany
      ? `Company: ${receiver.company || shipment.receiverCompany}`
      : null,
    receiver.email || shipment.receiverEmail
      ? `Email: ${receiver.email || shipment.receiverEmail}`
      : null,
    receiver.phone || shipment.receiverPhone
      ? `Phone: ${receiver.phone || shipment.receiverPhone}`
      : null,
    receiver.address || shipment.deliveryAddress || shipment.receiverAddress
      ? `Address: ${receiver.address || shipment.deliveryAddress || shipment.receiverAddress}`
      : null,
    formatPartyLocation(receiver, {
      city: shipment.receiverCity,
      state: shipment.receiverState,
      country: shipment.receiverCountry,
      postalCode: shipment.receiverPostalCode,
    }) || null,
  ].filter(Boolean);

  [
    { title: 'SENDER', lines: senderLines, x: margin },
    { title: 'RECEIVER', lines: receiverLines, x: margin + cardW + cardGap },
  ].forEach((card) => {
    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(...border);
    pdf.roundedRect(card.x, y, cardW, cardH, 5, 5, 'FD');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.setTextColor(...amber);
    pdf.text(card.title, card.x + 12, y + 18);

    let ly = y + 33;
    card.lines.forEach((line, idx) => {
      pdf.setFont('helvetica', idx === 0 ? 'bold' : 'normal');
      pdf.setFontSize(8.6);
      pdf.setTextColor(...(idx === 0 ? navy : slate));
      const wrapped = pdf.splitTextToSize(line, cardW - 24);
      pdf.text(wrapped.slice(0, 2), card.x + 12, ly);
      ly += wrapped.length > 1 ? 22 : 13;
    });
  });
  y += cardH + 18;

  // Parcel & Billing
  drawSectionTitle('Parcel & Billing Details');
  drawKeyValueGrid([
    ['Weight', safePdfText(shipment.cargo?.weight || shipment.weight, 'N/A')],
    ['Category', safePdfText(shipment.category, 'General Freight')],
    ['Pickup Date', safePdfText(general.pickupDate || shipment.pickupDate)],
    ['Shipped Date', safePdfText(general.shippedDate || shipment.shippedDate)],
    [
      'Expected Delivery',
      safePdfText(
        general.expectedDelivery ||
          shipment.expectedDelivery ||
          shipment.estimatedDeliveryDate
      ),
    ],
    ['Total Cost', safePdfText(shipment.totalCost, '—')],
    ['Amount Paid', safePdfText(shipment.amountPaid, '—')],
    ['Notes', safePdfText(general.statusNote || shipment.statusNote)],
  ]);

  // Pet / Animal info (if present)
  const petEntries = [
    ['Pet Name', pet.petName],
    ['Species', pet.species],
    ['Breed', pet.breed],
    ['Gender', pet.gender],
    ['Age / DOB', pet.ageOrDob],
    ['Color', pet.color],
    ['Microchip #', pet.microchip],
    ['Crate Info', pet.crateInfo],
    ['Emergency Contact', pet.emergencyContact],
    ['Permits', pet.permits],
    ['Feeding & Care Notes', pet.feedingNotes],
  ].filter(([, v]) => Boolean(v));

  if (petEntries.length > 0) {
    drawSectionTitle('Pet / Animal Information');
    drawKeyValueGrid(petEntries);
  }

  // History
  if (history.length > 0) {
    drawSectionTitle('Shipment History');
    history.forEach((h) => {
      ensureSpace(44);
      pdf.setFillColor(...lightBg);
      pdf.setDrawColor(...border);
      pdf.roundedRect(margin, y, contentWidth, 36, 4, 4, 'FD');

      const ts = formatTimestamp(h.timestamp);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(...navy);
      pdf.text(
        `${safePdfText(h.status)} — ${safePdfText(h.location)}`,
        margin + 10,
        y + 14
      );

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(...slate);
      pdf.text(ts, pageWidth - margin - 10, y + 14, { align: 'right' });

      if (h.note) {
        pdf.text(
          pdf.splitTextToSize(String(h.note), contentWidth - 20)[0],
          margin + 10,
          y + 27
        );
      }
      y += 42;
    });
  }

  // Footer across pages
  const totalPages = pdf.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    pdf.setPage(p);
    pdf.setDrawColor(...border);
    pdf.line(margin, pageHeight - 36, pageWidth - margin, pageHeight - 36);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(...slate);
    pdf.text(
      safePdfText(
        siteSettings.policyNote,
        'All international cargo is subject to customs inspection.'
      ),
      margin,
      pageHeight - 22
    );
    pdf.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 22, {
      align: 'right',
    });
  }

  pdf.save(`${trackingId}-receipt.pdf`);
}

function ScrollReveal({ children, className = '', delay = 0, direction = 'up' }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform =
    direction === 'left'
      ? '-translate-x-8'
      : direction === 'right'
      ? 'translate-x-8'
      : 'translate-y-8';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible
          ? 'opacity-100 translate-x-0 translate-y-0'
          : `opacity-0 ${hiddenTransform}`
      } ${className}`}
    >
      {children}
    </div>
  );
}

function SectionHeading({ title, subtitle }) {
  return (
    <div className="text-center max-w-2xl mx-auto space-y-3">
      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-wide uppercase text-[#0b1f3a]">
        {title}
      </h2>
      <div className="w-16 h-1 bg-amber-400 mx-auto rounded-full" />
      {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
    </div>
  );
}

function ShipmentLiveMap({ shipment }) {
  const lat = parseFloat(shipment?.lat);
  const lng = parseFloat(shipment?.lng);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;

  const delta = 0.08;
  const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
    bbox
  )}&layer=mapnik&marker=${lat},${lng}`;

  return (
    <div className="space-y-2 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#0b1f3a]">
          <MapPin className="w-4 h-4 text-amber-500" />
          Live Location: {shipment.currentLocation || `${lat.toFixed(4)}, ${lng.toFixed(4)}`}
        </span>
        <a
          href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=12/${lat}/${lng}`}
          target="_blank"
          rel="noreferrer"
          className="text-amber-700 underline font-medium"
        >
          Open larger map
        </a>
      </div>
      <div className="w-full h-64 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
        <iframe
          title={`Live map for ${shipment.trackingNumber || 'shipment'}`}
          src={src}
          className="w-full h-full border-0"
          loading="lazy"
        />
      </div>
    </div>
  );
}

function ShipmentRouteCard({ shipment }) {
  const oLat = parseFloat(
    shipment?.originLat ?? shipment?.general?.originLat ?? shipment?.lat
  );
  const oLng = parseFloat(
    shipment?.originLng ?? shipment?.general?.originLng ?? shipment?.lng
  );
  const dLat = parseFloat(
    shipment?.destinationLat ?? shipment?.general?.destinationLat
  );
  const dLng = parseFloat(
    shipment?.destinationLng ?? shipment?.general?.destinationLng
  );

  const hasOrigin = !Number.isNaN(oLat) && !Number.isNaN(oLng);
  const hasDest = !Number.isNaN(dLat) && !Number.isNaN(dLng);

  if (!hasOrigin && !hasDest) return null;

  const lat1 = hasOrigin ? oLat : dLat;
  const lng1 = hasOrigin ? oLng : dLng;
  const lat2 = hasDest ? dLat : oLat;
  const lng2 = hasDest ? dLng : oLng;

  const minLat = Math.min(lat1, lat2) - 4;
  const maxLat = Math.max(lat1, lat2) + 4;
  const minLng = Math.min(lng1, lng2) - 6;
  const maxLng = Math.max(lng1, lng2) + 6;

  const bbox = `${minLng},${minLat},${maxLng},${maxLat}`;
  const osmSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
    bbox
  )}&layer=mapnik`;

  const toPct = (lat, lng) => ({
    x: Math.min(94, Math.max(6, ((lng - minLng) / (maxLng - minLng || 1)) * 100)),
    y: Math.min(92, Math.max(8, (1 - (lat - minLat) / (maxLat - minLat || 1)) * 100)),
  });

  const p1 = toPct(lat1, lng1);
  const p2 = toPct(lat2, lng2);

  return (
    <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <MapPin className="w-5 h-5 text-[#0b1f3a]" />
          <h3 className="font-bold text-lg text-[#0b1f3a]">Complete Shipment Route</h3>
        </div>
        <span className="text-xs text-slate-500">(Fixed Map View)</span>
      </div>

      <div className="relative w-full h-72 bg-slate-100">
        <iframe
          title="Shipment route map"
          src={osmSrc}
          className="w-full h-full border-0 pointer-events-none"
          loading="lazy"
        />
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full"
        >
          {hasOrigin && hasDest && (
            <line
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke="#f59e0b"
              strokeWidth="1.2"
            />
          )}
          {hasOrigin && (
            <circle
              cx={p1.x}
              cy={p1.y}
              r="2.6"
              fill="#f59e0b"
              stroke="#ffffff"
              strokeWidth="0.9"
            />
          )}
          {hasDest && (
            <circle
              cx={p2.x}
              cy={p2.y}
              r="2.6"
              fill="#16a34a"
              stroke="#ffffff"
              strokeWidth="0.9"
            />
          )}
        </svg>

        <a
          href={`https://www.google.com/maps/dir/?api=1&origin=${lat1},${lng1}&destination=${lat2},${lng2}`}
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-3 right-3 px-3.5 py-2 rounded-lg bg-white text-[#0b1f3a] text-xs font-semibold shadow border hover:bg-slate-50 print:hidden"
        >
          Open in Google Maps
        </a>
      </div>
    </div>
  );
}

function ShipmentTrackerView({ shipment, siteSettings }) {
  const [history, setHistory] = useState([]);
  const trackingDocId = normalizeTrackingId(shipment?.trackingNumber || shipment?.id);

  useEffect(() => {
    if (!trackingDocId) return;
    const unsub = onSnapshot(
      collection(db, 'shipments', trackingDocId, 'updates'),
      (snap) => {
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) =>
            String(b.timestamp || '').localeCompare(String(a.timestamp || ''))
          );
        setHistory(rows);
      },
      () => {}
    );
    return () => unsub();
  }, [trackingDocId]);

  const activeIdx = getProgressIndex(shipment.status || shipment.stageLabel || '');
  const payment = shipment.paymentStatus || 'Paid';
  const weight = shipment.cargo?.weight || shipment.weight || 'N/A';
  const mode = shipment.mode || shipment.shippingMethod || 'Air Freight';
  const status = shipment.status || PROGRESS_STEPS[activeIdx].label;
  const location = shipment.currentLocation || shipment.origin || '—';

  const sender = shipment.parties?.sender || {};
  const receiver = shipment.parties?.receiver || {};
  const general = shipment.general || {};
  const pet = shipment.categoryDetails || {};

  const senderLocation = formatPartyLocation(sender, {
    city: shipment.senderCity,
    state: shipment.senderState,
    country: shipment.senderCountry,
    postalCode: shipment.senderPostalCode,
  });

  const receiverLocation = formatPartyLocation(receiver, {
    city: shipment.receiverCity,
    state: shipment.receiverState,
    country: shipment.receiverCountry,
    postalCode: shipment.receiverPostalCode,
  });

  const petRows = [
    ['Pet Name', pet.petName],
    ['Species', pet.species],
    ['Breed', pet.breed],
    ['Gender', pet.gender],
    ['Age / DOB', pet.ageOrDob],
    ['Color', pet.color],
    ['Microchip #', pet.microchip],
    ['Crate Info', pet.crateInfo],
    ['Emergency Contact', pet.emergencyContact],
    ['Permits', pet.permits],
    ['Feeding & Care Notes', pet.feedingNotes],
  ].filter(([, val]) => Boolean(val));

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      {/* Sender Information */}
      <div className="bg-white rounded-2xl border p-5 shadow-sm space-y-2.5">
        <div className="flex items-center gap-2 text-[#0b1f3a] font-bold text-lg">
          <User className="w-5 h-5 text-amber-500" />
          Sender Information
        </div>
        <div className="text-sm text-slate-700 space-y-1.5 pl-1">
          <div className="font-semibold text-[#0b1f3a]">
            {sender.name ||
              shipment.senderName ||
              shipment.senderDisplayName ||
              '—'}
          </div>
          {(sender.company || shipment.senderCompany) && (
            <div className="text-xs font-medium text-slate-500">
              Company: {sender.company || shipment.senderCompany}
            </div>
          )}
          {(sender.email || shipment.senderEmail) && (
            <div className="flex items-center gap-2 text-slate-600">
              <Mail className="w-4 h-4 text-slate-400" />
              <span>{sender.email || shipment.senderEmail}</span>
            </div>
          )}
          {(sender.phone || shipment.senderPhone) && (
            <div className="flex items-center gap-2 text-slate-600">
              <Phone className="w-4 h-4 text-slate-400" />
              <span>{sender.phone || shipment.senderPhone}</span>
            </div>
          )}
          {(sender.address || shipment.pickupAddress || shipment.senderAddress) && (
            <div className="flex items-start gap-2 text-slate-600">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>
                {sender.address || shipment.pickupAddress || shipment.senderAddress}
              </span>
            </div>
          )}
          {senderLocation && (
            <div className="text-xs text-slate-500 pl-6">{senderLocation}</div>
          )}
          <div className="flex items-center gap-2 text-slate-600">
            <Warehouse className="w-4 h-4 text-slate-400" />
            <span>Origin: {shipment.origin || shipment.originCity || '—'}</span>
          </div>
        </div>
      </div>

      {/* Receiver Information */}
      <div className="bg-white rounded-2xl border p-5 shadow-sm space-y-2.5">
        <div className="flex items-center gap-2 text-[#0b1f3a] font-bold text-lg">
          <User className="w-5 h-5 text-amber-500" />
          Receiver Information
        </div>
        <div className="text-sm text-slate-700 space-y-1.5 pl-1">
          <div className="font-semibold text-[#0b1f3a]">
            {receiver.name ||
              shipment.receiverName ||
              shipment.receiverDisplayName ||
              '—'}
          </div>
          {(receiver.company || shipment.receiverCompany) && (
            <div className="text-xs font-medium text-slate-500">
              Company: {receiver.company || shipment.receiverCompany}
            </div>
          )}
          {(receiver.address ||
            shipment.deliveryAddress ||
            shipment.receiverAddress) && (
            <div className="flex items-start gap-2 text-slate-600">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>
                {receiver.address ||
                  shipment.deliveryAddress ||
                  shipment.receiverAddress}
              </span>
            </div>
          )}
          {receiverLocation && (
            <div className="text-xs text-slate-500 pl-6">{receiverLocation}</div>
          )}
          {(receiver.phone || shipment.receiverPhone) && (
            <div className="flex items-center gap-2 text-slate-600">
              <Phone className="w-4 h-4 text-slate-400" />
              <span>{receiver.phone || shipment.receiverPhone}</span>
            </div>
          )}
          {(receiver.email || shipment.receiverEmail) && (
            <div className="flex items-center gap-2 text-slate-600">
              <Mail className="w-4 h-4 text-slate-400" />
              <span>{receiver.email || shipment.receiverEmail}</span>
            </div>
          )}
        </div>
      </div>

      {/* Pet / Animal Information */}
      {petRows.length > 0 && (
        <div className="bg-white rounded-2xl border p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-[#0b1f3a] font-bold text-lg">
            <ShieldCheck className="w-5 h-5 text-amber-500" />
            Pet / Animal Information
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
            {petRows.map(([label, val]) => (
              <div
                key={label}
                className="bg-slate-50 rounded-xl p-3 border border-slate-100"
              >
                <div className="text-xs font-semibold text-slate-500">{label}</div>
                <div className="font-medium text-[#0b1f3a] mt-0.5">{val}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Shipment Details */}
      <div className="bg-white rounded-2xl border p-5 shadow-sm space-y-2">
        <div className="flex items-center gap-2 text-[#0b1f3a] font-bold text-lg">
          <Package className="w-5 h-5 text-amber-500" />
          Shipment Details
        </div>
        <div className="text-sm text-slate-700 space-y-1.5">
          <div>
            <span className="text-slate-500">Weight:</span> <strong>{weight}</strong>
          </div>
          <div>
            <span className="text-slate-500">Type:</span> <strong>{mode}</strong>
          </div>
          <div>
            <span className="text-slate-500">Shipped:</span>{' '}
            <strong>{general.shippedDate || shipment.shippedDate || '—'}</strong>
          </div>
        </div>
      </div>

      {/* Status Information */}
      <div className="bg-white rounded-2xl border p-5 shadow-sm space-y-2">
        <div className="flex items-center gap-2 text-[#0b1f3a] font-bold text-lg">
          <Bell className="w-5 h-5 text-amber-500" />
          Status Information
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-500">Status:</span>
          <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-semibold text-xs">
            {status}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-700">
          <MapPin className="w-4 h-4 text-slate-400" />
          <span className="text-slate-500">Location:</span>
          <strong>{location}</strong>
        </div>
      </div>

      {/* Shipment Progress */}
      <div className="bg-white rounded-2xl border p-5 shadow-sm space-y-4">
        <h3 className="font-bold text-lg text-[#0b1f3a]">Shipment Progress</h3>
        <div className="space-y-4">
          {PROGRESS_STEPS.map((step, idx) => {
            const Icon = step.icon;
            const reached = idx <= activeIdx;
            const dateLabel =
              idx === 0
                ? general.pickupDate || shipment.pickupDate || ''
                : idx === 1
                ? general.shippedDate || shipment.shippedDate || ''
                : '';
            return (
              <div key={step.key} className="flex items-start gap-4">
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                    reached
                      ? 'bg-[#0b1f3a] text-amber-400'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="pt-1">
                  <div
                    className={`font-semibold ${
                      reached ? 'text-[#0b1f3a]' : 'text-slate-400'
                    }`}
                  >
                    {step.label}
                  </div>
                  {dateLabel && (
                    <div className="text-xs text-slate-500 mt-0.5">{dateLabel}</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Shipment History */}
      <div className="bg-white rounded-2xl border p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-[#0b1f3a] font-bold text-lg">
          <Clock className="w-5 h-5 text-amber-500" />
          Shipment History
        </div>
        {history.length === 0 ? (
          <div className="border-l-2 border-slate-200 pl-4 space-y-1">
            <div className="text-xs text-slate-500">
              {general.shippedDate || shipment.shippedDate || 'Latest Update'}
            </div>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
              {status}
            </span>
            <div className="font-bold text-[#0b1f3a] text-sm">{location}</div>
            <p className="text-sm text-slate-600">
              {general.statusNote ||
                'Your shipment has been confirmed and is being processed.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4 border-l-2 border-slate-200 ml-2 pl-4">
            {history.map((h) => (
              <div key={h.id} className="space-y-1">
                <div className="text-xs text-slate-500">
                  {formatTimestamp(h.timestamp)}
                </div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                  {h.status}
                </span>
                <div className="font-bold text-[#0b1f3a] text-sm">{h.location}</div>
                {h.note && <p className="text-sm text-slate-600">{h.note}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Complete Shipment Route */}
      <ShipmentRouteCard shipment={shipment} />

      {/* Parcel Information */}
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#0b1f3a] font-bold text-lg">
            <Package className="w-5 h-5 text-amber-500" />
            Parcel Information
          </div>
          <span className="text-xs font-mono text-slate-500">
            {shipment.trackingNumber || shipment.id}
          </span>
        </div>

        <div className="p-5 space-y-3">
          {[
            {
              label: 'Payment Status',
              value: payment,
              valueClass:
                payment.toLowerCase() === 'paid'
                  ? 'text-emerald-600 font-bold'
                  : 'text-amber-700 font-bold',
            },
            { label: 'Weight', value: weight },
            {
              label: 'Pickup Date',
              value: general.pickupDate || shipment.pickupDate || '—',
            },
            {
              label: 'Expected Delivery',
              value:
                general.expectedDelivery ||
                shipment.expectedDelivery ||
                shipment.estimatedDeliveryDate ||
                '—',
            },
            { label: 'Delivery Mode', value: mode },
          ].map((row) => (
            <div
              key={row.label}
              className="bg-slate-50 rounded-xl p-4 border border-slate-100"
            >
              <div className="text-xs font-semibold text-slate-500">{row.label}</div>
              <div
                className={`text-base mt-1 ${
                  row.valueClass || 'text-[#0b1f3a] font-medium'
                }`}
              >
                {row.value}
              </div>
            </div>
          ))}

          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
            <div className="text-xs font-semibold text-slate-500">Tracking Status</div>
            <span className="inline-block mt-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
              {status}
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              downloadShipmentReceiptPdf({
                shipment,
                history,
                siteSettings,
              })
            }
            className="w-full mt-2 py-3 rounded-xl bg-[#0b1f3a] text-white font-bold inline-flex items-center justify-center gap-2 hover:bg-[#13325c] print:hidden"
          >
            <Download className="w-4 h-4" />
            Download PDF Receipt
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState(() => window.location.hash || '#/');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef(null);
  const focusTimerRef = useRef(null);
  const [scrollY, setScrollY] = useState(0);

  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const [siteSettings, setSiteSettings] = useState(INITIAL_SITE_SETTINGS);
  const [shipments, setShipments] = useState([]);
  const [myShipments, setMyShipments] = useState([]);
  const [myShipmentsError, setMyShipmentsError] = useState('');
  const [liveAlert, setLiveAlert] = useState('');
  const [quotes, setQuotes] = useState([]);

  const prevShipmentsRef = useRef(new Map());

  const [trackingCode, setTrackingCode] = useState('');
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  // Quote form state
  const [quoteForm, setQuoteForm] = useState({
    name: '',
    email: '',
    mode: 'Air Freight',
    origin: '',
    destination: '',
    notes: '',
  });
  const [quoteStatus, setQuoteStatus] = useState('');

  // Shared Auth form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Admin tabs & edit state
  const [adminTab, setAdminTab] = useState('shipments');
  const [editingShipment, setEditingShipment] = useState(null);
  const [savingShipment, setSavingShipment] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const isAdmin = useMemo(() => {
    if (!user?.email) return false;
    return ADMIN_EMAILS.includes(normalizeEmail(user.email));
  }, [user]);

  const currentPage = useMemo(() => {
    if (route.startsWith('#/admin')) return 'admin';
    if (route.startsWith('#/about')) return 'about';
    if (route.startsWith('#/portal')) return 'portal';
    if (route.startsWith('#/services')) return 'services';
    if (route.startsWith('#/process')) return 'process';
    if (route.startsWith('#/quote')) return 'quote';
    if (route.startsWith('#/faq')) return 'faq';
    return 'home';
  }, [route]);

  useEffect(() => {
    return () => {
      if (focusTimerRef.current) {
        clearTimeout(focusTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY || 0);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(window.location.hash || '#/');
      setMobileMenuOpen(false);
      setAccountMenuOpen(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        setAccountMenuOpen(false);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsubSettings = onSnapshot(
      doc(db, 'siteSettings', 'main'),
      (snap) => {
        if (snap.exists()) {
          setSiteSettings({ ...INITIAL_SITE_SETTINGS, ...snap.data() });
        }
      },
      () => {}
    );

    const unsubShipments = onSnapshot(
      collection(db, 'shipments'),
      (snap) => {
        setShipments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => {}
    );

    return () => {
      unsubSettings();
      unsubShipments();
    };
  }, []);

  useEffect(() => {
    prevShipmentsRef.current = new Map();
    setLiveAlert('');
    setMyShipmentsError('');

    if (!authReady || !user?.email) {
      setMyShipments([]);
      return;
    }

    const normalizedEmail = normalizeEmail(user.email);
    const q = query(
      collection(db, 'shipments'),
      where('customerEmail', '==', normalizedEmail)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        setMyShipmentsError('');
        setMyShipments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => {
        setMyShipmentsError(err?.message || 'Unable to load your shipments.');
      }
    );

    return () => unsub();
  }, [authReady, user]);

  useEffect(() => {
    const prevMap = prevShipmentsRef.current;
    const nextMap = new Map();

    for (const s of myShipments) {
      const key = s.id || s.trackingNumber;
      const signature = `${s.status || ''}|${s.currentLocation || ''}|${s.stageIndex ?? 0}`;
      nextMap.set(key, signature);

      if (prevMap.has(key) && prevMap.get(key) !== signature) {
        const statusLabel = s.status || SHIPMENT_STAGES[s.stageIndex ?? 0] || 'Updated';
        setLiveAlert(
          `Update for ${s.trackingNumber || key}: ${statusLabel}${
            s.currentLocation ? ` at ${s.currentLocation}` : ''
          }.`
        );
      }
    }

    prevShipmentsRef.current = nextMap;
  }, [myShipments]);

  useEffect(() => {
    if (!isAdmin) {
      setQuotes([]);
      return;
    }
    const unsubQuotes = onSnapshot(
      collection(db, 'quoteRequests'),
      (snap) => {
        setQuotes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => {}
    );
    return () => unsubQuotes();
  }, [isAdmin]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTestimonialIdx((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const navigate = useCallback((hash) => {
    window.location.hash = hash;
    setRoute(hash);
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
    setAuthError('');
    setAuthNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSignOut = async () => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    await signOut(auth);
    navigate('#/');
  };

  const scrollToTracker = useCallback(() => {
    if (focusTimerRef.current) {
      clearTimeout(focusTimerRef.current);
    }
    const delay = currentPage !== 'home' ? 250 : 350;
    if (currentPage !== 'home') {
      navigate('#/');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    focusTimerRef.current = setTimeout(() => {
      document.getElementById('tracking-input')?.focus();
    }, delay);
  }, [currentPage, navigate]);

  const handleTrackSearch = async (e) => {
    e.preventDefault();
    const cleaned = normalizeTrackingId(trackingCode);
    if (!cleaned) return;
    const found = shipments.find(
      (s) => (s.trackingNumber || s.id).toUpperCase() === cleaned
    );
    if (!found) {
      setSelectedShipment({ notFound: true, trackingNumber: cleaned });
      document.getElementById('tracking-result')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    let merged = { ...found };
    try {
      const privSnap = await getDoc(doc(db, 'shipmentsPrivate', cleaned));
      if (privSnap.exists()) {
        const priv = privSnap.data();
        merged = {
          ...found,
          ...priv,
          general: { ...(found.general || {}), ...(priv.general || {}) },
          parties: {
            sender: {
              ...(found.parties?.sender || {}),
              ...(priv.parties?.sender || {}),
            },
            receiver: {
              ...(found.parties?.receiver || {}),
              ...(priv.parties?.receiver || {}),
            },
          },
          cargo: { ...(found.cargo || {}), ...(priv.cargo || {}) },
          categoryDetails: {
            ...(found.categoryDetails || {}),
            ...(priv.categoryDetails || {}),
          },
        };
      }
    } catch (err) {
      console.warn('Private shipment read skipped:', err?.code || err?.message);
    }

    setSelectedShipment(merged);
    document.getElementById('tracking-result')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleQuoteSubmit = async (e) => {
    e.preventDefault();
    setQuoteStatus('');
    try {
      await addDoc(collection(db, 'quoteRequests'), {
        ...quoteForm,
        email: normalizeEmail(quoteForm.email),
        createdAt: serverTimestamp(),
      });
      setQuoteStatus('Quote request received. Our dispatch team will follow up shortly.');
      setQuoteForm({
        name: '',
        email: '',
        mode: 'Air Freight',
        origin: '',
        destination: '',
        notes: '',
      });
    } catch {
      setQuoteStatus(
        'Could not save online yet—please email ' + siteSettings.supportEmail + ' directly.'
      );
    }
  };

  const handleClientAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    const normalizedEmail = normalizeEmail(email);
    setSubmitting(true);
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, normalizedEmail, password);
        setAuthNotice('Account created! Your shipments will appear below.');
      } else {
        await signInWithEmailAndPassword(auth, normalizedEmail, password);
      }
      setPassword('');
    } catch (err) {
      setAuthError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    const normalizedEmail = normalizeEmail(email);

    if (!ADMIN_EMAILS.includes(normalizedEmail)) {
      setAuthError('This email is not authorized for the Admin Portal.');
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, normalizedEmail, password);
      setPassword('');
    } catch (err) {
      setAuthError(err.message || 'Sign-in failed. Check your Firebase credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (fallbackEmail = '') => {
    setAuthError('');
    setAuthNotice('');
    const targetEmail = normalizeEmail(email || fallbackEmail);
    if (!targetEmail) {
      setAuthError('Enter your email address first.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, targetEmail);
      setAuthNotice(`Password reset link sent to ${targetEmail}.`);
    } catch (err) {
      setAuthError(err.message || 'Could not send password reset email.');
    }
  };

  const handleStartEditShipment = async (publicShipment) => {
    const trackingId = normalizeTrackingId(
      publicShipment.trackingNumber || publicShipment.id
    );
    let merged = { ...publicShipment, trackingNumber: trackingId };
    setSaveMessage('');

    if (isAdmin && trackingId) {
      try {
        const privSnap = await getDoc(doc(db, 'shipmentsPrivate', trackingId));
        if (privSnap.exists()) {
          const priv = privSnap.data();
          const general = priv.general || {};
          const parties = priv.parties || {};
          const addresses = priv.addresses || {};
          const financials = priv.financials || {};
          const notes = priv.notes || {};
          const sender = parties.sender || {};
          const receiver = parties.receiver || {};

          merged = {
            ...merged,
            ...priv,
            ...general,
            trackingNumber: trackingId,
            customerEmail: normalizeEmail(
              priv.customerEmail ?? general.customerEmail ?? merged.customerEmail ?? ''
            ),
            senderName: priv.senderName ?? sender.name ?? merged.senderName ?? '',
            senderCompany: priv.senderCompany ?? sender.company ?? merged.senderCompany ?? '',
            senderEmail: priv.senderEmail ?? sender.email ?? merged.senderEmail ?? '',
            senderPhone: priv.senderPhone ?? sender.phone ?? merged.senderPhone ?? '',
            senderCountry: priv.senderCountry ?? sender.country ?? merged.senderCountry ?? '',
            senderState: priv.senderState ?? sender.state ?? merged.senderState ?? '',
            senderCity: priv.senderCity ?? sender.city ?? merged.senderCity ?? '',
            senderPostalCode:
              priv.senderPostalCode ?? sender.postalCode ?? merged.senderPostalCode ?? '',
            receiverName:
              priv.receiverName ?? receiver.name ?? merged.receiverName ?? '',
            receiverCompany:
              priv.receiverCompany ?? receiver.company ?? merged.receiverCompany ?? '',
            receiverEmail:
              priv.receiverEmail ?? receiver.email ?? merged.receiverEmail ?? '',
            receiverPhone:
              priv.receiverPhone ?? receiver.phone ?? merged.receiverPhone ?? '',
            receiverCountry:
              priv.receiverCountry ?? receiver.country ?? merged.receiverCountry ?? '',
            receiverState:
              priv.receiverState ?? receiver.state ?? merged.receiverState ?? '',
            receiverCity:
              priv.receiverCity ?? receiver.city ?? merged.receiverCity ?? '',
            receiverPostalCode:
              priv.receiverPostalCode ?? receiver.postalCode ?? merged.receiverPostalCode ?? '',
            pickupAddress:
              priv.pickupAddress ?? addresses.pickup ?? sender.address ?? merged.pickupAddress ?? '',
            deliveryAddress:
              priv.deliveryAddress ??
              addresses.delivery ??
              receiver.address ??
              merged.deliveryAddress ??
              '',
            shippedDate: general.shippedDate ?? merged.shippedDate ?? '',
            pickupDate: general.pickupDate ?? merged.pickupDate ?? '',
            estimatedDeliveryDate:
              general.expectedDelivery ?? merged.estimatedDeliveryDate ?? '',
            statusNote: general.statusNote ?? merged.statusNote ?? '',
            originLat: general.originLat ?? merged.originLat ?? '',
            originLng: general.originLng ?? merged.originLng ?? '',
            destinationLat: general.destinationLat ?? merged.destinationLat ?? '',
            destinationLng: general.destinationLng ?? merged.destinationLng ?? '',
            cargo: {
              ...(merged.cargo || {}),
              ...(general.cargo || {}),
              ...(priv.cargo || {}),
            },
            categoryDetails: {
              ...(merged.categoryDetails || {}),
              ...(general.categoryDetails || {}),
              ...(priv.categoryDetails || {}),
            },
            transport: {
              ...(merged.transport || {}),
              ...(general.transport || {}),
              ...(priv.transport || {}),
            },
            totalCost: priv.totalCost ?? financials.totalCost ?? merged.totalCost ?? '',
            amountPaid: priv.amountPaid ?? financials.amountPaid ?? merged.amountPaid ?? '',
            paymentStatus:
              priv.paymentStatus ?? financials.paymentStatus ?? merged.paymentStatus ?? 'Unpaid',
            internalNotes: priv.internalNotes ?? notes.internal ?? merged.internalNotes ?? '',
          };
        }
      } catch (err) {
        setSaveMessage(
          `Loaded public record, but could not read private details: ${err?.message || 'permission denied'}`
        );
      }
    }

    setEditingShipment(merged);
  };

  const handleSaveShipment = async (formData, previousShipment = null) => {
    const trackingId = normalizeTrackingId(formData.trackingNumber);
    if (!trackingId) return;

    setSavingShipment(true);
    setSaveMessage('');

    try {
      const normalizedCustomerEmail = normalizeEmail(formData.customerEmail);
      const baseInput = {
        ...formData,
        trackingNumber: trackingId,
        customerEmail: normalizedCustomerEmail,
      };
      const publicPayload = buildPublicShipmentPayload(baseInput);
      const privatePayload = buildPrivateShipmentPayload(baseInput);

      const stageIndex = mapStageIndexFromStatus(publicPayload.status);
      const originLabel =
        [publicPayload.originCity, publicPayload.originCountry].filter(Boolean).join(', ') ||
        previousShipment?.origin ||
        '';
      const destinationLabel =
        [publicPayload.destinationCity, publicPayload.destinationCountry]
          .filter(Boolean)
          .join(', ') ||
        previousShipment?.destination ||
        '';

      const mergedGeneral = {
        ...(privatePayload?.general || {}),
        ...(formData.general || {}),
        shippedDate: formData.shippedDate || '',
        pickupDate: formData.pickupDate || '',
        expectedDelivery:
          formData.estimatedDeliveryDate || formData.expectedDelivery || '',
        statusNote: formData.statusNote || '',
        originLat: formData.originLat || '',
        originLng: formData.originLng || '',
        destinationLat: formData.destinationLat || '',
        destinationLng: formData.destinationLng || '',
        lat: formData.lat || formData.originLat || '',
        lng: formData.lng || formData.originLng || '',
      };

      const mergedParties = {
        sender: {
          ...(privatePayload?.parties?.sender || {}),
          name: formData.senderName || '',
          company: formData.senderCompany || '',
          email: formData.senderEmail || '',
          phone: formData.senderPhone || '',
          country: formData.senderCountry || '',
          state: formData.senderState || '',
          city: formData.senderCity || '',
          postalCode: formData.senderPostalCode || '',
          address: formData.senderAddress || formData.pickupAddress || '',
        },
        receiver: {
          ...(privatePayload?.parties?.receiver || {}),
          name: formData.receiverName || '',
          company: formData.receiverCompany || '',
          email: formData.receiverEmail || '',
          phone: formData.receiverPhone || '',
          country: formData.receiverCountry || '',
          state: formData.receiverState || '',
          city: formData.receiverCity || '',
          postalCode: formData.receiverPostalCode || '',
          address: formData.receiverAddress || formData.deliveryAddress || '',
        },
      };

      const mergedCategoryDetails = {
        ...(publicPayload.categoryDetails || {}),
        ...(formData.categoryDetails || {}),
      };

      await setDoc(
        doc(db, 'shipments', trackingId),
        {
          ...publicPayload,
          customerEmail: normalizedCustomerEmail,
          origin: originLabel,
          destination: destinationLabel,
          mode: publicPayload.shippingMethod || publicPayload.category,
          stageIndex,
          stageLabel: SHIPMENT_STAGES[stageIndex] || publicPayload.status,
          parties: mergedParties,
          categoryDetails: mergedCategoryDetails,
          senderName: formData.senderName || '',
          senderCompany: formData.senderCompany || '',
          senderEmail: formData.senderEmail || '',
          senderPhone: formData.senderPhone || '',
          pickupAddress: formData.pickupAddress || formData.senderAddress || '',
          receiverName: formData.receiverName || '',
          receiverCompany: formData.receiverCompany || '',
          receiverEmail: formData.receiverEmail || '',
          receiverPhone: formData.receiverPhone || '',
          deliveryAddress: formData.deliveryAddress || formData.receiverAddress || '',
          lat: mergedGeneral.lat,
          lng: mergedGeneral.lng,
          originLat: mergedGeneral.originLat,
          originLng: mergedGeneral.originLng,
          destinationLat: mergedGeneral.destinationLat,
          destinationLng: mergedGeneral.destinationLng,
          shippedDate: mergedGeneral.shippedDate,
          pickupDate: mergedGeneral.pickupDate,
          expectedDelivery: mergedGeneral.expectedDelivery,
          statusNote: mergedGeneral.statusNote,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      await setDoc(
        doc(db, 'shipmentsPrivate', trackingId),
        {
          ...privatePayload,
          general: mergedGeneral,
          parties: mergedParties,
          cargo: {
            ...(privatePayload?.cargo || {}),
            ...(formData.cargo || {}),
          },
          trackingNumber: trackingId,
          customerEmail: normalizedCustomerEmail,
          senderName: formData.senderName || '',
          senderCompany: formData.senderCompany || '',
          senderEmail: formData.senderEmail || '',
          senderPhone: formData.senderPhone || '',
          senderCountry: formData.senderCountry || '',
          senderState: formData.senderState || '',
          senderCity: formData.senderCity || '',
          senderPostalCode: formData.senderPostalCode || '',
          receiverName: formData.receiverName || '',
          receiverCompany: formData.receiverCompany || '',
          receiverEmail: formData.receiverEmail || '',
          receiverPhone: formData.receiverPhone || '',
          receiverCountry: formData.receiverCountry || '',
          receiverState: formData.receiverState || '',
          receiverCity: formData.receiverCity || '',
          receiverPostalCode: formData.receiverPostalCode || '',
          pickupAddress: formData.pickupAddress || '',
          deliveryAddress: formData.deliveryAddress || '',
          categoryDetails: mergedCategoryDetails,
          totalCost: formData.totalCost ?? '',
          amountPaid: formData.amountPaid ?? '',
          paymentStatus: formData.paymentStatus || 'Unpaid',
          internalNotes: formData.internalNotes || '',
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      const statusChanged =
        !previousShipment || previousShipment.status !== publicPayload.status;
      const locationChanged =
        !previousShipment ||
        previousShipment.currentLocation !== publicPayload.currentLocation;
      const noteChanged =
        (formData.statusNote || '') !== (previousShipment?.statusNote || '');

      if (statusChanged || locationChanged || noteChanged) {
        const matched = TRACKING_STATUSES.find(
          (s) => s.label === publicPayload.status
        );
        await addDoc(collection(db, 'shipments', trackingId, 'updates'), {
          status: publicPayload.status,
          location: publicPayload.currentLocation,
          note: formData.statusNote || matched?.note || '',
          timestamp: new Date().toISOString(),
          updatedBy: auth.currentUser?.email || 'admin',
        });
      }

      await addDoc(collection(db, 'auditLogs'), {
        trackingNumber: trackingId,
        action: previousShipment ? 'UPDATE_SHIPMENT' : 'CREATE_SHIPMENT',
        status: publicPayload.status,
        paymentStatus:
          formData.paymentStatus || privatePayload?.financials?.paymentStatus || 'Unpaid',
        actor: auth.currentUser?.email || 'admin',
        timestamp: new Date().toISOString(),
      });

      setEditingShipment(null);
      setSaveMessage(`Saved ${trackingId} to public, private, timeline, and audit logs.`);
    } catch (err) {
      setSaveMessage(err?.message || 'Failed to save shipment.');
    } finally {
      setSavingShipment(false);
    }
  };

  const handleDeleteShipment = async (id) => {
    const trackingId = normalizeTrackingId(id);
    await deleteDoc(doc(db, 'shipments', id));
    if (trackingId) {
      try {
        await deleteDoc(doc(db, 'shipmentsPrivate', trackingId));
      } catch {
        // Ignore if private doc does not exist
      }
    }
  };

  const handleDeleteQuote = async (id) => {
    await deleteDoc(doc(db, 'quoteRequests', id));
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    await setDoc(doc(db, 'siteSettings', 'main'), siteSettings, { merge: true });
    setAuthNotice('Site settings saved to Firestore.');
  };

  const activeTestimonial = TESTIMONIALS[testimonialIdx];
  const visibleNavItems = NAV_ITEMS.filter((item) => !(item.hash === '#/portal' && user));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col overflow-x-clip">
      {/* Top Bar */}
      <div className="bg-[#071528] text-slate-300 text-xs border-b border-white/10 print:hidden">
        <div className="max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              {siteSettings.phone}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-amber-400" />
              {siteSettings.supportEmail}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-amber-200">
            <Clock className="w-3.5 h-3.5" />
            {siteSettings.hours}
          </span>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-[#0b1f3a] text-white border-b-4 border-amber-400 shadow print:hidden">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between gap-4">
          <button onClick={() => navigate('#/')} className="flex items-center gap-3 text-left">
            <div className="w-11 h-11 rounded-xl bg-amber-400 text-[#0b1f3a] flex items-center justify-center shrink-0 shadow-sm">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <div className="font-bold tracking-wide text-base sm:text-lg leading-tight">
                {siteSettings.brandName}
              </div>
              <div className="text-xs text-amber-200">{siteSettings.tagline}</div>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-5 text-sm font-medium">
            {visibleNavItems.map((item) => (
              <button
                key={item.hash}
                onClick={() => navigate(item.hash)}
                className={`transition ${
                  item.hash === '#/portal'
                    ? 'px-3.5 py-2 rounded-lg bg-amber-400 text-[#0b1f3a] font-bold hover:bg-amber-300'
                    : route === item.hash || (item.hash === '#/' && currentPage === 'home')
                    ? 'text-amber-400 font-semibold'
                    : 'hover:text-amber-300'
                }`}
              >
                {item.label}
              </button>
            ))}

            {user && (
              <div className="relative" ref={accountMenuRef}>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((v) => !v)}
                  aria-expanded={accountMenuOpen}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-amber-400 text-[#0b1f3a] font-bold hover:bg-amber-300 transition"
                >
                  <User className="w-4 h-4" />
                  <span className="max-w-[150px] truncate">{user.email}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      accountMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white text-slate-900 shadow-xl border border-slate-200 py-1.5 z-50">
                    <div className="px-3.5 py-2 border-b border-slate-100">
                      <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                        Signed in as
                      </div>
                      <div className="text-xs font-semibold text-[#0b1f3a] truncate">
                        {user.email}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate('#/portal')}
                      className="w-full px-3.5 py-2 text-left text-sm hover:bg-slate-50 flex items-center gap-2"
                    >
                      <Package className="w-4 h-4 text-amber-600" />
                      My Shipments
                    </button>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => navigate('#/admin')}
                        className="w-full px-3.5 py-2 text-left text-sm hover:bg-slate-50 flex items-center gap-2"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#0b1f3a]" />
                        Admin Portal
                      </button>
                    )}

                    <div className="border-t border-slate-100 my-1" />

                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full px-3.5 py-2 text-left text-sm text-red-600 font-semibold hover:bg-red-50 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            )}
          </nav>

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg hover:bg-white/10"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-[#091930] border-t border-white/10 px-4 py-3 flex flex-col gap-2 text-sm">
            {visibleNavItems.map((item) => (
              <button
                key={item.hash}
                onClick={() => navigate(item.hash)}
                className={`py-2 text-left ${
                  item.hash === '#/portal'
                    ? 'mt-1 py-2.5 rounded-lg bg-amber-400 text-[#0b1f3a] font-bold text-center'
                    : route === item.hash || (item.hash === '#/' && currentPage === 'home')
                    ? 'text-amber-400 font-semibold'
                    : ''
                }`}
              >
                {item.label}
              </button>
            ))}

            {user && (
              <div className="mt-2 pt-3 border-t border-white/15 space-y-2">
                <div className="text-xs text-amber-200 truncate">Signed in: {user.email}</div>
                <button
                  type="button"
                  onClick={() => navigate('#/portal')}
                  className="w-full py-2 rounded-lg bg-white/10 text-white font-semibold text-left px-3"
                >
                  My Shipments
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => navigate('#/admin')}
                    className="w-full py-2 rounded-lg bg-white/10 text-white font-semibold text-left px-3"
                  >
                    Admin Portal
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full py-2.5 rounded-lg bg-red-600 text-white font-bold text-center"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Page Content */}
      <main className="flex-1">
        {currentPage === 'about' && (
          <div className="space-y-16 pb-16">
            {/* Hero Banner */}
            <section className="bg-[#0b1f3a] text-white py-16 px-4 border-b-4 border-amber-400">
              <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <ScrollReveal direction="up">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs font-semibold">
                      <ShieldCheck className="w-4 h-4" />
                      11 Years of Proven Freight Excellence (Est. 2015)
                    </div>
                  </ScrollReveal>
                  <ScrollReveal direction="up" delay={100}>
                    <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                      Built on <span className="text-amber-400">11 Years</span> of Borderless Logistics
                    </h1>
                  </ScrollReveal>
                  <ScrollReveal direction="up" delay={200}>
                    <p className="text-slate-200 text-base sm:text-lg max-w-2xl leading-relaxed">
                      Since 2015, <strong>{siteSettings.brandName}</strong> has helped businesses,
                      exporters, and private shippers move air, ocean, and land cargo with clarity,
                      accountability, and on-time execution.
                    </p>
                  </ScrollReveal>
                </div>

                <div className="lg:col-span-5">
                  <ScrollReveal direction="right" delay={150}>
                    <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/15">
                      <img
                        src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80"
                        alt="Global Flex Logistics Agency port and container operations"
                        className="w-full h-72 object-cover"
                      />
                    </div>
                  </ScrollReveal>
                </div>
              </div>
            </section>

            {/* Experience Metrics */}
            <section className="max-w-6xl mx-auto px-4">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { value: '11+', label: 'Years in Operation' },
                  { value: '8-Stage', label: 'Milestone Visibility' },
                  { value: 'Air • Sea • Land', label: 'Multi-Modal Coverage' },
                  { value: '24/7', label: 'Hub & Status Monitoring' },
                ].map((stat, idx) => (
                  <ScrollReveal key={stat.label} delay={idx * 70} direction="up">
                    <div className="bg-white rounded-2xl border p-6 text-center shadow-sm">
                      <div className="text-2xl sm:text-3xl font-extrabold text-[#0b1f3a]">
                        {stat.value}
                      </div>
                      <div className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
                        {stat.label}
                      </div>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </section>

            {/* Story & Mission */}
            <section className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
              <ScrollReveal direction="left">
                <div className="bg-white rounded-2xl border p-7 sm:p-8 shadow-sm space-y-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-600">
                    Our Story
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0b1f3a]">
                    Over a Decade of Solving Complex Routes
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    What started 11 years ago as a focused dispatch operation has grown into a
                    multi-modal logistics partner handling urgent air freight, consolidated and full
                    ocean containers, cross-border trucking, custom packaging, and bonded staging.
                  </p>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    International shipping rarely fails because of distance alone—it stalls when
                    paperwork, carrier handoffs, or status updates are disconnected. Our operational
                    model keeps documentation, customs coordination, and real-time tracking under one roof.
                  </p>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="right" delay={100}>
                <div className="bg-[#0b1f3a] text-white rounded-2xl p-7 sm:p-8 shadow-sm space-y-5">
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Why Shippers Stay With Us
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold">
                    Experience You Can Verify
                  </h2>
                  <ul className="space-y-3.5 text-sm text-slate-200">
                    {[
                      'Proactive customs & HS-code readiness to reduce avoidable port delays.',
                      'Transparent milestone tracking with live map coordinates and printable receipts.',
                      'Dedicated routing across FCL/LCL ocean, priority air, and FTL/LTL ground.',
                      'Direct client portal notifications whenever status or hub location changes.',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <Check className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>
            </section>

            {/* Core Values */}
            <section className="max-w-6xl mx-auto px-4 space-y-8">
              <ScrollReveal direction="up">
                <SectionHeading
                  title="Our Core Standards"
                  subtitle="The principles guiding every pickup, customs clearance, and final delivery."
                />
              </ScrollReveal>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    icon: Network,
                    title: 'Transparency & Communication',
                    desc: 'Clear timelines, honest transit expectations, and immediate alerts when milestones shift.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Cargo Integrity & Compliance',
                    desc: 'Structured inspection, protective packaging guidance, and regulatory documentation checks.',
                  },
                  {
                    icon: Globe,
                    title: 'Adaptable Global Execution',
                    desc: 'Flexible carrier switching and contingency routing when weather, congestion, or demand spikes.',
                  },
                ].map((val, idx) => {
                  const Icon = val.icon;
                  return (
                    <ScrollReveal key={val.title} delay={idx * 80} direction="up">
                      <div className="h-full bg-white rounded-2xl border p-6 shadow-sm space-y-3">
                        <div className="w-11 h-11 rounded-xl bg-[#0b1f3a] text-amber-400 flex items-center justify-center">
                          <Icon className="w-5 h-5" />
                        </div>
                        <h3 className="font-bold text-lg text-[#0b1f3a]">{val.title}</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">{val.desc}</p>
                      </div>
                    </ScrollReveal>
                  );
                })}
              </div>
            </section>

            {/* CTA */}
            <section className="max-w-6xl mx-auto px-4">
              <ScrollReveal direction="up">
                <div className="bg-white rounded-2xl border-t-4 border-amber-400 p-8 shadow-sm flex flex-wrap items-center justify-between gap-6">
                  <div className="space-y-1 max-w-xl">
                    <h2 className="text-2xl font-extrabold text-[#0b1f3a]">
                      Planning Your Next Shipment?
                    </h2>
                    <p className="text-sm text-slate-600">
                      Put 11 years of freight coordination to work—request a tailored quote or track an
                      active dispatch.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => navigate('#/quote')}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 text-[#0b1f3a] font-bold hover:bg-amber-300"
                    >
                      Request a Quote
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => navigate('#/')}
                      className="px-5 py-3 rounded-xl bg-[#0b1f3a] text-white font-semibold hover:bg-[#13325c]"
                    >
                      Track a Shipment
                    </button>
                  </div>
                </div>
              </ScrollReveal>
            </section>
          </div>
        )}

        {currentPage === 'home' && (
          <>
            {/* Hero */}
            <section className="bg-[#0b1f3a] text-white pt-12 pb-16 px-4">
              <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div
                  className="lg:col-span-7 space-y-5 will-change-transform"
                  style={{ transform: `translateY(${Math.min(scrollY * 0.12, 40)}px)` }}
                >
                  <ScrollReveal direction="up">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs font-semibold">
                      <ShieldCheck className="w-4 h-4" />
                      Worldwide Freight &amp; Cargo Dispatch
                    </div>
                  </ScrollReveal>
                  <ScrollReveal direction="up" delay={100}>
                    <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                      Global Freight &amp; <span className="text-amber-400">Real-Time</span> Cargo
                      Management
                    </h1>
                  </ScrollReveal>
                  <ScrollReveal direction="up" delay={200}>
                    <p className="text-slate-200 text-base sm:text-lg max-w-2xl">
                      Air freight, ocean containers, land trucking, customs clearance, and verified
                      milestone tracking—built for dependable international dispatch.
                    </p>
                  </ScrollReveal>
                  <ScrollReveal direction="up" delay={280}>
                    <div className="flex flex-wrap gap-3 pt-1">
                      <button
                        onClick={() => navigate('#/quote')}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 text-[#0b1f3a] font-bold hover:bg-amber-300"
                      >
                        Request a Quote
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      {!user && (
                        <button
                          onClick={() => navigate('#/portal')}
                          className="px-5 py-3 rounded-xl border border-white/25 text-white font-semibold hover:bg-white/10"
                        >
                          Sign In
                        </button>
                      )}
                    </div>
                  </ScrollReveal>
                </div>

                <div className="lg:col-span-5">
                  <ScrollReveal direction="right" delay={150}>
                    <div className="bg-white text-slate-900 rounded-2xl p-6 shadow-2xl border-t-4 border-amber-400">
                      <div className="flex items-center gap-2 text-[#0b1f3a] font-bold text-lg">
                        <Package className="w-5 h-5 text-amber-500" />
                        Track Your Shipment
                      </div>
                      <p className="text-sm text-slate-600 mt-1">
                        Enter a tracking code to view parcel details, progress, route map, and download a PDF receipt.
                      </p>
                      <form onSubmit={handleTrackSearch} className="mt-4 space-y-3">
                        <div className="relative">
                          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                          <input
                            id="tracking-input"
                            value={trackingCode}
                            onChange={(e) => setTrackingCode(e.target.value)}
                            placeholder="e.g. GFL-2026-001"
                            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b1f3a]"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full py-3 rounded-xl bg-[#0b1f3a] text-white font-bold hover:bg-[#13325c]"
                        >
                          Track Shipment
                        </button>
                      </form>
                    </div>
                  </ScrollReveal>
                </div>
              </div>
            </section>

            {/* Tracking Result */}
            <div id="tracking-result" className="max-w-6xl mx-auto px-4 py-8">
              {selectedShipment?.notFound && (
                <ScrollReveal direction="up">
                  <div className="bg-white border border-red-200 text-red-700 rounded-2xl p-5 shadow max-w-2xl mx-auto">
                    No shipment found for <strong>{selectedShipment.trackingNumber}</strong>. Check
                    the code or contact dispatch.
                  </div>
                </ScrollReveal>
              )}

              {selectedShipment && !selectedShipment.notFound && (
                <ScrollReveal direction="up">
                  <ShipmentTrackerView
                    shipment={selectedShipment}
                    siteSettings={siteSettings}
                  />
                </ScrollReveal>
              )}
            </div>

            {/* Editorial Highlights */}
            <section className="max-w-6xl mx-auto px-4 py-12 print:hidden">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {EDITORIAL_HIGHLIGHTS.map((item, idx) => (
                  <ScrollReveal key={item.title} delay={idx * 90} direction="up">
                    <div className="space-y-3">
                      <h3 className="text-xl font-bold text-[#0b1f3a]">{item.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                      <button
                        onClick={() => navigate('#/services')}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:text-[#0b1f3a] transition"
                      >
                        Learn More
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </section>

            {/* About Us */}
            <section id="about" className="bg-white border-y py-16 px-4 print:hidden">
              <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
                <ScrollReveal direction="left">
                  <div className="rounded-2xl overflow-hidden shadow-lg border border-slate-200">
                    <img
                      src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80"
                      alt="Global Flex Logistics Agency freight operations"
                      className="w-full h-80 object-cover"
                    />
                  </div>
                </ScrollReveal>
                <ScrollReveal direction="right" delay={100}>
                  <div className="space-y-5">
                    <h2 className="text-3xl font-extrabold text-[#0b1f3a]">About Us</h2>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      <strong>{siteSettings.brandName}</strong> is dedicated to providing efficient,
                      secure, and reliable international shipping solutions. With coordinated air,
                      sea, and land partners, we handle every step from origin pickup and customs
                      documentation to verified last-mile delivery.
                    </p>
                    <div className="flex items-start gap-3.5 pt-2">
                      <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                        <Network className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-[#0b1f3a]">
                          Transparency and open communication
                        </h3>
                        <p className="text-sm text-slate-600 mt-1">
                          We keep clients updated with clear milestone tracking, live map
                          visibility, and instant in-app status notices.
                        </p>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              </div>
            </section>

            {/* Our Services (Photo-backed Grid) */}
            <section className="max-w-6xl mx-auto px-4 py-16 space-y-10 print:hidden">
              <ScrollReveal direction="up">
                <SectionHeading
                  title="Our Services"
                  subtitle="Comprehensive freight, storage, packaging, and customs solutions built around your route."
                />
              </ScrollReveal>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {SERVICES.map((item, idx) => (
                  <ScrollReveal key={item.title} delay={idx * 70} direction="up">
                    <div className="h-full bg-white rounded-2xl border overflow-hidden shadow-sm hover:shadow-md transition flex flex-col">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-48 object-cover"
                        loading="lazy"
                      />
                      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <h3 className="font-extrabold uppercase tracking-wide text-sm text-[#0b1f3a]">
                            {item.title}
                          </h3>
                          <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                        </div>
                        <button
                          onClick={() => navigate('#/quote')}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-[#0b1f3a]"
                        >
                          Request a Quote
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </section>

            {/* Full-Bleed Track Your Package Banner */}
            <section
              className="relative bg-[#071528] text-white py-20 px-4 print:hidden"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(7,21,40,0.82), rgba(7,21,40,0.88)), url('https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=1600&q=80')",
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <ScrollReveal direction="up">
                <div className="max-w-2xl mx-auto text-center space-y-5">
                  <h2 className="text-3xl sm:text-4xl font-extrabold">Track Your Package</h2>
                  <p className="text-slate-200 text-sm sm:text-base">
                    Monitor real-time status, current hub location, and delivery milestones for all
                    your active shipments.
                  </p>
                  <button
                    onClick={scrollToTracker}
                    className="px-10 py-3 rounded-xl border-2 border-amber-400 text-amber-300 font-bold hover:bg-amber-400 hover:text-[#0b1f3a] transition"
                  >
                    Track
                  </button>
                </div>
              </ScrollReveal>
            </section>

            {/* Global Network & Visibility */}
            <section className="max-w-6xl mx-auto px-4 py-16 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center print:hidden">
              <ScrollReveal direction="left">
                <div className="space-y-4">
                  <h2 className="text-3xl font-extrabold text-[#0b1f3a]">Global Network</h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    Our network of trusted carriers and customs agents enables comprehensive
                    coverage across major trade lanes and international destinations.
                  </p>
                  <ul className="space-y-3 pt-2">
                    {GLOBAL_NETWORK_POINTS.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <Check className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>
              <ScrollReveal direction="right" delay={100}>
                <div className="rounded-2xl overflow-hidden shadow-lg border border-slate-200">
                  <img
                    src="https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1200&q=80"
                    alt="International container ship at port"
                    className="w-full h-80 object-cover"
                    loading="lazy"
                  />
                </div>
              </ScrollReveal>
            </section>

            {/* Testimonial Carousel */}
            <section
              className="relative bg-[#071528] text-white py-20 px-4 print:hidden"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(7,21,40,0.84), rgba(7,21,40,0.9)), url('https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=1600&q=80')",
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="max-w-3xl mx-auto text-center space-y-5">
                <div className="w-16 h-16 rounded-full bg-amber-400 text-[#0b1f3a] mx-auto flex items-center justify-center font-extrabold text-xl shadow-lg">
                  {activeTestimonial.name.charAt(0)}
                </div>
                <div>
                  <div className="text-xl font-bold">{activeTestimonial.name}</div>
                  <div className="text-xs text-slate-300 mt-0.5">{activeTestimonial.role}</div>
                </div>
                <div className="flex items-center justify-center gap-1 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-base sm:text-lg italic text-slate-100 leading-relaxed max-w-2xl mx-auto">
                  <Quote className="w-5 h-5 text-amber-400 inline mr-2 -mt-1" />
                  {activeTestimonial.quote}
                </p>
                <div className="flex items-center justify-center gap-2 pt-2">
                  {TESTIMONIALS.map((t, idx) => (
                    <button
                      key={t.name}
                      type="button"
                      onClick={() => setTestimonialIdx(idx)}
                      aria-label={`View testimonial from ${t.name}`}
                      className={`h-2.5 rounded-full transition-all ${
                        idx === testimonialIdx ? 'w-6 bg-amber-400' : 'w-2.5 bg-white/40'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* Home FAQ Preview */}
            <section className="max-w-3xl mx-auto px-4 py-16 space-y-8 print:hidden">
              <ScrollReveal direction="up">
                <SectionHeading title="Frequently Asked Questions" />
              </ScrollReveal>
              <div className="space-y-3">
                {FAQS.map((item, idx) => {
                  const open = openFaq === idx;
                  return (
                    <ScrollReveal key={item.q} delay={idx * 60} direction="up">
                      <div className="bg-white rounded-2xl border overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setOpenFaq(open ? -1 : idx)}
                          className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left font-semibold text-[#0b1f3a]"
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <HelpCircle className="w-5 h-5 text-amber-500 shrink-0" />
                            <span>{item.q}</span>
                          </span>
                          <ChevronDown
                            className={`w-5 h-5 text-amber-600 shrink-0 transition-transform ${
                              open ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {open && (
                          <div className="px-5 pb-4 pl-12 text-sm text-slate-600 border-t pt-3">
                            {item.a}
                          </div>
                        )}
                      </div>
                    </ScrollReveal>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {currentPage === 'portal' && (
          <div className="max-w-6xl mx-auto px-4 py-12">
            {!authReady ? (
              <div className="text-center py-12 text-slate-600">Loading...</div>
            ) : !user ? (
              <section className="max-w-md mx-auto bg-white rounded-2xl shadow border p-6 space-y-4">
                <div className="flex items-center gap-2 text-[#0b1f3a]">
                  <User className="w-6 h-6 text-amber-500" />
                  <h1 className="text-xl font-bold">
                    {isSignUp ? 'Create Account' : 'Sign In'}
                  </h1>
                </div>
                <p className="text-xs text-slate-600">
                  Sign in with the email linked to your shipment to receive live status updates
                  and view the tracking map.
                </p>

                {authError && (
                  <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{authError}</div>
                )}
                {authNotice && (
                  <div className="p-3 rounded-lg bg-emerald-50 text-emerald-700 text-sm">
                    {authNotice}
                  </div>
                )}

                <form onSubmit={handleClientAuth} className="space-y-3">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your Email Address"
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (min. 6 characters)"
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 rounded-lg bg-[#0b1f3a] text-white font-semibold text-sm"
                  >
                    {submitting
                      ? 'Please wait...'
                      : isSignUp
                      ? 'Create Account'
                      : 'Sign In'}
                  </button>
                </form>

                <div className="flex items-center justify-between pt-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignUp((v) => !v);
                      setAuthError('');
                    }}
                    className="text-[#0b1f3a] font-semibold underline"
                  >
                    {isSignUp ? 'Already have an account? Sign In' : 'New client? Create account'}
                  </button>
                  {!isSignUp && (
                    <button
                      type="button"
                      onClick={() => handleResetPassword('')}
                      className="text-slate-600 underline"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
              </section>
            ) : (
              <section className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-5 rounded-2xl border">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                      <Bell className="w-3.5 h-3.5" />
                      Live Updates Active
                    </div>
                    <h1 className="text-2xl font-bold text-[#0b1f3a] mt-1">
                      My Shipments ({myShipments.length})
                    </h1>
                    <p className="text-xs text-slate-600">Signed in as {user.email}</p>
                  </div>
                  <button
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm hover:bg-slate-50"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>

                {liveAlert && (
                  <div className="flex items-center justify-between gap-3 bg-amber-50 border border-amber-300 text-amber-950 px-4 py-3 rounded-xl text-sm">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>{liveAlert}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLiveAlert('')}
                      className="text-xs font-semibold underline shrink-0"
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                {myShipmentsError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                    {myShipmentsError}
                  </div>
                )}

                {myShipments.length === 0 ? (
                  <div className="bg-white rounded-2xl border p-8 text-center text-sm text-slate-600">
                    No shipments are currently linked to <strong>{user.email}</strong>. When
                    dispatch assigns a shipment to your email, it will appear here automatically.
                  </div>
                ) : (
                  <div className="space-y-6">
                    {myShipments.map((s) => (
                      <div key={s.id} className="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
                          <div>
                            <h2 className="text-xl font-bold text-[#0b1f3a]">
                              {s.trackingNumber || s.id}
                            </h2>
                            <p className="text-xs text-slate-600">
                              {s.origin} → {s.destination} • {s.mode}
                            </p>
                          </div>
                          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                            {s.status || SHIPMENT_STAGES[s.stageIndex ?? 0]}
                          </span>
                        </div>

                        <ShipmentLiveMap shipment={s} />

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {SHIPMENT_STAGES.map((label, idx) => {
                            const done = idx <= (s.stageIndex ?? 0);
                            return (
                              <div
                                key={label}
                                className={`p-2.5 rounded-lg border text-xs ${
                                  done
                                    ? 'bg-[#0b1f3a] text-white border-[#0b1f3a]'
                                    : 'bg-slate-50 text-slate-500 border-slate-200'
                                }`}
                              >
                                <span className="opacity-75">Stage {idx + 1}</span>
                                <div className="font-semibold mt-0.5">{label}</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {currentPage === 'services' && (
          <section className="max-w-6xl mx-auto px-4 py-14 space-y-10">
            <ScrollReveal direction="up">
              <SectionHeading
                title="Our Services"
                subtitle="Explore our full suite of international shipping, customs, packaging, and storage services."
              />
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {SERVICES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <ScrollReveal key={item.title} delay={idx * 80} direction="up">
                    <div className="h-full bg-white rounded-2xl border overflow-hidden shadow-sm hover:shadow-md transition flex flex-col">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-44 object-cover"
                        loading="lazy"
                      />
                      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          <div className="w-10 h-10 rounded-lg bg-[#0b1f3a] text-amber-400 flex items-center justify-center">
                            <Icon className="w-5 h-5" />
                          </div>
                          <h3 className="font-bold text-lg text-[#0b1f3a]">{item.title}</h3>
                          <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                        </div>
                        <div className="pt-3 border-t flex items-center justify-between text-xs font-semibold">
                          <span className="text-amber-700">{item.tag}</span>
                          <button
                            onClick={() => navigate('#/quote')}
                            className="inline-flex items-center gap-1 text-[#0b1f3a] hover:text-amber-700"
                          >
                            Quote <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </section>
        )}

        {currentPage === 'process' && (
          <section className="max-w-6xl mx-auto px-4 py-14 space-y-8">
            <ScrollReveal direction="up">
              <SectionHeading
                title="How It Works"
                subtitle="Four coordinated steps from booking to final receipt."
              />
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {PROCESS_STEPS.map((s, idx) => (
                <ScrollReveal key={s.step} delay={idx * 90} direction="up">
                  <div className="h-full bg-[#0b1f3a] text-white border border-white/15 rounded-2xl p-6 shadow-sm">
                    <div className="text-3xl font-extrabold text-amber-400">{s.step}</div>
                    <h3 className="font-bold text-lg mt-2">{s.title}</h3>
                    <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">{s.text}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </section>
        )}

        {currentPage === 'quote' && (
          <section className="max-w-3xl mx-auto px-4 py-14">
            <ScrollReveal direction="up">
              <div className="bg-white rounded-2xl border p-6 sm:p-8 shadow-sm">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-600">
                  Dispatch Desk
                </div>
                <h1 className="text-3xl font-bold text-[#0b1f3a] mt-1">Request a Freight Quote</h1>
                {quoteStatus && (
                  <div className="mt-4 p-3.5 rounded-xl bg-emerald-50 text-emerald-800 text-sm border border-emerald-200">
                    {quoteStatus}
                  </div>
                )}
                <form onSubmit={handleQuoteSubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      required
                      value={quoteForm.name}
                      onChange={(e) => setQuoteForm({ ...quoteForm, name: e.target.value })}
                      placeholder="Full Name / Company"
                      className="border rounded-xl px-3.5 py-2.5 text-sm"
                    />
                    <input
                      required
                      type="email"
                      value={quoteForm.email}
                      onChange={(e) => setQuoteForm({ ...quoteForm, email: e.target.value })}
                      placeholder="Email Address"
                      className="border rounded-xl px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <select
                      value={quoteForm.mode}
                      onChange={(e) => setQuoteForm({ ...quoteForm, mode: e.target.value })}
                      className="border rounded-xl px-3.5 py-2.5 text-sm bg-white"
                    >
                      <option>Air Freight</option>
                      <option>Ocean Freight</option>
                      <option>Land Freight</option>
                      <option>Customs Clearance</option>
                      <option>Warehousing</option>
                    </select>
                    <input
                      required
                      value={quoteForm.origin}
                      onChange={(e) => setQuoteForm({ ...quoteForm, origin: e.target.value })}
                      placeholder="Origin City / Port"
                      className="border rounded-xl px-3.5 py-2.5 text-sm"
                    />
                    <input
                      required
                      value={quoteForm.destination}
                      onChange={(e) =>
                        setQuoteForm({ ...quoteForm, destination: e.target.value })
                      }
                      placeholder="Destination"
                      className="border rounded-xl px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <textarea
                    rows={4}
                    value={quoteForm.notes}
                    onChange={(e) => setQuoteForm({ ...quoteForm, notes: e.target.value })}
                    placeholder="Weight, dimensions, or special handling notes..."
                    className="w-full border rounded-xl px-3.5 py-2.5 text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-amber-400 text-[#0b1f3a] font-bold hover:bg-amber-300"
                  >
                    Submit Quote Request
                  </button>
                </form>
              </div>
            </ScrollReveal>
          </section>
        )}

        {currentPage === 'faq' && (
          <section className="max-w-3xl mx-auto px-4 py-14 space-y-8">
            <ScrollReveal direction="up">
              <SectionHeading title="Frequently Asked Questions" />
            </ScrollReveal>
            <div className="space-y-3">
              {FAQS.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <ScrollReveal key={item.q} delay={idx * 70} direction="up">
                    <div className="bg-white rounded-2xl border overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(open ? -1 : idx)}
                        className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left font-semibold text-[#0b1f3a]"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <HelpCircle className="w-5 h-5 text-amber-500 shrink-0" />
                          <span>{item.q}</span>
                        </span>
                        <ChevronDown
                          className={`w-5 h-5 text-amber-600 shrink-0 transition-transform ${
                            open ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {open && (
                        <div className="px-5 pb-4 pl-12 text-sm text-slate-600 border-t pt-3">
                          {item.a}
                        </div>
                      )}
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </section>
        )}

        {currentPage === 'admin' && (
          <div className="max-w-6xl mx-auto px-4 py-10">
            {!authReady ? (
              <div className="text-center py-12 text-slate-600">Checking authentication...</div>
            ) : !user || !isAdmin ? (
              <section className="max-w-md mx-auto bg-white rounded-2xl shadow border p-6 space-y-4">
                <div className="flex items-center gap-2 text-[#0b1f3a]">
                  <ShieldCheck className="w-6 h-6 text-amber-500" />
                  <h1 className="text-xl font-bold">Admin Portal Sign In</h1>
                </div>

                {user && !isAdmin && (
                  <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                    Signed in as {user.email}, which is not on the authorized admin allowlist.
                  </div>
                )}

                {authError && (
                  <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{authError}</div>
                )}
                {authNotice && (
                  <div className="p-3 rounded-lg bg-emerald-50 text-emerald-700 text-sm">
                    {authNotice}
                  </div>
                )}

                <form onSubmit={handleAdminLogin} className="space-y-3">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="globalflexlogistics@gmail.com"
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter Firebase password"
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 rounded-lg bg-[#0b1f3a] text-white font-semibold"
                  >
                    {submitting ? 'Signing in...' : 'Sign In'}
                  </button>
                </form>

                <div className="flex items-center justify-between pt-2 text-sm">
                  <button
                    type="button"
                    onClick={() => handleResetPassword('globalflexlogistics@gmail.com')}
                    className="inline-flex items-center gap-1 text-[#0b1f3a] underline"
                  >
                    <KeyRound className="w-4 h-4" />
                    Forgot Password?
                  </button>
                  {user && (
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="text-slate-600 underline"
                    >
                      Sign Out
                    </button>
                  )}
                </div>
              </section>
            ) : (
              <section className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setAdminTab('shipments')}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold ${
                        adminTab === 'shipments'
                          ? 'bg-[#0b1f3a] text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      <Package className="w-4 h-4" />
                      Shipments ({shipments.length})
                    </button>
                    <button
                      onClick={() => setAdminTab('quotes')}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold ${
                        adminTab === 'quotes'
                          ? 'bg-[#0b1f3a] text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      <Inbox className="w-4 h-4" />
                      Quotes ({quotes.length})
                    </button>
                    <button
                      onClick={() => setAdminTab('settings')}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold ${
                        adminTab === 'settings'
                          ? 'bg-[#0b1f3a] text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      <Settings className="w-4 h-4" />
                      Site Settings
                    </button>
                  </div>

                  <button
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-slate-50"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>

                {adminTab === 'shipments' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="space-y-3">
                      {saveMessage && (
                        <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-sm border border-emerald-200">
                          {saveMessage}
                        </div>
                      )}
                      {editingShipment && (
                        <button
                          type="button"
                          onClick={() => setEditingShipment(null)}
                          className="text-xs font-semibold text-[#0b1f3a] underline"
                        >
                          Cancel edit &amp; create new shipment
                        </button>
                      )}
                      <ShipmentForm
                        key={editingShipment?.trackingNumber || editingShipment?.id || 'new'}
                        initialValue={editingShipment}
                        saving={savingShipment}
                        onSave={(formData) => handleSaveShipment(formData, editingShipment)}
                      />
                    </div>

                    <div className="lg:col-span-2 bg-white p-5 rounded-xl border space-y-3">
                      <h2 className="font-bold text-lg text-[#0b1f3a]">Active Shipments</h2>
                      {shipments.length === 0 ? (
                        <p className="text-sm text-slate-500">No shipments in Firestore yet.</p>
                      ) : (
                        <div className="divide-y">
                          {shipments.map((s) => (
                            <div
                              key={s.id}
                              className="py-3 flex flex-wrap items-center justify-between gap-2"
                            >
                              <div>
                                <div className="font-semibold text-[#0b1f3a]">
                                  {s.trackingNumber || s.id}
                                </div>
                                <div className="text-xs text-slate-600">
                                  {s.origin} → {s.destination} •{' '}
                                  {s.status || SHIPMENT_STAGES[s.stageIndex ?? 0]}
                                  {s.category ? ` • ${s.category}` : ''}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleStartEditShipment(s)}
                                  className="px-3 py-1.5 text-xs rounded border font-medium"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedShipment(s);
                                    navigate('#/');
                                  }}
                                  className="px-3 py-1.5 text-xs rounded border"
                                >
                                  View / Map
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteShipment(s.id)}
                                  className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                                  aria-label="Delete shipment"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {adminTab === 'quotes' && (
                  <div className="bg-white p-5 rounded-xl border space-y-3">
                    <h2 className="font-bold text-lg text-[#0b1f3a]">Quote Requests</h2>
                    {quotes.length === 0 ? (
                      <p className="text-sm text-slate-500">No quote requests yet.</p>
                    ) : (
                      <div className="divide-y">
                        {quotes.map((q) => (
                          <div
                            key={q.id}
                            className="py-3.5 flex flex-wrap items-start justify-between gap-3"
                          >
                            <div className="text-sm space-y-1">
                              <div className="font-semibold text-[#0b1f3a]">
                                {q.name} • <span className="text-amber-700">{q.mode}</span>
                              </div>
                              <div className="text-xs text-slate-600">
                                {q.email} • {q.origin} → {q.destination}
                              </div>
                              {q.notes && <p className="text-slate-700">{q.notes}</p>}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteQuote(q.id)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                              aria-label="Delete quote"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {adminTab === 'settings' && (
                  <form
                    onSubmit={handleSaveSettings}
                    className="max-w-xl bg-white p-6 rounded-xl border space-y-3"
                  >
                    <h2 className="font-bold text-lg text-[#0b1f3a]">Site Settings</h2>
                    {authNotice && (
                      <div className="p-2.5 rounded bg-emerald-50 text-emerald-700 text-sm">
                        {authNotice}
                      </div>
                    )}
                    <input
                      value={siteSettings.brandName}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, brandName: e.target.value })
                      }
                      placeholder="Brand Name"
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                    />
                    <input
                      value={siteSettings.tagline}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, tagline: e.target.value })
                      }
                      placeholder="Tagline"
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                    />
                    <input
                      value={siteSettings.supportEmail}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, supportEmail: e.target.value })
                      }
                      placeholder="Support Email"
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                    />
                    <input
                      value={siteSettings.phone}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, phone: e.target.value })
                      }
                      placeholder="Phone"
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={3}
                      value={siteSettings.policyNote}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, policyNote: e.target.value })
                      }
                      placeholder="Policy Note"
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-lg bg-[#0b1f3a] text-white font-semibold text-sm"
                    >
                      Save Settings
                    </button>
                  </form>
                )}
              </section>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#0b1f3a] text-slate-300 text-sm border-t-4 border-amber-400 print:hidden">
        <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="font-bold text-white text-base">{siteSettings.brandName}</div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Experience dependable speed, security, and global reach. Contact us today to handle
              your freight and logistics needs.
            </p>
            <div className="flex items-center gap-2 pt-1">
              {['X', 'f', 'ig', 'in'].map((label) => (
                <a
                  key={label}
                  href="#/quote"
                  className="w-8 h-8 rounded-full bg-amber-400 text-[#0b1f3a] text-xs font-extrabold flex items-center justify-center hover:bg-amber-300 transition"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-semibold text-amber-400 uppercase tracking-wider">
              Useful Links
            </div>
            <div className="flex flex-col items-start gap-2">
              <button onClick={() => navigate('#/')} className="hover:text-white">
                Home
              </button>
              <button onClick={() => navigate('#/about')} className="hover:text-white">
                About Us
              </button>
              <button onClick={() => navigate('#/services')} className="hover:text-white">
                Services
              </button>
              <button onClick={() => navigate('#/process')} className="hover:text-white">
                How It Works
              </button>
              <button onClick={() => navigate('#/faq')} className="hover:text-white">
                FAQ
              </button>
              {user ? (
                <button onClick={handleSignOut} className="hover:text-white">
                  Sign Out
                </button>
              ) : (
                <button onClick={() => navigate('#/portal')} className="hover:text-white">
                  Sign In
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-semibold text-amber-400 uppercase tracking-wider">
              Our Services
            </div>
            <div className="flex flex-col items-start gap-2">
              {SERVICES.slice(0, 5).map((s) => (
                <button
                  key={s.title}
                  onClick={() => navigate('#/services')}
                  className="hover:text-white text-left"
                >
                  {s.title}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-semibold text-amber-400 uppercase tracking-wider">
              Contact Us
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{siteSettings.phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{siteSettings.supportEmail}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{siteSettings.hours}</span>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} {siteSettings.brandName}. {siteSettings.policyNote}
        </div>
      </footer>
    </div>
  );
}