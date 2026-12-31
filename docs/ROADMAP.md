# Feuille de route V1

## Sprint 1 — Identity

L’inscription et la connexion sont implémentées. Les tâches suivantes
ont été validées localement.

- CS-001 — Configuration commune et secrets locaux hors Git.
- CS-002 — PostgreSQL de test séparé et transactions annulées par Pytest.
- CS-003 — Chargement des modèles et validation du schéma par Alembic.
- CS-006 — Validation des JWT et des identifiants utilisateur.
- CS-007 — Authentification Bearer et consultation du profil avec `GET /api/v1/auth/me`.

Avant de clôturer le sprint, revoir les critères de validation d’Identity.
Les futurs modules privés devront contrôler les droits sur leurs ressources.

## Sprints suivants

2. Asset Management
3. Analysis — moteur existant à intégrer au parcours utilisateur
4. Decision Engine
5. Learning
6. Notification
7. Administration
8. Monitoring

L’agent intelligent reste prévu après stabilisation de la V1.
