import type {ScreenId} from '../types/tumaini';

export interface HelpFaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  keywords: string[];
  actionLabel?: string;
  actionScreen?: ScreenId;
}

export const HELP_FAQ_DATABASE: HelpFaqItem[] = [
  {
    id: 'start-find-fundi',
    category: 'Débuter',
    question: 'Comment trouver un travailleur (fundi) près de chez moi ?',
    answer:
      'Sur l’écran Accueil, choisissez votre province (les 26 provinces de la RDC sont couvertes) et votre commune/quartier, puis touchez un service (Électricité, Plomberie, Maçonnerie, Peinture, Ménage, Jardinage, Menuiserie ou Autres). Vous verrez les fundis vérifiés avec leur note, distance et disponibilité.',
    keywords: ['trouver', 'chercher', 'fundi', 'travailleur', 'commencer', 'debuter', 'nouveau', 'service', 'quartier', 'province'],
    actionLabel: 'Voir les fundis',
    actionScreen: 'list',
  },
  {
    id: 'voice-search',
    category: 'Recherche',
    question: 'Comment utiliser la recherche par la voix ?',
    answer:
      'Touchez le bouton central TUMAINI en bas de l’écran (ou « Recherche vocale » sur ordinateur). Parlez naturellement en français, lingala, swahili, tshiluba ou kikongo — par exemple : « Je cherche un plombier à Gombe ». L’application détecte automatiquement le métier et le quartier.',
    keywords: ['vocal', 'voix', 'micro', 'parler', 'swahili', 'lingala', 'tshiluba', 'kikongo', 'francais', 'langue'],
    actionLabel: 'Ouvrir la recherche vocale',
    actionScreen: 'voice',
  },
  {
    id: 'secure-payment',
    category: 'Paiement',
    question: 'Comment fonctionne le paiement sécurisé et le remboursement (frais de 1 %) ?',
    answer:
      'Quand vous réservez un fundi, votre paiement (M-Pesa, Airtel Money, Orange Money, Afrimoney ou IllicoCash) est bloqué en sécurité sur TUMAINI. L’argent n’est libéré qu’après validation du travail terminé. Si le travail n’est pas terminé ou pas conforme aux exigences, le client peut demander un remboursement : les deux parties doivent donner leur accord (le fundi peut aussi fournir une preuve si le travail a bien été effectué), et TUMAINI retient automatiquement 1 % de frais de gestion sur le montant remboursé (99 % retournés au client).',
    keywords: ['payer', 'paiement', 'argent', 'mpesa', 'm-pesa', 'airtel', 'orange', 'afrimoney', 'africell', 'illicocash', 'rawbank', 'bloque', 'securise', 'litige', 'probleme', 'rembourser', 'remboursement', 'frais', 'pourcent', 'accord', 'preuve'],
    actionLabel: 'Voir mes demandes',
    actionScreen: 'requests',
  },
  {
    id: 'work-done',
    category: 'Suivi',
    question: 'Comment valider un travail terminé ou demander un remboursement ?',
    answer:
      'Allez dans « Mes demandes », ouvrez la réservation concernée et vérifiez la photo du travail. S’il est conforme, notez et confirmez la libération du paiement. Sinon, touchez « Signaler / Demander un remboursement » : l’argent reste bloqué jusqu’à l’accord mutuel des deux parties (avec possibilité pour le travailleur de présenter sa preuve) ou arbitrage de l’administrateur. En cas de remboursement, 1 % est retenu par TUMAINI.',
    keywords: ['valider', 'confirmer', 'termine', 'fini', 'note', 'avis', 'photo', 'demandes', 'plainte', 'contester', 'preuve', 'accord'],
    actionLabel: 'Mes demandes',
    actionScreen: 'requests',
  },
  {
    id: 'create-account',
    category: 'Compte',
    question: 'Comment créer un compte sécurisé (client ou fundi) ?',
    answer:
      'Ouvrez l’onglet « Profil », choisissez « Créer un compte », entrez votre adresse e-mail et un mot de passe d’au moins 8 caractères (ou utilisez Google). Confirmez le lien reçu par e-mail, puis choisissez votre rôle : Client ou Travailleur (Fundi), votre province et votre numéro +243.',
    keywords: ['compte', 'inscrire', 'inscription', 'creer', 'role', 'client', 'devenir', 'artisan', 'fundi', 'metier'],
    actionLabel: 'Ouvrir mon Profil',
    actionScreen: 'account',
  },
  {
    id: 'password-forgot',
    category: 'Sécurité',
    question: 'J’ai oublié mon mot de passe ou je veux le modifier',
    answer:
      'Si vous êtes déconnecté, ouvrez l’onglet « Profil » puis touchez « Mot de passe oublié ? » pour recevoir un lien de réinitialisation par e-mail. Si vous êtes déjà connecté, utilisez la section « Modifier mon mot de passe » (ou « Ajouter un mot de passe » si vous utilisez Google).',
    keywords: ['mot', 'passe', 'password', 'oublie', 'modifier', 'changer', 'securite', 'connexion', 'email', 'reset'],
    actionLabel: 'Gérer mon mot de passe',
    actionScreen: 'account',
  },
  {
    id: 'public-profile-readonly',
    category: 'Profil public',
    question: 'Comment les clients peuvent-ils me contacter sans modifier mon compte ?',
    answer:
      'Une fois votre fiche de travailleur (Fundi) publiée dans l’onglet « Profil », elle est accessible en lecture seule. Vous pouvez partager le lien de votre fiche : les clients voient vos services, avis et coordonnées choisies (téléphone, WhatsApp, e-mail) pour vous contacter, mais personne ne peut modifier votre compte.',
    keywords: ['contacter', 'whatsapp', 'telephone', 'lien', 'partager', 'fiche', 'public', 'lecture', 'seule', 'modifier'],
    actionLabel: 'Ouvrir mon Profil',
    actionScreen: 'account',
  },
  {
    id: 'install-phone',
    category: 'Mobile',
    question: 'Comment installer TUMAINI sur Android ou iPhone ?',
    answer:
      'Allez dans l’onglet « Profil » puis touchez « Installer TUMAINI sur votre téléphone ». Sur Android (Chrome), confirmez l’installation. Sur iPhone/iPad (Safari), touchez « Partager » puis « Sur l’écran d’accueil ». L’application fonctionne aussi hors ligne pour consulter les données en cache.',
    keywords: ['installer', 'apk', 'ios', 'iphone', 'ipad', 'android', 'telephone', 'application', 'hors', 'ligne'],
    actionLabel: 'Installer depuis Profil',
    actionScreen: 'account',
  },
  {
    id: 'languages-provinces',
    category: 'RDC & Langues',
    question: 'Quelles provinces et langues sont prises en charge ?',
    answer:
      'TUMAINI couvre les 26 provinces de la République Démocratique du Congo (Kinshasa, Haut-Katanga, Kongo-Central, Nord-Kivu, Sud-Kivu, Kasaï, Tshopo, Lualaba, Équateur, etc.) et propose les 5 langues : Français (officielle), Lingala, Swahili, Tshiluba et Kikongo.',
    keywords: ['province', 'provinces', 'rdc', 'congo', 'kinshasa', 'lubumbashi', 'goma', 'bukavu', 'matadi', 'kisangani', 'kolwezi', 'kananga', 'mbuji'],
    actionLabel: 'Accueil',
    actionScreen: 'home',
  },
  {
    id: 'creator-tumaini',
    category: 'À propos',
    question: 'Qui a créé l’application TUMAINI ?',
    answer:
      'TUMAINI a été créée par un jeune Congolais passionné, animé par la volonté d’apporter des solutions concrètes aux défis du quotidien dans son pays.',
    keywords: ['createur', 'creer', 'cree', 'fondateur', 'developpeur', 'auteur', 'fabrique', 'concu', 'invente', 'nani', 'asalaki', 'aliunda', 'prop', 'propos'],
  },
];

export const QUICK_HELP_QUESTIONS: string[] = [
  'Comment trouver un fundi ?',
  'Comment payer en sécurité ?',
  'Comment créer mon compte fundi ?',
  'Mot de passe oublié ?',
  'Comment parler en swahili ou lingala ?',
  'Installer sur téléphone ?',
];

function normalizeForMatch(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ');
}

const FRENCH_STOP_WORDS = new Set([
  'comment', 'pour', 'dans', 'avec', 'une', 'les', 'des', 'que', 'qui', 'est',
  'sur', 'pas', 'plus', 'mon', 'mes', 'son', 'ses', 'vous', 'nous', 'tout',
  'faire', 'peux', 'peut', 'veux', 'avoir', 'etre', 'sont', 'mais', 'chez',
  'elle', 'lui', 'leur', 'cette', 'cela', 'quoi', 'quand', 'ou', 'aux',
]);

export function searchHelpFaq(query: string, maxResults = 3): HelpFaqItem[] {
  const clean = normalizeForMatch(query).trim();
  if (!clean) return HELP_FAQ_DATABASE.slice(0, maxResults);

  const tokens = clean
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !FRENCH_STOP_WORDS.has(t));
  if (tokens.length === 0) return [];

  const scored = HELP_FAQ_DATABASE.map((item) => {
    const haystack = normalizeForMatch(
      `${item.category} ${item.question} ${item.answer} ${item.keywords.join(' ')}`,
    );
    let score = 0;
    for (const token of tokens) {
      if (item.keywords.some((k) => normalizeForMatch(k) === token)) {
        score += 6;
      } else if (item.keywords.some((k) => normalizeForMatch(k).includes(token))) {
        score += 4;
      } else if (haystack.includes(token)) {
        score += 1;
      }
    }
    return {item, score};
  });

  return scored
    .filter((entry) => entry.score >= 4)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults)
    .map((entry) => entry.item);
}

export function buildKnowledgeContextForPrompt(): string {
  return HELP_FAQ_DATABASE.map(
    (item) => `Q: ${item.question}\nR: ${item.answer}`,
  ).join('\n\n');
}
