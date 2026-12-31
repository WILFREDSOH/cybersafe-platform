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


