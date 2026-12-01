# Matrice initiale des rôles ADDIBA

Cette matrice est une proposition fonctionnelle. Elle doit être rapprochée du schéma et des fonctions réellement déployés avant toute modification de code ou de base.

| Fonction | Visiteur | Entreprise en attente | Membre approuvé | Responsable autorisé | Fondateur |
|---|---:|---:|---:|---:|---:|
| Voir les pages publiques | Oui | Oui | Oui | Oui | Oui |
| Créer un compte | Oui | Non | Non | Non | Non |
| Envoyer une demande entreprise | Oui | Selon état | Non | Non | Non |
| Voir son état de demande | Non | Oui | Oui | Oui | Oui |
| Accéder aux données de son entreprise | Non | Non | Selon droits | Selon droits | Selon droits |
| Gérer les membres | Non | Non | Non | Selon délégation | Oui |
| Approuver une entreprise | Non | Non | Non | Non | Oui |
| Gérer les marques et projets du groupe | Non | Non | Non | Selon délégation | Oui |
| Voir les finances privées | Non | Non | Selon droits explicites | Selon droits explicites | Selon droits explicites |

## Principes
- Le rôle est attribué par une opération de confiance, jamais par auto-déclaration.
- Les autorisations sont vérifiées dans les policies RLS et, si nécessaire, dans des fonctions serveur soigneusement contrôlées.
- L'accès au module financier est séparé des simples droits de consultation du profil.
- Les rôles réels et les permissions peuvent être plus fins que cette matrice après audit du schéma existant.
