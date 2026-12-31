# Actifs numériques — CS-010

## Contrat HTTP

Préfixe `/api/v1/assets`. Toutes les requêtes nécessitent une authentification
Bearer valide. Le propriétaire est déduit de `CurrentUser`. Le serveur refuse
les champs supplémentaires et n’accepte aucun propriétaire fourni par le client.

| Méthode | Chemin relatif | Résultat |
| --- | --- | --- |
| POST | racine | 201, actif créé |
| GET | racine | 200, page filtrée |
| GET | `/{asset_id}` | 200, fiche active ou archivée |
| PATCH | `/{asset_id}` | 200, actif modifié |
| POST | `/{asset_id}/archive` | 200, fiche archivée |
| POST | `/{asset_id}/restore` | 200, fiche restaurée |

Exemple de création sans informations de connexion.

```json
{
  "name": "Ordinateur personnel",
  "category": "computer",
  "importance": "high",
  "operating_system": "Ubuntu",
  "description": "Poste de travail"
}
```

| Champ | Règle |
| --- | --- |
| `name` | 1 à 120 caractères après retrait des espaces périphériques |
| `category` | computer, smartphone, tablet, network, online_account, iot_device, website, server, storage, other |
| `importance` | low, medium, high, critical |
| `operating_system` | Facultatif, 100 caractères au maximum |
| `description` | Facultative, 1 000 caractères au maximum |

Les trois premiers champs sont obligatoires à la création. PATCH requiert au
moins un champ. Les champs absents restent inchangés. Pour effacer un champ
facultatif, envoyer `null`. Les réponses ajoutent `id`, `created_at`, `updated_at`
et `archived_at` (dates avec fuseau). Elles excluent `owner_id` et toute donnée
d’authentification.

Ne saisir aucun secret. Certains motifs explicites de clés privées,
d’identifiants intégrés à une URL ou de secrets étiquetés sont rejetés.
Aucun filtre ne peut reconnaître tous les secrets dans du texte libre.
Les erreurs de validation du module ne renvoient pas la saisie.

### Liste et archivage

Exemple de requête : `GET /api/v1/assets?page=1&limit=12&search=portable&category=computer&importance=high&archived=false`.

- `page` commence à 1 et va jusqu’à 1 000 000. `limit` vaut 12 par défaut, de 1 à 100.
- `search` recherche un fragment du nom sans distinction de casse (120 caractères).
  Les caractères % et _ sont littéraux. Les filtres se cumulent.
- `archived=false` par défaut retourne les actifs en service. `true` retourne
  uniquement les archives. Tri par date de création puis identifiant décroissants.
- La réponse contient `items`, `total`, `page` et `limit`. Le total porte sur les
  données filtrées du compte avant pagination.
- Archivage et restauration sont idempotents, sans corps de requête.
  Aucune suppression physique n’est proposée.

### Erreurs et isolation

401 pour une authentification refusée avec `WWW-Authenticate: Bearer`.
404 identique pour une fiche absente ou appartenant à un autre compte.
409 pour la modification d’une archive. 422 pour des données invalides.

La dépendance construit un dépôt limité au propriétaire. Les lectures
individuelles filtrent sur le couple propriétaire et identifiant.
Les modifications verrouillent cette ligne jusqu’à la fin de la transaction.
La clé étrangère `assets.owner_id` référence `users.id` avec suppression
restreinte. L’index `ix_assets_owner_created` couvre propriétaire, date de
création et identifiant. Les catégories et importances sont contrôlées par
Pydantic et par des contraintes PostgreSQL.

## Mise à niveau manuelle du développement

Depuis la racine du dépôt, après validation du responsable. Vérifier la
cible, suspendre les écritures de développement et conserver l’archive
hors du dépôt, avec des droits restreints. Ne pas poursuivre si une
commande échoue ou si la révision initiale diffère de `83315ad932dc`.

```bash
source .venv/bin/activate
APP_ENV=development alembic -c apps/api/alembic.ini current
docker compose exec -T postgres sh -c 'psql -XAt -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT count(*) FROM users"'
```

La commande suivante crée une archive unique, vérifie son catalogue et
relit son contenu avec pg_restore sans exécuter de SQL. Cette vérification
ne remplace pas un essai de restauration dans un environnement jetable.

```bash
(
  set -eu
  umask 077
  mkdir -p "$HOME/cybersafe-backups"
  backup=$(mktemp "$HOME/cybersafe-backups/pre-assets-XXXXXXXX.dump")
  docker compose exec -T postgres sh -c 'pg_dump -Fc -U "$POSTGRES_USER" -d "$POSTGRES_DB"' > "$backup"
  docker compose exec -T postgres pg_restore --list < "$backup" > /dev/null
  docker compose exec -T postgres pg_restore --file=/dev/null < "$backup"
  printf '%s\n' "$backup"
)
```

Examiner le SQL hors ligne.

```bash
APP_ENV=development alembic -c apps/api/alembic.ini upgrade 83315ad932dc:ed4477bb5060 --sql
```

Seulement après validation de la cible, de la sauvegarde et du SQL, appliquer
la révision additive puis vérifier le nombre d’utilisateurs et le schéma.

```bash
APP_ENV=development alembic -c apps/api/alembic.ini upgrade ed4477bb5060
APP_ENV=development alembic -c apps/api/alembic.ini current
APP_ENV=development alembic -c apps/api/alembic.ini check
docker compose exec -T postgres sh -c 'psql -XAt -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT count(*) FROM users" -c "SELECT count(*) FROM assets"'
```

Le retour arrière de cette révision retire l’index et la table assets.
Il entraîne la perte des actifs déjà saisis. Ne pas l’exécuter sans
sauvegarde, examen des données et autorisation explicite.
