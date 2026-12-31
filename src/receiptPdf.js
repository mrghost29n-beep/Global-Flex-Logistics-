import { jsPDF } from 'jspdf';

function safe(val, fallback = '—') {
  if (val === null || val === undefined || val === '') return fallback;
  return String(val);
}

function formatLocation(party = {}, fallback = {}) {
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

export function downloadShipmentReceiptPdf({
  shipment,
  history = [],
  siteSettings = {},
}) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  const navy = [11, 31, 58];
  const amber = [245, 158, 11];
  const slate = [71, 85, 105];
  const border = [226, 232, 240];
  const lightBg = [248, 250, 252];

  const trackingId = safe(shipment.trackingNumber || shipment.id, 'RECEIPT');
  const sender = shipment.parties?.sender || {};
  const receiver = shipment.parties?.receiver || {};
  const general = shipment.general || {};
  const pet = shipment.categoryDetails || {};

  const ensureSpace = (needed = 60) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      y = 48;
    }
  };

  // Header banner
  doc.setFillColor(...navy);
  doc.rect(0, 0, pageWidth, 96, 'F');
  doc.setFillColor(...amber);
  doc.rect(0, 96, pageWidth, 5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(safe(siteSettings.brandName, 'Global Flex Logistics Agency'), margin, 38);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(253, 230, 138);
  doc.text('OFFICIAL SHIPMENT & PAYMENT RECEIPT', margin, 56);

  doc.setTextColor(226, 232, 240);
  doc.setFontSize(9);
  doc.text(
    `${safe(siteSettings.supportEmail)}  |  ${safe(siteSettings.phone)}`,
    margin,
    76
  );

  // Tracking badge
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(253, 230, 138);
  doc.text('TRACKING NUMBER', pageWidth - margin, 38, { align: 'right' });
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text(trackingId, pageWidth - margin, 56, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  doc.text(`Issued: ${new Date().toLocaleString()}`, pageWidth - margin, 76, {
    align: 'right',
  });

  y = 122;

  const drawSectionTitle = (title) => {
    ensureSpace(32);
    doc.setFillColor(...navy);
    doc.rect(margin, y, 4, 16, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...navy);
    doc.text(title.toUpperCase(), margin + 10, y + 12);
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
        doc.setFillColor(...lightBg);
        doc.setDrawColor(...border);
        doc.roundedRect(x, y, colW, rowH, 4, 4, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(...slate);
        doc.text(String(label).toUpperCase(), x + 10, y + 13);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(...navy);
        const lines = doc.splitTextToSize(safe(value), colW - 20);
        doc.text(lines.slice(0, 2), x + 10, y + 27);
      });

      y += rowH + 8;
    }
  };

  drawKeyValueGrid([
    ['Tracking Status', safe(shipment.status || shipment.stageLabel, 'Booking Confirmed')],
    ['Payment Status', safe(shipment.paymentStatus, 'Paid')],
    ['Current Location', safe(shipment.currentLocation || shipment.origin, '—')],
    ['Delivery Mode', safe(shipment.mode || shipment.shippingMethod, 'Air Freight')],
    ['Origin', safe(shipment.origin || shipment.originCity)],
    ['Destination', safe(shipment.destination || shipment.destinationCity)],
  ]);

  // Sender & Receiver cards
  drawSectionTitle('Sender & Receiver Information');
  ensureSpace(124);
  const cardGap = 14;
  const cardW = (contentWidth - cardGap) / 2;
  const cardH = 116;

  const senderLines = [
    safe(sender.name || shipment.senderName || shipment.senderDisplayName),
    (sender.company || shipment.senderCompany)
      ? `Company: ${sender.company || shipment.senderCompany}`
      : null,
    (sender.email || shipment.senderEmail)
      ? `Email: ${sender.email || shipment.senderEmail}`
      : null,
    (sender.phone || shipment.senderPhone)
      ? `Phone: ${sender.phone || shipment.senderPhone}`
      : null,
    (sender.address || shipment.pickupAddress || shipment.senderAddress)
      ? `Address: ${sender.address || shipment.pickupAddress || shipment.senderAddress}`
      : null,
    formatLocation(sender, {
      city: shipment.senderCity,
      state: shipment.senderState,
      country: shipment.senderCountry,
      postalCode: shipment.senderPostalCode,
    }) || null,
  ].filter(Boolean);

  const receiverLines = [
    safe(receiver.name || shipment.receiverName || shipment.receiverDisplayName),
    (receiver.company || shipment.receiverCompany)
      ? `Company: ${receiver.company || shipment.receiverCompany}`
      : null,
    (receiver.email || shipment.receiverEmail)
      ? `Email: ${receiver.email || shipment.receiverEmail}`
      : null,
    (receiver.phone || shipment.receiverPhone)
      ? `Phone: ${receiver.phone || shipment.receiverPhone}`
      : null,
    (receiver.address || shipment.deliveryAddress || shipment.receiverAddress)
      ? `Address: ${receiver.address || shipment.deliveryAddress || shipment.receiverAddress}`
      : null,
    formatLocation(receiver, {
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
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...border);
    doc.roundedRect(card.x, y, cardW, cardH, 5, 5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...amber);
    doc.text(card.title, card.x + 12, y + 18);

    let ly = y + 33;
    card.lines.forEach((line, idx) => {
      doc.setFont('helvetica', idx === 0 ? 'bold' : 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(...(idx === 0 ? navy : slate));
      const wrapped = doc.splitTextToSize(line, cardW - 24);
      doc.text(wrapped.slice(0, 2), card.x + 12, ly);
      ly += wrapped.length > 1 ? 22 : 13;
    });
  });
  y += cardH + 18;

  // Parcel & Billing
  drawSectionTitle('Parcel & Billing Details');
  drawKeyValueGrid([
    ['Weight', safe(shipment.cargo?.weight || shipment.weight, 'N/A')],
    ['Category', safe(shipment.category, 'General Freight')],
    ['Pickup Date', safe(general.pickupDate || shipment.pickupDate)],
    ['Shipped Date', safe(general.shippedDate || shipment.shippedDate)],
    [
      'Expected Delivery',
      safe(
        general.expectedDelivery ||
          shipment.expectedDelivery ||
          shipment.estimatedDeliveryDate
      ),
    ],
    ['Total Cost', safe(shipment.totalCost, '—')],
    ['Amount Paid', safe(shipment.amountPaid, '—')],
    ['Notes', safe(general.statusNote || shipment.statusNote)],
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
      doc.setFillColor(...lightBg);
      doc.setDrawColor(...border);
      doc.roundedRect(margin, y, contentWidth, 36, 4, 4, 'FD');

      const ts = h.timestamp ? new Date(h.timestamp).toLocaleString() : '';
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...navy);
      doc.text(`${safe(h.status)} — ${safe(h.location)}`, margin + 10, y + 14);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...slate);
      doc.text(ts, pageWidth - margin - 10, y + 14, { align: 'right' });

      if (h.note) {
        doc.text(
          doc.splitTextToSize(String(h.note), contentWidth - 20)[0],
          margin + 10,
          y + 27
        );
      }
      y += 42;
    });
  }

  // Footer across pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(...border);
    doc.line(margin, pageHeight - 36, pageWidth - margin, pageHeight - 36);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...slate);
    doc.text(
      safe(siteSettings.policyNote, 'All international cargo is subject to customs inspection.'),
      margin,
      pageHeight - 22
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 22, {
      align: 'right',
    });
  }

  doc.save(`${trackingId}-receipt.pdf`);
}