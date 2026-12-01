# ADDIBA — préparation de l'application mobile

Le site ADDIBA reste publié sur GitHub Pages. Cette configuration prépare une application Android/iOS à partir des mêmes pages avec Capacitor 8, sans remplacer les pages web.

## Architecture

- Site web : HTML, CSS et JavaScript existants.
- Conteneur natif : Capacitor 8.
- Identifiant Android/iOS : `bf.addiba.mobile`.
- Nom affiché : `ADDIBA`.
- Dossier web compilé : `www/` (généré automatiquement, non versionné).
- Authentification et données : les intégrations existantes du site restent inchangées.

## Pré-requis de compilation

- Node.js 22 ou supérieur.
- Java 21 pour Android.
- Android SDK avec plateforme 36.
- Xcode sur macOS pour produire une application iOS.

## Commandes

```sh
npm install
npm run build:mobile
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

Pour iOS, sur un Mac équipé de Xcode :

```sh
npm run build:mobile
npx cap add ios
npx cap sync ios
npx cap open ios
```

## APK de test automatique

Le workflow GitHub Actions `.github/workflows/android-apk.yml` construit un APK Android de débogage. Il peut être lancé depuis Actions avec « Run workflow ». L'artefact `ADDIBA-Android-debug` est disponible pendant 14 jours après une compilation réussie.

Cet APK de débogage n'est pas une version signée de publication Google Play. Une version de production nécessitera une clé de signature privée stockée dans les secrets GitHub.

## Sécurité et limites

- Le code client ne doit jamais contenir de clé Supabase `service_role`, de secret API ou de clé privée.
- Les données privées et les réponses d'API ne doivent pas être mises en cache hors ligne.
- Les contrôles d'accès doivent rester appliqués côté Supabase (RLS et fonctions serveur).
- Le trafic HTTP non sécurisé est désactivé dans la configuration Android.
- Ne pas publier une version de production avant vérification des politiques RLS, des secrets, des flux d'authentification et des autorisations natives.
