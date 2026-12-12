/* ═══════════════════════════════════════════════════════════════════════
   RÉGLAGES DU SITE — Laetitia & Clinton
   ───────────────────────────────────────────────────────────────────────
   Tout ce qui peut changer se trouve dans CE fichier : prénoms, date,
   horaires, adresses, textes, photos, musique, couleurs, FAQ, contacts…
   Pour modifier : changez le texte entre les guillemets, enregistrez,
   puis remettez le dossier en ligne. Rien d’autre à toucher.

   • Les textes sont entre guillemets  ' '  — pour une apostrophe française
     utilisez ’  (et non '), ou écrivez \'  devant l’apostrophe droite.
   • « \n » dans un texte = retour à la ligne.
   • Une virgule à la fin de chaque ligne, sauf la dernière d’un bloc.
   ═══════════════════════════════════════════════════════════════════════ */
window.SITE_CONFIG = {

  /* ── 1 · LES MARIÉS, LA DATE ─────────────────────────────────────────── */
  couple: {
    first: 'Laetitia',
    second: 'Clinton'
  },

  /* Date et heure de la cérémonie civile, HEURE LOCALE DU LIEU (Paris).
     Le compte à rebours vise exactement cet instant, quel que soit le pays
     ou le fuseau horaire de la personne qui consulte le site. */
  date: { year: 2027, month: 4, day: 23, hour: 11, minute: 30, timeZone: 'Europe/Paris' },

  hero: {
    invite: 'ont la joie de vous inviter\nà célébrer leur mariage',
    venues: { first: 'Mairie d’Andrésy', link: 'puis', second: 'Manoir des Cygnes' }
  },

  countdown: { label: 'Plus que', done: 'C’est le grand jour !' },


  /* ── 2 · L’ENVELOPPE D’OUVERTURE ─────────────────────────────────────── */
  intro: {
    enabled: true,                    /* false = le site s’ouvre directement */
    hint: 'Touchez pour ouvrir',
    skip: 'Passer l’introduction',
    lead: 'Nous nous marions',         /* première ligne de la carte (les prénoms et la date viennent de la section 1) */
    hands: true                        /* true = l’enveloppe est tenue par deux mains gantées, qui se retirent au toucher · false = l’enveloppe est posée seule sur le tissu */
  },


  /* ── 3 · MUSIQUE D’AMBIANCE ─────────────────────────────────────────── */
  /* Aucune musique n’est choisie. Quand vous aurez votre morceau :
       1. déposez le fichier (.mp3 ou .m4a) dans le dossier « assets »
       2. écrivez son chemin ci-dessous, par exemple  src: 'assets/musique.mp3'
     La musique démarre à l’ouverture de l’enveloppe ; un petit bouton
     discret permet de la couper. Tant que « src » est vide, rien ne s’affiche. */
  music: {
    src: '',
    volume: 0.45,                     /* de 0 (muet) à 1 (maximum) */
    loop: true,
    label: 'Musique'
  },


  /* ── 4 · PROGRAMME — vendredi 23 avril 2027 ─────────────────────────── */
  /* Chaque étape : when (heure ou repère), title, place, address (lignes),
     text (petite phrase), art (illustration), buttons (boutons).
       art.image  : nom d’une illustration de la rubrique « images » plus bas
       art.reveal : 'rise' (apparition simple) ou 'open' (s’ouvre en ovale)
       art.mirror : true = illustration retournée (miroir)
       art.width  : largeur en % (facultatif)
       art.still  : true = l’illustration reste immobile (sans léger flottement)
     Boutons : { label: 'Voir l’itinéraire', maps: 'adresse ou lieu' }  → ouvre Google Maps
               { label: '…', url: 'https://…' }                         → lien libre
     « type: 'road' » = l’étape du trajet avec la voiture ancienne.
     « event » relie l’étape aux cases du formulaire de réponse. */
  programme: {
    title: 'Le programme',
    dayline: 'Vendredi 23 avril 2027',
    steps: [
      {
        event: 'civil',
        when: '11 h 30',
        title: 'Cérémonie civile',
        place: 'Mairie d’Andrésy',
        art: { image: 'bouquet', reveal: 'rise', width: 62 },
        buttons: [{ label: 'Voir l’itinéraire', maps: 'Mairie d’Andrésy' }]
      },
      {
        type: 'road',
        title: 'Trajet vers le domaine',
        text: 'Prévoyez entre 1 h 30 et 2 h de route.'
      },
      {
        event: 'religieux',
        when: '16 h 00',
        title: 'Cérémonie religieuse',
        place: 'Manoir des Cygnes',
        art: { image: 'hands', reveal: 'open', width: 52, still: true },
        address: ['150 Les Berges de Seine', '91830 Le Coudray-Montceaux', 'France'],
        buttons: [{ label: 'Voir l’itinéraire', maps: '150 Les Berges de Seine, 91830 Le Coudray-Montceaux, France' }]
      },
      {
        event: 'reception',
        when: '18 h 00',
        title: 'Réception et soirée',
        place: 'Manoir des Cygnes',
        art: { image: 'hall', reveal: 'open' }
      }
    ]
  },


  /* ── 5 · TENUE ───────────────────────────────────────────────────────── */
  tenue: {
    show: true,
    title: 'Une touche d’élégance',
    sub: 'Cérémonie et soirée',
    image: 'dress',
    alt: 'Huit invités en tenues beige champagne, bordeaux, vert sauge, rose poudré, terracotta et jaune beurre',
    paletteTitle: 'Élégance printanière',
    palette: [
      { name: 'Vert sauge',       color: '#8A9A72' },
      { name: 'Jaune beurre',     color: '#F6E3A5' },
      { name: 'Beige champagne',  color: '#E7D8C3' },
      { name: 'Terracotta',       color: '#C7684E' },
      { name: 'Bordeaux',         color: '#5B0F1F' },
      { name: 'Rose poudré',      color: '#E8B7B2' }
    ],
    note: 'Ces teintes accompagneront toute la journée. Choisissez celles qui vous ressemblent.'
  },


  /* ── 6 · RÉPONSE DES INVITÉS (RSVP) ─────────────────────────────────── */
  rsvp: {
    title: 'Serez-vous des nôtres ?',
    subtitle: 'Merci de nous répondre',

    /* Date limite de réponse : '2027-03-01' par exemple. Laisser '' = aucune
       date limite affichée (rien n’est inventé). */
    deadline: '',
    deadlineText: 'Merci de répondre avant le {date}.',
    closedText: 'Les réponses sont closes. Pour toute question, contactez-nous directement.',

    /* Célébrations proposées dans le formulaire (identifiants des étapes du programme) */
    events: ['civil', 'religieux', 'reception'],

    /* Accompagnants : AUCUN n’est autorisé par défaut.
       Avec le système en ligne, chaque invitation indique elle-même le nombre
       d’accompagnants permis. Ici : combien d’accompagnants sont proposés aux
       personnes qui répondent SANS code d’invitation (0 = aucun). */
    companionsWithoutCode: 0,

    dietaryLabel: 'Allergies et restrictions alimentaires',
    dietaryHint: 'Merci de nous préciser toute allergie ou restriction alimentaire afin que nous puissions en tenir compte.',
    messageLabel: 'Un petit mot pour les mariés',

    /* Mode d’enregistrement :
         'auto'     → en ligne si la base (Supabase) est renseignée ci-dessous,
                      sinon mode provisoire par message WhatsApp
         'whatsapp' → toujours le mode provisoire par message WhatsApp
         'link'     → un bouton ouvre votre formulaire en ligne (Google Forms…) dans un
                      nouvel onglet ; les réponses sont enregistrées par ce service, pas
                      par le site. Il faut alors renseigner « formUrl » ci-dessous.
                      Si « formUrl » est vide ou n’est pas une adresse https://, le site
                      se comporte comme en mode 'auto'.  */
    mode: 'link',

    /* Mode 'link' : adresse du formulaire (la même que celle donnée aux invités),
       ex. 'https://docs.google.com/forms/d/e/…/viewform' */
    formUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSc6l1vYiC0yRDEq-UZPaK6vUStA1VVaxMfMR7hCHXjJWA8R2w/viewform',
    formButton: 'Répondre à l’invitation',
    formNote: 'Le formulaire s’ouvre dans une nouvelle page.',   /* '' = aucune phrase */

    provisionalNote: 'Ce formulaire prépare votre réponse sous forme de message, que vous envoyez ensuite par WhatsApp aux mariés. Elle n’est pas enregistrée en ligne.',

    /* Base de données (voir le guide README). Ces deux valeurs sont PUBLIQUES
       par conception ; la clé « service_role » ne doit JAMAIS être placée ici. */
    supabase: {
      url: '',                        /* ex. 'https://abcdefgh.supabase.co' */
      anonKey: ''                     /* clé « anon / publishable » */
    },
    requireCode: true                 /* en ligne : un code d’invitation est demandé */
  },


  /* ── 7 · CONTACTS DES MARIÉS ────────────────────────────────────────── */
  /* WhatsApp : numéro au format international, sans « + », sans espaces.
     Plusieurs numéros possibles : un bouton par destinataire apparaît.
     ⚠ Un lien WhatsApp ne peut PAS envoyer seul un message à plusieurs
       personnes : l’invité doit appuyer sur « Envoyer » pour chaque contact. */
  contacts: {
    whatsapp: [
      { name: '', number: '33683607277' }
      /* , { name: 'Clinton', number: '33600000000' } */
    ],
    emails: [
      /* 'laetitia@exemple.fr', 'clinton@exemple.fr' */
    ]
  },


  /* ── 8 · INFORMATIONS PRATIQUES (FAQ) ───────────────────────────────── */
  infos: {
    show: true,
    title: 'Informations pratiques',
    faq: [
      {
        q: 'Les enfants sont-ils les bienvenus ?',
        a: 'Afin de préserver l’ambiance de cette journée et de permettre à chacun d’en profiter pleinement, notre mariage sera réservé aux adultes et aux enfants âgés de 12 ans et plus. Nous vous remercions chaleureusement pour votre compréhension.'
      },
      {
        q: 'Combien de temps faut-il entre la mairie et le domaine ?',
        a: 'Prévoyez entre 1 h 30 et 2 h de route entre la mairie d’Andrésy et le Manoir des Cygnes.'
      }
      /* Pour ajouter une question plus tard (hébergement, stationnement,
         transports…), copiez un bloc ci-dessus, séparez par une virgule et
         écrivez votre propre texte. Rien n’est affiché tant que vous n’ajoutez rien. */
    ],
    domain: {
      show: true,
      label: 'Le domaine',
      name: 'Manoir des Cygnes',
      address: ['150 Les Berges de Seine', '91830 Le Coudray-Montceaux', 'France'],
      button: 'Voir l’itinéraire'
    }
  },


  /* ── 9 · PHOTO DE FIN ET SIGNATURE ─────────────────────────────────── */
  /* Pour votre vraie photo en noir et blanc : déposez-la dans « assets »
     (ex. assets/couple-nb.jpg) et écrivez  image: 'assets/couple-nb.jpg'.
     treatment : 'photo'        → fondu naturel sur le fond ivoire (photo N&B)
                 'illustration' → affichage simple (aquarelle actuelle) */
  finale: {
    image: 'couple',
    alt: 'Laetitia et Clinton enlacés devant un château, portrait à l’aquarelle entouré de roses',
    treatment: 'illustration',
    closing: 'Avec tout notre amour,',
    signature: 'Laetitia & Clinton',
    date: '23 avril 2027'
  },


  /* ── 10 · BARRE DE NAVIGATION DU BAS ────────────────────────────────── */
  dock: [
    { label: 'Programme', target: 'programme' },
    { label: 'Tenue', target: 'tenue' },
    { label: 'Répondre', target: 'rsvp', cta: true }
  ],


  /* ── 11 · COULEURS (facultatif — palette officielle du mariage) ──────── */
  theme: {
    ink: '#5B0F1F',                   /* bordeaux (couleur principale : textes, boutons) */
    inkSoft: '#7a5a5e',
    paper: '#e9e2d0',                 /* fond « vieux papier » */
    paperHi: '#f5f0e3',
    sage: '#8A9A72',                  /* vert sauge : feuillages et petits détails */
    butter: '#F6E3A5',                /* jaune beurre */
    champagne: '#E7D8C3',             /* beige champagne : papeterie */
    terracotta: '#C7684E',
    powder: '#E8B7B2',                /* rose poudré */
    oliveDark: '#5f6e4c'              /* vert sauge foncé (textes lisibles) */
  },


  /* ── 12 · ILLUSTRATIONS ─────────────────────────────────────────────── */
  /* Pour remplacer une illustration : gardez le même nom de fichier dans
     « assets », ou changez le chemin ci-dessous. */
  images: {
    columns:  'assets/columns.webp',
    arch:     'assets/arch.webp',
    fountain: 'assets/fountain.webp',
    divider:  'assets/divider.webp',
    bouquet:  'assets/bouquet.webp',
    hands:    'assets/hands.webp',
    hall:     'assets/hall.webp',
    car:      'assets/car.webp',
    dress:    'assets/dress.webp',
    seal:     'assets/seal.webp',
    couple:   'assets/couple.webp',

    /* Enveloppe d’ouverture (fabriquée par tools/make_envelope.py) */
    envLinen:          'assets/env-linen.webp',
    envShadow:         'assets/env-shadow.webp',
    envFlapOpenShadow: 'assets/env-flap-open-shadow.webp',
    envFlapIn:         'assets/env-flap-in.webp',
    envInside:         'assets/env-inside.webp',
    envCard:           'assets/env-card.webp',
    envCardShadow:     'assets/env-card-shadow.webp',
    envPocket:         'assets/env-pocket.webp',
    envFlapCast:       'assets/env-flap-cast.webp',
    envFlapOut:        'assets/env-flap-out.webp',
    envSeal:           'assets/env-seal.webp',
    envGloveL:         'assets/env-glove-l.webp',
    envGloveR:         'assets/env-glove-r.webp'
  }
};
