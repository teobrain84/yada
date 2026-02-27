/**
 * Yada Factory — PDF Generator
 * Usa Puppeteer per renderizzare HTML → PDF
 */

import puppeteer from "puppeteer";

export interface PdfGeneratorOptions {
  url?: string;
  html?: string;
  filename?: string;
}

export async function generatePdfFromHtml(html: string): Promise<Buffer> {
  const browser = await puppeteer.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
    ],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "0",
        right: "0",
        bottom: "0",
        left: "0",
      },
    });

    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}

export async function generatePdfFromUrl(url: string): Promise<Buffer> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    });

    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}

/**
 * Genera l'HTML del preventivo per il PDF
 */
export function buildQuotePdfHtml(data: QuotePdfData): string {
  const { quote, organization, packages, lineItems, legalClauses, breakdown } = data;

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(n);

  const formatDate = (d: Date | string | null | undefined) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("it-IT", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const statusLabel: Record<string, string> = {
    DRAFT: "Bozza",
    SENT: "Inviato",
    ACCEPTED: "Accettato",
    REJECTED: "Rifiutato",
  };

  return `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Preventivo ${quote.number} — ${organization.name}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }
  
  body {
    font-family: 'DM Sans', sans-serif;
    color: #1A1A1A;
    background: #fff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  /* COVER PAGE */
  .cover {
    width: 210mm;
    height: 297mm;
    background: #0F0F0F;
    display: flex;
    flex-direction: column;
    padding: 48px;
    page-break-after: always;
    position: relative;
    overflow: hidden;
  }

  .cover-accent {
    position: absolute;
    top: -80px;
    right: -80px;
    width: 300px;
    height: 300px;
    background: #C8F135;
    border-radius: 50%;
    opacity: 0.12;
  }
  .cover-accent-2 {
    position: absolute;
    bottom: 60px;
    left: -60px;
    width: 200px;
    height: 200px;
    background: #C8F135;
    border-radius: 50%;
    opacity: 0.08;
  }

  .cover-logo {
    font-family: 'Syne', sans-serif;
    font-size: 28px;
    font-weight: 800;
    color: #C8F135;
    letter-spacing: -0.5px;
  }

  .cover-content {
    margin-top: auto;
    margin-bottom: 48px;
  }

  .cover-label {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 2px;
    color: #C8F135;
    margin-bottom: 16px;
  }

  .cover-title {
    font-family: 'Syne', sans-serif;
    font-size: 48px;
    font-weight: 800;
    color: #FFFFFF;
    line-height: 1.1;
    letter-spacing: -1px;
    margin-bottom: 12px;
  }

  .cover-subtitle {
    font-size: 18px;
    color: rgba(255,255,255,0.55);
    font-weight: 300;
  }

  .cover-meta {
    margin-top: auto;
    display: flex;
    gap: 48px;
  }

  .cover-meta-item label {
    display: block;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    color: rgba(255,255,255,0.4);
    margin-bottom: 4px;
  }

  .cover-meta-item span {
    font-size: 14px;
    color: rgba(255,255,255,0.85);
    font-weight: 500;
  }

  /* CONTENT PAGES */
  .page {
    width: 210mm;
    min-height: 297mm;
    padding: 48px 48px 60px;
    page-break-after: always;
  }

  .page-last { page-break-after: avoid; }

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 24px;
    border-bottom: 1px solid #F0F0F0;
    margin-bottom: 36px;
  }

  .page-header-logo {
    font-family: 'Syne', sans-serif;
    font-size: 18px;
    font-weight: 800;
    color: #0F0F0F;
  }

  .page-header-logo span { color: #C8F135; }

  .page-header-num {
    font-size: 11px;
    color: #9CA3AF;
    font-family: 'JetBrains Mono', monospace;
  }

  h2 {
    font-family: 'Syne', sans-serif;
    font-size: 22px;
    font-weight: 700;
    color: #0F0F0F;
    margin-bottom: 20px;
  }

  h3 {
    font-family: 'Syne', sans-serif;
    font-size: 16px;
    font-weight: 600;
    color: #0F0F0F;
    margin-bottom: 12px;
  }

  p {
    font-size: 13px;
    line-height: 1.7;
    color: #4B5563;
    margin-bottom: 12px;
  }

  /* INFO GRID */
  .info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    margin-bottom: 36px;
  }

  .info-card {
    background: #F9F9F9;
    border: 1px solid #F0F0F0;
    border-radius: 16px;
    padding: 20px;
  }

  .info-card label {
    display: block;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    color: #9CA3AF;
    margin-bottom: 8px;
  }

  .info-card .value {
    font-size: 14px;
    font-weight: 500;
    color: #1A1A1A;
    line-height: 1.4;
  }

  /* PACKAGES TABLE */
  .packages-section { margin-bottom: 32px; }

  .package-block {
    border: 1px solid #F0F0F0;
    border-radius: 16px;
    overflow: hidden;
    margin-bottom: 16px;
  }

  .package-header {
    background: #0F0F0F;
    padding: 14px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .package-header h3 {
    color: #FFFFFF;
    font-size: 14px;
    margin: 0;
  }

  .package-header .pkg-price {
    font-family: 'JetBrains Mono', monospace;
    font-size: 15px;
    color: #C8F135;
    font-weight: 500;
  }

  .package-items {
    padding: 0;
  }

  .package-item-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 20px;
    border-bottom: 1px solid #F5F5F5;
    font-size: 12.5px;
  }

  .package-item-row:last-child { border-bottom: none; }

  .package-item-row .item-name { color: #374151; }
  .package-item-row .item-qty { color: #9CA3AF; font-size: 11px; }
  .package-item-row .item-price {
    font-family: 'JetBrains Mono', monospace;
    color: #1A1A1A;
    font-size: 12px;
  }

  /* PRICE SUMMARY */
  .price-summary {
    background: #F9F9F9;
    border: 1px solid #F0F0F0;
    border-radius: 16px;
    overflow: hidden;
  }

  .price-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 24px;
    border-bottom: 1px solid #F0F0F0;
    font-size: 13px;
  }

  .price-row:last-child { border-bottom: none; }

  .price-row.total-row {
    background: #0F0F0F;
    padding: 16px 24px;
  }

  .price-row.total-row .label {
    font-family: 'Syne', sans-serif;
    font-size: 16px;
    font-weight: 700;
    color: #FFFFFF;
  }

  .price-row.total-row .amount {
    font-family: 'JetBrains Mono', monospace;
    font-size: 22px;
    font-weight: 500;
    color: #C8F135;
  }

  .price-row .label { color: #4B5563; }
  .price-row .amount {
    font-family: 'JetBrains Mono', monospace;
    color: #1A1A1A;
    font-weight: 500;
  }

  .price-row .discount { color: #22C55E; }

  /* TIMELINE */
  .timeline { margin-top: 12px; }

  .timeline-phase {
    display: flex;
    gap: 16px;
    margin-bottom: 20px;
    position: relative;
  }

  .timeline-phase:not(:last-child)::after {
    content: '';
    position: absolute;
    left: 15px;
    top: 32px;
    width: 1px;
    height: calc(100% + 4px);
    background: #E5E7EB;
  }

  .timeline-dot {
    width: 30px;
    height: 30px;
    background: #C8F135;
    border-radius: 50%;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Syne', sans-serif;
    font-size: 11px;
    font-weight: 700;
    color: #0F0F0F;
    position: relative;
    z-index: 1;
  }

  .timeline-content h4 {
    font-family: 'Syne', sans-serif;
    font-size: 13px;
    font-weight: 600;
    color: #0F0F0F;
    margin-bottom: 2px;
  }

  .timeline-content p {
    font-size: 12px;
    color: #6B7280;
    margin: 0;
    line-height: 1.5;
  }

  .timeline-duration {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    color: #9CA3AF;
    margin-top: 2px;
  }

  /* LEGAL */
  .legal-section { margin-top: 32px; }

  .legal-clause {
    margin-bottom: 20px;
    padding-bottom: 20px;
    border-bottom: 1px solid #F5F5F5;
  }

  .legal-clause:last-child { border-bottom: none; }

  .legal-clause h4 {
    font-family: 'Syne', sans-serif;
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #0F0F0F;
    margin-bottom: 6px;
  }

  .legal-clause p {
    font-size: 11px;
    color: #6B7280;
    line-height: 1.6;
    margin: 0;
  }

  /* SIGNATURE */
  .signatures {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 48px;
    margin-top: 48px;
    padding-top: 32px;
    border-top: 1px solid #F0F0F0;
  }

  .signature-block label {
    display: block;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    color: #9CA3AF;
    margin-bottom: 48px;
  }

  .signature-line {
    border-top: 1px solid #D1D5DB;
    padding-top: 8px;
    font-size: 11px;
    color: #9CA3AF;
  }

  /* PAGE FOOTER */
  .page-footer {
    position: fixed;
    bottom: 24px;
    left: 48px;
    right: 48px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 10px;
    color: #D1D5DB;
    border-top: 1px solid #F5F5F5;
    padding-top: 10px;
  }

  @page {
    size: A4;
    margin: 0;
  }
</style>
</head>
<body>

<!-- COVER PAGE -->
<div class="cover">
  <div class="cover-accent"></div>
  <div class="cover-accent-2"></div>
  
  <div class="cover-logo">${organization.name}</div>
  
  <div class="cover-content">
    <div class="cover-label">Proposta Commerciale · ${quote.number}</div>
    <div class="cover-title">${quote.title}</div>
    <div class="cover-subtitle">${quote.client?.companyName || ""}</div>
  </div>
  
  <div class="cover-meta">
    <div class="cover-meta-item">
      <label>Data</label>
      <span>${formatDate(new Date())}</span>
    </div>
    <div class="cover-meta-item">
      <label>Valido fino al</label>
      <span>${formatDate(quote.validUntil)}</span>
    </div>
    <div class="cover-meta-item">
      <label>Totale</label>
      <span>${formatCurrency(quote.total)}</span>
    </div>
    ${quote.status !== "DRAFT" ? `
    <div class="cover-meta-item">
      <label>Stato</label>
      <span>${statusLabel[quote.status] || quote.status}</span>
    </div>` : ""}
  </div>
</div>

<!-- PAGE 2: INTRO + CLIENT INFO -->
<div class="page">
  <div class="page-header">
    <div class="page-header-logo">${organization.name}<span>.</span></div>
    <div class="page-header-num">${quote.number}</div>
  </div>

  ${quote.introText ? `
  <h2>Ciao${quote.client?.contactName ? `, ${quote.client.contactName}` : ""}.</h2>
  <p>${quote.introText.replace(/\n/g, "</p><p>")}</p>
  ` : ""}

  <div class="info-grid" style="margin-top: 32px;">
    <div class="info-card">
      <label>Cliente</label>
      <div class="value">
        ${quote.client?.companyName || "—"}<br>
        ${quote.client?.vatNumber ? `P.IVA: ${quote.client.vatNumber}` : ""}
        ${quote.client?.address ? `<br>${quote.client.address}` : ""}
        ${quote.client?.city ? `<br>${quote.client.city}` : ""}
      </div>
    </div>
    <div class="info-card">
      <label>Riferimento</label>
      <div class="value">
        ${quote.client?.contactName || "—"}<br>
        ${quote.client?.email || ""}
        ${quote.client?.phone ? `<br>${quote.client.phone}` : ""}
      </div>
    </div>
  </div>

  ${quote.scopeOfWork ? `
  <h2>Scope of Work</h2>
  <p>${quote.scopeOfWork.replace(/\n/g, "</p><p>")}</p>
  ` : ""}
</div>

<!-- PAGE 3: DELIVERABLE + PREZZI -->
<div class="page">
  <div class="page-header">
    <div class="page-header-logo">${organization.name}<span>.</span></div>
    <div class="page-header-num">${quote.number}</div>
  </div>

  <h2>Dettaglio Servizi</h2>

  <div class="packages-section">
    ${packages.map((pkg, pi) => `
    <div class="package-block">
      <div class="package-header">
        <h3>${pkg.name}</h3>
        <span class="pkg-price">${formatCurrency(pkg.computedPrice || 0)}</span>
      </div>
      <div class="package-items">
        ${(pkg.items || []).map((item: { name: string; quantity: number; computedPrice: number }) => `
        <div class="package-item-row">
          <span class="item-name">${item.name}</span>
          <span class="item-qty">×${item.quantity}</span>
          <span class="item-price">${formatCurrency(item.computedPrice)}</span>
        </div>
        `).join("")}
      </div>
    </div>
    `).join("")}
  </div>

  <h2>Riepilogo Economico</h2>
  <div class="price-summary">
    ${breakdown.filter(b => b.type !== "total").map(b => `
    <div class="price-row">
      <span class="label">${b.label}</span>
      <span class="amount ${b.amount < 0 ? "discount" : ""}">${formatCurrency(Math.abs(b.amount))}</span>
    </div>
    `).join("")}
    ${breakdown.filter(b => b.type === "total").map(b => `
    <div class="price-row total-row">
      <span class="label">${b.label}</span>
      <span class="amount">${formatCurrency(b.amount)}</span>
    </div>
    `).join("")}
  </div>

  ${quote.paymentTerms ? `
  <div style="margin-top: 24px; padding: 16px 20px; background: #F0F7FF; border-radius: 12px; border-left: 3px solid #3B82F6;">
    <h3 style="font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #3B82F6; margin-bottom: 4px;">Modalità di Pagamento</h3>
    <p style="font-size: 12.5px; color: #374151; margin: 0;">${quote.paymentTerms}</p>
  </div>
  ` : ""}
</div>

<!-- PAGE 4: TIMELINE -->
${quote.timelineText ? `
<div class="page">
  <div class="page-header">
    <div class="page-header-logo">${organization.name}<span>.</span></div>
    <div class="page-header-num">${quote.number}</div>
  </div>
  
  <h2>Timeline & Processo</h2>
  <p>${quote.timelineText.replace(/\n/g, "</p><p>")}</p>
</div>
` : ""}

<!-- PAGE 5: CONDIZIONI LEGALI + FIRME -->
<div class="page page-last">
  <div class="page-header">
    <div class="page-header-logo">${organization.name}<span>.</span></div>
    <div class="page-header-num">${quote.number}</div>
  </div>

  ${legalClauses.length > 0 ? `
  <h2>Termini e Condizioni</h2>
  <div class="legal-section">
    ${legalClauses.map((c) => `
    <div class="legal-clause">
      <h4>${c.title}</h4>
      <p>${(c.customContent || c.content).replace(/\n/g, "</p><p>")}</p>
    </div>
    `).join("")}
  </div>
  ` : ""}

  <div class="signatures">
    <div class="signature-block">
      <label>Per ${organization.name}</label>
      <div class="signature-line">Firma e data</div>
    </div>
    <div class="signature-block">
      <label>Per ${quote.client?.companyName || "Il Cliente"}</label>
      <div class="signature-line">Firma, data e timbro</div>
    </div>
  </div>

  <div style="margin-top: 48px; text-align: center;">
    <p style="font-size: 10px; color: #D1D5DB;">
      ${organization.legalFooter || `${organization.name} · Preventivo ${quote.number} · Generato il ${formatDate(new Date())}`}
    </p>
  </div>
</div>

</body>
</html>`;
}

export interface QuotePdfData {
  quote: {
    number: string;
    title: string;
    status: string;
    introText?: string | null;
    scopeOfWork?: string | null;
    timelineText?: string | null;
    paymentTerms?: string | null;
    validUntil?: Date | string | null;
    subtotal: number;
    discountAmount: number;
    vatRate: number;
    vatAmount: number;
    total: number;
    client?: {
      companyName: string;
      contactName?: string | null;
      email?: string | null;
      phone?: string | null;
      vatNumber?: string | null;
      address?: string | null;
      city?: string | null;
    } | null;
  };
  organization: {
    name: string;
    logoUrl?: string | null;
    legalFooter?: string | null;
  };
  packages: Array<{
    name: string;
    computedPrice: number;
    items?: Array<{
      name: string;
      quantity: number;
      computedPrice: number;
    }>;
  }>;
  lineItems: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
    computedPrice: number;
  }>;
  legalClauses: Array<{
    title: string;
    content: string;
    customContent?: string | null;
  }>;
  breakdown: Array<{
    label: string;
    amount: number;
    type: string;
  }>;
}
