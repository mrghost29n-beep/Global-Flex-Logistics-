import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  Printer,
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

const SERVICES = [
  {
    icon: Plane,
    title: 'Air Freight',
    desc: 'Priority door-to-airport and door-to-door air cargo for time-sensitive commercial and personal shipments.',
    tag: '2–5 Days Typical',
  },
  {
    icon: Ship,
    title: 'Ocean Freight',
    desc: 'Full-container (FCL) and consolidated (LCL) sea shipping connecting major global ports reliably.',
    tag: 'Cost-Effective Scale',
  },
  {
    icon: Truck,
    title: 'Land Freight',
    desc: 'Reliable cross-border trucking, full truckload (FTL), and less-than-truckload (LTL) ground delivery.',
    tag: 'Door-to-Door Ground',
  },
  {
    icon: FileCheck2,
    title: 'Customs Clearance',
    desc: 'Documentation review, HS classification, duties guidance, and compliance support across borders.',
    tag: 'End-to-End Docs',
  },
  {
    icon: Warehouse,
    title: 'Warehousing & Dispatch',
    desc: 'Secure staging, labeling, inventory checks, and coordinated last-mile handoff.',
    tag: 'Verified Hubs',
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
    q: 'How do I track a shipment?',
    a: 'Enter your tracking number in the search bar on the Home page to view all 8 milestones, the live map, and a printable receipt.',
  },
  {
    q: 'How do I get notified when my shipment updates?',
    a: 'Open Sign In, create an account with the same email linked to your shipment, and your dashboard will update live whenever dispatch changes your status or location.',
  },
  {
    q: 'Can I request a freight quote directly on the site?',
    a: 'Yes. Open the Get a Quote page—submissions go straight to the dispatch inbox.',
  },
];

const NAV_ITEMS = [
  { label: 'Home', hash: '#/' },
  { label: 'Services', hash: '#/services' },
  { label: 'How It Works', hash: '#/process' },
  { label: 'Get a Quote', hash: '#/quote' },
  { label: 'FAQ', hash: '#/faq' },
  { label: 'Sign In', hash: '#/portal' },
];

const firebaseConfig = {
  apiKey: "AIzaSyDfc1zKX7sB-1gJcYjFn-nhvxavXGOf7SI",
  authDomain: "global-flex-logistics.firebaseapp.com",
  projectId: "global-flex-logistics",
  storageBucket: "global-flex-logistics.firebasestorage.app",
  messagingSenderId: "423511282761",
  appId: "1:423511282761:web:b773aa845486918752db98",
  measurementId: "G-LB1K5C8GLE"
};
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

function normalizeEmail(value = '') {
  return String(value).trim().toLowerCase();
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

export default function App() {
  const [route, setRoute] = useState(() => window.location.hash || '#/');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY || 0);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(window.location.hash || '#/');
      setMobileMenuOpen(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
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

    if (!user?.email) {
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
  }, [user]);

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

  const navigate = (hash) => {
    window.location.hash = hash;
    setRoute(hash);
    setMobileMenuOpen(false);
    setAuthError('');
    setAuthNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTrackSearch = (e) => {
    e.preventDefault();
    const cleaned = normalizeTrackingId(trackingCode);
    if (!cleaned) return;
    const found = shipments.find(
      (s) => (s.trackingNumber || s.id).toUpperCase() === cleaned
    );
    setSelectedShipment(found || { notFound: true, trackingNumber: cleaned });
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

          merged = {
            ...merged,
            ...priv,
            ...general,
            trackingNumber: trackingId,
            customerEmail: normalizeEmail(
              priv.customerEmail ?? general.customerEmail ?? merged.customerEmail ?? ''
            ),
            senderName: priv.senderName ?? parties.sender?.name ?? merged.senderName ?? '',
            receiverName:
              priv.receiverName ?? parties.receiver?.name ?? merged.receiverName ?? '',
            pickupAddress:
              priv.pickupAddress ?? addresses.pickup ?? merged.pickupAddress ?? '',
            deliveryAddress:
              priv.deliveryAddress ?? addresses.delivery ?? merged.deliveryAddress ?? '',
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
      const publicPayload = buildPublicShipmentPayload({
        ...formData,
        trackingNumber: trackingId,
        customerEmail: normalizedCustomerEmail,
      });
      const privatePayload = buildPrivateShipmentPayload({
        ...formData,
        trackingNumber: trackingId,
        customerEmail: normalizedCustomerEmail,
      });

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
          lat: privatePayload?.general?.lat ?? '',
          lng: privatePayload?.general?.lng ?? '',
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      await setDoc(
        doc(db, 'shipmentsPrivate', trackingId),
        {
          ...privatePayload,
          trackingNumber: trackingId,
          customerEmail: normalizedCustomerEmail,
          senderName: formData.senderName || '',
          receiverName: formData.receiverName || '',
          pickupAddress: formData.pickupAddress || '',
          deliveryAddress: formData.deliveryAddress || '',
          categoryDetails: {
            ...(privatePayload?.categoryDetails || {}),
            ...(formData.categoryDetails || {}),
          },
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

      if (statusChanged || locationChanged) {
        const matched = TRACKING_STATUSES.find(
          (s) => s.label === publicPayload.status
        );
        await addDoc(collection(db, 'shipments', trackingId, 'updates'), {
          status: publicPayload.status,
          location: publicPayload.currentLocation,
          note: matched?.note || '',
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

  const currentPage = useMemo(() => {
    if (route.startsWith('#/admin')) return 'admin';
    if (route.startsWith('#/portal')) return 'portal';
    if (route.startsWith('#/services')) return 'services';
    if (route.startsWith('#/process')) return 'process';
    if (route.startsWith('#/quote')) return 'quote';
    if (route.startsWith('#/faq')) return 'faq';
    return 'home';
  }, [route]);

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
            {NAV_ITEMS.map((item) => (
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
            {NAV_ITEMS.map((item) => (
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
          </div>
        )}
      </header>

      {/* Page Content */}
      <main className="flex-1">
        {currentPage === 'home' && (
          <>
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
                      <button
                        onClick={() => navigate('#/portal')}
                        className="px-5 py-3 rounded-xl border border-white/25 text-white font-semibold hover:bg-white/10"
                      >
                        Sign In
                      </button>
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
                        Enter a tracking code to view all 8 stages, live map, and print a receipt.
                      </p>
                      <form onSubmit={handleTrackSearch} className="mt-4 space-y-3">
                        <div className="relative">
                          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                          <input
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

            <div id="tracking-result" className="max-w-6xl mx-auto px-4 py-8">
              {selectedShipment?.notFound && (
                <ScrollReveal direction="up">
                  <div className="bg-white border border-red-200 text-red-700 rounded-2xl p-5 shadow">
                    No shipment found for <strong>{selectedShipment.trackingNumber}</strong>. Check
                    the code or contact dispatch.
                  </div>
                </ScrollReveal>
              )}

              {selectedShipment && !selectedShipment.notFound && (
                <ScrollReveal direction="up">
                  <div className="bg-white rounded-2xl shadow-lg border p-6 space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
                      <div>
                        <div className="text-xs uppercase tracking-wider text-slate-500">
                          Official Shipment Record
                        </div>
                        <h2 className="text-2xl font-bold text-[#0b1f3a]">
                          {selectedShipment.trackingNumber}
                        </h2>
                        <p className="text-sm text-slate-600">
                          {selectedShipment.origin} → {selectedShipment.destination}{' '}
                          {selectedShipment.mode ? `• ${selectedShipment.mode}` : ''}
                        </p>
                      </div>
                      <button
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b1f3a] text-white text-sm font-semibold print:hidden"
                      >
                        <Printer className="w-4 h-4" />
                        Print Receipt
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div className="bg-slate-50 p-3.5 rounded-xl">
                        <span className="text-slate-500 block text-xs">Sender</span>
                        <strong className="text-[#0b1f3a]">
                          {selectedShipment.senderDisplayName || selectedShipment.senderName || '—'}
                        </strong>
                      </div>
                      <div className="bg-slate-50 p-3.5 rounded-xl">
                        <span className="text-slate-500 block text-xs">Receiver</span>
                        <strong className="text-[#0b1f3a]">
                          {selectedShipment.receiverDisplayName || selectedShipment.receiverName || '—'}
                        </strong>
                      </div>
                    </div>

                    <ShipmentLiveMap shipment={selectedShipment} />

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                      {SHIPMENT_STAGES.map((label, idx) => {
                        const done = idx <= (selectedShipment.stageIndex ?? 0);
                        return (
                          <div
                            key={label}
                            className={`p-3.5 rounded-xl border text-sm ${
                              done
                                ? 'bg-[#0b1f3a] text-white border-[#0b1f3a]'
                                : 'bg-slate-50 text-slate-500 border-slate-200'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs opacity-80">
                              <span>Stage {idx + 1}</span>
                              {done && <CheckCircle2 className="w-4 h-4 text-amber-400" />}
                            </div>
                            <div className="font-semibold mt-1">{label}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </ScrollReveal>
              )}
            </div>

            <section className="max-w-6xl mx-auto px-4 pb-16 print:hidden">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { title: 'Services', desc: 'Air, ocean, land, customs, and warehousing.', hash: '#/services' },
                  { title: 'How It Works', desc: 'See our 4-step dispatch process.', hash: '#/process' },
                  { title: 'Get a Quote', desc: 'Request a tailored freight estimate.', hash: '#/quote' },
                  { title: 'Sign In', desc: 'Sign in for live shipment alerts.', hash: '#/portal' },
                ].map((card, idx) => (
                  <ScrollReveal key={card.hash} delay={idx * 80} direction="up">
                    <button
                      onClick={() => navigate(card.hash)}
                      className="w-full h-full bg-white border rounded-2xl p-5 text-left hover:shadow-md hover:border-amber-400 transition group"
                    >
                      <div className="font-bold text-[#0b1f3a] flex items-center justify-between">
                        {card.title}
                        <ArrowRight className="w-4 h-4 text-amber-500 group-hover:translate-x-1 transition" />
                      </div>
                      <p className="text-xs text-slate-600 mt-1.5">{card.desc}</p>
                    </button>
                  </ScrollReveal>
                ))}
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
                    onClick={() => signOut(auth)}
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
          <section className="max-w-6xl mx-auto px-4 py-14 space-y-8">
            <ScrollReveal direction="up">
              <div className="max-w-2xl">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-600">
                  Core Capabilities
                </div>
                <h1 className="text-3xl font-bold text-[#0b1f3a] mt-1">
                  Logistics Solutions Tailored to Your Route
                </h1>
                <p className="text-sm text-slate-600 mt-2">
                  Explore our full suite of international shipping, customs, and staging services.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {SERVICES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <ScrollReveal key={item.title} delay={idx * 80} direction="up">
                    <div className="h-full bg-white rounded-2xl border p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="w-12 h-12 rounded-xl bg-[#0b1f3a] text-amber-400 flex items-center justify-center">
                          <Icon className="w-6 h-6" />
                        </div>
                        <h3 className="font-bold text-lg text-[#0b1f3a]">{item.title}</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                      </div>
                      <div className="mt-5 pt-3 border-t text-xs font-semibold text-amber-700">
                        {item.tag}
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>

            <ScrollReveal direction="up" delay={120}>
              <div className="pt-2">
                <button
                  onClick={() => navigate('#/quote')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 text-[#0b1f3a] font-bold hover:bg-amber-300"
                >
                  Request a Quote for a Service
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </ScrollReveal>
          </section>
        )}

        {currentPage === 'process' && (
          <section className="max-w-6xl mx-auto px-4 py-14 space-y-8">
            <ScrollReveal direction="up">
              <div className="max-w-2xl">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-600">
                  Workflow
                </div>
                <h1 className="text-3xl font-bold text-[#0b1f3a] mt-1">
                  How Every Shipment Moves
                </h1>
              </div>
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
          <section className="max-w-3xl mx-auto px-4 py-14 space-y-6">
            <ScrollReveal direction="up">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-amber-600">
                  Answers
                </div>
                <h1 className="text-3xl font-bold text-[#0b1f3a] mt-1">
                  Frequently Asked Questions
                </h1>
              </div>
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
                        className="w-full px-5 py-4 flex items-center justify-between text-left font-semibold text-[#0b1f3a]"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`w-5 h-5 text-amber-600 transition-transform ${
                            open ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {open && (
                        <div className="px-5 pb-4 text-sm text-slate-600 border-t pt-3">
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
                      onClick={() => signOut(auth)}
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
                    onClick={() => signOut(auth)}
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
        <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <div className="font-bold text-white text-base">{siteSettings.brandName}</div>
            <p className="text-xs text-slate-400 leading-relaxed">{siteSettings.policyNote}</p>
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="font-semibold text-amber-400 uppercase tracking-wider">Contact</div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-400" />
              {siteSettings.phone}
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-amber-400" />
              {siteSettings.supportEmail}
            </div>
          </div>
          <div className="flex flex-col md:items-end justify-between gap-3 text-xs">
            <div className="flex flex-wrap gap-4">
              <button onClick={() => navigate('#/')} className="hover:text-white">
                Home
              </button>
              <button onClick={() => navigate('#/services')} className="hover:text-white">
                Services
              </button>
              <button onClick={() => navigate('#/quote')} className="hover:text-white">
                Quotes
              </button>
              <button onClick={() => navigate('#/portal')} className="hover:text-white">
                Sign In
              </button>
            </div>
            <div className="text-slate-400">
              © {new Date().getFullYear()} {siteSettings.brandName}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}