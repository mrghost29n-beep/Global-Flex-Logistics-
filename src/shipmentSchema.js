export const SHIPMENT_CATEGORIES = [
  "Pet Shipping",
  "Live Animal Transport",
  "Livestock Shipping",
  "Air Freight",
  "Sea Freight",
  "Land Transportation",
  "Product Shipping",
  "Cargo Shipping",
  "Package Delivery",
  "Other",
];

export const PRIORITY_LEVELS = ["Standard", "Express", "Urgent"];

export const PAYMENT_STATUSES = [
  "Unpaid",
  "Partially Paid",
  "Paid",
  "Refunded",
  "Payment Pending",
];

export const TRACKING_STATUSES = [
  { label: "Booking Confirmed", note: "Shipment registration has been completed." },
  { label: "Shipment Received", note: "Shipment has been received by the logistics company." },
  { label: "Processing", note: "Shipment is being prepared for transportation." },
  { label: "In Transit", note: "Shipment is currently moving towards its destination." },
  { label: "At Transit Facility", note: "Shipment has arrived at an intermediate facility." },
  { label: "Customs Clearance", note: "Shipment is undergoing customs processing." },
  { label: "Departed Facility", note: "Shipment has left its current facility." },
  { label: "Arrived at Destination Facility", note: "Shipment has reached its destination facility." },
  { label: "Out for Delivery", note: "Shipment is on its final delivery journey." },
  { label: "Delivered", note: "Shipment has been successfully delivered." },
  { label: "Delivery Attempted", note: "Delivery was attempted but not completed." },
  { label: "On Hold", note: "Shipment is temporarily delayed." },
  { label: "Exception", note: "An issue requiring attention has occurred." },
];

export function generateTrackingNumber(prefix = "GFL") {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${year}-${rand}`;
}

export function normalizeTrackingId(value = "") {
  return value.trim().toUpperCase();
}

export function normalizeEmail(value = "") {
  return String(value).trim().toLowerCase();
}

export function buildPublicShipmentPayload(form = {}) {
  const trackingNumber = normalizeTrackingId(
    form.trackingNumber || generateTrackingNumber()
  );
  const customerEmail = normalizeEmail(form.customerEmail);
  const documents = Array.isArray(form.documents) ? form.documents : [];

  return {
    trackingNumber,
    customerEmail,
    category: form.category || "Other",
    title: (form.title || "").trim(),
    referenceNumber: (form.referenceNumber || "").trim(),
    shippingMethod: (form.shippingMethod || "").trim(),
    priority: form.priority || "Standard",
    status: form.status || "Booking Confirmed",
    currentLocation: (form.currentLocation || "").trim(),
    originCountry: (form.originCountry || "").trim(),
    originCity: (form.originCity || "").trim(),
    destinationCountry: (form.destinationCountry || "").trim(),
    destinationCity: (form.destinationCity || "").trim(),
    registeredDate: form.registeredDate || "",
    pickupDate: form.pickupDate || "",
    estimatedDeliveryDate: form.estimatedDeliveryDate || "",
    senderDisplayName: (form.senderName || "").trim(),
    receiverDisplayName: (form.receiverName || "").trim(),
    archived: Boolean(form.archived),
    customerDocuments: documents.filter((doc) => doc && doc.customerVisible),
    updatedAt: new Date().toISOString(),
  };
}

export function buildPrivateShipmentPayload(form = {}) {
  const trackingNumber = normalizeTrackingId(
    form.trackingNumber || generateTrackingNumber()
  );
  const totalCost = Number(form.totalCost || 0);
  const amountPaid = Number(form.amountPaid || 0);
  const additionalCharges = Number(form.additionalCharges || 0);
  const insuranceCost = Number(form.insuranceCost || 0);
  const customsDuty = Number(form.customsDuty || 0);
  const balance = Math.max(
    0,
    totalCost + additionalCharges + insuranceCost + customsDuty - amountPaid
  );
  const documents = Array.isArray(form.documents) ? form.documents : [];

  return {
    trackingNumber,
    customerEmail: normalizeEmail(form.customerEmail),
    general: {
      pickupAddress: (form.pickupAddress || "").trim(),
      deliveryAddress: (form.deliveryAddress || "").trim(),
      lat: form.lat ?? "",
      lng: form.lng ?? "",
    },
    sender: {
      fullName: (form.senderName || "").trim(),
      company: (form.senderCompany || "").trim(),
      email: (form.senderEmail || "").trim(),
      phone: (form.senderPhone || "").trim(),
      country: (form.senderCountry || "").trim(),
      state: (form.senderState || "").trim(),
      city: (form.senderCity || "").trim(),
      address: (form.senderAddress || "").trim(),
      postalCode: (form.senderPostalCode || "").trim(),
    },
    receiver: {
      fullName: (form.receiverName || "").trim(),
      company: (form.receiverCompany || "").trim(),
      email: (form.receiverEmail || "").trim(),
      phone: (form.receiverPhone || "").trim(),
      country: (form.receiverCountry || "").trim(),
      state: (form.receiverState || "").trim(),
      city: (form.receiverCity || "").trim(),
      address: (form.receiverAddress || "").trim(),
      postalCode: (form.receiverPostalCode || "").trim(),
    },
    cargo: form.cargo || {},
    categoryDetails: form.categoryDetails || {},
    transport: form.transport || {},
    financials: {
      totalCost,
      currency: form.currency || "USD",
      amountPaid,
      balance,
      paymentStatus: form.paymentStatus || "Unpaid",
      paymentMethod: (form.paymentMethod || "").trim(),
      paymentReference: (form.paymentReference || "").trim(),
      paymentDate: form.paymentDate || "",
      additionalCharges,
      insuranceCost,
      customsDuty,
      internalFinancialNotes: form.internalFinancialNotes || "",
    },
    internalNotes: form.internalNotes || "",
    documents,
    updatedAt: new Date().toISOString(),
  };
}