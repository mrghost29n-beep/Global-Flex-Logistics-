import React, { useState } from "react";
import {
  SHIPMENT_CATEGORIES,
  PRIORITY_LEVELS,
  PAYMENT_STATUSES,
  TRACKING_STATUSES,
  generateTrackingNumber,
} from "./shipmentSchema";

const DELIVERY_MODES = [
  "Air Freight",
  "Ocean Freight",
  "Land Freight",
  "Express Courier",
];

const EMPTY_FORM = {
  trackingNumber: generateTrackingNumber(),
  customerEmail: "",
  category: "Pet Shipping",
  title: "",
  referenceNumber: "",
  shippingMethod: "Air Freight",
  registeredDate: new Date().toISOString().slice(0, 10),
  shippedDate: "",
  pickupDate: "",
  estimatedDeliveryDate: "",
  priority: "Standard",
  status: "Booking Confirmed",
  currentLocation: "",
  statusNote: "",
  originCountry: "",
  originCity: "",
  destinationCountry: "",
  destinationCity: "",
  pickupAddress: "",
  deliveryAddress: "",
  originLat: "",
  originLng: "",
  destinationLat: "",
  destinationLng: "",
  lat: "",
  lng: "",
  senderName: "",
  senderCompany: "",
  senderEmail: "",
  senderPhone: "",
  senderCountry: "",
  senderState: "",
  senderCity: "",
  senderAddress: "",
  senderPostalCode: "",
  receiverName: "",
  receiverCompany: "",
  receiverEmail: "",
  receiverPhone: "",
  receiverCountry: "",
  receiverState: "",
  receiverCity: "",
  receiverAddress: "",
  receiverPostalCode: "",
  cargo: {
    itemName: "",
    description: "",
    quantity: 1,
    weight: "",
    weightUnit: "kg",
    dimensions: "",
    packagesCount: 1,
    packagingType: "",
    declaredValue: "",
    currency: "USD",
    fragile: false,
    temperatureControlled: false,
    handlingNotes: "",
  },
  categoryDetails: {
    petName: "",
    species: "",
    breed: "",
    gender: "",
    ageOrDob: "",
    color: "",
    microchip: "",
    crateInfo: "",
    feedingNotes: "",
    emergencyContact: "",
    animalCount: "",
    tagNumbers: "",
    permits: "",
    pallets: "",
    containers: "",
    grossWeight: "",
    netWeight: "",
    customsDeclaration: "",
  },
  transport: {
    company: "",
    carrier: "",
    flightNumber: "",
    vesselName: "",
    containerNumber: "",
    vehicleReg: "",
    driverName: "",
    departureTerminal: "",
    arrivalTerminal: "",
    departureDate: "",
    arrivalDate: "",
    transitLocations: "",
    customsStatus: "",
    referenceNumber: "",
  },
  totalCost: "",
  currency: "USD",
  amountPaid: "",
  paymentStatus: "Unpaid",
  paymentMethod: "",
  paymentReference: "",
  paymentDate: "",
  additionalCharges: "",
  insuranceCost: "",
  customsDuty: "",
  internalFinancialNotes: "",
  internalNotes: "",
  archived: false,
  documents: [],
};

export default function ShipmentForm({ initialValue, onSave, saving }) {
  const [form, setForm] = useState(() => {
    const init = initialValue || {};
    const sender = init.parties?.sender || {};
    const receiver = init.parties?.receiver || {};
    const general = init.general || {};
    return {
      ...EMPTY_FORM,
      ...init,
      shippedDate: init.shippedDate ?? general.shippedDate ?? "",
      pickupDate: init.pickupDate ?? general.pickupDate ?? "",
      estimatedDeliveryDate:
        init.estimatedDeliveryDate ?? general.expectedDelivery ?? "",
      statusNote: init.statusNote ?? general.statusNote ?? "",
      originLat: init.originLat ?? general.originLat ?? "",
      originLng: init.originLng ?? general.originLng ?? "",
      destinationLat: init.destinationLat ?? general.destinationLat ?? "",
      destinationLng: init.destinationLng ?? general.destinationLng ?? "",
      lat: init.lat ?? general.lat ?? "",
      lng: init.lng ?? general.lng ?? "",
      senderName: init.senderName ?? sender.name ?? "",
      senderCompany: init.senderCompany ?? sender.company ?? "",
      senderEmail: init.senderEmail ?? sender.email ?? "",
      senderPhone: init.senderPhone ?? sender.phone ?? "",
      senderCountry: init.senderCountry ?? sender.country ?? "",
      senderState: init.senderState ?? sender.state ?? "",
      senderCity: init.senderCity ?? sender.city ?? "",
      senderPostalCode: init.senderPostalCode ?? sender.postalCode ?? "",
      senderAddress: init.senderAddress ?? sender.address ?? "",
      receiverName: init.receiverName ?? receiver.name ?? "",
      receiverCompany: init.receiverCompany ?? receiver.company ?? "",
      receiverEmail: init.receiverEmail ?? receiver.email ?? "",
      receiverPhone: init.receiverPhone ?? receiver.phone ?? "",
      receiverCountry: init.receiverCountry ?? receiver.country ?? "",
      receiverState: init.receiverState ?? receiver.state ?? "",
      receiverCity: init.receiverCity ?? receiver.city ?? "",
      receiverPostalCode: init.receiverPostalCode ?? receiver.postalCode ?? "",
      receiverAddress: init.receiverAddress ?? receiver.address ?? "",
      cargo: { ...EMPTY_FORM.cargo, ...(init.cargo || {}) },
      categoryDetails: {
        ...EMPTY_FORM.categoryDetails,
        ...(init.categoryDetails || {}),
      },
      transport: { ...EMPTY_FORM.transport, ...(init.transport || {}) },
    };
  });

  const setField = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const setNested = (group, key, value) =>
    setForm((prev) => ({
      ...prev,
      [group]: { ...prev[group], [key]: value },
    }));

  const isPetOrAnimal = ["Pet Shipping", "Live Animal Transport"].includes(
    form.category
  );
  const isLivestock = form.category === "Livestock Shipping";
  const isCargo = [
    "Air Freight",
    "Sea Freight",
    "Land Transportation",
    "Cargo Shipping",
  ].includes(form.category);

  const handleSubmit = (e) => {
    e.preventDefault();
    const originLabel =
      [form.originCity, form.originCountry].filter(Boolean).join(", ") || "";
    const destinationLabel =
      [form.destinationCity, form.destinationCountry].filter(Boolean).join(", ") ||
      "";

    const senderObj = {
      name: form.senderName,
      company: form.senderCompany,
      email: form.senderEmail,
      phone: form.senderPhone,
      country: form.senderCountry,
      state: form.senderState,
      city: form.senderCity,
      postalCode: form.senderPostalCode,
      address: form.senderAddress || form.pickupAddress,
    };

    const receiverObj = {
      name: form.receiverName,
      company: form.receiverCompany,
      email: form.receiverEmail,
      phone: form.receiverPhone,
      country: form.receiverCountry,
      state: form.receiverState,
      city: form.receiverCity,
      postalCode: form.receiverPostalCode,
      address: form.receiverAddress || form.deliveryAddress,
    };

    onSave({
      ...form,
      trackingNumber: String(form.trackingNumber || "").trim().toUpperCase(),
      origin: originLabel,
      destination: destinationLabel,
      mode: form.shippingMethod,
      expectedDelivery: form.estimatedDeliveryDate,
      senderDisplayName: form.senderName,
      receiverDisplayName: form.receiverName,
      general: {
        ...(initialValue?.general || {}),
        shippedDate: form.shippedDate,
        pickupDate: form.pickupDate,
        expectedDelivery: form.estimatedDeliveryDate,
        statusNote: form.statusNote,
        originLat: form.originLat,
        originLng: form.originLng,
        destinationLat: form.destinationLat,
        destinationLng: form.destinationLng,
        lat: form.lat || form.originLat,
        lng: form.lng || form.originLng,
      },
      parties: {
        sender: senderObj,
        receiver: receiverObj,
      },
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-xl border bg-white p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-[#0b1f3a]">
          Create / Update Shipment
        </h3>
        <button
          type="button"
          onClick={() => setField("trackingNumber", generateTrackingNumber())}
          className="rounded border px-3 py-1 text-sm"
        >
          Regenerate Tracking #
        </button>
      </div>

      {/* Core Tracking & Parcel Info */}
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          required
          placeholder="Tracking Number"
          value={form.trackingNumber}
          onChange={(e) => setField("trackingNumber", e.target.value)}
          className="rounded border p-2 text-sm uppercase"
        />
        <input
          type="email"
          placeholder="Customer Portal Email"
          value={form.customerEmail}
          onChange={(e) => setField("customerEmail", e.target.value)}
          className="rounded border p-2 text-sm"
        />
        <select
          value={form.category}
          onChange={(e) => setField("category", e.target.value)}
          className="rounded border bg-white p-2 text-sm"
        >
          {SHIPMENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={form.shippingMethod}
          onChange={(e) => setField("shippingMethod", e.target.value)}
          className="rounded border bg-white p-2 text-sm"
        >
          {DELIVERY_MODES.map((m) => (
            <option key={m} value={m}>
              Delivery Mode: {m}
            </option>
          ))}
        </select>
        <select
          value={form.priority}
          onChange={(e) => setField("priority", e.target.value)}
          className="rounded border bg-white p-2 text-sm"
        >
          {PRIORITY_LEVELS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select
          value={form.status}
          onChange={(e) => setField("status", e.target.value)}
          className="rounded border bg-white p-2 text-sm"
        >
          {TRACKING_STATUSES.map((s) => (
            <option key={s.label} value={s.label}>
              {s.label}
            </option>
          ))}
        </select>
        <input
          required
          placeholder="Shipment Title / Description"
          value={form.title}
          onChange={(e) => setField("title", e.target.value)}
          className="rounded border p-2 text-sm"
        />
        <input
          placeholder="Weight (e.g. 12 kg or N/A)"
          value={form.cargo.weight}
          onChange={(e) => setNested("cargo", "weight", e.target.value)}
          className="rounded border p-2 text-sm"
        />
      </div>

      {/* Dates & Status History Note */}
      <div className="grid gap-3 rounded bg-slate-50 p-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Pickup Date &amp; Time
          </label>
          <input
            placeholder="e.g. Dec 26, 2026 - 09:00 AM"
            value={form.pickupDate}
            onChange={(e) => setField("pickupDate", e.target.value)}
            className="w-full rounded border bg-white p-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Shipped Date
          </label>
          <input
            placeholder="e.g. Dec 29, 2026 - 5:00 PM"
            value={form.shippedDate}
            onChange={(e) => setField("shippedDate", e.target.value)}
            className="w-full rounded border bg-white p-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Expected Delivery
          </label>
          <input
            placeholder="e.g. Jan 01, 2027 - 6:30 PM"
            value={form.estimatedDeliveryDate}
            onChange={(e) => setField("estimatedDeliveryDate", e.target.value)}
            className="w-full rounded border bg-white p-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Current Location
          </label>
          <input
            placeholder="e.g. Texas"
            value={form.currentLocation}
            onChange={(e) => setField("currentLocation", e.target.value)}
            className="w-full rounded border bg-white p-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <input
            placeholder="Shipment History Note (e.g. Your shipment has been confirmed and is being processed.)"
            value={form.statusNote}
            onChange={(e) => setField("statusNote", e.target.value)}
            className="w-full rounded border bg-white p-2 text-sm"
          />
        </div>
      </div>

      {/* Route & Coordinates */}
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          placeholder="Origin Country"
          value={form.originCountry}
          onChange={(e) => setField("originCountry", e.target.value)}
          className="rounded border p-2 text-sm"
        />
        <input
          placeholder="Origin City / State"
          value={form.originCity}
          onChange={(e) => setField("originCity", e.target.value)}
          className="rounded border p-2 text-sm"
        />
        <input
          placeholder="Destination Country"
          value={form.destinationCountry}
          onChange={(e) => setField("destinationCountry", e.target.value)}
          className="rounded border p-2 text-sm"
        />
        <input
          placeholder="Destination City / State"
          value={form.destinationCity}
          onChange={(e) => setField("destinationCity", e.target.value)}
          className="rounded border p-2 text-sm"
        />
        <input
          placeholder="Origin Lat (e.g. 31.9686)"
          value={form.originLat}
          onChange={(e) => setField("originLat", e.target.value)}
          className="rounded border p-2 text-sm"
        />
        <input
          placeholder="Origin Lng (e.g. -99.9018)"
          value={form.originLng}
          onChange={(e) => setField("originLng", e.target.value)}
          className="rounded border p-2 text-sm"
        />
        <input
          placeholder="Destination Lat (e.g. 40.0583)"
          value={form.destinationLat}
          onChange={(e) => setField("destinationLat", e.target.value)}
          className="rounded border p-2 text-sm"
        />
        <input
          placeholder="Destination Lng (e.g. -74.1371)"
          value={form.destinationLng}
          onChange={(e) => setField("destinationLng", e.target.value)}
          className="rounded border p-2 text-sm"
        />
      </div>

      {/* Sender Information */}
      <div className="space-y-3 rounded-lg border bg-slate-50 p-3">
        <div className="text-xs font-bold uppercase tracking-wider text-[#0b1f3a]">
          Sender Information
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            placeholder="Sender Full Name"
            value={form.senderName}
            onChange={(e) => setField("senderName", e.target.value)}
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            placeholder="Sender Company (optional)"
            value={form.senderCompany}
            onChange={(e) => setField("senderCompany", e.target.value)}
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            type="email"
            placeholder="Sender Email"
            value={form.senderEmail}
            onChange={(e) => setField("senderEmail", e.target.value)}
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            placeholder="Sender Phone"
            value={form.senderPhone}
            onChange={(e) => setField("senderPhone", e.target.value)}
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            placeholder="Sender Country"
            value={form.senderCountry}
            onChange={(e) => setField("senderCountry", e.target.value)}
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            placeholder="Sender State / Region"
            value={form.senderState}
            onChange={(e) => setField("senderState", e.target.value)}
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            placeholder="Sender City"
            value={form.senderCity}
            onChange={(e) => setField("senderCity", e.target.value)}
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            placeholder="Sender Postal / ZIP Code"
            value={form.senderPostalCode}
            onChange={(e) => setField("senderPostalCode", e.target.value)}
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            placeholder="Complete Pickup / Sender Address"
            value={form.pickupAddress}
            onChange={(e) => {
              setField("pickupAddress", e.target.value);
              setField("senderAddress", e.target.value);
            }}
            className="rounded border bg-white p-2 text-sm sm:col-span-2"
          />
        </div>
      </div>

      {/* Receiver Information */}
      <div className="space-y-3 rounded-lg border bg-slate-50 p-3">
        <div className="text-xs font-bold uppercase tracking-wider text-[#0b1f3a]">
          Receiver Information
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            placeholder="Receiver Full Name"
            value={form.receiverName}
            onChange={(e) => setField("receiverName", e.target.value)}
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            placeholder="Receiver Company (optional)"
            value={form.receiverCompany}
            onChange={(e) => setField("receiverCompany", e.target.value)}
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            type="email"
            placeholder="Receiver Email"
            value={form.receiverEmail}
            onChange={(e) => setField("receiverEmail", e.target.value)}
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            placeholder="Receiver Phone"
            value={form.receiverPhone}
            onChange={(e) => setField("receiverPhone", e.target.value)}
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            placeholder="Receiver Country"
            value={form.receiverCountry}
            onChange={(e) => setField("receiverCountry", e.target.value)}
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            placeholder="Receiver State / Region"
            value={form.receiverState}
            onChange={(e) => setField("receiverState", e.target.value)}
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            placeholder="Receiver City"
            value={form.receiverCity}
            onChange={(e) => setField("receiverCity", e.target.value)}
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            placeholder="Receiver Postal / ZIP Code"
            value={form.receiverPostalCode}
            onChange={(e) => setField("receiverPostalCode", e.target.value)}
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            placeholder="Complete Delivery / Receiver Address"
            value={form.deliveryAddress}
            onChange={(e) => {
              setField("deliveryAddress", e.target.value);
              setField("receiverAddress", e.target.value);
            }}
            className="rounded border bg-white p-2 text-sm sm:col-span-2"
          />
        </div>
      </div>

      {/* Pet / Animal Details */}
      {isPetOrAnimal && (
        <div className="space-y-3 rounded-lg border bg-amber-50/40 p-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#0b1f3a]">
            Pet / Animal Information
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              placeholder="Pet Name"
              value={form.categoryDetails.petName}
              onChange={(e) =>
                setNested("categoryDetails", "petName", e.target.value)
              }
              className="rounded border bg-white p-2 text-sm"
            />
            <input
              placeholder="Species (e.g. Dog, Cat, Bird)"
              value={form.categoryDetails.species}
              onChange={(e) =>
                setNested("categoryDetails", "species", e.target.value)
              }
              className="rounded border bg-white p-2 text-sm"
            />
            <input
              placeholder="Breed"
              value={form.categoryDetails.breed}
              onChange={(e) =>
                setNested("categoryDetails", "breed", e.target.value)
              }
              className="rounded border bg-white p-2 text-sm"
            />
            <input
              placeholder="Gender (e.g. Male / Female)"
              value={form.categoryDetails.gender}
              onChange={(e) =>
                setNested("categoryDetails", "gender", e.target.value)
              }
              className="rounded border bg-white p-2 text-sm"
            />
            <input
              placeholder="Age or Date of Birth"
              value={form.categoryDetails.ageOrDob}
              onChange={(e) =>
                setNested("categoryDetails", "ageOrDob", e.target.value)
              }
              className="rounded border bg-white p-2 text-sm"
            />
            <input
              placeholder="Color / Markings"
              value={form.categoryDetails.color}
              onChange={(e) =>
                setNested("categoryDetails", "color", e.target.value)
              }
              className="rounded border bg-white p-2 text-sm"
            />
            <input
              placeholder="Microchip #"
              value={form.categoryDetails.microchip}
              onChange={(e) =>
                setNested("categoryDetails", "microchip", e.target.value)
              }
              className="rounded border bg-white p-2 text-sm"
            />
            <input
              placeholder="Crate Info / Dimensions"
              value={form.categoryDetails.crateInfo}
              onChange={(e) =>
                setNested("categoryDetails", "crateInfo", e.target.value)
              }
              className="rounded border bg-white p-2 text-sm"
            />
            <input
              placeholder="Emergency Contact"
              value={form.categoryDetails.emergencyContact}
              onChange={(e) =>
                setNested("categoryDetails", "emergencyContact", e.target.value)
              }
              className="rounded border bg-white p-2 text-sm"
            />
            <input
              placeholder="Health / Import Permits"
              value={form.categoryDetails.permits}
              onChange={(e) =>
                setNested("categoryDetails", "permits", e.target.value)
              }
              className="rounded border bg-white p-2 text-sm"
            />
            <input
              placeholder="Feeding & Care Notes"
              value={form.categoryDetails.feedingNotes}
              onChange={(e) =>
                setNested("categoryDetails", "feedingNotes", e.target.value)
              }
              className="rounded border bg-white p-2 text-sm sm:col-span-2"
            />
          </div>
        </div>
      )}

      {isLivestock && (
        <div className="grid gap-3 rounded bg-slate-50 p-3 sm:grid-cols-2">
          <input
            placeholder="Number of Animals"
            value={form.categoryDetails.animalCount}
            onChange={(e) =>
              setNested("categoryDetails", "animalCount", e.target.value)
            }
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            placeholder="Tag / ID Numbers"
            value={form.categoryDetails.tagNumbers}
            onChange={(e) =>
              setNested("categoryDetails", "tagNumbers", e.target.value)
            }
            className="rounded border bg-white p-2 text-sm"
          />
        </div>
      )}

      {isCargo && (
        <div className="grid gap-3 rounded bg-slate-50 p-3 sm:grid-cols-2">
          <input
            placeholder="Pallets"
            value={form.categoryDetails.pallets}
            onChange={(e) =>
              setNested("categoryDetails", "pallets", e.target.value)
            }
            className="rounded border bg-white p-2 text-sm"
          />
          <input
            placeholder="Containers"
            value={form.categoryDetails.containers}
            onChange={(e) =>
              setNested("categoryDetails", "containers", e.target.value)
            }
            className="rounded border bg-white p-2 text-sm"
          />
        </div>
      )}

      {/* Financials */}
      <div className="grid gap-3 rounded bg-amber-50/60 p-3 sm:grid-cols-3">
        <input
          type="number"
          placeholder="Total Cost"
          value={form.totalCost}
          onChange={(e) => setField("totalCost", e.target.value)}
          className="rounded border bg-white p-2 text-sm"
        />
        <input
          type="number"
          placeholder="Amount Paid"
          value={form.amountPaid}
          onChange={(e) => setField("amountPaid", e.target.value)}
          className="rounded border bg-white p-2 text-sm"
        />
        <select
          value={form.paymentStatus}
          onChange={(e) => setField("paymentStatus", e.target.value)}
          className="rounded border bg-white p-2 text-sm"
        >
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <textarea
        placeholder="Internal Admin Notes (never shown to customers)"
        value={form.internalNotes}
        onChange={(e) => setField("internalNotes", e.target.value)}
        className="w-full rounded border p-2 text-sm"
        rows={3}
      />

      <button
        type="submit"
        disabled={saving}
        className="rounded bg-[#0b1f3a] px-4 py-2 font-medium text-white disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Shipment"}
      </button>
    </form>
  );
}