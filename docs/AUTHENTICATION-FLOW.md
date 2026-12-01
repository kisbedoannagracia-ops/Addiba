# Authentification et inscription des entreprises

## Parcours public
1. Le visiteur ouvre la page d'inscription.
2. Il crée un compte avec son adresse e-mail et son mot de passe.
3. Il confirme son adresse e-mail si la confirmation est activée dans Supabase Auth.
4. Il complète les informations de son entreprise et du responsable.
5. La demande est enregistrée avec le statut initial « en attente ».
6. L'utilisateur voit une page d'attente; il ne reçoit aucun accès professionnel avant approbation.

## Parcours du fondateur
1. Le fondateur se connecte avec son compte existant.
2. Le serveur/base de données vérifie son rôle réel.
3. Il consulte les demandes en attente.
4. Il peut approuver ou refuser une demande, avec une trace de l'action.
5. Après approbation, l'accès est accordé selon les règles RLS et les rôles attribués.
6. Le refus, la suspension ou la révocation doivent immédiatement empêcher l'accès aux données professionnelles lors des requêtes suivantes.

## États à représenter
- Non connecté
- Compte créé / e-mail à confirmer
- Demande entreprise à compléter
- En attente de validation
- Approuvée / accès autorisé
- Refusée
- Suspendue
- Session expirée

## Règles de sécurité non négociables
- Le statut d'approbation et le rôle ne sont jamais acceptés depuis un champ libre du navigateur.
- Ne jamais utiliser user_metadata modifiable par l'utilisateur pour décider des permissions.
- La vérification du fondateur et l'approbation sont imposées côté base de données/API, pas seulement dans l'interface.
- Chaque lecture/écriture de données d'entreprise doit être limitée à l'entreprise à laquelle l'utilisateur appartient.
- Un utilisateur ne peut pas s'ajouter lui-même comme fondateur, responsable ou membre autorisé.
- Les erreurs d'accès doivent échouer de manière sûre; aucune donnée privée ne doit être affichée pendant le chargement.
- Aucun secret service_role ne doit être livré au navigateur.

## Informations du formulaire — proposition à valider
- Nom légal ou nom commercial de l'entreprise
- Pays
- Secteur d'activité
- Nom du responsable
- Adresse e-mail professionnelle
- Téléphone (facultatif si non nécessaire)
- Description courte (facultative)

Ne collecter que les données nécessaires au démarrage.

## Conditions avant activation
Le code d'interface ne sera connecté au projet Supabase qu'après vérification du schéma réel, des triggers, des policies RLS, des fonctions et des paramètres Auth. Les changements de base de données feront l'objet d'une proposition séparée et d'une validation explicite.

## Critères d'acceptation
- Un visiteur non connecté ne peut consulter aucune donnée privée.
- Un compte nouvellement créé ne peut pas accéder à l'espace entreprise avant approbation.
- Une entreprise ne peut lire ni modifier les données d'une autre entreprise.
- Un membre ne peut pas modifier ses propres rôles ou son statut d'approbation.
- Seul un fondateur autorisé peut approuver ou refuser une demande.
- Une session expirée ou révoquée ne donne pas accès à l'espace privé.
