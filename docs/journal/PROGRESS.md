# Journal de développement

## 30 décembre 2026 — Sprint Identity

Point de départ sur main au commit `c29f92c`.

- CS-001 — Pydantic Settings lit le fichier racine et les variables
  d’environnement. Identifiants PostgreSQL conservés et clé JWT renouvelée.
- CS-002 — Instance PostgreSQL 17 dédiée sur 127.0.0.1:5433. Le moteur
  vérifie la base et le rôle à la connexion. Les inscriptions effectuées
  via FastAPI sont annulées après chaque test.
- CS-003 — Import du paquet models avant la lecture de Base.metadata.
  Chaque nouveau modèle devra être importé dans ce paquet. La migration
  83315ad932dc a créé le schéma de test sans modification du fichier initial.

Validation locale sous Python 3.14.4 avec les [commandes du README](../../README.md).
71 tests réussis, un avertissement Starlette sur httpx. Ruff valide 49 fichiers.
Alembic ne détecte aucun écart sur les deux bases. Après les tests, 24 utilisateurs
en développement comme avant et aucun en test. Versionnement à effectuer par
le développeur.

## 30 décembre 2026 — CS-006 et CS-007

- CS-006 — Vérification des champs obligatoires sub, iat et exp, de la
  signature HS256 et du format de l’identifiant PostgreSQL INTEGER.
- CS-007 — Dépendance get_current_user et route GET /api/v1/auth/me.
  La désactivation du compte bloque la requête suivante avec le même jeton.
  L’analyse reste publique.

102 tests réussis sur PostgreSQL de test, dont 31 cas supplémentaires.
L’avertissement Starlette sur httpx persiste. Ruff valide 50 fichiers.
Alembic ne détecte aucun écart à la révision 83315ad932dc sur les deux bases.
Après validation, 24 utilisateurs en développement et zéro en test.

## 31 décembre 2026 — CS-008.4, CS-008.5 et CS-009

Départ sur main au commit `ba1e304`. Le formulaire partagé respecte le
contrat d’inscription. La session en mémoire est créée après vérification
du profil par FastAPI. Les requêtes obsolètes et temporisateurs sont
neutralisés pour éviter les déconnexions tardives. L’espace personnel
intègre le profil et l’analyse existante avec deux thèmes et deux langues.

Lint, vérification TypeScript et build réussis avant et après intervention.
Dix tests Node réussis sur l’authentification et l’expiration. Contrôle
ponctuel du build sous Chromium avec API simulée aux largeurs 320, 390,
768 et 1280 px. Parcours vérifiés avec erreurs d’inscription, double envoi,
connexion, profil, analyse, réinitialisation, préférences, expiration et sortie.
La validation de bout en bout avec FastAPI reste à effectuer.

Aucun changement backend ni migration. Lecture seule en développement
avec 25 comptes dont les dates de création précèdent le commit de référence.

### Complément V1 — Accueil et expérience utilisateur

La charte et la feuille de route précisent le périmètre individuel,
l’hébergement initial à 0 € par mois et le report de l’IA à la V2.
La route publique `/` présente les fonctions disponibles. Le SVG intégré
et les transitions CSS évitent une dépendance d’animation supplémentaire.
Les notifications et la barre du score suivent les réponses de l’API.

Après intégration, lint, TypeScript, les 10 tests Node et le build réussissent.
Sous Chromium avec API simulée, contrôle de l’accueil public et connecté,
du défilement, de la réduction des mouvements et des parcours précédents.
Validation manuelle et publication réservées au responsable du projet.

## 31 décembre 2026 — CS-009.1

Le responsable a validé 20 critères sur 27 avec FastAPI. Les animations
d’entrée s’arrêtaient après une seule lecture et les cartes dépendaient de
ViewTimeline. Les effets décoratifs fonctionnent désormais en boucle avec
pause et respect de la réduction des mouvements. IntersectionObserver
déclenche les apparitions au défilement. Le tableau de bord utilise une
grille adaptative et conserve le prénom fourni par le profil.

Lint, TypeScript, 10 tests Node et build réussis. Contrôles ponctuels
Playwright sur Chromium et Firefox avec authentification simulée. Mesures
des positions et opacités après six secondes, tests du clavier et des
largeurs de 320 à 1920 px. Sur chaque navigateur, deux appels au moteur
FastAPI via TestClient en mode test ont renvoyé 50/100 et le niveau high.
La barre a progressé deux fois jusqu’à 50 %. L’appréciation de la fluidité
et la validation finale des sept critères restent au responsable.

## 31 décembre 2026 — CS-010

Départ sur main au commit `4f953f9`. Inventaire privé individuel avec
recherche, filtres, pagination, modification, archivage et restauration.
L’interface bilingue affiche les actifs et le tableau de bord utilise le total
et les trois créations actives les plus récentes. Le titre mobile de la
section « Comment ça marche ? » conserve sa ponctuation sur la même ligne.

Migration `ed4477bb5060` examinée puis appliquée uniquement sur PostgreSQL
de test. Le SQL des deux révisions a aussi été vérifié dans un schéma
neuf au sein d’une transaction annulée. Les contraintes d’énumération
explicites dans le modèle évitent les faux écarts Alembic.

130 tests backend réussis, avec l’avertissement Starlette déjà connu.
Ruff conforme et aucun écart Alembic en test. Côté web, 11 tests réussis,
lint, TypeScript et build conformes. Parcours Chromium avec FastAPI réel
et transaction de test annulée, y compris inscription, profil, inventaire,
compteur, recherche, archive, restauration, clavier et affichage mobile.
La sauvegarde, la migration du développement, la validation manuelle et
le versionnement restent au responsable.
