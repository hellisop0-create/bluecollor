import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type AppLanguage = 'en' | 'fr';

const french: Record<string, string> = {
  'Remove job': 'Retirer la demande',
  'Search French cities...': 'Rechercher une ville...',
  'No locations found': 'Aucun lieu trouv\u00e9.',
  'Confirm remove job': 'Voulez-vous retirer cette demande ? Les professionnels ne la verront plus.',
  'Job removed': 'Demande retir\u00e9e.',
  'Could not remove job': 'Impossible de retirer la demande. Veuillez r\u00e9essayer.',
  'Removing...': 'Retrait en cours...',
  'Declining...': 'Refus en cours...',
  'Marking complete...': 'Finalisation en cours...',
  'Opening chat...': 'Ouverture de la conversation...',
  'Could not complete action': 'Impossible de terminer cette action.',
  Home: 'Accueil', Explore: 'Explorer', 'Post Job': 'Publier une demande', Chats: 'Messages',
  Profile: 'Profil', Jobs: 'Missions', Bookings: 'Réservations', Admin: 'Administration',
  'Main navigation': 'Navigation principale', 'Kaarshud Home': 'Accueil Kaarshud',
  'Search services or jobs...': 'Rechercher des services ou des missions...',
  'Search services or jobs': 'Rechercher des services ou des missions',
  'Trusted local professionals': 'Des professionnels locaux de confiance',
  'Home projects, handled by the right pros.': 'Vos projets à la maison, entre les mains des bons professionnels.',
  'Find trusted professionals, compare quotes, and get your next project moving.': 'Trouvez des professionnels de confiance, comparez les devis et lancez votre prochain projet.',
  'Explore services': 'Explorer les services', 'Post a job': 'Publier une mission',
  'Clear search': 'Effacer la recherche', Services: 'Services', 'Find your specialist': 'Trouvez votre spécialiste',
  'Popular services': 'Services populaires', 'See all': 'Tout voir', Marketplace: 'Marché des services',
  'Latest job requests': 'Dernières demandes de mission', open: 'ouvertes',
  'No matching jobs found': 'Aucune mission correspondante', 'No open jobs posted yet': 'Aucune demande publiée pour le moment',
  'No open jobs matched': 'Aucune mission ouverte ne correspond', 'Clear Search': 'Effacer la recherche',
  'Post a Job': 'Publier une demande', 'Search local pros...': 'Rechercher des professionnels près de chez vous...',
  'Post a Home Service Job': 'Publier une demande de service à domicile',
  'Receive quotes in': 'Recevez des devis en', 'from approved professionals within': 'de professionnels vérifiés dans un rayon de',
  'km. Your street address stays hidden until you accept a quote.': 'km. Votre adresse reste privée jusqu’à l’acceptation d’un devis.',
  'Job Title': 'Titre de la mission', 'Service Category': 'Catégorie de service',
  'Preferred Service Date': 'Date souhaitée', 'Detailed Description': 'Description détaillée',
  'Service Location (France)': 'Lieu de la prestation (France)', Detecting: 'Localisation…',
  'Use my current location': 'Utiliser ma position actuelle', Country: 'Pays', City: 'Ville',
  'Postal Code': 'Code postal', 'Radius (km)': 'Rayon (km)',
  'Exact Street Address (Private until booking)': 'Adresse exacte (privée jusqu’à la réservation)',
  'Additional Requirements (Optional)': 'Informations complémentaires (facultatif)',
  'Job Photos (Up to 6 images)': 'Photos du chantier (jusqu’à 6 images)',
  'Click to upload photos of the work area...': 'Cliquez pour ajouter des photos du chantier…',
  'e.g., Replace leaking kitchen sink mixer and shutoff valve': 'ex. Remplacer le mitigeur et la vanne d’arrêt de l’évier',
  'Describe the issue, measurements, fixtures involved, and current condition...': 'Décrivez le problème, les dimensions, les équipements concernés et leur état actuel…',
  'Paris, Lyon...': 'Paris, Lyon…', '14 Rue de Rivoli, Apt 4': '14 rue de Rivoli, appartement 4',
  'e.g., Bring replacement supply line, digicode available after booking': 'ex. Prévoir un flexible de remplacement, digicode disponible après réservation',
  'Detecting...': 'Localisation…',
  'Only approved pros can submit quotes': 'Seuls les professionnels vérifiés peuvent envoyer un devis',
  'Publishing...': 'Publication…', 'Publish Job Request': 'Publier la demande',
  'Back': 'Retour',
  'Client service requests will appear here as soon as they are posted.': 'Les demandes des clients apparaîtront ici dès leur publication.',
  'Popular Services': 'Services populaires', 'No job requests yet': 'Aucune demande pour le moment',
  'Accept & Book': 'Accepter et réserver', Decline: 'Refuser', 'Rate Experience': 'Évaluer la prestation',
  'Back to Explore': 'Retour à Explorer', 'Request a Quote': 'Demander un devis',
  'Completed Jobs': 'Missions terminées', 'Satisfied Clients': 'Clients satisfaits',
  'Professional Tier': 'Niveau professionnel', 'Service Areas': 'Zones d’intervention',
  About: 'À propos', 'Core Skills & Services': 'Compétences et services principaux',
  'Trade credentials verified during onboarding.': 'Les qualifications professionnelles sont vérifiées lors de l’inscription.',
  'Documents verified by Kaarshud Admin': 'Documents vérifiés par l’administration Kaarshud',
  'No conversations yet': 'Aucune conversation pour le moment',
  'Search conversations...': 'Rechercher dans les conversations...', 'Write a message...': 'Écrire un message...',
  'Send message': 'Envoyer le message', 'Attach image': 'Joindre une image', 'Make a price offer': 'Faire une offre de prix',
  'Deal price offer': 'Offre de prix', 'Waiting for response': 'En attente de réponse',
  'Offer accepted': 'Offre acceptée', 'Offer declined': 'Offre refusée', 'Send offer': 'Envoyer l’offre',
  'Offer amount (EUR)': 'Montant de l’offre (EUR)', 'e.g. 120': 'ex. 120',
  'Welcome Back': 'Bon retour', 'Forgot Password': 'Mot de passe oublié',
  'Enter your email to receive a password reset link.': 'Saisissez votre adresse e-mail pour recevoir un lien de réinitialisation.',
  'Sign in to continue to Kaarshud.': 'Connectez-vous pour continuer sur Kaarshud.', Email: 'E-mail',
  Password: 'Mot de passe', 'Enter your password': 'Saisissez votre mot de passe',
  'Please wait...': 'Veuillez patienter…', 'Send Reset Link': 'Envoyer le lien de réinitialisation',
  Login: 'Connexion', 'Back to Login': 'Retour à la connexion', or: 'ou', 'or with email': 'ou avec votre e-mail',
  'Continue with Google': 'Continuer avec Google', 'Create an Account': 'Créer un compte',
  'Apply as a Professional': 'Devenir professionnel',
  'Submit your trade details and credentials in France. All new profiles start at Level 0 and require admin verification before receiving jobs.': 'Présentez votre métier et vos qualifications en France. Chaque profil commence au niveau 0 et doit être vérifié avant de recevoir des missions.',
  'Service Areas (French cities / departments, comma-separated)': 'Zones d’intervention (villes ou départements, séparés par des virgules)',
  'Skills (comma-separated)': 'Compétences (séparées par des virgules)',
  'Qualifications & Certifications (comma-separated)': 'Diplômes et certifications (séparés par des virgules)',
  'Short Bio': 'Présentation', 'Certificates & Qualifications (PDF or Image)': 'Diplômes et certifications (PDF ou image)',
  'Describe your trade background and work standards...': 'Décrivez votre expérience et vos méthodes de travail…',
  'Pipe repair, Leak detection, Boiler installation': 'Réparation de canalisations, recherche de fuite, installation de chaudière',
  'CAP Installateur Sanitaire, RGE Qualibat': 'CAP installateur sanitaire, qualification RGE Qualibat',
  'Paris, Boulogne-Billancourt, Hauts-de-Seine (92)': 'Paris, Boulogne-Billancourt, Hauts-de-Seine (92)',
  'Create Account': 'Créer un compte', 'Full Name': 'Nom complet', 'Your full name': 'Votre nom complet',
  'Phone Number': 'Téléphone', 'Min 6 characters': '6 caractères minimum', 'Confirm Password': 'Confirmer le mot de passe',
  'Repeat password': 'Répétez le mot de passe', 'Checking email...': 'Vérification de l’e-mail…',
  "I've verified my email": 'J’ai vérifié mon e-mail', 'Finish account setup': 'Terminer la création du compte',
  'Creating account...': 'Création du compte…',
  'I want to hire professionals.': 'Je souhaite trouver des professionnels.',
  'I want to find jobs.': 'Je souhaite trouver des missions.', Client: 'Client', Worker: 'Professionnel',
  'I want to join as a': 'Je souhaite m’inscrire en tant que',
  'Switch to Light Mode': 'Passer en mode clair', 'Switch to Dark Mode': 'Passer en mode sombre',
  'Demo Worker Signup': 'Inscription de démonstration', 'Already have an account?': 'Vous avez déjà un compte ?',
  'Log In': 'Se connecter', 'Password reset instructions have been sent to your email.': 'Les instructions de réinitialisation ont été envoyées par e-mail.',
  'Please enter a valid email address.': 'Veuillez saisir une adresse e-mail valide.',
  'Please enter a valid French phone number (for example, +33 6 12 34 56 78).': 'Veuillez saisir un numéro de téléphone français valide (par exemple : +33 6 12 34 56 78).',
  'Password must be at least 6 characters.': 'Le mot de passe doit contenir au moins 6 caractères.',
  'Invalid email or password.': 'Adresse e-mail ou mot de passe incorrect.',
  'Google sign-in failed.': 'La connexion Google a échoué.',
  'Search by name, skill, or trade...': 'Rechercher par nom, compétence ou métier...',
  'Explore Professionals': 'Trouver des professionnels',
  'All Service Categories': 'Toutes les catégories de service',
  'Verified tradespeople sorted by ratings and level': 'Professionnels vérifiés classés par note et niveau',
  'All French Cities': 'Toutes les villes françaises', 'Filter by category': 'Filtrer par catégorie',
  'Filter by location': 'Filtrer par zone', 'Comparing': 'Comparaison', 'Clear comparison': 'Effacer la comparaison',
  Professional: 'professionnel', Professionals: 'professionnels',
  'No matching approved professionals': 'Aucun professionnel vérifié correspondant',
  'Try clearing your search filters or post a job request so nearby tradespeople can respond when approved.': 'Essayez de réinitialiser les filtres ou publiez une demande pour recevoir des réponses de professionnels proches.',
  'Post a Job Request': 'Publier une demande', New: 'Nouveau', years: 'ans',
  'years experience': 'ans d’expérience', jobs: 'missions', satisfied: 'satisfaits',
  Plumbing: 'Plomberie', Electrical: 'Électricité', Cleaning: 'Ménage', Painting: 'Peinture',
  Carpentry: 'Menuiserie', Gardening: 'Jardinage', 'Air Conditioning': 'Climatisation',
  'Appliance Repair': 'Réparation d’électroménager', Roofing: 'Toiture',
  'Moving Services': 'Déménagement', 'General Maintenance': 'Entretien général',
  'View More': 'Voir plus', Description: 'Description', 'Customer Requirements': 'Demandes du client',
  Distance: 'Distance', 'Preferred date': 'Date souhaitée', Flexible: 'Flexible',
  'Quote Sent': 'Devis envoyé', 'Submit Quote': 'Envoyer un devis',
  'Service Professional': 'Professionnel de service', Customer: 'Client', Accept: 'Accepter',
  'No messages yet. Start the conversation below.': 'Aucun message. Commencez la conversation ci-dessous.',
  Metric: 'Indicateur', Category: 'Catégorie', Level: 'Niveau', 'Average Rating': 'Note moyenne',
  Approved: 'Approuvé', Completed: 'Terminé', Accepted: 'Accepté', Active: 'Actif', Confirmed: 'Confirmé', Settled: 'Réglé',
  Pending: 'En attente', Open: 'Ouvert', Quoted: 'Devis envoyé', 'Pending Completion': 'En attente de fin',
  'In Progress': 'En cours', Booked: 'Réservé', Rejected: 'Refusé', Suspended: 'Suspendu',
  Cancelled: 'Annulé', Declined: 'Refusé', Flagged: 'Signalé', Unpaid: 'Non payé',
  Experience: 'Expérience',
  'View Profile': 'Voir le profil', 'Chat Now': 'Discuter', 'Show Less': 'Voir moins', Chat: 'Discuter',
  'Account Settings': 'Paramètres du compte', 'No notifications yet.': 'Aucune notification pour le moment.',
  Notifications: 'Notifications', unread: 'non lues', 'Use my location': 'Utiliser ma position',
  'Update Avatar': 'Modifier la photo de profil', 'Choose image...': 'Choisir une image…',
  'e.g., Paris, Lyon, Marseille': 'ex. Paris, Lyon, Marseille',
  'Saving...': 'Enregistrement…', 'Save Changes': 'Enregistrer les modifications',
  'Preferences & Account': 'Préférences et compte', 'Switch to': 'Passer en mode', Light: 'Clair', Dark: 'Sombre',
  Mode: 'mode', 'Push Alerts': 'Notifications push', 'Sign Out': 'Se déconnecter',
  'Want to work with us? Apply as a Professional': 'Vous souhaitez travailler avec nous ? Devenez professionnel',
  'City (France)': 'Ville (France)', 'Postal Code (5 digits)': 'Code postal (5 chiffres)',
  'Base Location (France)': 'Ville principale (France)', 'Primary City (France)': 'Ville principale (France)',
  'Search users...': 'Rechercher des utilisateurs...', Name: 'Nom', Role: 'Rôle',
  Status: 'Statut', Action: 'Action', Approve: 'Approuver', Reject: 'Refuser', Suspend: 'Suspendre',
  Overview: 'Vue d’ensemble', Promotions: 'Promotions',
  Customers: 'Clients', Settings: 'Paramètres', 'Audit Logs': 'Journal d’audit',
  Restore: 'Rétablir', 'Kaarshud Operations': 'Gestion Kaarshud', 'Chat Deal Offers': 'Offres de prix par message',
  'Offers sent between customers and professionals. Up to 500 most recent offers are shown.': 'Offres envoyées entre clients et professionnels. Les 500 offres les plus récentes sont affichées.',
  'No chat price offers yet.': 'Aucune offre de prix pour le moment.', 'Accepted deals:': 'Offres acceptées :',
  'Total offers:': 'Nombre total d’offres :', 'No logs recorded yet.': 'Aucune activité enregistrée.',
  'Kaarshud Verification': 'Vérification Kaarshud',
  'Active Bookings': 'Réservations en cours', 'Completed Volume': 'Missions réalisées',
  'Five-Tier Professional Progression': 'Progression professionnelle à cinq niveaux',
  'Level 0 · Start': 'Niveau 0 · Départ', 'No nearby matching jobs right now': 'Aucune mission correspondante à proximité pour le moment',
  'Professional profile unavailable': 'Profil professionnel indisponible',
  'Quote Price (€ EUR)': 'Prix du devis (€ EUR)',
  'Quote Price (EUR)': 'Prix du devis (EUR)', '2-3 hours': '2 à 3 heures',
  'Customer sees:': 'Prix affiché au client :', 'Estimated Duration': 'Durée estimée',
  'Scope & Materials Breakdown': 'Détail des travaux et fournitures',
  'Outline labor, parts included, and warranty coverage...': 'Précisez la main-d’œuvre, les pièces incluses et la garantie…',
  'Cancel': 'Annuler', 'Sending...': 'Envoi…', 'Send Quote': 'Envoyer le devis',
  'Confirm Booking': 'Confirmer la réservation',
  'Accepting this quote shares your service address securely with': 'En acceptant ce devis, votre adresse sera transmise de manière sécurisée à',
  'and creates an active booking. Payment is settled upon completion once a payment provider is configured.': 'et une réservation sera créée. Le paiement sera réglé à la fin de la prestation lorsque le prestataire de paiement sera configuré.',
  'Appointment Date & Time': 'Date et heure du rendez-vous', 'Confirming...': 'Confirmation…',
  'Your Rating': 'Votre note', 'Written Review (Optional)': 'Commentaire (facultatif)',
  'Rate Your Experience': 'Évaluer votre expérience',
  'Share how the work went, punctuality, and quality...': 'Décrivez la prestation, la ponctualité et la qualité du travail…',
  'Submitting...': 'Envoi…', 'Submit Review': 'Envoyer l’avis',
  'Login Required': 'Connexion requise',
  'Please log in or create an account first to start conversations and contact professionals.': 'Connectez-vous ou créez un compte pour échanger avec les professionnels.',
  'Sign Up': 'Créer un compte', Close: 'Fermer', 'Close modal': 'Fermer la fenêtre',
  Message: 'Contacter', reviews: 'avis', 'Qualifications & Credentials': 'Diplômes et qualifications',
  'Uploaded Certificates': 'Documents téléversés',
};

interface LocaleContextValue {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
  t: (text: string) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

// Some legacy French entries were saved once with UTF-8 bytes interpreted as
// Latin-1. Repair those values at the translation boundary so the UI remains
// readable without changing the translation keys or fallback behavior.
function repairFrenchEncoding(value: string): string {
  const replacements: Record<string, string> = {
    'Ã€': 'À', 'Ã‰': 'É', 'Ã©': 'é', 'Ã¨': 'è', 'Ãª': 'ê', 'Ã«': 'ë',
    'Ã®': 'î', 'Ã¯': 'ï', 'Ã´': 'ô', 'Ã¶': 'ö', 'Ã¹': 'ù', 'Ã»': 'û',
    'Ã§': 'ç', 'Ã ': 'à', 'Ã¢': 'â', 'Ã£': 'ã', 'Ã±': 'ñ', 'Ã¸': 'ø',
    'Ãœ': 'Ü', 'Ã–': 'Ö', 'Ã„': 'Ä', 'Ã‡': 'Ç', 'Ã…': 'Å',
    'Ã': 'à', 'â€™': '’', 'â€¦': '…', 'â‚¬': '€', 'Â·': '·', 'Â': '', 'Å“': 'œ',
  };
  const repaired = Object.entries(replacements).reduce(
    (result, [broken, fixed]) => result.split(broken).join(fixed),
    value
  );
  return repaired.replace(/Ã./g, (match) => replacements[match] || match);
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    try {
      const savedLanguage = localStorage.getItem('bluecollor-language');
      if (savedLanguage === 'fr' || savedLanguage === 'en') return savedLanguage;
      return navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en';
    } catch {
      return 'en';
    }
  });

  const setLanguage = (next: AppLanguage) => {
    setLanguageState(next);
    try {
      localStorage.setItem('bluecollor-language', next);
    } catch {
      // Language selection still works for the current session.
    }
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo<LocaleContextValue>(() => ({
    language,
    setLanguage,
    t: (text) => language === 'fr' ? repairFrenchEncoding(french[text] || text) : text,
  }), [language]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const context = useContext(LocaleContext);
  if (!context) throw new Error('useLocale must be used within LocaleProvider');
  return context;
}
