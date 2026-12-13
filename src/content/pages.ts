import type { Locale } from "@/i18n/config";

export type ContentSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type ContentPage = {
  title: string;
  intro: string;
  sections: ContentSection[];
};

type Localized<T> = Record<Locale, T>;

export const aboutContent: Localized<ContentPage> = {
  fr: {
    title: "Une maison de mode indépendante, ancrée à Gabès",
    intro:
      "Gabes Fashion est une boutique en ligne indépendante installée à Gabès, en Tunisie. Nous sélectionnons des pièces de mode auprès de fournisseurs internationaux et les mettons à la disposition de nos clientes et clients tunisiens, avec un service local, en français et en arabe.",
    sections: [
      {
        heading: "Notre approche",
        paragraphs: [
          "Nous croyons qu'une garde-robe actuelle ne doit pas être compliquée. Chaque pièce est choisie pour sa coupe, sa matière et sa facilité à s'intégrer dans un vestiaire réel : celui du climat tunisien, des journées de travail, des sorties en famille et des occasions spéciales.",
          "Nous privilégions une sélection resserrée plutôt qu'un catalogue infini. Les articles sont ajoutés manuellement par notre équipe, avec des photos, des tailles et des informations vérifiées.",
        ],
      },
      {
        heading: "Une boutique indépendante",
        paragraphs: [
          "Gabes Fashion est un commerce indépendant. Nous ne sommes ni une boutique officielle, ni une succursale autorisée des marques ou plateformes dont les produits peuvent provenir, sauf mention explicite contraire. Les marques citées restent la propriété de leurs détenteurs.",
          "Nous ne pratiquons pas de collecte automatisée sur les sites de nos fournisseurs. Chaque fiche produit est créée et maintenue par notre équipe, dans le respect des conditions d'utilisation des plateformes concernées.",
        ],
      },
      {
        heading: "Notre engagement",
        paragraphs: [
          "Nous vous accompagnons avant et après l'achat : conseil sur les tailles, confirmation téléphonique, suivi de commande et assistance WhatsApp. Notre objectif est une expérience simple, transparente et humaine.",
        ],
        bullets: [
          "Des prix affichés en dinars tunisiens, sans surprise.",
          "Une confirmation de chaque commande avant expédition.",
          "Un délai de retour de 7 jours pour les articles non portés.",
          "Un service client joignable en français et en arabe.",
        ],
      },
    ],
  },
  ar: {
    title: "دار أزياء مستقلة، من قلب قابس",
    intro:
      "Gabes Fashion متجر إلكتروني مستقل في قابس، تونس. نختار قطع الأزياء من موردين دوليين ونضعها في متناول عملائنا في تونس، بخدمة محلية بالعربية والفرنسية.",
    sections: [
      {
        heading: "نهجنا",
        paragraphs: [
          "نؤمن بأن خزانة عصرية لا تحتاج إلى تعقيد. كل قطعة تُختار بعناية من حيث القَصّة والخامة وسهولة دمجها في حياة يومية حقيقية: مناخ تونس، أيام العمل، اللقاءات العائلية والمناسبات الخاصة.",
          "نفضّل تشكيلة مدروسة بدلاً من كتالوج لا ينتهي. يضيف فريقنا القطع يدوياً مع الصور والمقاسات ومعلومات موثقة.",
        ],
      },
      {
        heading: "متجر مستقل",
        paragraphs: [
          "Gabes Fashion متجر مستقل. لسنا متجراً رسمياً ولا فرعاً معتمداً للعلامات أو المنصات التي قد تأتي منها المنتجات، إلا في حال ذكر خلاف ذلك صراحة. العلامات المذكورة تبقى ملكاً لأصحابها.",
          "لا نقوم بجمع آلي لبيانات مواقع موردينا. كل صفحة منتج تُنشأ وتُدار من طرف فريقنا، مع احترام شروط استخدام المنصات المعنية.",
        ],
      },
      {
        heading: "التزامنا",
        paragraphs: [
          "نرافقك قبل الشراء وبعده: استشارة حول المقاسات، تأكيد هاتفي، متابعة الطلب ودعم على واتساب. هدفنا تجربة بسيطة وشفافة وإنسانية.",
        ],
        bullets: [
          "أسعار بالدينار التونسي دون مفاجآت.",
          "تأكيد كل طلب قبل الشحن.",
          "إرجاع خلال 7 أيام للقطع غير المستعملة.",
          "خدمة عملاء بالعربية والفرنسية.",
        ],
      },
    ],
  },
};

export const faqContent: Localized<{ title: string; intro: string; items: { q: string; a: string }[] }> = {
  fr: {
    title: "Questions fréquentes",
    intro:
      "Vous trouverez ici les réponses aux questions les plus courantes. Si vous ne trouvez pas votre réponse, contactez-nous sur WhatsApp ou via le formulaire de contact.",
    items: [
      {
        q: "Comment passer une commande ?",
        a: "Ajoutez vos articles au panier, choisissez la taille et la couleur, puis rendez-vous sur la page de paiement. Renseignez votre nom, votre téléphone tunisien et votre adresse. Nous vous contactons pour confirmer votre commande avant toute expédition.",
      },
      {
        q: "Quels sont les modes de paiement ?",
        a: "Le paiement à la livraison est disponible dans toute la Tunisie. Le paiement en ligne sera proposé lorsque notre prestataire sera activé. Aucun paiement en ligne n'est encaissé aujourd'hui par le site.",
      },
      {
        q: "Combien coûte la livraison ?",
        a: "Les frais dépendent du gouvernorat et sont affichés au moment du paiement. À titre indicatif : 7 DT à Gabès, 8 DT dans la plupart des régions et 9 DT pour les zones plus éloignées. La livraison est offerte à partir d'un seuil défini par la boutique.",
      },
      {
        q: "Quel est le délai de livraison ?",
        a: "Les articles en stock local sont expédiés sous 1 à 2 jours ouvrés. Les articles commandés auprès de notre fournisseur demandent généralement 7 à 12 jours avant expédition, puis 2 à 5 jours de livraison.",
      },
      {
        q: "Puis-je retourner un article ?",
        a: "Oui. Vous disposez de 7 jours après réception pour demander un retour, si l'article n'a pas été porté, lavé ou modifié et que ses étiquettes sont intactes. Contactez-nous sur WhatsApp avec votre numéro de commande.",
      },
      {
        q: "Comment choisir ma taille ?",
        a: "Chaque fiche produit propose un guide des tailles. Les produits provenant de fournisseurs internationaux taillent parfois petit ; en cas d'hésitation entre deux tailles, nous recommandons la plus grande. Notre équipe peut vous conseiller sur WhatsApp.",
      },
      {
        q: "Comment suivre ma commande ?",
        a: "Utilisez la page « Suivre ma commande » avec votre numéro de commande (par exemple GF-260101-4821) et le numéro de téléphone utilisé lors de la commande. Les deux informations doivent correspondre.",
      },
      {
        q: "Les produits sont-ils officiels ?",
        a: "Gabes Fashion est un revendeur indépendant. Les produits sont achetés auprès de fournisseurs et ne sont pas nécessairement distribués par la marque d'origine. Nous ne prétendons pas être un revendeur agréé sauf indication contraire.",
      },
      {
        q: "Puis-je commander sans créer de compte ?",
        a: "Oui. La commande en tant qu'invité est prise en charge. Votre numéro de téléphone nous permet de retrouver votre commande pour le suivi et le service client.",
      },
    ],
  },
  ar: {
    title: "الأسئلة الشائعة",
    intro:
      "ستجدين هنا إجابات عن الأسئلة الأكثر شيوعاً. إن لم تجدي إجابتك، تواصلي معنا على واتساب أو عبر نموذج الاتصال.",
    items: [
      {
        q: "كيف أقدم طلباً؟",
        a: "أضيفي قطعك إلى السلة، اختاري المقاس واللون ثم انتقلي إلى صفحة الدفع. أدخلي اسمك وهاتفك التونسي وعنوانك. سنتواصل معك لتأكيد الطلب قبل أي شحن.",
      },
      {
        q: "ما طرق الدفع المتاحة؟",
        a: "الدفع عند الاستلام متاح في كامل تونس. الدفع الإلكتروني سيتوفر عند تفعيل مزوّد الخدمة. لا يتم تحصيل أي دفع إلكتروني عبر الموقع حالياً.",
      },
      {
        q: "كم تبلغ تكلفة التوصيل؟",
        a: "تختلف الرسوم حسب الولاية وتظهر عند الدفع. إرشادياً: 7 د.ت في قابس، 8 د.ت في معظم الولايات و9 د.ت للمناطق الأبعد. التوصيل مجاني ابتداءً من الحد الذي يحدده المتجر.",
      },
      {
        q: "ما مدة التوصيل؟",
        a: "تُشحن القطع المتوفرة محلياً خلال يوم إلى يومين عمل. القطع المطلوبة من المورد تحتاج عادة 7 إلى 12 يوماً قبل الشحن، ثم 2 إلى 5 أيام للتوصيل.",
      },
      {
        q: "هل يمكنني إرجاع قطعة؟",
        a: "نعم. لديك 7 أيام بعد الاستلام لطلب الإرجاع، شرط ألا تكون القطعة قد استُعملت أو غُسلت أو عُدّلت وأن تكون بطاقاتها سليمة. تواصلي معنا على واتساب مع رقم طلبك.",
      },
      {
        q: "كيف أختار مقاسي؟",
        a: "كل صفحة منتج تتضمن دليل مقاسات. المنتجات القادمة من موردين دوليين تكون أحياناً أصغر؛ عند التردد بين مقاسين ننصح بالأكبر. يمكن لفريقنا مساعدتك على واتساب.",
      },
      {
        q: "كيف أتتبع طلبي؟",
        a: "استخدمي صفحة «تتبع طلبي» برقم الطلب (مثل GF-260101-4821) والهاتف المستخدم عند الطلب. يجب أن تتطابق المعلومتان.",
      },
      {
        q: "هل المنتجات أصلية؟",
        a: "Gabes Fashion بائع مستقل. تُشترى المنتجات من موردين وليست بالضرورة موزعة من العلامة الأصلية. لا ندّعي أننا موزع معتمد إلا في حال ذكر ذلك صراحة.",
      },
      {
        q: "هل يمكنني الطلب دون إنشاء حساب؟",
        a: "نعم. الطلب كضيف متاح. رقم هاتفك يساعدنا في العثور على طلبك للمتابعة وخدمة العملاء.",
      },
    ],
  },
};

export const shippingContent: Localized<ContentPage> = {
  fr: {
    title: "Livraison",
    intro:
      "Nous livrons dans les 24 gouvernorats de Tunisie. Chaque commande est confirmée par téléphone avant préparation.",
    sections: [
      {
        heading: "Délais",
        paragraphs: [
          "Les articles disponibles en stock local sont préparés sous 1 à 2 jours ouvrés. Les articles commandés auprès de notre fournisseur nécessitent un délai indicatif de 7 à 12 jours avant expédition.",
          "La livraison prend ensuite généralement 2 à 5 jours ouvrés selon le gouvernorat. Les délais peuvent varier en période de forte activité ou pour les zones rurales.",
        ],
      },
      {
        heading: "Frais de livraison",
        paragraphs: [
          "Les frais sont calculés selon le gouvernorat sélectionné au moment du paiement. Ils sont affichés avant la validation finale de la commande, sans frais cachés.",
          "La livraison est offerte au-delà d'un seuil indiqué dans le panier. Ce seuil est défini par la boutique et peut évoluer.",
        ],
        bullets: [
          "Gabès et environs : à partir de 7 DT.",
          "Grandes villes côtières : généralement 8 DT.",
          "Zones intérieures et sud : généralement 9 DT.",
        ],
      },
      {
        heading: "Suivi",
        paragraphs: [
          "Après confirmation, vous pouvez suivre l'avancement de votre commande depuis la page « Suivre ma commande » avec votre numéro de commande et votre téléphone. Notre équipe vous contacte également en cas de besoin.",
          "Si le transporteur ne parvient pas à vous joindre, la commande peut être conservée quelques jours puis retournée à la boutique. Merci de vérifier que votre numéro est joignable.",
        ],
      },
    ],
  },
  ar: {
    title: "التوصيل",
    intro: "نوصّل إلى الولايات الـ24 في تونس. يُؤكد كل طلب هاتفياً قبل التجهيز.",
    sections: [
      {
        heading: "المدة",
        paragraphs: [
          "تُجهز القطع المتوفرة محلياً خلال يوم إلى يومين عمل. القطع المطلوبة من المورد تحتاج مدة إرشادية من 7 إلى 12 يوماً قبل الشحن.",
          "يستغرق التوصيل بعد ذلك عادة 2 إلى 5 أيام عمل حسب الولاية. قد تختلف المدد في فترات الضغط أو المناطق الريفية.",
        ],
      },
      {
        heading: "رسوم التوصيل",
        paragraphs: [
          "تُحتسب الرسوم حسب الولاية المختارة عند الدفع، وتظهر قبل التأكيد النهائي للطلب دون رسوم خفية.",
          "التوصيل مجاني بعد الحد المذكور في السلة. يحدد المتجر هذا الحد وقد يتغير.",
        ],
        bullets: [
          "قابس والمناطق المجاورة: ابتداءً من 7 د.ت.",
          "المدن الساحلية الكبرى: عادة 8 د.ت.",
          "المناطق الداخلية والجنوب: عادة 9 د.ت.",
        ],
      },
      {
        heading: "المتابعة",
        paragraphs: [
          "بعد التأكيد، يمكنك متابعة تقدم طلبك من صفحة «تتبع طلبي» برقم الطلب والهاتف. يتواصل معك فريقنا أيضاً عند الحاجة.",
          "إذا تعذّر على الناقل الوصول إليك، قد يُحفظ الطلب بضعة أيام ثم يُعاد إلى المتجر. يرجى التأكد من أن رقمك متاح.",
        ],
      },
    ],
  },
};

export const returnsContent: Localized<ContentPage> = {
  fr: {
    title: "Retours & échanges",
    intro:
      "Votre satisfaction compte. Si un article ne vous convient pas, vous pouvez demander un retour dans les 7 jours suivant la réception.",
    sections: [
      {
        heading: "Conditions",
        paragraphs: [
          "L'article doit être non porté, non lavé, non modifié et conserver ses étiquettes d'origine. Les lingeries, articles de beauté ouverts et articles personnalisés ne peuvent pas être retournés pour des raisons d'hygiène.",
          "Contactez-nous sur WhatsApp ou via le formulaire de contact avec votre numéro de commande et le motif du retour. Nous vous indiquons la procédure à suivre.",
        ],
      },
      {
        heading: "Remboursements et échanges",
        paragraphs: [
          "Après réception et vérification de l'article, nous proposons un échange, un avoir ou un remboursement selon le mode de paiement initial. Les frais de retour sont à la charge du client, sauf erreur de notre part ou article défectueux.",
          "Les remboursements sont traités dans un délai indicatif de 7 jours ouvrés après validation du retour. Les commandes payées à la livraison sont remboursées par les moyens convenus avec notre équipe.",
        ],
      },
      {
        heading: "Article défectueux",
        paragraphs: [
          "Signalez-nous tout défaut dans les 48 heures suivant la réception, avec des photos. Nous prenons en charge le retour et le remplacement si le défaut est confirmé.",
        ],
      },
    ],
  },
  ar: {
    title: "الإرجاع والاستبدال",
    intro:
      "رضاك يهمنا. إذا لم تناسبك قطعة، يمكنك طلب الإرجاع خلال 7 أيام من الاستلام.",
    sections: [
      {
        heading: "الشروط",
        paragraphs: [
          "يجب أن تكون القطعة غير مستعملة وغير مغسولة وغير معدّلة وأن تحتفظ ببطاقاتها الأصلية. لا يمكن إرجاع الملابس الداخلية أو مستحضرات الجمال المفتوحة أو القطع المخصصة لأسباب صحية.",
          "تواصلي معنا على واتساب أو عبر نموذج الاتصال مع رقم الطلب وسبب الإرجاع. سنوضح لك الإجراء.",
        ],
      },
      {
        heading: "المبالغ والاستبدال",
        paragraphs: [
          "بعد استلام القطعة والتحقق منها، نقترح استبدالاً أو رصيداً أو استرجاعاً للمبلغ حسب طريقة الدفع الأصلية. رسوم الإرجاع على العميل، إلا في حال خطأ منّا أو عيب في القطعة.",
          "تتم معالجة المبالغ في أجل إرشادي من 7 أيام عمل بعد قبول الإرجاع. الطلبات المدفوعة عند الاستلام تُسترجع بالوسائل المتفق عليها مع فريقنا.",
        ],
      },
      {
        heading: "قطعة معيبة",
        paragraphs: [
          "أبلغينا بأي عيب خلال 48 ساعة من الاستلام مع صور. نتحمل تكلفة الإرجاع والاستبدال إذا تأكد العيب.",
        ],
      },
    ],
  },
};

export const privacyContent: Localized<ContentPage> = {
  fr: {
    title: "Politique de confidentialité",
    intro:
      "Cette politique explique quelles données nous collectons, pourquoi, et comment vous pouvez exercer vos droits. Le responsable du traitement est la boutique Gabes Fashion, à Gabès, Tunisie.",
    sections: [
      {
        heading: "Données collectées",
        paragraphs: [
          "Lors d'une commande, nous collectons votre nom, numéro de téléphone, adresse de livraison, gouvernorat, ville et, si vous le fournissez, votre adresse e-mail. Ces données sont nécessaires pour traiter et livrer votre commande.",
          "Nous conservons également un historique de vos commandes et les échanges liés au service client. Les données de paiement ne sont jamais stockées par le site : le paiement à la livraison est réglé directement lors de la remise.",
        ],
      },
      {
        heading: "Utilisation et base légale",
        paragraphs: [
          "Vos données sont utilisées pour exécuter la commande, vous contacter au sujet de celle-ci, gérer les retours et, si vous y consentez, vous envoyer notre newsletter. Vous pouvez retirer votre consentement à tout moment.",
          "Nous n'utilisons pas vos données pour du profilage publicitaire et ne les vendons pas à des tiers.",
        ],
      },
      {
        heading: "Partage",
        paragraphs: [
          "Les informations strictement nécessaires peuvent être communiquées au transporteur chargé de la livraison. Les prestataires techniques (hébergement, messagerie) peuvent traiter des données pour notre compte, dans le cadre de contrats de confidentialité.",
        ],
      },
      {
        heading: "Conservation et sécurité",
        paragraphs: [
          "Les données de commande sont conservées pendant la durée nécessaire à la gestion commerciale et aux obligations légales applicables. L'accès est limité aux personnes autorisées de la boutique.",
          "Nous appliquons des mesures techniques et organisationnelles raisonnables : contrôle d'accès, mots de passe hachés, sessions sécurisées, journalisation des actions sensibles et sauvegardes.",
        ],
      },
      {
        heading: "Vos droits",
        paragraphs: [
          "Vous pouvez demander l'accès, la rectification, l'effacement ou la limitation du traitement de vos données, ainsi que vous opposer à leur utilisation. Contactez-nous par téléphone, WhatsApp ou via la page Contact avec votre numéro de commande.",
          "Les cookies utilisés sont limités au fonctionnement du site : langue, panier, favoris et session d'administration. Aucun cookie publicitaire tiers n'est utilisé par défaut.",
        ],
      },
    ],
  },
  ar: {
    title: "سياسة الخصوصية",
    intro:
      "توضح هذه السياسة البيانات التي نجمعها ولماذا وكيف يمكنك ممارسة حقوقك. المسؤول عن المعالجة هو متجر Gabes Fashion في قابس، تونس.",
    sections: [
      {
        heading: "البيانات المجمعة",
        paragraphs: [
          "عند الطلب نجمع اسمك ورقم هاتفك وعنوان التوصيل والولاية والمدينة، وبريدك الإلكتروني إن قدمته. هذه البيانات ضرورية لمعالجة طلبك وتوصيله.",
          "نحتفظ أيضاً بسجل طلباتك ومراسلات خدمة العملاء. لا يخزّن الموقع بيانات الدفع: الدفع عند الاستلام يتم مباشرة عند التسليم.",
        ],
      },
      {
        heading: "الاستخدام والأساس القانوني",
        paragraphs: [
          "تُستخدم بياناتك لتنفيذ الطلب والتواصل بشأنه وإدارة الإرجاع، ولإرسال النشرة البريدية إن وافقت. يمكنك سحب موافقتك في أي وقت.",
          "لا نستخدم بياناتك لاستهداف إعلاني ولا نبيعها لأطراف ثالثة.",
        ],
      },
      {
        heading: "المشاركة",
        paragraphs: [
          "قد تُشارك المعلومات الضرورية فقط مع الناقل المكلف بالتوصيل. قد يعالج مزودو الخدمات التقنية (الاستضافة والمراسلة) بيانات لحسابنا ضمن عقود سرية.",
        ],
      },
      {
        heading: "الحفظ والأمان",
        paragraphs: [
          "تُحفظ بيانات الطلب للمدة اللازمة لإدارة النشاط التجاري والالتزامات القانونية. الوصول محدود للأشخاص المصرح لهم في المتجر.",
          "نطبق تدابير تقنية وتنظيمية معقولة: ضبط الوصول، تشفير كلمات المرور، جلسات آمنة، تسجيل الإجراءات الحساسة والنسخ الاحتياطي.",
        ],
      },
      {
        heading: "حقوقك",
        paragraphs: [
          "يمكنك طلب الوصول إلى بياناتك أو تصحيحها أو حذفها أو تقييد معالجتها أو الاعتراض عليها. تواصلي معنا هاتفياً أو على واتساب أو عبر صفحة الاتصال مع رقم طلبك.",
          "تقتصر ملفات تعريف الارتباط على تشغيل الموقع: اللغة والسلة والمفضلة وجلسة الإدارة. لا تُستخدم ملفات إعلانية خارجية افتراضياً.",
        ],
      },
    ],
  },
};

export const termsContent: Localized<ContentPage> = {
  fr: {
    title: "Conditions générales de vente",
    intro:
      "Les présentes conditions régissent les commandes passées sur le site de Gabes Fashion, boutique indépendante située à Gabès, Tunisie. En validant une commande, vous les acceptez.",
    sections: [
      {
        heading: "Produits et prix",
        paragraphs: [
          "Les produits sont décrits avec le plus grand soin possible. Les photographies sont indicatives : de légères différences de couleur peuvent apparaître selon les écrans. Les disponibilités sont mises à jour manuellement et ne constituent pas une promesse de stock en temps réel.",
          "Les prix sont exprimés en dinars tunisiens, toutes taxes comprises. Les frais de livraison sont indiqués avant la validation finale. Gabes Fashion peut modifier ses prix à tout moment, sans effet sur les commandes déjà confirmées.",
        ],
      },
      {
        heading: "Commandes",
        paragraphs: [
          "Toute commande fait l'objet d'une confirmation téléphonique. Une commande non confirmée peut être annulée. Nous nous réservons le droit de refuser une commande en cas de suspicion de fraude, d'adresse incomplète ou de prix manifestement erroné.",
          "Les articles commandés auprès de fournisseurs peuvent faire l'objet d'un délai supplémentaire, indiqué à titre estimatif. Si un article s'avère indisponible après commande, nous vous proposons un remplacement ou un remboursement.",
        ],
      },
      {
        heading: "Paiement",
        paragraphs: [
          "Le paiement à la livraison est proposé dans toute la Tunisie. Le paiement en ligne n'est activé que lorsque le prestataire est configuré ; dans ce cas, les conditions du prestataire s'appliquent en complément.",
          "Aucun frais n'est prélevé par le site tant qu'un moyen de paiement en ligne n'est pas explicitement proposé au moment du paiement.",
        ],
      },
      {
        heading: "Livraison et retours",
        paragraphs: [
          "Les délais de livraison sont indicatifs et peuvent varier selon la région et le transporteur. Les retours sont acceptés dans les 7 jours suivant la réception, conformément à notre politique de retour.",
          "En cas de produit défectueux ou d'erreur de notre part, nous prenons en charge le retour et le remplacement ou le remboursement.",
        ],
      },
      {
        heading: "Responsabilité et propriété intellectuelle",
        paragraphs: [
          "Gabes Fashion est un revendeur indépendant et n'est pas affilié officiellement aux marques ou plateformes dont les produits peuvent provenir. Les marques, logos et visuels tiers restent la propriété de leurs détenteurs.",
          "Le contenu du site (textes, photographies originales, identité visuelle) est protégé. Toute reproduction non autorisée est interdite. Le traitement des données est décrit dans notre politique de confidentialité.",
        ],
      },
      {
        heading: "Droit applicable",
        paragraphs: [
          "Les présentes conditions sont soumises au droit tunisien. En cas de litige, nous privilégions une solution amiable. À défaut, les juridictions compétentes de Gabès sont saisies.",
          "Pour toute question, contactez-nous via la page Contact ou sur WhatsApp.",
        ],
      },
    ],
  },
  ar: {
    title: "شروط البيع العامة",
    intro:
      "تحكم هذه الشروط الطلبات المقدمة عبر موقع Gabes Fashion، المتجر المستقل في قابس، تونس. بتأكيد الطلب، أنت توافقين عليها.",
    sections: [
      {
        heading: "المنتجات والأسعار",
        paragraphs: [
          "تُوصف المنتجات بأكبر قدر ممكن من الدقة. الصور إرشادية وقد تظهر اختلافات طفيفة في اللون حسب الشاشات. يتم تحديث التوفر يدوياً ولا يشكل وعداً بمخزون فوري.",
          "الأسعار بالدينار التونسي وتشمل الضرائب. تظهر رسوم التوصيل قبل التأكيد النهائي. يمكن لـ Gabes Fashion تعديل أسعاره في أي وقت دون تأثير على الطلبات المؤكدة.",
        ],
      },
      {
        heading: "الطلبات",
        paragraphs: [
          "يُؤكد كل طلب هاتفياً. قد يُلغى الطلب غير المؤكد. نحتفظ بحق رفض طلب في حال الاشتباه في الاحتيال أو نقص العنوان أو خطأ واضح في السعر.",
          "قد تحتاج القطع المطلوبة من المورد إلى مدة إضافية تُذكر بشكل تقديري. إذا تبيّن أن قطعة غير متوفرة بعد الطلب، نقترح بديلاً أو استرجاعاً.",
        ],
      },
      {
        heading: "الدفع",
        paragraphs: [
          "الدفع عند الاستلام متاح في كامل تونس. يتم تفعيل الدفع الإلكتروني فقط عند إعداد المزوّد؛ وفي هذه الحالة تُطبق شروطه إضافة إلى هذه الشروط.",
          "لا يقتطع الموقع أي مبلغ ما لم تُعرض وسيلة دفع إلكتروني صراحة عند الدفع.",
        ],
      },
      {
        heading: "التوصيل والإرجاع",
        paragraphs: [
          "مدد التوصيل إرشادية وقد تختلف حسب المنطقة والناقل. تُقبل الإرجاعات خلال 7 أيام من الاستلام وفق سياسة الإرجاع.",
          "في حال منتج معيب أو خطأ منّا، نتحمل الإرجاع والاستبدال أو الاسترجاع.",
        ],
      },
      {
        heading: "المسؤولية والملكية الفكرية",
        paragraphs: [
          "Gabes Fashion بائع مستقل وغير مرتبط رسمياً بالعلامات أو المنصات التي قد تأتي منها المنتجات. العلامات والشعارات والصور تعود لأصحابها.",
          "محتوى الموقع (النصوص والصور الأصلية والهوية البصرية) محمي. يُمنع أي استنساخ غير مصرح به. تُوصف معالجة البيانات في سياسة الخصوصية.",
        ],
      },
      {
        heading: "القانون المطبق",
        paragraphs: [
          "تخضع هذه الشروط للقانون التونسي. في حال الخلاف، نفضّل حلاً ودياً. وإلا، تختص المحاكم المختصة في قابس.",
          "لأي سؤال، تواصلي معنا عبر صفحة الاتصال أو واتساب.",
        ],
      },
    ],
  },
};
