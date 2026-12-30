import React, { useEffect, useMemo, useState } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import {
  Globe,
  Package,
  ShieldCheck,
  Search,
  Printer,
  LogOut,
  Settings,
  Plus,
  Trash2,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';

const ADMIN_EMAILS = ['globalflexlogistics@gmail.com'];

const INITIAL_SITE_SETTINGS = {
  brandName: 'Global Flex Logistics Agency',
  supportEmail: 'globalflexlogistics@gmail.com',
  phone: '+1 (800) 555-0199',
  hqLocation: 'Houston, TX • International Hub',
  policyNote: 'All international cargo is subject to customs clearance and verification.',
};

const SHIPMENT_STAGES = [
  'Booking Confirmed',
  'Picked Up',
  'Origin Hub Processed',
  'Export Customs Cleared',
  'In Transit (Air / Ocean)',
  'Import Customs Cleared',
  'Out for Delivery',
  'Delivered',
];

const firebaseConfig = {
  apiKey: 'YOUR_FIREBASE_API_KEY',
  authDomain: 'YOUR_PROJECT.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export default function App() {
  const [route, setRoute] = useState(() => window.location.hash || '#/');
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const [siteSettings, setSiteSettings] = useState(INITIAL_SITE_SETTINGS);
  const [shipments, setShipments] = useState([]);
  const [trackingCode, setTrackingCode] = useState('');
  const [selectedShipment, setSelectedShipment] = useState(null);

  // Admin login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Admin tabs & forms
  const [adminTab, setAdminTab] = useState('shipments');
  const [newTracking, setNewTracking] = useState('');
  const [senderName, setSenderName] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [stageIndex, setStageIndex] = useState(0);

  const isAdmin = useMemo(() => {
    if (!user?.email) return false;
    return ADMIN_EMAILS.includes(user.email.trim().toLowerCase());
  }, [user]);

  useEffect(() => {
    const onHashChange = () => setRoute(window.location.hash || '#/');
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
    const settingsRef = doc(db, 'siteSettings', 'main');
    const unsubSettings = onSnapshot(
      settingsRef,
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
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setShipments(list);
      },
      () => {}
    );

    return () => {
      unsubSettings();
      unsubShipments();
    };
  }, []);

  const navigate = (hash) => {
    window.location.hash = hash;
    setRoute(hash);
  };

  const handleTrackSearch = (e) => {
    e.preventDefault();
    const cleaned = trackingCode.trim().toUpperCase();
    const found = shipments.find(
      (s) => (s.trackingNumber || s.id).toUpperCase() === cleaned
    );
    setSelectedShipment(found || { notFound: true, trackingNumber: cleaned });
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    const normalizedEmail = email.trim().toLowerCase();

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

  const handleResetPassword = async () => {
    setAuthError('');
    setAuthNotice('');
    const targetEmail = (email.trim() || 'globalflexlogistics@gmail.com').toLowerCase();
    try {
      await sendPasswordResetEmail(auth, targetEmail);
      setAuthNotice(`Password reset link sent to ${targetEmail}.`);
    } catch (err) {
      setAuthError(err.message || 'Could not send password reset email.');
    }
  };

  const handleSaveShipment = async (e) => {
    e.preventDefault();
    const code = newTracking.trim().toUpperCase();
    if (!code) return;

    await setDoc(
      doc(db, 'shipments', code),
      {
        trackingNumber: code,
        senderName: senderName.trim(),
        receiverName: receiverName.trim(),
        origin: origin.trim(),
        destination: destination.trim(),
        stageIndex: Number(stageIndex),
        stageLabel: SHIPMENT_STAGES[Number(stageIndex)] || SHIPMENT_STAGES[0],
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    setNewTracking('');
    setSenderName('');
    setReceiverName('');
    setOrigin('');
    setDestination('');
    setStageIndex(0);
  };

  const handleDeleteShipment = async (id) => {
    await deleteDoc(doc(db, 'shipments', id));
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    await setDoc(doc(db, 'siteSettings', 'main'), siteSettings, { merge: true });
    setAuthNotice('Site settings saved.');
  };

  const isAdminRoute = route.startsWith('#/admin');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Header */}
      <header className="bg-[#0b1f3a] text-white border-b-4 border-amber-400">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => navigate('#/')}
            className="flex items-center gap-3 text-left"
          >
            <div className="w-10 h-10 rounded-lg bg-amber-400 text-[#0b1f3a] flex items-center justify-center">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <div className="font-bold tracking-wide text-base sm:text-lg">
                {siteSettings.brandName}
              </div>
              <div className="text-xs text-amber-200">{siteSettings.hqLocation}</div>
            </div>
          </button>

          <nav className="flex items-center gap-2 text-sm">
            <button
              onClick={() => navigate('#/')}
              className="px-3 py-1.5 rounded hover:bg-white/10"
            >
              Track Cargo
            </button>
            <button
              onClick={() => navigate('#/admin')}
              className="px-3 py-1.5 rounded bg-amber-400 text-[#0b1f3a] font-semibold"
            >
              Admin Portal
            </button>
          </nav>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        {!isAdminRoute ? (
          <section className="space-y-8">
            <div className="bg-[#0b1f3a] text-white rounded-2xl p-6 sm:p-10 shadow">
              <h1 className="text-2xl sm:text-4xl font-bold">
                International Freight & Real-Time Shipment Tracking
              </h1>
              <p className="text-slate-200 mt-2 max-w-2xl">
                Enter your tracking number to view 8-stage progress and print a shipment receipt.
              </p>

              <form onSubmit={handleTrackSearch} className="mt-6 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
                  <input
                    value={trackingCode}
                    onChange={(e) => setTrackingCode(e.target.value)}
                    placeholder="e.g. GFL-2026-001"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg text-slate-900 bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-amber-400 text-[#0b1f3a] font-bold"
                >
                  Track Shipment
                </button>
              </form>
            </div>

            {selectedShipment?.notFound && (
              <div className="bg-white border border-red-200 text-red-700 rounded-xl p-4">
                No shipment found for <strong>{selectedShipment.trackingNumber}</strong>.
              </div>
            )}

            {selectedShipment && !selectedShipment.notFound && (
              <div className="bg-white rounded-2xl shadow border p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
                  <div>
                    <div className="text-xs uppercase text-slate-500">Tracking Number</div>
                    <h2 className="text-2xl font-bold text-[#0b1f3a]">
                      {selectedShipment.trackingNumber}
                    </h2>
                    <p className="text-sm text-slate-600">
                      {selectedShipment.origin} → {selectedShipment.destination}
                    </p>
                  </div>
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0b1f3a] text-white text-sm font-medium print:hidden"
                  >
                    <Printer className="w-4 h-4" />
                    Print Receipt
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-500">Sender:</span>{' '}
                    <strong>{selectedShipment.senderName || '—'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Receiver:</span>{' '}
                    <strong>{selectedShipment.receiverName || '—'}</strong>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {SHIPMENT_STAGES.map((label, idx) => {
                    const done = idx <= (selectedShipment.stageIndex ?? 0);
                    return (
                      <div
                        key={label}
                        className={`p-3 rounded-xl border text-sm ${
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
            )}
          </section>
        ) : !authReady ? (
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
              <div>
                <label className="block text-sm font-medium mb-1">Admin Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="globalflexlogistics@gmail.com"
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter Firebase password"
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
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
                onClick={handleResetPassword}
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
              <div className="flex items-center gap-2">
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

            {adminTab === 'shipments' ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form
                  onSubmit={handleSaveShipment}
                  className="bg-white p-5 rounded-xl border space-y-3"
                >
                  <h2 className="font-bold text-lg text-[#0b1f3a] flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    Create / Update Shipment
                  </h2>
                  <input
                    required
                    value={newTracking}
                    onChange={(e) => setNewTracking(e.target.value)}
                    placeholder="Tracking # (e.g. GFL-2026-001)"
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Sender Name"
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    value={receiverName}
                    onChange={(e) => setReceiverName(e.target.value)}
                    placeholder="Receiver Name"
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="Origin"
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="Destination"
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                  <select
                    value={stageIndex}
                    onChange={(e) => setStageIndex(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  >
                    {SHIPMENT_STAGES.map((label, idx) => (
                      <option key={label} value={idx}>
                        {idx + 1}. {label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-amber-400 text-[#0b1f3a] font-bold text-sm"
                  >
                    Save Shipment
                  </button>
                </form>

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
                              {SHIPMENT_STAGES[s.stageIndex ?? 0]}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setSelectedShipment(s);
                                navigate('#/');
                              }}
                              className="px-3 py-1.5 text-xs rounded border"
                            >
                              View / Receipt
                            </button>
                            <button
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
            ) : (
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
                <input
                  value={siteSettings.hqLocation}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, hqLocation: e.target.value })
                  }
                  placeholder="HQ Location"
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
      </main>

      {/* Footer */}
      <footer className="bg-[#0b1f3a] text-slate-300 text-sm border-t border-white/10 print:hidden">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            {siteSettings.brandName} • {siteSettings.supportEmail} • {siteSettings.phone}
          </div>
          <button
            onClick={() => navigate('#/admin')}
            className="text-amber-300 underline"
          >
            Admin Portal
          </button>
        </div>
      </footer>
    </div>
  );
}
