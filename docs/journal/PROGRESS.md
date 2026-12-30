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
