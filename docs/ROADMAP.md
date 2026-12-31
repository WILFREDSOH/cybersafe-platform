# Feuille de route V1

## Décisions de périmètre

La V1 propose un espace individuel complet pour les particuliers et les
étudiants. L’objectif est une mise en ligne publique avec un budget initial
d’hébergement de 0 € par mois. Le choix de l’hébergeur reste ouvert.
Avant publication, vérifier les quotas, HTTPS, les sauvegardes et la
surveillance. La sécurité, la maintenabilité et la simplicité guident les choix.

Conserver le monolithe modulaire et prévoir son évolution vers les familles,
PME et associations. Les espaces partagés sont hors V1. L’IA est réservée à
la V2. Le responsable du projet valide manuellement les parcours et assure
les commits et la publication GitHub.

## Sprint 1 — Identity

L’inscription et la connexion sont implémentées. Les tâches suivantes
ont été validées localement.

- CS-001 — Configuration commune et secrets locaux hors Git.
- CS-002 — PostgreSQL de test séparé et transactions annulées par Pytest.
- CS-003 — Chargement des modèles et validation du schéma par Alembic.
- CS-006 — Validation des JWT et des identifiants utilisateur.
- CS-007 — Authentification Bearer et consultation du profil avec `GET /api/v1/auth/me`.
- CS-008.4 — Inscription web et retour à la connexion.
- CS-008.5 — Session en mémoire, expiration et gestion des réponses 401.
- CS-009 — Espace personnel, profil en lecture seule et analyse intégrée.

L’accueil public présente les fonctions disponibles. Les parcours web
partagent les thèmes clair et sombre, le français par défaut et l’anglais.
Les transitions respectent la préférence de réduction des mouvements.
Les futurs graphiques utiliseront les données réelles des modules concernés.

CS-009.1 améliore les animations, la navigation clavier et la disposition
du tableau de bord. Le responsable a validé les parcours d’identité, de
session et d’espace personnel.

## Sprint 2 — Asset Management

- CS-010 — Inventaire individuel privé, dix catégories avec icônes SVG,
  recherche, filtres, édition, archivage, restauration et aperçu des trois
  derniers ajouts. Validation locale sur PostgreSQL de test. La migration
  de développement et la publication restent au responsable.
- CS-010.1 — Carte interactive des actifs à concevoir ultérieurement.

## Évaluation automatique à venir

CS-011 et CS-012 remplaceront la saisie manuelle des scores par des
questionnaires et des évaluations adaptés au type d’actif. Conserver
l’analyse existante pendant la transition. L’importance représente
l’impact métier. Elle ne donne aucun score. Un actif sans évaluation
reste « Non évalué ».

Les futurs questionnaires, évaluations, recommandations et événements
d’historique pourront référencer `assets.id`. Chaque accès devra vérifier le
propriétaire. La fraîcheur des données et les événements pertinents
détermineront si une réévaluation est utile.

- Création ou modification d’un actif.
- Mise à jour d’un questionnaire.
- Nouvelle observation technique autorisée.
- Connexion avec une évaluation devenue ancienne.
- Archivage ou restauration d’un actif.

CS-010 ne déclenche aucun scan ni aucune évaluation automatique.

## Sprints suivants

3. Analysis — moteur intégré, historique à développer
4. Decision Engine
5. Learning
6. Notification
7. Administration
8. Monitoring

L’agent intelligent reste prévu après stabilisation de la V1.
