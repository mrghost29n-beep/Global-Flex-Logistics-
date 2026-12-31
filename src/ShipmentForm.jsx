import React, { useState } from "react";
import {
  SHIPMENT_CATEGORIES,
  PRIORITY_LEVELS,
  PAYMENT_STATUSES,
  TRACKING_STATUSES,
  generateTrackingNumber,
} from "../shipmentSchema";

const EMPTY_FORM = {
  trackingNumber: generateTrackingNumber(),
  customerEmail: "",
  category: "Pet Shipping",
  title: "",
  referenceNumber: "",
  shippingMethod: "Air Freight",
  registeredDate: new Date().toISOString().slice(0, 10),
  pickupDate: "",
  estimatedDeliveryDate: "",
  priority: "Standard",
  status: "Booking Confirmed",
  currentLocation: "",
  originCountry: "",
  originCity: "",
  destinationCountry: "",
  destinationCity: "",
  pickupAddress: "",
  deliveryAddress: "",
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
  const [form, setForm] = useState(() => ({
    ...EMPTY_FORM,
    ...(initialValue || {}),
    cargo: { ...EMPTY_FORM.cargo, ...(initialValue?.cargo || {}) },
    categoryDetails: {
      ...EMPTY_FORM.categoryDetails,
      ...(initialValue?.categoryDetails || {}),
    },
    transport: { ...EMPTY_FORM.transport, ...(initialValue?.transport || {}) },
  }));

  const setField = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const setNested = (group, key, value) =>
    setForm((prev) => ({
      ...prev,
      [group]: { ...prev[group], [key]: value },
    }));

  const isPetOrAnimal = [
    "Pet Shipping",
    "Live Animal Transport",
  ].includes(form.category);
  const isLivestock = form.category === "Livestock Shipping";
  const isCargo = [
    "Air Freight",
    "Sea Freight",
    "Land Transportation",
    "Cargo Shipping",
  ].includes(form.category);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold">Create / Update Shipment</h3>
        <button
          type="button"
          onClick={() => setField("trackingNumber", generateTrackingNumber())}
          className="rounded border px-3 py-1 text-sm"
        >
          Regenerate Tracking #
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          required
          placeholder="Tracking Number"
          value={form.trackingNumber}
          onChange={(e) => setField("trackingNumber", e.target.value)}
          className="rounded border p-2"
        />
        <input
          type="email"
          placeholder="Customer Portal Email"
          value={form.customerEmail}
          onChange={(e) => setField("customerEmail", e.target.value)}
          className="rounded border p-2"
        />
        <select
          value={form.category}
          onChange={(e) => setField("category", e.target.value)}
          className="rounded border p-2"
        >
          {SHIPMENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={form.priority}
          onChange={(e) => setField("priority", e.target.value)}
          className="rounded border p-2"
        >
          {PRIORITY_LEVELS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <input
          required
          placeholder="Shipment Title / Description"
          value={form.title}
          onChange={(e) => setField("title", e.target.value)}
          className="rounded border p-2"
        />
        <select
          value={form.status}
          onChange={(e) => setField("status", e.target.value)}
          className="rounded border p-2"
        >
          {TRACKING_STATUSES.map((s) => (
            <option key={s.label} value={s.label}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          placeholder="Origin Country"
          value={form.originCountry}
          onChange={(e) => setField("originCountry", e.target.value)}
          className="rounded border p-2"
        />
        <input
          placeholder="Origin City"
          value={form.originCity}
          onChange={(e) => setField("originCity", e.target.value)}
          className="rounded border p-2"
        />
        <input
          placeholder="Destination Country"
          value={form.destinationCountry}
          onChange={(e) => setField("destinationCountry", e.target.value)}
          className="rounded border p-2"
        />
        <input
          placeholder="Destination City"
          value={form.destinationCity}
          onChange={(e) => setField("destinationCity", e.target.value)}
          className="rounded border p-2"
        />
        <input
          placeholder="Current Location"
          value={form.currentLocation}
          onChange={(e) => setField("currentLocation", e.target.value)}
          className="rounded border p-2"
        />
        <input
          type="date"
          value={form.estimatedDeliveryDate}
          onChange={(e) => setField("estimatedDeliveryDate", e.target.value)}
          className="rounded border p-2"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          placeholder="Sender Full Name"
          value={form.senderName}
          onChange={(e) => setField("senderName", e.target.value)}
          className="rounded border p-2"
        />
        <input
          placeholder="Receiver Full Name"
          value={form.receiverName}
          onChange={(e) => setField("receiverName", e.target.value)}
          className="rounded border p-2"
        />
        <input
          placeholder="Complete Pickup Address"
          value={form.pickupAddress}
          onChange={(e) => setField("pickupAddress", e.target.value)}
          className="rounded border p-2"
        />
        <input
          placeholder="Complete Delivery Address"
          value={form.deliveryAddress}
          onChange={(e) => setField("deliveryAddress", e.target.value)}
          className="rounded border p-2"
        />
      </div>

      {isPetOrAnimal && (
        <div className="grid gap-3 rounded bg-slate-50 p-3 sm:grid-cols-2">
          <input
            placeholder="Pet Name"
            value={form.categoryDetails.petName}
            onChange={(e) =>
              setNested("categoryDetails", "petName", e.target.value)
            }
            className="rounded border p-2"
          />
          <input
            placeholder="Species & Breed"
            value={form.categoryDetails.breed}
            onChange={(e) =>
              setNested("categoryDetails", "breed", e.target.value)
            }
            className="rounded border p-2"
          />
          <input
            placeholder="Microchip #"
            value={form.categoryDetails.microchip}
            onChange={(e) =>
              setNested("categoryDetails", "microchip", e.target.value)
            }
            className="rounded border p-2"
          />
          <input
            placeholder="Emergency Contact"
            value={form.categoryDetails.emergencyContact}
            onChange={(e) =>
              setNested("categoryDetails", "emergencyContact", e.target.value)
            }
            className="rounded border p-2"
          />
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
            className="rounded border p-2"
          />
          <input
            placeholder="Tag / ID Numbers"
            value={form.categoryDetails.tagNumbers}
            onChange={(e) =>
              setNested("categoryDetails", "tagNumbers", e.target.value)
            }
            className="rounded border p-2"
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
            className="rounded border p-2"
          />
          <input
            placeholder="Containers"
            value={form.categoryDetails.containers}
            onChange={(e) =>
              setNested("categoryDetails", "containers", e.target.value)
            }
            className="rounded border p-2"
          />
        </div>
      )}

      <div className="grid gap-3 rounded bg-amber-50/60 p-3 sm:grid-cols-3">
        <input
          type="number"
          placeholder="Total Cost"
          value={form.totalCost}
          onChange={(e) => setField("totalCost", e.target.value)}
          className="rounded border p-2"
        />
        <input
          type="number"
          placeholder="Amount Paid"
          value={form.amountPaid}
          onChange={(e) => setField("amountPaid", e.target.value)}
          className="rounded border p-2"
        />
        <select
          value={form.paymentStatus}
          onChange={(e) => setField("paymentStatus", e.target.value)}
          className="rounded border p-2"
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
        className="w-full rounded border p-2"
        rows={3}
      />

      <button
        type="submit"
        disabled={saving}
        className="rounded bg-blue-600 px-4 py-2 font-medium text-white disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Shipment"}
      </button>
    </form>
  );
}
