import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const ROLES = [
  {
    name: "SUPER_ADMIN",
    label: "Super administrateur",
    description: "Accès complet, y compris la gestion des utilisateurs.",
  },
  {
    name: "ADMIN",
    label: "Administrateur",
    description: "Gestion du catalogue, des commandes, des finances et des paramètres.",
  },
  {
    name: "STAFF",
    label: "Équipe",
    description: "Gestion quotidienne des commandes et de l'inventaire, sans finances.",
  },
];

const PERMISSIONS = [
  ["dashboard.view", "Voir le tableau de bord", "dashboard"],
  ["products.read", "Consulter les produits", "catalog"],
  ["products.write", "Créer et modifier les produits", "catalog"],
  ["products.delete", "Supprimer les produits", "catalog"],
  ["categories.write", "Gérer les catégories", "catalog"],
  ["reviews.manage", "Modérer les avis", "catalog"],
  ["orders.read", "Consulter les commandes", "orders"],
  ["orders.write", "Gérer les commandes", "orders"],
  ["customers.read", "Consulter les clients", "customers"],
  ["suppliers.read", "Consulter les fournisseurs", "suppliers"],
  ["suppliers.write", "Gérer les fournisseurs", "suppliers"],
  ["inventory.read", "Consulter l'inventaire", "inventory"],
  ["inventory.write", "Mettre à jour l'inventaire", "inventory"],
  ["coupons.write", "Gérer les codes promo", "marketing"],
  ["banners.write", "Gérer les bannières", "marketing"],
  ["analytics.view", "Voir les analyses", "analytics"],
  ["finance.view", "Voir les finances", "finance"],
  ["finance.write", "Gérer les dépenses", "finance"],
  ["settings.write", "Modifier les paramètres", "settings"],
  ["users.manage", "Gérer les utilisateurs", "settings"],
  ["activity.read", "Consulter le journal d'activité", "settings"],
  ["notifications.manage", "Gérer les notifications", "settings"],
];

const DEFAULT_SETTINGS = [
  {
    key: "store",
    group: "store",
    value: {
      nameFr: "Gabes Fashion",
      nameAr: "قابس فاشن",
      taglineFr: "Mode indépendante, sélectionnée à Gabès",
      taglineAr: "أزياء مستقلة، مختارة في قابس",
      announcementFr: "Livraison dans les 24 gouvernorats · Paiement à la livraison",
      announcementAr: "توصيل إلى الولايات الـ24 · الدفع عند الاستلام",
      logoUrl: "",
      phone: "+216 20 000 000",
      email: "bonjour@gabesfashion.tn",
      whatsapp: "+21620000000",
      addressFr: "Avenue Habib Bourguiba, Gabès, Tunisie",
      addressAr: "شارع الحبيب بورقيبة، قابس، تونس",
      instagram: "",
      facebook: "",
      tiktok: "",
    },
  },
  {
    key: "delivery",
    group: "delivery",
    value: {
      defaultFee: 8,
      freeThreshold: 199,
      fees: {
        TUNIS: 8, ARIANA: 8, BEN_AROUS: 8, MANOUBA: 8, NABEUL: 8, ZAGHOUAN: 8,
        BIZERTE: 8, BEJA: 8, JENDOUBA: 9, KEF: 9, SILIANA: 9, SOUSSE: 8,
        MONASTIR: 8, MAHDIA: 8, SFAX: 8, KAIROUAN: 8, KASSERINE: 9,
        SIDI_BOUZID: 9, GABES: 7, MEDENINE: 8, TATAOUINE: 9, GAFSA: 9,
        TOZEUR: 9, KEBILI: 9,
      },
      estimateFr: "2 à 5 jours ouvrés",
      estimateAr: "2 إلى 5 أيام عمل",
      codEnabled: true,
      onlineEnabled: false,
      onlineNoteFr: "Le paiement en ligne sera bientôt disponible.",
      onlineNoteAr: "الدفع الإلكتروني سيتوفر قريباً.",
    },
  },
  { key: "legal", group: "legal", value: { returnDays: 7 } },
  {
    key: "seo",
    group: "seo",
    value: {
      titleFr: "Gabes Fashion — Mode indépendante à Gabès, Tunisie",
      titleAr: "قابس فاشن — أزياء مستقلة في قابس، تونس",
      descriptionFr:
        "Boutique de mode indépendante à Gabès. Une sélection de vêtements, chaussures, sacs et accessoires, livrés dans toute la Tunisie.",
      descriptionAr:
        "متجر أزياء مستقل في قابس. تشكيلة ملابس وأحذية وحقائب وإكسسوارات، توصيل إلى كامل تونس.",
    },
  },
];

const HOMEPAGE_SECTIONS = [
  ["hero", "Bannière principale", "البانر الرئيسي", 1],
  ["categories", "Nos univers", "عوالمنا", 2],
  ["new-arrivals", "Nouveautés", "وصل حديثاً", 3],
  ["featured", "Sélection de la maison", "اختيار الدار", 4],
  ["promo", "Offre du moment", "عرض اللحظة", 5],
  ["best-sellers", "Les plus vendus", "الأكثر مبيعاً", 6],
  ["benefits", "Nos engagements", "التزاماتنا", 7],
  ["newsletter", "Newsletter", "النشرة", 8],
];

const CATEGORIES = [
  { slug: "femmes", nameFr: "Femmes", nameAr: "نساء", image: "/images/products/robe.jpg", order: 1 },
  { slug: "hommes", nameFr: "Hommes", nameAr: "رجال", image: "/images/products/chemise.jpg", order: 2 },
  { slug: "enfants", nameFr: "Enfants", nameAr: "أطفال", image: "/images/products/enfant.jpg", order: 3 },
  { slug: "chaussures", nameFr: "Chaussures", nameAr: "أحذية", image: "/images/products/sneakers.jpg", order: 4 },
  { slug: "sacs", nameFr: "Sacs", nameAr: "حقائب", image: "/images/products/sac.jpg", order: 5 },
  { slug: "accessoires", nameFr: "Accessoires", nameAr: "إكسسوارات", image: "/images/products/accessoires.jpg", order: 6 },
  { slug: "beaute", nameFr: "Beauté", nameAr: "جمال", image: "/images/products/parfum.jpg", order: 7 },
  { slug: "nouveautes", nameFr: "Nouveautés", nameAr: "وصل حديثاً", image: "/images/hero.jpg", order: 8 },
  { slug: "promotions", nameFr: "Promotions", nameAr: "تخفيضات", image: "/images/promo.jpg", order: 9 },
];

const SUBCATEGORIES = [
  { parent: "femmes", slug: "robes", nameFr: "Robes", nameAr: "فساتين", order: 1 },
  { parent: "femmes", slug: "hauts", nameFr: "Hauts & blouses", nameAr: "قمصان وبلوزات", order: 2 },
  { parent: "femmes", slug: "abayas", nameFr: "Abayas & modest", nameAr: "عبايات ومحتشم", order: 3 },
  { parent: "femmes", slug: "pantalons", nameFr: "Pantalons & jupes", nameAr: "بناطيل وتنانير", order: 4 },
  { parent: "femmes", slug: "vestes-femme", nameFr: "Vestes & manteaux", nameAr: "جاكيتات ومعاطف", order: 5 },
  { parent: "hommes", slug: "chemises", nameFr: "Chemises", nameAr: "قمصان", order: 1 },
  { parent: "hommes", slug: "vestes-homme", nameFr: "Vestes", nameAr: "جاكيتات", order: 2 },
];

const PRODUCTS = [
  {
    slug: "robe-longue-lin-creme",
    sku: "GF-ROBE-001",
    nameFr: "Robe longue en lin — Crème",
    nameAr: "فستان كتان طويل — كريمي",
    category: "robes",
    price: 149,
    compareAt: 199,
    cost: 62,
    sizes: ["XS", "S", "M", "L"],
    colors: ["Crème", "Camel"],
    images: ["/images/products/robe.jpg"],
    supplier: "Atelier Partenaire",
    supplierPrice: 58,
    featured: true,
    isNew: true,
    shortFr: "Une robe fluide en lin mélangé, coupe droite et ceinture discrète.",
    shortAr: "فستان انسيابي من الكتان المخلوط بقَصّة مستقيمة وحزام أنيق.",
    descFr:
      "La pièce des journées lumineuses : une robe longue en lin mélangé, légèrement texturée, avec une coupe droite qui accompagne le mouvement. Encolure ronde, manches courtes et ceinture amovible pour marquer la taille.\n\nPortée avec des sandales plates ou des mules, elle passe facilement du déjeuner au dîner. Le lin mélangé limite les faux plis et garde une main douce.",
    descAr:
      "قطعة الأيام المشرقة: فستان طويل من الكتان المخلوط بملمس خفيف وقَصّة مستقيمة تنساب مع الحركة. رقبة دائرية وأكمام قصيرة وحزام قابل للفصل لتحديد الخصر.\n\nيناسب الصندل المسطح أو الأحذية المفتوحة، وينتقل بسهولة من الغداء إلى العشاء. الكتان المخلوط يحدّ من التجعد ويحافظ على نعومة القماش.",
  },
  {
    slug: "blouse-satinee-blanc",
    sku: "GF-BLOUSE-002",
    nameFr: "Blouse satinée — Blanc",
    nameAr: "بلوزة ساتان — أبيض",
    category: "hauts",
    price: 79,
    compareAt: 99,
    cost: 31,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Blanc", "Crème"],
    images: ["/images/products/blouse.jpg"],
    supplier: "Atelier Partenaire",
    supplierPrice: 28,
    featured: true,
    isNew: true,
    shortFr: "Un satin fluide à col V, parfait sous un blazer ou avec un jean brut.",
    shortAr: "ساتان انسيابي برقبة V، مثالي تحت جاكيت أو مع جينز خام.",
    descFr:
      "Une blouse en satin léger au tombé fluide, avec un col V discret et des manches longues terminées par un poignet fin. La matière capte doucement la lumière sans être brillante.\n\nÀ porter rentrée dans un pantalon tailleur, ou ouverte sur un top pour un look plus détendu. Lavage à froid recommandé.",
    descAr:
      "بلوزة من الساتان الخفيف بانسدال ناعم، رقبة V أنيقة وأكمام طويلة بأساور رفيعة. تلتقط الخامة الضوء بهدوء دون لمعان مبالغ.\n\nتُنسّق داخل بنطال قماش أو مفتوحة فوق توب لإطلالة أكثر استرخاءً. يُنصح بالغسل البارد.",
  },
  {
    slug: "abaya-fluide-noire",
    sku: "GF-ABAYA-003",
    nameFr: "Abaya fluide — Noir",
    nameAr: "عباية انسيابية — أسود",
    category: "abayas",
    price: 129,
    cost: 54,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Noir", "Marine"],
    images: ["/images/products/abaya.jpg"],
    supplier: "Maison Textile",
    supplierPrice: 49,
    featured: false,
    isNew: true,
    shortFr: "Une abaya intemporelle, coupe ample et tissu léger non transparent.",
    shortAr: "عباية خالدة بقَصّة واسعة وقماش خفيف غير شفاف.",
    descFr:
      "Une abaya à la coupe ample et droite, pensée pour un confort toute la journée. Le tissu léger ne colle pas et reste opaque. Manches longues, poches latérales discrètes.\n\nUn indispensable du vestiaire modest, facile à accessoiriser avec un sac structuré et un foulard ton sur ton.",
    descAr:
      "عباية بقَصّة واسعة ومستقيمة، مصممة لراحة اليوم كله. قماش خفيف لا يلتصق ويبقى غير شفاف. أكمام طويلة وجيوب جانبية خفية.\n\nقطعة أساسية في خزانة المحتشم، سهلة التنسيق مع حقيبة أنيقة وإيشارب متناسق.",
  },
  {
    slug: "chemise-coton-homme",
    sku: "GF-SHIRT-004",
    nameFr: "Chemise en coton — Homme",
    nameAr: "قميص قطن — رجالي",
    category: "chemises",
    price: 89,
    cost: 36,
    sizes: ["M", "L", "XL", "XXL"],
    colors: ["Blanc", "Bleu"],
    images: ["/images/products/chemise.jpg"],
    supplier: "Maison Textile",
    supplierPrice: 32,
    featured: true,
    isNew: false,
    shortFr: "Une chemise en coton lavé, coupe droite et col italien.",
    shortAr: "قميص من القطن المغسول بقَصّة مستقيمة وياقة إيطالية.",
    descFr:
      "Une chemise en coton lavé qui se porte aussi bien au bureau qu'en week-end. Coupe droite légèrement ajustée, col italien et boutons ton sur ton.\n\nLe coton lavé apporte une main douce dès le premier port. Repassage optionnel pour un rendu plus décontracté.",
    descAr:
      "قميص من القطن المغسول يناسب العمل ونهاية الأسبوع. قَصّة مستقيمة بقليل من الضبط، ياقة إيطالية وأزرار متناسقة.\n\nيمنح القطن المغسول نعومة من أول استعمال. الكي اختياري لمظهر أكثر استرخاءً.",
  },
  {
    slug: "veste-overshirt-camel",
    sku: "GF-JACKET-005",
    nameFr: "Veste overshirt — Camel",
    nameAr: "جاكيت أوفرشيرت — كامل",
    category: "vestes-homme",
    price: 159,
    compareAt: 189,
    cost: 68,
    sizes: ["M", "L", "XL"],
    colors: ["Camel", "Marron"],
    images: ["/images/products/veste.jpg"],
    supplier: "Atelier Partenaire",
    supplierPrice: 61,
    featured: false,
    isNew: false,
    shortFr: "Une surchemise épaisse à poches, idéale pour les mi-saisons.",
    shortAr: "قميص خارجي سميك بجيوب، مثالي للفصول الانتقالية.",
    descFr:
      "Une overshirt structurée en twill de coton épais, avec deux poches poitrine et une fermeture boutonnée. Elle se porte comme une veste légère ou une surchemise.\n\nSa teinte camel se marie avec un jean brut, un chino beige ou un pantalon noir. Une pièce polyvalente pour les soirées fraîches.",
    descAr:
      "أوفرشيرت بقَصّة منظمة من قطن تويل سميك، بجيبين على الصدر وإغلاق بأزرار. تُرتدى كجاكيت خفيف أو قميص خارجي.\n\nلونها الكامل ينسجم مع الجينز الخام أو شينو بيج أو بنطال أسود. قطعة متعددة الاستعمالات للأمسيات الباردة.",
  },
  {
    slug: "pantalon-tailleur-beige",
    sku: "GF-PANT-006",
    nameFr: "Pantalon tailleur — Beige",
    nameAr: "بنطال قماش — بيج",
    category: "pantalons",
    price: 99,
    cost: 41,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Beige", "Noir"],
    images: ["/images/products/pantalon.jpg"],
    supplier: "Maison Textile",
    supplierPrice: 37,
    featured: false,
    isNew: true,
    shortFr: "Un pantalon à pinces, jambe large et tombé impeccable.",
    shortAr: "بنطال بثنيات وساق واسعة وانسدال أنيق.",
    descFr:
      "Un pantalon tailleur à pinces avec une jambe large et fluide. La taille mi-haute et la ceinture élastiquée discrète assurent un maintien confortable toute la journée.\n\nÀ associer à la blouse satinée pour un ensemble cohérent, ou à un simple t-shirt pour un contraste plus moderne.",
    descAr:
      "بنطال قماش بثنيات وساق واسعة وانسيابية. الخصر المتوسط والحزام المطاطي الخفي يوفران راحة طوال اليوم.\n\nينسجم مع بلوزة الساتان لإطلالة متكاملة، أو مع تيشيرت بسيط لتباين أكثر عصرية.",
  },
  {
    slug: "sac-cuir-graine-camel",
    sku: "GF-BAG-007",
    nameFr: "Sac à main en cuir grainé — Camel",
    nameAr: "حقيبة يد جلد محبب — كامل",
    category: "sacs",
    price: 189,
    cost: 88,
    sizes: ["Unique"],
    colors: ["Camel", "Noir"],
    images: ["/images/products/sac.jpg"],
    supplier: "Atelier Partenaire",
    supplierPrice: 79,
    featured: true,
    isNew: false,
    shortFr: "Un sac structuré au cuir grainé, format jour et bandoulière amovible.",
    shortAr: "حقيبة منظمة من الجلد المحبب بحجم يومي وحزام كتف قابل للفصل.",
    descFr:
      "Un sac à main au format généreux, en cuir grainé souple. Fermeture zippée, poche intérieure zippée et deux compartiments pour organiser l'essentiel.\n\nLa bandoulière amovible permet de le porter à l'épaule ou à la main. Doublure textile résistante.",
    descAr:
      "حقيبة يد بحجم عملي من الجلد المحبب الناعم. إغلاق بسحاب، جيب داخلي بسحاب وقسمان لتنظيم الأساسيات.\n\nحزام الكتف القابل للفصل يتيح حملها على الكتف أو باليد. بطانة قماشية متينة.",
  },
  {
    slug: "baskets-minimalistes-blanc",
    sku: "GF-SHOES-008",
    nameFr: "Baskets minimalistes — Blanc",
    nameAr: "حذاء رياضي بسيط — أبيض",
    category: "chaussures",
    price: 139,
    compareAt: 169,
    cost: 60,
    sizes: ["37", "38", "39", "40", "41", "42", "43"],
    colors: ["Blanc"],
    images: ["/images/products/sneakers.jpg"],
    supplier: "Maison Textile",
    supplierPrice: 54,
    featured: false,
    isNew: false,
    shortFr: "Des baskets blanches épurées, semelle souple et doublure respirante.",
    shortAr: "حذاء رياضي أبيض بسيط، نعل مرن وبطانة تسمح بالتهوية.",
    descFr:
      "Des baskets au design minimaliste, avec une tige en matière souple et une semelle légère. Les lignes sont nettes, sans logo apparent.\n\nElles complètent un jean, un pantalon tailleur ou une robe longue. Un classique du quotidien, facile à entretenir avec un chiffon humide.",
    descAr:
      "حذاء رياضي بتصميم بسيط، جزء علوي مرن ونعل خفيف. الخطوط نظيفة دون شعار ظاهر.\n\nيكمل الجينز أو بنطال القماش أو الفستان الطويل. كلاسيكي للاستعمال اليومي، سهل التنظيف بقطعة قماش مبللة.",
  },
  {
    slug: "ensemble-enfant-maille-beige",
    sku: "GF-KIDS-009",
    nameFr: "Ensemble enfant en maille — Beige",
    nameAr: "طقم أطفال تريكو — بيج",
    category: "enfants",
    price: 69,
    cost: 27,
    sizes: ["2 ans", "4 ans", "6 ans"],
    colors: ["Beige", "Crème"],
    images: ["/images/products/enfant.jpg"],
    supplier: "Maison Textile",
    supplierPrice: 23,
    featured: false,
    isNew: true,
    shortFr: "Un ensemble doux en maille, pull et pantalon confortable.",
    shortAr: "طقم ناعم من التريكو، كنزة وبنطال مريح.",
    descFr:
      "Un ensemble deux pièces en maille douce pour les enfants : un pull à col rond et un pantalon assorti à taille élastiquée. Les coutures sont plates pour éviter les irritations.\n\nMatière facile à laver en machine à 30°. Disponible en beige et crème.",
    descAr:
      "طقم من قطعتين من التريكو الناعم للأطفال: كنزة برقبة دائرية وبنطال متناسق بخصر مطاطي. الدرزات مسطحة لتجنب التهيج.\n\nخامة سهلة الغسل في الغسالة على 30°. متوفر بالبيج والكريمي.",
  },
  {
    slug: "collier-dore-fin",
    sku: "GF-ACC-010",
    nameFr: "Collier doré fin",
    nameAr: "عقد ذهبي رفيع",
    category: "accessoires",
    price: 45,
    cost: 14,
    sizes: ["Unique"],
    colors: ["Doré", "Argent"],
    images: ["/images/products/accessoires.jpg"],
    supplier: "Atelier Partenaire",
    supplierPrice: 11,
    featured: false,
    isNew: false,
    shortFr: "Un collier fin plaqué or, à porter seul ou en superposition.",
    shortAr: "عقد رفيع مطلي بالذهب، يُرتدى وحده أو مع طبقات أخرى.",
    descFr:
      "Un collier fin à maillons délicats, avec une fermeture ajustable. Sa longueur courte le rend parfait seul ou superposé avec une chaîne plus longue.\n\nPlaqué or avec entretien : éviter le contact direct avec les parfums et retirez-le avant la douche.",
    descAr:
      "عقد رفيع بحلقات دقيقة وإغلاق قابل للتعديل. طوله القصير يجعله مثالياً وحده أو فوق سلسلة أطول.\n\nمطلي بالذهب مع توصية بالعناية: تجنب ملامسة العطر مباشرة واخلعه قبل الاستحمام.",
  },
  {
    slug: "eau-de-parfum-ambre",
    sku: "GF-BEAUTY-011",
    nameFr: "Eau de parfum — Ambre",
    nameAr: "ماء عطر — عنبر",
    category: "beaute",
    price: 119,
    cost: 48,
    sizes: ["Unique"],
    colors: ["Unique"],
    images: ["/images/products/parfum.jpg"],
    supplier: "Atelier Partenaire",
    supplierPrice: 42,
    featured: false,
    isNew: true,
    shortFr: "Un sillage chaud d'ambre, de bois de cèdre et de vanille.",
    shortAr: "أثر دافئ من العنبر وخشب الأرز والفانيليا.",
    descFr:
      "Une eau de parfum aux notes chaudes et enveloppantes : ambre, bois de cèdre et vanille. Le parfum évolue doucement sur la peau pour un sillage discret mais présent.\n\nFlacon de 50 ml avec vaporisateur. Conservation à l'abri de la lumière et de la chaleur.",
    descAr:
      "ماء عطر بنفحات دافئة وغنية: عنبر وخشب الأرز وفانيليا. يتطور العطر بهدوء على البشرة ليترك أثراً خفيفاً وثابتاً.\n\nقارورة 50 مل مع بخاخ. يُحفظ بعيداً عن الضوء والحرارة.",
  },
  {
    slug: "trench-ceinture-beige",
    sku: "GF-TRENCH-012",
    nameFr: "Trench ceinturé — Beige",
    nameAr: "ترنش بحزام — بيج",
    category: "vestes-femme",
    price: 229,
    compareAt: 279,
    cost: 96,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Beige", "Camel"],
    images: ["/images/products/trench.jpg", "/images/hero.jpg"],
    supplier: "Atelier Partenaire",
    supplierPrice: 89,
    featured: true,
    isNew: true,
    shortFr: "Un trench intemporel, ceinture large et tombé structuré.",
    shortAr: "ترنش خالد بحزام عريض وانسدال منظم.",
    descFr:
      "Un trench en twill de coton au tombé structuré, avec ceinture large, double boutonnage et poches passepoilées. La coupe est ajustée aux épaules et évasée en bas.\n\nLa pièce qui termine une tenue sans effort, du lundi au dimanche. Doublure légère pour les mi-saisons.",
    descAr:
      "ترنش من قطن تويل بانسدال منظم، حزام عريض وأزرار مزدوجة وجيوب مبطنة. القَصّة مضبوطة عند الكتفين وتتسع في الأسفل.\n\nالقطعة التي تكمل إطلالتك بلا جهد، من الاثنين إلى الأحد. بطانة خفيفة تناسب الفصول الانتقالية.",
  },
];

async function seedRolesAndPermissions() {
  for (const role of ROLES) {
    await prisma.role.upsert({
      where: { name: role.name },
      create: role,
      update: { label: role.label, description: role.description },
    });
  }
  for (const [key, label, group] of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key },
      create: { key, label, group },
      update: { label, group },
    });
  }
  const roles = await prisma.role.findMany();
  const permissions = await prisma.permission.findMany();
  const adminKeys = permissions.filter((p) => p.key !== "users.manage").map((p) => p.id);
  const staffKeys = permissions
    .filter((p) =>
      [
        "dashboard.view",
        "products.read",
        "orders.read",
        "orders.write",
        "customers.read",
        "suppliers.read",
        "inventory.read",
        "inventory.write",
        "notifications.manage",
      ].includes(p.key),
    )
    .map((p) => p.id);

  for (const role of roles) {
    const ids =
      role.name === "SUPER_ADMIN" ? permissions.map((p) => p.id) : role.name === "ADMIN" ? adminKeys : staffKeys;
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    if (ids.length) {
      await prisma.rolePermission.createMany({
        data: ids.map((permissionId) => ({ roleId: role.id, permissionId })),
        skipDuplicates: true,
      });
    }
  }
}

async function seedSettings() {
  for (const setting of DEFAULT_SETTINGS) {
    await prisma.storeSetting.upsert({
      where: { key: setting.key },
      create: setting,
      update: {},
    });
  }
  for (const [key, titleFr, titleAr, sortOrder] of HOMEPAGE_SECTIONS) {
    await prisma.homepageSection.upsert({
      where: { key },
      create: { key, titleFr, titleAr, sortOrder, enabled: true },
      update: {},
    });
  }
}

async function seedCategories() {
  const categoryIds = new Map();
  for (const category of CATEGORIES) {
    const record = await prisma.category.upsert({
      where: { slug: category.slug },
      create: {
        slug: category.slug,
        nameFr: category.nameFr,
        nameAr: category.nameAr,
        imageUrl: category.image,
        sortOrder: category.order,
        active: true,
        descriptionFr: `${category.nameFr} — sélection Gabes Fashion.`,
        descriptionAr: `${category.nameAr} — اختيار Gabes Fashion.`,
      },
      update: {},
    });
    categoryIds.set(category.slug, record.id);
  }
  for (const sub of SUBCATEGORIES) {
    const record = await prisma.category.upsert({
      where: { slug: sub.slug },
      create: {
        slug: sub.slug,
        nameFr: sub.nameFr,
        nameAr: sub.nameAr,
        parentId: categoryIds.get(sub.parent),
        sortOrder: sub.order,
        active: true,
      },
      update: {},
    });
    categoryIds.set(sub.slug, record.id);
  }
  return categoryIds;
}

const AR_COLOR_CODES = {
  Noir: "NOIR",
  Blanc: "BLANC",
  Beige: "BEIGE",
  Camel: "CAMEL",
  Bleu: "BLEU",
  Marine: "MARINE",
  Marron: "MARRON",
  Crème: "CREME",
  Doré: "DORE",
  Argent: "ARGENT",
  Unique: "UNI",
};

async function seedProducts(categoryIds) {
  for (let index = 0; index < PRODUCTS.length; index += 1) {
    const product = PRODUCTS[index];
    const existing = await prisma.product.findUnique({ where: { sku: product.sku } });
    if (existing) continue;

    const isStocked = product.slug === "collier-dore-fin" || product.slug === "eau-de-parfum-ambre";
    const created = await prisma.product.create({
      data: {
        slug: product.slug,
        sku: product.sku,
        nameFr: product.nameFr,
        nameAr: product.nameAr,
        shortDescriptionFr: product.shortFr,
        shortDescriptionAr: product.shortAr,
        descriptionFr: product.descFr,
        descriptionAr: product.descAr,
        categoryId: categoryIds.get(product.category),
        price: product.price,
        compareAtPrice: product.compareAt ?? null,
        costPrice: product.cost,
        discountPercent: product.compareAt
          ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
          : null,
        supplierUrl: "https://example.com/fournisseur/article-demo",
        inventoryMode: isStocked ? "STOCKED" : "ON_DEMAND",
        availability: "AVAILABLE_TO_ORDER",
        active: true,
        featured: product.featured,
        isNew: product.isNew,
        deliveryInfoFr:
          "Commande confirmée par téléphone. Expédition sous 2 à 5 jours ouvrés pour le stock local, 7 à 12 jours pour les articles commandés auprès du fournisseur.",
        deliveryInfoAr:
          "يُؤكد الطلب هاتفياً. الشحن خلال 2 إلى 5 أيام عمل للمخزون المحلي، و7 إلى 12 يوماً للقطع المطلوبة من المورد.",
        sizeGuide:
          "XS: 82-86 cm (poitrine) · S: 86-90 · M: 90-94 · L: 94-100 · XL: 100-106 · XXL: 106-112. Mesures indicatives.",
        internalNotes: "DÉMONSTRATION — fiche produit de démonstration. Ne pas utiliser en production sans vérification.",
        isDemo: true,
        images: {
          create: product.images.map((url, imageIndex) => ({
            url,
            alt: `${product.nameFr} — vue ${imageIndex + 1}`,
            sortOrder: imageIndex,
          })),
        },
        variants: {
          create: product.sizes.flatMap((size) =>
            product.colors.map((color) => ({
              size,
              color,
              colorHex:
                {
                  Noir: "#111111", Blanc: "#fafafa", Beige: "#d8cbb8", Camel: "#b08a5a",
                  Bleu: "#2d4a6b", Marine: "#1f2a44", Marron: "#6b4c3a", Crème: "#f1e8d7",
                  Doré: "#c8a959", Argent: "#c0c0c0", Unique: "#9a948a",
                }[color] ?? null,
              sku: `${product.sku}-${size.replace(/\s/g, "")}-${AR_COLOR_CODES[color] ?? color.toUpperCase()}`,
              stock: isStocked ? 6 + ((index + size.length) % 5) : 0,
              availability: "AVAILABLE_TO_ORDER",
              active: true,
            })),
          ),
        },
      },
    });

    const supplier = await prisma.supplier.findFirst({ where: { name: product.supplier } });
    if (supplier) {
      await prisma.productSupplier.create({
        data: {
          productId: created.id,
          supplierId: supplier.id,
          supplierUrl: "https://example.com/fournisseur/article-demo",
          supplierPrice: product.supplierPrice,
          supplierRef: `REF-${product.sku}`,
          lastCheckedAt: new Date(),
          notes: "Lien de démonstration. Remplacer par le lien fournisseur réel.",
        },
      });
    }
  }
}

async function seedSuppliers() {
  for (const supplier of [
    {
      name: "Atelier Partenaire",
      contactName: "Service achats",
      phone: "+216 20 111 222",
      email: "contact@example.com",
      website: "https://example.com",
      notes: "Fournisseur de démonstration — données fictives.",
      active: true,
    },
    {
      name: "Maison Textile",
      contactName: "Service commercial",
      phone: "+216 20 333 444",
      email: "commercial@example.com",
      website: "https://example.com",
      notes: "Fournisseur de démonstration — données fictives.",
      active: true,
    },
  ]) {
    const existing = await prisma.supplier.findFirst({ where: { name: supplier.name } });
    if (!existing) await prisma.supplier.create({ data: supplier });
  }
}

async function seedMarketing() {
  const existingCoupon = await prisma.coupon.findUnique({ where: { code: "BIENVENUE10" } });
  if (!existingCoupon) {
    await prisma.coupon.create({
      data: {
        code: "BIENVENUE10",
        type: "PERCENTAGE",
        value: 10,
        minOrder: 80,
        usageLimit: 500,
        active: true,
        isDemo: true,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 180),
      },
    });
  }
  const existingFixed = await prisma.coupon.findUnique({ where: { code: "GABES5" } });
  if (!existingFixed) {
    await prisma.coupon.create({
      data: {
        code: "GABES5",
        type: "FIXED",
        value: 5,
        minOrder: 50,
        usageLimit: 200,
        active: true,
        isDemo: true,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 180),
      },
    });
  }

  const bannerCount = await prisma.banner.count();
  if (bannerCount === 0) {
    await prisma.banner.createMany({
      data: [
        {
          titleFr: "Le vestiaire de la rentrée",
          titleAr: "خزانة العودة",
          subtitleFr: "Des pièces faciles, pensées pour durer. Livraison dans toute la Tunisie.",
          subtitleAr: "قطع سهلة، مصممة لتبقى. توصيل إلى كامل تونس.",
          imageUrl: "/images/hero.jpg",
          link: "/shop",
          position: "HERO",
          active: true,
          sortOrder: 1,
        },
        {
          titleFr: "Matières naturelles",
          titleAr: "خامات طبيعية",
          subtitleFr: "Lin, coton et tons neutres pour les journées lumineuses.",
          subtitleAr: "كتان وقطن وألوان هادئة للأيام المشرقة.",
          imageUrl: "/images/promo.jpg",
          link: "/category/femmes",
          position: "PROMO",
          active: true,
          sortOrder: 1,
        },
      ],
    });
  }
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "Administrateur";
  if (!email || !password) {
    console.log("No ADMIN_EMAIL/ADMIN_PASSWORD provided — skipping admin seed. Use /admin/setup.");
    return;
  }
  if (password.length < 12) {
    console.warn("ADMIN_PASSWORD must be at least 12 characters — skipping admin seed.");
    return;
  }
  const role = await prisma.role.findUnique({ where: { name: "SUPER_ADMIN" } });
  if (!role) throw new Error("SUPER_ADMIN role missing");
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Admin user already exists: ${email}`);
    return;
  }
  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
      roleId: role.id,
      active: true,
    },
  });
  console.log(`Created SUPER_ADMIN account: ${email}`);
}

async function main() {
  console.log("Seeding Gabes Fashion Store…");
  await seedRolesAndPermissions();
  await seedSettings();
  const categoryIds = await seedCategories();
  await seedSuppliers();
  await seedProducts(categoryIds);
  await seedMarketing();
  await seedAdmin();
  console.log("Seed completed.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
