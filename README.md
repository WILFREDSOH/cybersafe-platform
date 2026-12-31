# CyberSafe

> Protect Yourself Before It's Too Late.

CyberSafe is a cybersecurity awareness and protection platform designed to helo student, individuals, families, and small organizations better understand, detect, and respond to common digital threats.

The platform combiens security analysis tools, educational content, simulations, personalized recommendations, and security monotoring into a single environment.


---

## Objectives

CyberSafe aims to make cybersecurity more accessible and actionable by allowing users to :

- Anamlyze potentially dangerous URLS.
- Evaluate password strength.
- Generate stronger passwords;
- Check for sign of email or account compromise.
- Scan suspicions files.
- Learn how to recognize phishing and scams.
- Receive personalized security recommandations.
- Follow threir security activity security alerts.

---

## Main Features

### Security Analysis

- URL and website analysis
- Password analysis and generation
- Email compromise cheking
- File security analysis
- Security scoring

### Awareness and Learning

- Cybersecurity guides
- Anti-scam educational content 
- Quizzes
- Phishing simulations
- Security recommendations

### Monitoring and Alerts

- Security alerts
- User activity history
- Security statistics
- Personalized notifications

### Administration

- User management
- Security content management
- Platform monotoring
- Administrative dashboard

---


## Architecture

CyberSafe is designed as a modular platform composed of several major domains:

1. Identity 
2. Asset Management
3. Analysis
4. Decision Engine
5. Learning
6. Notification
7. Administration
8. Monotoring

These domains are developd progressively through dedicated architecture sprints.

---

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS

### Backend

- Python
- FastAPI

### Database

- PostgreSQL

### Cache and Messaging

- Redis

### Infrastructure

- Docker
- Docker Compose
- Nginx

### Dvelopment

- Git
- GitHub
- VS Code
- WSL2
- Ubuntu

---


## Project Structure

```text
cybersafe-platform
|
|- apps/
    |- web/
    |- api/
    |- admin/

|- packages/
    |- ui/
    |- types/
    |- config/
    |- shared/

|- infractruture/
    |- docker/
    |- nginx/
    | scripts/

|- docs/
    |- architecture/
    |- database/
    |- api/
    |- journal/

|- .github/
    |- workflows/

|- docker-compose.yml
|- pnpm-workspace.yml
|- README.md
|- .gitignore
|- LICENSE


```

The structure will evolve as the project progresses.


## Security Principles

Security is a core requirement of CyberSafe;

The project follows principles including:

- Secure-by-design development
- Least privilege
- Defense in depth
- Input validation
- Secure authentication
- Secure secret management
- Data minimization
- Auditability
- Privacy by design
- Explicit authorization
- Safe handling of security analysis results

Security-sensitive features will be implemented in controlled and ethical ways.


## Project Status

CyberSafe is currently under active development.

The architecture and technical foundations are being progressively implemented.

Architecture Sprints

 Sprint Architecture 1 — Identity
 
 Sprint Architecture 2 — Asset Management
 
 Sprint Architecture 3 — Analysis
 
 Sprint Architecture 4 — Decision Engine
 
 Sprint Architecture 5 — Learning
 
 Sprint Architecture 6 — Notification

 Sprint Architecture 7 — Administration
 
 Sprint Architecture 8 — Monitoring

## Démarrage local de l’API

Depuis la racine du dépôt, avec Python 3.13 ou supérieur et Docker Compose.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -e 'apps/api[dev]'
```

Pour une installation neuve uniquement, créer le fichier local avec trois
secrets indépendants. Cette commande refuse de remplacer un fichier existant.

```bash
python - <<'PY'
from pathlib import Path
import os
import secrets

os.umask(0o077)
with open(".env", "x") as output:
    for line in Path(".env.example").read_text().splitlines():
        if line.endswith("=replace_me"):
            line = line.split("=")[0] + "=" + secrets.token_urlsafe(48)
        print(line, file=output)
PY
```

Avec un volume existant, conserver les identifiants PostgreSQL initiaux.
Compose et Pydantic lisent le fichier `.env` à la racine. Les variables
exportées sont prioritaires. Utiliser les champs `POSTGRES_*` de l’exemple.
L’ancienne variable `DATABASE_URL` n’est plus lue. Garder `APP_ENV` non
défini pour le développement local. Renouveler la clé JWT invalide les
jetons précédents.

```bash
docker compose config -q
docker compose up -d --wait postgres
cd apps/api
alembic current
```

Sur une nouvelle base vide uniquement, exécuter `alembic upgrade head`.
Sur une base existante, vérifier la révision avant toute migration.

```bash
alembic check
uvicorn cybersafe_api.main:app --reload
```

La route de santé est disponible sur `http://127.0.0.1:8000/health`.

## Authentification de l’API

| Méthode et route | Accès | Réponse en cas de succès |
| --- | --- | --- |
| `POST /api/v1/auth/register` | Public | 201, profil |
| `POST /api/v1/auth/login` | Public | 200, jeton Bearer |
| `GET /api/v1/auth/me` | Bearer | 200, profil du compte actif |
| `POST /api/v1/analysis` | Public | Résultat de l’analyse |

Pour consulter son profil, transmettre le jeton de connexion dans l’en-tête
`Authorization` avec le préfixe `Bearer`. Ne jamais le placer dans une URL
ou un journal. Le profil contient uniquement `id`, `email`, `first_name`
et `last_name`.

Le serveur vérifie la signature HS256, la date d’émission `iat` et
l’expiration `exp` en secondes Unix. Le champ `sub` contient l’identifiant
PostgreSQL sous forme de chaîne décimale positive sans zéro initial.
La dépendance `get_current_user` recharge le compte à chaque requête.
Un jeton absent ou invalide, un compte absent ou désactivé entraînent
la même réponse HTTP 401 avec `WWW-Authenticate: Bearer`.

Pour protéger une route, déclarer un paramètre `current_user: CurrentUser`
depuis `cybersafe_api.api.v1.dependencies`. Vérifier ensuite les droits
sur chaque ressource demandée.

## Actifs numériques

La page privée `/assets` permet de gérer les appareils et services du compte.
Le tableau de bord affiche le nombre d’actifs en service et les trois derniers
ajouts. Appliquer la migration `ed4477bb5060` sur la base concernée avant
d’utiliser ce module. Pour un environnement existant, consulter la
[procédure de sauvegarde et les contrats de l’API](docs/api/assets.md).

## Tests de l’API

Depuis la racine, avec le même environnement virtuel. Le service de test
possède son propre volume. La connexion contrôle la base et le rôle
`cybersafe_test` sur le port 5433 avant les migrations et les tests.

```bash
source .venv/bin/activate
docker compose up -d --wait postgres-test
cd apps/api
APP_ENV=test alembic current
APP_ENV=test alembic upgrade head
APP_ENV=test alembic check
pytest -q
ruff check src tests alembic/env.py
ruff format --check src tests alembic/env.py
```

Pytest force le mode test avant la collecte. Les sessions FastAPI utilisent
des points de sauvegarde afin que les validations internes restent dans
une transaction annulée après chaque test. Les séquences PostgreSQL peuvent
continuer à avancer.

Voir la [feuille de route](docs/ROADMAP.md) et le [journal](docs/journal/PROGRESS.md).

## Interface web

Depuis la racine avec Node.js 24 et pnpm, installer les dépendances puis
démarrer Vite. L’API doit être accessible pour utiliser les formulaires.

```bash
pnpm install --frozen-lockfile
cd apps/web
pnpm dev
```

Ouvrir http://localhost:5173. Le client cible par défaut
`http://localhost:8000/api/v1`. Pour changer de serveur, définir
`VITE_API_URL` avec le préfixe `/api/v1`. Cette valeur est publique.

### Parcours et responsabilités

- `/` est publique. Les visiteurs peuvent rejoindre l’inscription ou la
  connexion. Les personnes connectées peuvent accéder à leur espace et
  démarrer une analyse. Le logo permet de revenir à l’accueil.

- `/register` et `/login` partagent `AuthForm`. La confirmation du mot de
  passe reste dans le formulaire. L’inscription redirige vers la connexion
  avec un indicateur de succès sans adresse e-mail.
- `AuthProvider` publie la session en mémoire uniquement après la connexion
  et la lecture réussie de `GET /auth/me`. Recharger la page ferme la session.
  Le navigateur peut retenir la langue et le thème.
- `session.ts` utilise `exp` pour programmer la sortie et vérifie l’heure au
  retour sur l’onglet. La signature et les droits restent contrôlés par l’API.
  Les requêtes privées doivent passer le jeton en troisième argument de
  `apiRequest`. Un 401 invalide uniquement la session qui a lancé la requête.
  Un échec de connexion ne déclenche pas ce mécanisme.
- `ProtectedRoute` gère la navigation. `DashboardLayout` conserve le menu et
  l’en-tête autour de la page active grâce à `Outlet`. Le profil en lecture
  seule affiche les données reçues à la connexion.
- `/dashboard`, `/assets`, `/profile` et `/analysis` nécessitent une session dans
  l’interface. L’API d’analyse reste publique. Seuls les cinq facteurs
  pondérés et le résumé lui sont transmis. Quitter la page efface le résultat
  affiché. Aucun historique n’est enregistré.

### Présentation et accessibilité

Les variables de `apps/web/src/index.css` regroupent couleurs, typographies,
espacements, rayons, ombres et durées. Les composants partagent les mêmes
états de focus et de chargement. `Notice` annonce les erreurs et confirmations.
La barre de résultat utilise uniquement le score retourné par l’API.

L’illustration de l’accueil est un SVG intégré. Les animations CSS sont
activées uniquement en l’absence de préférence de réduction des mouvements.
Le bouton de pause suspend les effets décoratifs dans l’onglet jusqu’à leur
reprise ou au rechargement. Il disparaît si le système réduit les mouvements.
Les cartes et les trois étapes restent visibles sans IntersectionObserver.
Chaque nouvelle réponse d’analyse recrée la barre de progression, même si
le score est identique. Le texte du résultat reste disponible immédiatement.
Ces effets ne retardent ni l’envoi des formulaires ni la navigation.

### Contrôles web

Depuis `apps/web`, les tests Node simulent le temps et les réponses HTTP
sans contacter PostgreSQL.

```bash
pnpm test
pnpm lint
pnpm exec tsc --noEmit -p tsconfig.app.json
pnpm build
```

## Documentation

Project documentation will be progressively added under:

docs/

including:

- Architecture documentation
- Database design
- API documentation
- Security decisions
- Development journal

## Disclaimer

CyberSafe is designed for defensive cybersecurity education, awareness, analysis, and protection.

Security testing and simulation features must only be used against systems, accounts, files, URLs, and environments for which the user has appropriate authorization.


## License

License information will be added before the first public release.


## Author

WILFREDSOH

Cybersecurity and Software Development Student


## Vision

CyberSafe aims to become a practical cybersecurity companion that helps users understand digital risks before those risks become real incidents.

### Protect Yourself Before It's Too Late.

---


