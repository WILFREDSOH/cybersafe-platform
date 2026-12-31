import AssetOverview from '../components/AssetOverview'
import { Link } from 'react-router-dom'
import { usePreferences } from '../contexts/PreferencesContext'
import { useAuth } from '../hooks/useAuth'

export default function DashboardPage() {
  const { user } = useAuth()
  const { t } = usePreferences()
  return (
    <>
      <span className="kicker">{t('Tableau de bord', 'Dashboard')}</span>
      <h1>
        {t('Bonjour', 'Hello')}, {user?.first_name}
      </h1>
      <section className="panel banner">
        <div>
          <h2>
            {t(
              'Évaluez votre sécurité numérique',
              'Assess your digital security',
            )}
          </h2>
          <p>
            {t(
              'Ajustez cinq facteurs pour obtenir votre score et votre niveau de risque.',
              'Adjust five factors to get your score and risk level.',
            )}
          </p>
          <Link className="primary" to="/analysis">
            {t('Nouvelle analyse', 'New analysis')} →
          </Link>
        </div>
        <div className="orbit" aria-hidden="true">
          <img src="/favicon.svg" alt="" />
        </div>
      </section>
      <AssetOverview />
      <div className="overview">
        <section className="panel">
          <h2>{t('Historique des analyses', 'Analysis history')}</h2>
          <p>
            {t(
              'Vos analyses ne sont pas enregistrées. Notez votre score avant de quitter la page pour pouvoir le comparer plus tard.',
              'Analyses are not saved. Note your score before leaving the page to compare it later.',
            )}
          </p>
        </section>
        <section className="panel">
          <h2>{t('Avant de commencer', 'Before you start')}</h2>
          <p>
            {t(
              'Évaluez vos pratiques sans saisir de mot de passe ni de donnée personnelle dans le résumé.',
              'Assess your habits without including passwords or personal details in the summary.',
            )}
          </p>
          <Link to="/analysis">
            {t('Voir les cinq facteurs', 'View the five factors')} →
          </Link>
        </section>
        <section className="panel">
          <h2>{t('Mon profil', 'My profile')}</h2>
          <p>{user?.email}</p>
          <Link to="/profile">
            {t('Consulter mon profil', 'View my profile')} →
          </Link>
        </section>
      </div>
    </>
  )
}
