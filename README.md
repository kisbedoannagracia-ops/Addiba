# ADDIBA — Plateforme unifiée

ADDIBA réunit les espaces publics, professionnels et de direction du groupe, ainsi que les univers ZAAMARKET, ALTEVA et TURINEX.

## Configuration principale
- Frontend : HTML, CSS et JavaScript en modules natifs.
- Authentification, base de données et stockage : Supabase.
- Projet Supabase principal : `anvbmvrsvulcikkewzrz`.
- Clé utilisée côté navigateur : clé publishable uniquement. Ne jamais ajouter de clé `service_role` dans le dépôt.

## Déploiement
Le dépôt peut être publié comme site statique. Les chemins de fichiers doivent conserver leur casse et leur orthographe.

## Sécurité
Les autorisations doivent être appliquées dans Supabase avec RLS et les fonctions SQL adaptées. La protection côté navigateur ne remplace jamais les contrôles serveur.

## Fusion des dépôts
La branche `fusion-addiba-deux-depots` rassemble les pages et modules distinctifs de l'ancien dépôt `kisbedoannagracia-ops/Addiba` avec la structure et les modules plus récents de ce dépôt. Les dépôts d'origine restent inchangés.
