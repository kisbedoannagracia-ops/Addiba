# Fonctionnalité Auth

À implémenter après validation de la configuration Supabase existante.

Pages prévues :
- `connexion.html` : connexion, retour d'erreur générique, lien de récupération.
- `inscription.html` : création du compte et collecte minimale des informations nécessaires.
- `demande-attente.html` : état de la demande et déconnexion.

Contrat de sécurité :
- utiliser le client Supabase avec une clé publishable/anon uniquement;
- ne jamais embarquer service_role ou un secret;
- ne jamais décider du rôle ou de l'approbation depuis les métadonnées modifiables par l'utilisateur;
- vérifier l'utilisateur et ses droits auprès du service/base de données;
- ne pas afficher l'espace privé avant confirmation des autorisations;
- éviter les messages d'erreur révélant si un compte existe.

Aucun client Supabase n'est initialisé dans ce dossier à cette étape : la configuration du projet et les règles déjà déployées doivent être auditées avant raccordement.
