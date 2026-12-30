# ProxiWatch : sources de la maquette

## Contenu
- `project/*.dc.html` : un fichier par écran (24 écrans + la planche logo).
- `project/canvas.json` : la liste des écrans, leurs tailles et leur position sur la maquette.
- `assets/logo.svg` : le logo vectoriel (icône d'app).

## Écrans
| Fichier | Écran |
|---|---|
| Main | Accueil, bouton SOS, publicité |
| Carte | Carte des alertes |
| Annonces | Liste des disparitions |
| Actualites | Actualités autour de l'utilisateur (onglet « Actus ») |
| PartagerInfo | Formulaire « Partager une info » (depuis Actualités) |
| Gardiens | Gardiens (SMS / e-mail) |
| AjouterGardien | Formulaire d’ajout d’un gardien (e-mail obligatoire, téléphone facultatif) |
| GardienOptions | Feuille d’options du bouton « … » d’un gardien |
| EditerGardien | Modification d’un gardien |
| SupprimerGardien | Confirmation de suppression d’un gardien |
| Alerte | Alerte active (après le SOS) |
| Chargement | Écran de chargement au lancement |
| Connexion / Inscription | Compte |
| NotifPush | Notification sur l'écran verrouillé |
| Notifications | Notifications dans l'app |
| DetailAlerte | Détail d'une disparition |
| Signaler | Formulaire de signalement |
| Profil, InfosCompte, Preferences, Securite, Conditions | Profil et paramètres |
| Logo | Planche du logo |

## Repères de design
- Taille d'écran : 390 × 844 (iPhone 14/15). L'accueil (1100) et les actualités (1120) sont plus hauts car ils défilent.
- Polices : Outfit (interface), Poppins Bold (nom « ProxiWatch »). Elles viennent de Google Fonts.
- Couleurs principales :
  - Fond `#EAF7F6`, texte `#1E2433`, texte secondaire `#5B647D`
  - Alerte / SOS `#E5484D` (et `#C8303A` sur les boutons rouges avec du texte)
  - Sécurité / validé `#0F9488`
  - Vigilance (actualités) : fond `#FFF4D6`, pastille `#FFD166`, texte `#5C3D00`
  - Logo : bleu `#2F68F5`, rouge `#E11D2E`, marine `#0E1F3D`
- Le menu flottant a 5 onglets (Accueil, Carte, Annonces, Actus, Gardiens) : une barre blanche avec un rayon de 30 px, placée à 16 px des bords et 24 px du bas.

## À savoir
Ces fichiers sont au format de l'éditeur de maquettes : la balise `<x-dc>`, les variables `{{...}}` et la classe `DCLogic` sont propres à cet éditeur, et le script `support.js` n'est pas inclus. Ils ne s'ouvrent donc pas tels quels dans un navigateur. Pour coder l'app, sers-t'en comme référence exacte : structure, styles en ligne, textes, couleurs et icônes SVG.
