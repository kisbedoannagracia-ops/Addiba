# ADDIBA — préparation de l'application mobile

ADDIBA conserve son site web GitHub Pages et prépare une application Android/iOS avec **Capacitor 8**. Le code web existant est réutilisé dans un conteneur natif.

## Architecture

- Application web existante : HTML, CSS et JavaScript.
- Compilation mobile : `npm run build:mobile` copie les pages, styles, modules, images et icônes dans `www/`.
- Conteneur natif : Capacitor 8 (`@capacitor/core`, `@capacitor/android`, `@capacitor/ios`).
- Données et authentification : projet Supabase existant.
- Identifiant d'application prévu : `bf.addiba.mobile`. À confirmer avant la première publication et à conserver ensuite.

## Générer un APK Android de test depuis GitHub

Le workflow **ADDIBA Android APK** construit un APK de débogage :

1. Ouvrir l'onglet **Actions** du dépôt ADDIBA.
2. Choisir **ADDIBA Android APK**.
3. Cliquer sur **Run workflow** si aucune compilation n'est déjà en cours.
4. Attendre la fin de l'exécution avec le statut **Success**.
5. Ouvrir cette exécution et télécharger l'artefact **ADDIBA-Android-debug**.
6. Extraire le ZIP puis installer `app-debug.apk` sur un téléphone Android. Android peut demander d'autoriser temporairement l'installation depuis cette source.

Lien direct : https://github.com/kisbedoannagracia-ops/Addiba/actions/workflows/android-apk.yml

**Important :** cet APK de débogage sert aux essais. Il n'est pas destiné à Google Play. Pour la publication, il faudra générer un Android App Bundle (`.aab`) de production, le signer avec une clé de publication conservée en sécurité, puis tester la version signée.

## Préparer Android sur ordinateur

Prérequis Capacitor 8 : Node.js 22 ou supérieur, Android Studio 2025.2.1 ou supérieur et Android SDK (API 24 minimum ; le workflow CI utilise Android API 36).

```bash
npm install
npm run build:mobile
npx cap add android
npx cap sync android
npx cap open android
```

Dans Android Studio, tester l'application sur plusieurs appareils et construire un `.aab` signé pour Google Play.

## Préparer iOS (sur Mac)

Prérequis Capacitor 8 : macOS, Xcode 26.0 ou supérieur et les Xcode Command Line Tools. Un Mac est nécessaire pour les compilations locales iOS.

```bash
npm install
npm run build:mobile
npx cap add ios
npx cap sync ios
npx cap open ios
```

Dans Xcode, configurer la signature Apple, tester sur simulateur et appareil, puis archiver l'application pour App Store Connect. La publication nécessite un compte Apple Developer et une signature valide.

## Sécurité et contrôles avant publication

- Ne jamais intégrer une clé Supabase `service_role` ou une clé secrète dans le site, l'APK, l'IPA ou le dépôt.
- La clé publishable/anon est publique par conception : la sécurité dépend des policies RLS et des contrôles côté base.
- Conserver RLS activé sur toutes les tables exposées et tester les accès entre entreprises avec plusieurs comptes réels.
- Les fonctions `SECURITY DEFINER` doivent garder un `search_path` fixe, vérifier l'identité et l'autorisation dans leur corps, et avoir des droits d'exécution minimaux.
- Garder les documents privés dans un bucket privé et utiliser des URL signées à durée limitée.
- Exiger HTTPS et ne pas autoriser le contenu mixte HTTP dans le conteneur natif.
- Valider les entrées côté client et côté base/serveur ; limiter les tentatives et journaliser les opérations sensibles sans enregistrer de secrets.
- Tester inscription, approbation, refus, révocation, commandes, paiements, demandes de service et séparation entre entreprises.
- Préparer les mentions légales, la politique de confidentialité, les coordonnées d'assistance et les déclarations de confidentialité des deux boutiques.
- Prévoir les sauvegardes et tester réellement une restauration avant le lancement.

## État réel

- Le site web existant reste indépendant de la compilation mobile.
- Le workflow GitHub construit un APK de test ; attendre son statut **Success** et vérifier l'artefact avant de le considérer comme disponible.
- Aucun AAB de production signé ni IPA publiable n'est créé par ce workflow.
- Les applications natives doivent encore être testées sur appareils réels, configurées, signées et validées avant publication.
- L'audit Supabase est en lecture seule : il a confirmé RLS activé sur les tables publiques examinées. Deux RPC privilégiées sont signalées par Advisor, mais leur code comporte des contrôles explicites de connexion/autorisation et leur exécution est nécessaire aux parcours ZAAMARKET. Ne pas les désactiver sans tests de régression.
- Supabase signale aussi la protection contre les mots de passe compromis désactivée ; l'activation dépend du niveau d'abonnement du projet.
