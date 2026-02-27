import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Yada Factory database...");

  // Crea organizzazione
  const org = await prisma.organization.upsert({
    where: { slug: "yada-factory" },
    update: {},
    create: {
      name: "Yada Factory",
      slug: "yada-factory",
      vatRate: 22,
      currency: "EUR",
      defaultPaymentTerms: "50% alla firma, 50% alla consegna",
      legalFooter: "Yada Factory S.r.l. · P.IVA IT00000000000 · info@yadafactory.it",
    },
  });
  console.log("✅ Organizzazione:", org.name);

  // Crea utenti
  const adminPw = await bcrypt.hash("admin1234", 12);
  const salesPw = await bcrypt.hash("sales1234", 12);

  const admin = await prisma.user.upsert({
    where: { email_organizationId: { email: "admin@yadafactory.it", organizationId: org.id } },
    update: {},
    create: {
      email: "admin@yadafactory.it",
      name: "Marco Admin",
      hashedPassword: adminPw,
      role: "ADMIN",
      organizationId: org.id,
    },
  });

  const sales = await prisma.user.upsert({
    where: { email_organizationId: { email: "giulia@yadafactory.it", organizationId: org.id } },
    update: {},
    create: {
      email: "giulia@yadafactory.it",
      name: "Giulia Sales",
      hashedPassword: salesPw,
      role: "SALES",
      organizationId: org.id,
    },
  });
  console.log("✅ Utenti creati: admin@yadafactory.it / sales: giulia@yadafactory.it");

  // ============================================================
  // SERVIZI
  // ============================================================
  const services: any[] = [
    // WEB
    { name: "Landing Page — Design & Dev", category: "WEB", unit: "PROJECT", basePrice: 1200, estimatedDays: 7, description: "Design e sviluppo landing page responsive" },
    { name: "Sito Vetrina (fino a 5 pagine)", category: "WEB", unit: "PROJECT", basePrice: 2500, estimatedDays: 14, description: "Sito aziendale base con CMS" },
    { name: "Sito Corporate (5-15 pagine)", category: "WEB", unit: "PROJECT", basePrice: 5000, estimatedDays: 21, description: "Sito corporate con area news, blog, form avanzati" },
    { name: "E-commerce Light", category: "WEB", unit: "PROJECT", basePrice: 4500, estimatedDays: 21, description: "Shop online fino a 100 prodotti" },
    { name: "Pagina extra", category: "WEB", unit: "PAGE", basePrice: 250, estimatedDays: 2, description: "Pagina aggiuntiva al sito" },
    { name: "SEO On-Page", category: "WEB", unit: "PROJECT", basePrice: 800, estimatedDays: 5, description: "Ottimizzazione SEO tecnica e contenutistica" },
    { name: "Integrazione multilingua", category: "WEB", unit: "PROJECT", basePrice: 600, estimatedDays: 3, description: "Supporto seconda lingua (per ogni lingua aggiuntiva)" },
    { name: "Manutenzione mensile", category: "ADDON", unit: "MONTH", basePrice: 150, description: "Aggiornamenti, backup, assistenza tecnica" },

    // SOCIAL
    { name: "Gestione Social — Starter", category: "SOCIAL", unit: "MONTH", basePrice: 600, description: "8 post/mese, 1 piattaforma, copy + grafica" },
    { name: "Gestione Social — Growth", category: "SOCIAL", unit: "MONTH", basePrice: 1100, description: "16 post/mese, 2 piattaforme, reels, stories" },
    { name: "Gestione Social — Full", category: "SOCIAL", unit: "MONTH", basePrice: 1800, description: "30+ post/mese, 3 piattaforme, community management" },
    { name: "Post singolo", category: "SOCIAL", unit: "CONTENT", basePrice: 45, description: "Singolo post con copy e grafica" },
    { name: "Reel / Short Video", category: "SOCIAL", unit: "CONTENT", basePrice: 180, description: "Video breve per social (montaggio incluso)" },
    { name: "Social Media Audit", category: "SOCIAL", unit: "PROJECT", basePrice: 400, description: "Analisi canali esistenti e strategia" },

    // PHOTO
    { name: "Shooting Half-Day (4h)", category: "PHOTO", unit: "DAY", basePrice: 600, estimatedDays: 1, description: "4 ore di shooting + 20 foto ritoccate" },
    { name: "Shooting Full-Day (8h)", category: "PHOTO", unit: "DAY", basePrice: 1000, estimatedDays: 1, description: "Giornata intera + 50 foto ritoccate" },
    { name: "Post-produzione extra", category: "PHOTO", unit: "PIECE", basePrice: 25, description: "Ritocco foto singola aggiuntiva" },
    { name: "Lifestyle Photography", category: "PHOTO", unit: "DAY", basePrice: 1400, estimatedDays: 2, description: "Shooting lifestyle con modelli, location scouting incluso" },
    { name: "Product Photography", category: "PHOTO", unit: "DAY", basePrice: 800, estimatedDays: 1, description: "Foto prodotto su sfondo neutro o ambientato" },

    // VIDEO
    { name: "Video Short (30-60 sec)", category: "VIDEO", unit: "PROJECT", basePrice: 1500, estimatedDays: 5, description: "Concept, riprese 1 giornata, montaggio, color grade" },
    { name: "Video Advertising (15-30 sec)", category: "VIDEO", unit: "PROJECT", basePrice: 2200, estimatedDays: 7, description: "Video adv professionale per digital e social" },
    { name: "Video Corporate (2-3 min)", category: "VIDEO", unit: "PROJECT", basePrice: 4500, estimatedDays: 14, description: "Video aziendale completo: script, riprese, montaggio" },
    { name: "Giornata riprese extra", category: "VIDEO", unit: "DAY", basePrice: 700, estimatedDays: 1, description: "Giornata aggiuntiva di riprese" },
    { name: "Motion Graphics", category: "VIDEO", unit: "PROJECT", basePrice: 800, estimatedDays: 3, description: "Animazione logo, titoli, grafiche in movimento" },

    // PRINT
    { name: "Design Catalogo (fino a 16 pag)", category: "PRINT", unit: "PROJECT", basePrice: 1800, estimatedDays: 10, description: "Impaginazione professionale catalogo prodotti" },
    { name: "Pagina catalogo extra", category: "PRINT", unit: "PAGE", basePrice: 90, description: "Pagina aggiuntiva al catalogo" },
    { name: "Volantino A5/A4 — Design", category: "PRINT", unit: "PROJECT", basePrice: 280, estimatedDays: 3, description: "Design fronte/retro volantino promozionale" },
    { name: "Variante volantino", category: "PRINT", unit: "PIECE", basePrice: 120, description: "Declinazione su formato diverso o lingua" },
    { name: "Coordinati (biglietti + carta)", category: "PRINT", unit: "PROJECT", basePrice: 450, estimatedDays: 5, description: "Biglietti da visita + carta intestata + busta" },

    // ADV
    { name: "Google Ads — Setup", category: "ADV", unit: "PROJECT", basePrice: 600, estimatedDays: 3, description: "Creazione campagne, keyword research, ad copy" },
    { name: "Meta Ads — Setup", category: "ADV", unit: "PROJECT", basePrice: 500, estimatedDays: 3, description: "Campagne Facebook/Instagram: targeting, creatività, budget" },
    { name: "ADV Management mensile", category: "ADV", unit: "MONTH", basePrice: 400, description: "Gestione campagne attive, ottimizzazione, report" },
    { name: "Report Analytics mensile", category: "ADDON", unit: "MONTH", basePrice: 180, description: "Report dati GA4, social, ADV con insight" },

    // CONSULTING
    { name: "Workshop Strategia Digital", category: "CONSULTING", unit: "DAY", basePrice: 1200, estimatedDays: 1, description: "Mezza giornata di workshop con il team cliente" },
    { name: "Brand Identity Audit", category: "CONSULTING", unit: "PROJECT", basePrice: 500, estimatedDays: 3, description: "Analisi identità di marca e raccomandazioni" },
    { name: "Consulenza oraria", category: "CONSULTING", unit: "HOUR", basePrice: 120, description: "Consulenza strategica/tecnica a ore" },
  ];

  const createdServices: Record<string, string> = {};
  for (const s of services) {
    const svc = await prisma.service.upsert({
      where: { id: `seed-${s.name.replace(/\s+/g, "-").toLowerCase()}` },
      update: { basePrice: s.basePrice },
      create: {
        id: `seed-${s.name.replace(/\s+/g, "-").toLowerCase()}`,
        ...s,
        organizationId: org.id,
        isActive: true,
        tags: [],
        languages: ["IT"],
        dependsOn: [],
      },
    });
    createdServices[s.name] = svc.id;
  }
  console.log(`✅ ${services.length} servizi creati`);

  // ============================================================
  // PACCHETTI
  // ============================================================
  const packages = [
    // LANDING
    {
      name: "Landing Page Base", slug: "landing-base", category: "LANDING", tier: "base",
      description: "Una landing page che converte. Design professionale, form, SEO base.",
      bundleDiscount: 10,
      items: [
        { name: "Landing Page — Design & Dev", optional: false },
        { name: "SEO On-Page", optional: true },
      ],
    },
    {
      name: "Landing Page Pro", slug: "landing-pro", category: "LANDING", tier: "pro",
      description: "Landing con A/B test, integrazione CRM, analytics avanzata.",
      bundleDiscount: 12,
      items: [
        { name: "Landing Page — Design & Dev", optional: false },
        { name: "SEO On-Page", optional: false },
        { name: "Consulenza oraria", optional: false },
      ],
    },
    {
      name: "Landing Multilingua", slug: "landing-multilang", category: "LANDING", tier: "premium",
      description: "Landing in 2+ lingue con hreflang, SEO internazionale.",
      bundleDiscount: 15,
      items: [
        { name: "Landing Page — Design & Dev", optional: false },
        { name: "SEO On-Page", optional: false },
        { name: "Integrazione multilingua", optional: false },
      ],
    },
    // WEBSITE
    {
      name: "Sito Vetrina", slug: "sito-vetrina", category: "WEBSITE", tier: "base",
      description: "Sito aziendale pulito fino a 5 pagine con CMS.",
      bundleDiscount: 10,
      items: [
        { name: "Sito Vetrina (fino a 5 pagine)", optional: false },
        { name: "SEO On-Page", optional: true },
        { name: "Manutenzione mensile", optional: true },
      ],
    },
    {
      name: "Sito Corporate", slug: "sito-corporate", category: "WEBSITE", tier: "pro",
      description: "Sito strutturato con blog, news, form avanzati, multilingua opzionale.",
      bundleDiscount: 12,
      items: [
        { name: "Sito Corporate (5-15 pagine)", optional: false },
        { name: "SEO On-Page", optional: false },
        { name: "Integrazione multilingua", optional: true },
        { name: "Manutenzione mensile", optional: true },
      ],
    },
    {
      name: "E-commerce Light", slug: "ecommerce-light", category: "WEBSITE", tier: "premium",
      description: "Shop online fino a 100 prodotti con pagamenti online.",
      bundleDiscount: 10,
      items: [
        { name: "E-commerce Light", optional: false },
        { name: "SEO On-Page", optional: false },
        { name: "Manutenzione mensile", optional: true },
      ],
    },
    // SOCIAL
    {
      name: "Social Starter", slug: "social-starter", category: "SOCIAL", tier: "base",
      description: "8 post/mese su 1 piattaforma. Per iniziare con il piede giusto.",
      bundleDiscount: 0,
      items: [
        { name: "Gestione Social — Starter", optional: false },
        { name: "Social Media Audit", optional: true },
      ],
    },
    {
      name: "Social Growth", slug: "social-growth", category: "SOCIAL", tier: "pro",
      description: "16 post + reels su 2 piattaforme. Per crescere davvero.",
      bundleDiscount: 5,
      items: [
        { name: "Gestione Social — Growth", optional: false },
        { name: "Social Media Audit", optional: false },
        { name: "Report Analytics mensile", optional: true },
      ],
    },
    {
      name: "Social Full", slug: "social-full", category: "SOCIAL", tier: "premium",
      description: "30+ contenuti, 3 piattaforme, community management incluso.",
      bundleDiscount: 8,
      items: [
        { name: "Gestione Social — Full", optional: false },
        { name: "Social Media Audit", optional: false },
        { name: "Report Analytics mensile", optional: false },
      ],
    },
    // PHOTO
    {
      name: "Shooting Half-Day", slug: "foto-halfday", category: "PHOTO", tier: "base",
      description: "4 ore di shooting professionale, 20 foto ritoccate consegnate.",
      bundleDiscount: 0,
      items: [
        { name: "Shooting Half-Day (4h)", optional: false },
        { name: "Post-produzione extra", optional: true },
      ],
    },
    {
      name: "Shooting Full-Day", slug: "foto-fullday", category: "PHOTO", tier: "pro",
      description: "Giornata intera, 50 foto, post-produzione inclusa.",
      bundleDiscount: 10,
      items: [
        { name: "Shooting Full-Day (8h)", optional: false },
        { name: "Post-produzione extra", optional: true },
      ],
    },
    {
      name: "Lifestyle + Prodotto", slug: "foto-lifestyle", category: "PHOTO", tier: "premium",
      description: "Shooting lifestyle + product photography su 2 giorni.",
      bundleDiscount: 12,
      items: [
        { name: "Lifestyle Photography", optional: false },
        { name: "Product Photography", optional: false },
      ],
    },
    // VIDEO
    {
      name: "Video Short Social", slug: "video-short", category: "VIDEO", tier: "base",
      description: "Video 30-60 sec per social. Concept, riprese, montaggio.",
      bundleDiscount: 0,
      items: [
        { name: "Video Short (30-60 sec)", optional: false },
        { name: "Motion Graphics", optional: true },
      ],
    },
    {
      name: "Video Advertising", slug: "video-adv", category: "VIDEO", tier: "pro",
      description: "Spot 15-30 sec per digital advertising. Produzione professionale.",
      bundleDiscount: 5,
      items: [
        { name: "Video Advertising (15-30 sec)", optional: false },
        { name: "Motion Graphics", optional: false },
      ],
    },
    {
      name: "Video Corporate", slug: "video-corporate", category: "VIDEO", tier: "premium",
      description: "Video aziendale completo 2-3 min. Script, riprese, montaggio, colore.",
      bundleDiscount: 10,
      items: [
        { name: "Video Corporate (2-3 min)", optional: false },
        { name: "Giornata riprese extra", optional: true },
        { name: "Motion Graphics", optional: false },
      ],
    },
    // PRINT
    {
      name: "Catalogo Prodotti", slug: "catalogo", category: "PRINT_CATALOG", tier: "base",
      description: "Catalogo prodotti fino a 16 pagine, impaginazione professionale.",
      bundleDiscount: 5,
      items: [
        { name: "Design Catalogo (fino a 16 pag)", optional: false },
        { name: "Shooting Half-Day (4h)", optional: true },
      ],
    },
    {
      name: "Volantino Promozionale", slug: "volantino", category: "PRINT_FLYER", tier: "base",
      description: "Design volantino A5 o A4 fronte/retro. Pronto per la stampa.",
      bundleDiscount: 0,
      items: [
        { name: "Volantino A5/A4 — Design", optional: false },
        { name: "Variante volantino", optional: true },
      ],
    },
  ];

  for (const pkg of packages) {
    const existing = await prisma.package.findUnique({
      where: { organizationId_slug: { organizationId: org.id, slug: pkg.slug } },
    });
    if (existing) continue;

    const created = await prisma.package.create({
      data: {
        name: pkg.name,
        slug: pkg.slug,
        category: pkg.category as any,
        tier: pkg.tier,
        description: pkg.description,
        bundleDiscount: pkg.bundleDiscount,
        isActive: true,
        organizationId: org.id,
      },
    });

    for (let i = 0; i < pkg.items.length; i++) {
      const item = pkg.items[i];
      const svcId = createdServices[item.name];
      if (!svcId) { console.warn(`⚠️  Servizio non trovato: ${item.name}`); continue; }
      await prisma.packageItem.create({
        data: {
          packageId: created.id,
          serviceId: svcId,
          isOptional: item.optional,
          isIncluded: !item.optional,
          quantity: 1,
        },
      });
    }
  }
  console.log(`✅ ${packages.length} pacchetti creati`);

  // ============================================================
  // CLAUSOLE LEGALI DEFAULT
  // ============================================================
  const clauses = [
    {
      title: "Proprietà intellettuale",
      content: "Tutti i materiali creativi prodotti (grafiche, testi, codice, video) diventano di proprietà del Cliente al saldo completo della fattura. Fino a tale momento rimangono di proprietà di Yada Factory S.r.l.",
      category: "proprietà",
      isDefault: true,
      sortOrder: 1,
    },
    {
      title: "Revisioni",
      content: "Il presente preventivo include i round di revisione indicati nelle specifiche di progetto. Eventuali revisioni aggiuntive saranno quotate separatamente e richiederanno approvazione scritta prima dell'esecuzione.",
      category: "revisioni",
      isDefault: true,
      sortOrder: 2,
    },
    {
      title: "Modalità di pagamento",
      content: "I pagamenti devono essere effettuati secondo le modalità indicate nel preventivo. In caso di ritardo superiore a 15 giorni dalla scadenza, Yada Factory si riserva il diritto di sospendere le attività in corso.",
      category: "pagamenti",
      isDefault: true,
      sortOrder: 3,
    },
    {
      title: "Fornitura materiali",
      content: "Il Cliente si impegna a fornire tutti i materiali necessari (testi, immagini, credenziali, accessi) entro i termini concordati. Ritardi nella fornitura comporteranno lo slittamento proporzionale delle scadenze di consegna.",
      category: "materiali",
      isDefault: true,
      sortOrder: 4,
    },
    {
      title: "Validità dell'offerta",
      content: "Il presente preventivo è valido per 30 giorni dalla data di emissione, salvo diversa indicazione. Trascorso tale termine, i prezzi potrebbero essere soggetti a variazioni.",
      category: "validità",
      isDefault: true,
      sortOrder: 5,
    },
  ];

  for (const clause of clauses) {
    await prisma.legalClause.upsert({
      where: { id: `seed-clause-${clause.sortOrder}` },
      update: {},
      create: {
        id: `seed-clause-${clause.sortOrder}`,
        ...clause,
        isActive: true,
        organizationId: org.id,
      },
    });
  }
  console.log(`✅ ${clauses.length} clausole legali create`);

  // ============================================================
  // CLIENTI DEMO
  // ============================================================
  const demoClients = [
    { companyName: "Rossi & Associati S.r.l.", contactName: "Luca Rossi", email: "luca@rossiassociati.it", vatNumber: "IT01234567890", city: "Milano" },
    { companyName: "Bella Vita Restaurant", contactName: "Sofia Esposito", email: "info@bellavita.it", vatNumber: "IT09876543210", city: "Roma" },
    { companyName: "TechStart S.r.l.", contactName: "Andrea Conti", email: "andrea@techstart.io", vatNumber: "IT11223344556", city: "Torino" },
    { companyName: "Moda Italiana SPA", contactName: "Chiara Ferretti", email: "chiara@modaitaliana.com", city: "Firenze" },
  ];

  for (const c of demoClients) {
    await prisma.client.upsert({
      where: { id: `seed-client-${c.companyName.replace(/\s+/g, "-").toLowerCase()}` },
      update: {},
      create: {
        id: `seed-client-${c.companyName.replace(/\s+/g, "-").toLowerCase()}`,
        ...c,
        country: "IT",
        organizationId: org.id,
        tags: [],
      },
    });
  }
  console.log(`✅ ${demoClients.length} clienti demo creati`);

  // ============================================================
  // PDF TEMPLATE DEFAULT
  // ============================================================
  await prisma.pdfTemplate.upsert({
    where: { id: "seed-template-default" },
    update: {},
    create: {
      id: "seed-template-default",
      name: "Yada Style (default)",
      isDefault: true,
      organizationId: org.id,
      config: {
        primaryColor: "#C8F135",
        secondaryColor: "#0F0F0F",
        fontDisplay: "Syne",
        fontBody: "DM Sans",
        showLogo: true,
        showSignatures: true,
      },
    },
  });
  console.log("✅ Template PDF default creato");

  console.log("\n🎉 Seed completato!\n");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("📧 Admin:  admin@yadafactory.it / admin1234");
  console.log("📧 Sales:  giulia@yadafactory.it / sales1234");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
