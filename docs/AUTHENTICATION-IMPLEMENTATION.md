# Première implémentation — Authentification et demande entreprise

## Fichiers
- `inscription.html` : création d'un compte et d'une demande entreprise.
- `connexion.html` : connexion par e-mail/mot de passe.
- `demande-attente.html` : affichage de l'état du dossier.
- `src/lib/supabase-config.js` : URL du projet et clé publique à renseigner.
- `src/lib/supabase-client.js` : client Supabase navigateur.
- `src/features/auth/auth.js` : parcours et vérification du profil.
- `src/features/auth/auth.css` : présentation responsive.

## Correspondance avec le schéma existant
L'inscription envoie les métadonnées `nomResponsable`, `nom`, `pays`, `secteur`, `telephone` et `emailEntreprise`. Le déclencheur `public.creer_profil_et_entreprise()` existant crée le profil, l'entreprise en statut `en_attente` et le membre propriétaire. Le navigateur ne réinsère aucune de ces lignes.

Les contrôles d'accès restent dans Supabase et RLS. L'interface n'est pas une frontière de sécurité. Les espaces fondateur et entreprise ne sont pas encore raccordés à leurs tableaux de bord.

## Configuration avant essai
1. Ouvrir Supabase > Project Settings > API.
2. Copier la Project URL et la clé publique anon/publishable.
3. Vérifier `src/lib/supabase-config.js` : URL préremplie, remplacer uniquement la valeur `SUPABASE_ANON_KEY`.
4. Dans Supabase Auth > URL Configuration, ajouter les URL de redirection réellement utilisées pour le site de test et le site de production.
5. Vérifier le modèle d'e-mail de confirmation et les paramètres SMTP avant une mise en service publique.
6. Servir le dépôt via HTTP(S), pas en ouvrant directement les fichiers avec `file://`.

## Limites connues à traiter avant production
- Le déclencheur actuel dépend des noms exacts des métadonnées : ne pas les renommer sans migration coordonnée.
- La lecture du dossier utilise `entreprises.created_by = auth.uid()` et dépend des policies RLS existantes.
- Le lien de confirmation revient à `demande-attente.html`; selon le paramétrage Auth, l'utilisateur peut devoir se connecter après confirmation.
- Le formulaire ne promet pas d'approbation automatique.
- Aucun test d'intégration réel n'a encore été exécuté et aucun changement Supabase n'a été effectué.
- La récupération de mot de passe, les protections anti-abus, les tests RLS négatifs et l'espace fondateur restent à développer.
