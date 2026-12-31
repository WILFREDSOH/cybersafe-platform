import { usePreferences } from '../contexts/PreferencesContext'
import { useAuth } from '../hooks/useAuth'

export default function ProfilePage() {
  const { user } = useAuth()
  const { t } = usePreferences()
  return (
    <>
      <span className="kicker">{t('Espace personnel', 'Workspace')}</span>
      <h1>{t('Mon profil', 'My profile')}</h1>
      <section className="panel">
        <h2>{t('Informations personnelles', 'Personal information')}</h2>
        <p>{t('Lecture seule', 'Read only')}</p>
        <dl>
          <dt>{t('Prénom', 'First name')}</dt>
          <dd>{user?.first_name}</dd>
          <dt>{t('Nom', 'Last name')}</dt>
          <dd>{user?.last_name}</dd>
          <dt>{t('Adresse e-mail', 'Email address')}</dt>
          <dd>{user?.email}</dd>
        </dl>
      </section>
    </>
  )
}
