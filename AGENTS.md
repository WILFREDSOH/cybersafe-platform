# cybersafe -  Charte de développement 

## 1. Vision du projet

CyberSafe s’adresse aux particuliers et aux étudiants, puis aux familles, aux PME et aux associations.

Le projet vise à fournir des outils accessibles de protection, d'analyse des risques et de sensibilisation à la cybersécurité.

Le développement doit privilégier la sécurité, la simplicité, la maintenabilité et la qualité du produit.

## 2. Objectifs des versions

### Version 1

La V1 vise un espace individuel complet, accessible publiquement sur
Internet. Les données personnelles restent protégées par les contrôles
d’accès du serveur. Le budget initial d’hébergement est de 0 € par mois.
Vérifier les limites des offres gratuites et les conditions de sauvegarde
avant toute mise en ligne.

Conserver le monolithe modulaire. Préserver la possibilité d’ajouter des
espaces partagés pour les familles, PME et associations sans implémenter
leurs rôles, groupes ou permissions en V1. Réserver toute IA à la V2.

Le périmètre comprend :

- La gestion des utilisateurs.
- L'authentification sécurisée.
- La gestion des actifs.
- L'analyse des risques.
- Le calcul des scores de sécurité.
- Les recommandations de sécurité.
- Le tableau de bord.
- L'historique des analyses.
- Les outils de sensibilisation.
- Les notifications essentielles.
- L'administration.
- Le déploiement et la surveillance de la plateforme.

### Version 2

La version 2 intégrera un agent intelligent de cybersécurité.

Les fonctionnalités de cet agent seront définies après la
stabilisation de la version 1.

L'agent devra respecter les autorisations des utilisateurs,
la confidentialité des données et les limites de ses actions.

Aucune fonctionnalité liée à cet agent ne doit retarder la V1.

## 3. Méthode de développement

- Avancer progressivement, une fonctionnalité à la fois.
- Examiner les fichiers existants avant de les modifier.
- Respecter l'architecture et les conventions du projet.
- Éviter les modifications inutiles.
- Fournir les chemins exacts des fichiers concernés.
- Fournir les commandes nécessaires à chaque étape.
- Fournir les fichiers complets lorsque cela facilite l'intégration.
- Expliquer les décisions techniques importantes.
- Vérifier les résultats avant de poursuivre.
- Corriger les erreurs avant de passer à une autre fonctionnalité.
- Ne jamais inventer un résultat de test ou une fonctionnalité.
- Ne jamais déclarer une fonctionnalité terminée sans validation.
- Ne pas introduire de complexité sans justification.
- Obtenir une validation avant les changements majeurs.

## 4. Qualité et style du code

Le code doit être naturel, professionnel, lisible et maintenable.

- Utiliser des noms explicites et cohérents.
- Respecter les conventions des langages utilisés.
- Privilégier les solutions simples et robustes.
- Éviter les abstractions prématurées.
- Éviter la duplication inutile.
- Utiliser le typage lorsque cela est pertinent.
- Respecter la séparation des responsabilités.
- Limiter les commentaires aux informations réellement utiles.
- Éviter les commentaires qui répètent le fonctionnement du code.
- Éviter les commentaires génériques et artificiellement verbeux.
- Ne pas ajouter de signatures ou de mentions automatiques
  d'assistants de développement dans le code ou les interfaces.
- Ne pas ajouter d'emojis inutiles dans le code source.
- Ne pas produire de fausses informations sur l'origine du code.
- Respecter les licences et les obligations de déclaration applicables.

Respecter strictement le style existant. Garder uniquement les commentaires
et docstrings techniquement utiles. Ne pas ajouter de mentions promotionnelles
ou de mentions de génération par Codex, ChatGPT ou OpenAI.
À chaque intervention, expliquer en français les changements, leur utilité,
les choix techniques, les vérifications et les limites pour faciliter
l’apprentissage et la présentation du projet.

Le développeur principal doit être capable de comprendre,
d'expliquer et de maintenir chaque fonctionnalité.

## 5. Conventions linguistiques

- Les noms des variables, fonctions et classes sont en anglais.
- Les noms techniques des fichiers sont en anglais.
- Les messages destinés aux utilisateurs doivent être cohérents.
- Les explications de développement sont en français.
- Les messages de commit sont en français.
- La documentation doit rester claire et concise.
- Les conventions existantes doivent être respectées.

## 6. Architecture

Le projet repose sur une organisation monorepo.

Les responsabilités doivent être séparées entre :

- Les interfaces utilisateur.
- Les routes HTTP.
- Les schémas de validation.
- Les services applicatifs.
- La logique métier.
- Les mécanismes de sécurité.
- La persistance des données.
- La configuration.
- Les tests.

L'architecture existante doit être conservée tant qu'elle
répond correctement aux besoins du projet.

Les changements d'architecture doivent être justifiés.

## 7. Technologies

La stack principale comprend :

- Python.
- FastAPI.
- Pydantic.
- SQLAlchemy.
- Alembic.
- PostgreSQL.
- React.
- TypeScript.
- Vite.
- Docker.
- Docker Compose.
- Pytest.
- Ruff.
- Git.
- GitHub.

L'ajout d'une dépendance doit répondre à un besoin réel.

Les mises à jour majeures doivent être évaluées avant installation.

## 8. Sécurité

La sécurité doit être intégrée dès la conception.

- Ne jamais stocker de mots de passe en clair.
- Utiliser Argon2id pour le hachage des mots de passe.
- Vérifier la signature et l'expiration des jetons JWT.
- Vérifier les autorisations côté serveur.
- Valider les données provenant des utilisateurs.
- Protéger les routes privées.
- Ne jamais exposer les mots de passe ou leurs empreintes.
- Ne jamais enregistrer les jetons ou secrets dans les journaux.
- Ne jamais publier de secrets dans le dépôt Git.
- Utiliser des variables d'environnement pour les secrets.
- Utiliser des valeurs fictives dans les exemples de configuration.
- Limiter les privilèges des services.
- Utiliser HTTPS en production.
- Protéger les données personnelles.
- Contrôler les dépendances.
- Respecter les bonnes pratiques OWASP.
- Limiter les opérations de sécurité aux environnements autorisés.
- Ne jamais effectuer de tests offensifs sans autorisation.

Les valeurs de développement ne doivent pas être utilisées
comme secrets de production.

## 9. Base de données

- Utiliser PostgreSQL comme base de données principale.
- Utiliser SQLAlchemy pour la persistance.
- Utiliser Alembic pour les migrations.
- Versionner les modifications du schéma.
- Préserver l'intégrité des données.
- Éviter les modifications manuelles non documentées.
- Séparer les environnements de développement, de test
  et de production.
- Ne jamais supprimer des données sans validation préalable.
- Prévoir les sauvegardes nécessaires.

## 10. API

- Versionner les routes avec le préfixe /api/v1.
- Utiliser les méthodes HTTP appropriées.
- Utiliser les codes de statut HTTP appropriés.
- Valider les requêtes et les réponses.
- Retourner des erreurs cohérentes.
- Ne pas exposer les détails internes sensibles.
- Documenter les endpoints.
- Tester les cas de réussite et d'échec.
- Vérifier systématiquement les contrôles d'accès.

## 11. Frontend

- Livrer chaque parcours en français par défaut et en anglais, avec les thèmes clair et sombre.
- Réutiliser les variables CSS communes. Privilégier CSS et les API natives pour les animations.
- Respecter la réduction des mouvements et préserver le clavier, les contrastes et les performances mobiles.
- Présenter uniquement des fonctionnalités disponibles et des données réelles. Identifier clairement les rubriques futures.

- Utiliser des composants réutilisables lorsque cela est pertinent.
- Respecter les conventions TypeScript.
- Éviter les données fictives dans les fonctionnalités finalisées.
- Prévoir les états de chargement et d'erreur.
- Assurer la cohérence visuelle.
- Concevoir une interface responsive et accessible.
- Ne jamais placer de secrets dans le code frontend.
- Ne pas considérer les contrôles frontend comme une
  protection suffisante.

## 12. Tests et validation

Chaque fonctionnalité doit être vérifiée avant sa livraison.

Les tests doivent couvrir :

- Les cas nominaux.
- Les entrées invalides.
- Les erreurs métier.
- Les contrôles d'accès.
- Les cas limites.
- Les régressions importantes.

Avant Pytest, vérifier la connexion effective à l’instance de test dédiée
sur 127.0.0.1:5433 et l’identité de la base et du rôle cybersafe_test.
Ne jamais afficher les secrets ni écraser un fichier .env existant.

Pour le backend, exécuter notamment :

    pytest -q
    ruff check src tests
    ruff format --check src tests

Pour le frontend, utiliser les scripts définis dans package.json.

Ne jamais masquer un test en échec pour valider une fonctionnalité.

## 13. Git et GitHub

Les commits doivent être cohérents, ciblés et rédigés en français.

Préfixes recommandés :

- feat: nouvelle fonctionnalité.
- fix: correction.
- refactor: restructuration du code.
- test: ajout ou modification de tests.
- docs: documentation.
- chore: maintenance.
- security: amélioration de sécurité.
- perf: optimisation.
- ci: intégration continue.

Le responsable du projet effectue les validations manuelles, les commits et les publications GitHub. Toutes les opérations de versionnement lui sont réservées.
Ne jamais exécuter `git add`, `git commit` ou `git push`, ni modifier
l’historique Git. Ne créer aucune branche sans autorisation explicite.
Limiter les vérifications à la lecture de l’état du dépôt et des différences.

À la fin de chaque tâche, proposer les commandes Git ciblées et un message
de commit en français sans les exécuter. Distinguer la validation technique
de la livraison effectuée par le développeur.

## 14. Documentation

La documentation doit refléter l'état réel du projet.

Elle doit couvrir :

- L'installation.
- La configuration.
- L'architecture.
- La base de données.
- Les endpoints de l'API.
- Les mécanismes de sécurité.
- Les tests.
- Le déploiement.
- La roadmap.
- Le journal de développement.

Toute décision technique importante doit être documentée.

## 15. Organisation des sprints

Le projet est organisé autour de huit sprints :

1. Identity.
2. Asset Management.
3. Analysis.
4. Decision Engine.
5. Learning.
6. Notification.
7. Administration.
8. Monitoring.

La priorité des tâches peut être adaptée aux besoins de la V1.

Un sprint ne doit être considéré comme terminé que lorsque
ses critères de validation sont satisfaits.

## 16. Critères de fin d'une fonctionnalité

Une fonctionnalité est considérée comme terminée lorsque :

- Son comportement correspond aux exigences.
- Son implémentation est fonctionnelle.
- Les tests nécessaires sont présents et réussissent.
- Les contrôles de sécurité sont vérifiés.
- La qualité du code est validée.
- La documentation est actualisée si nécessaire.
- Les modifications sont validées.
- Le commit est effectué.
- Le dépôt distant est actualisé.

## 17. Continuité du développement

Avant chaque reprise du projet :

1. Vérifier l'état du dépôt Git.
2. Consulter la roadmap.
3. Consulter le journal de développement.
4. Identifier les modifications en cours.
5. Vérifier les services nécessaires.
6. Identifier la prochaine tâche prioritaire.
7. Reprendre sans dupliquer le travail existant.

La progression doit être fondée sur des résultats vérifiés.

## 18. Principe directeur

Construire, comprendre, tester, sécuriser, documenter,
valider et livrer.

La livraison d'une version fonctionnelle reste prioritaire
sur l'ajout prématuré de fonctionnalités avancées.