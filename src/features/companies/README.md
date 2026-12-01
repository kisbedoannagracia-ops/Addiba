# Fonctionnalité Entreprises

Parcours prévu :
- formulaire de demande d'inscription;
- état « en attente »;
- décision du fondateur (approbation ou refus);
- activation des accès après approbation;
- profil et membres de l'entreprise après activation.

Les champs, statuts, relations et politiques ne doivent pas être inventés côté interface. Ils seront alignés sur les tables, triggers, fonctions et policies réellement présents dans Supabase.

Toute séparation entre entreprises doit être garantie par RLS et vérifiée avec des tests négatifs inter-entreprises.
