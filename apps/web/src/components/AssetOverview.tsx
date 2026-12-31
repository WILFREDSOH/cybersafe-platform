import { Link } from 'react-router-dom'
import { useAssets } from '../hooks/useAssets'
import { usePreferences } from '../contexts/PreferencesContext'
import AssetIcon from './AssetIcon'
import Notice from './Notice'

const recent = { page: 1, limit: 3 }

export default function AssetOverview() {
  const { t } = usePreferences()
  const { page, error, reload } = useAssets(recent)
  return (
    <section className="panel asset-preview">
      <div className="bar">
        <h2>
          {t('Actifs en service', 'Active assets')}
          {page && <span> · {page.total}</span>}
        </h2>
        <Link to="/assets">{t('Gérer mes actifs', 'Manage assets')} →</Link>
      </div>
      {error ? (
        <Notice tone="error">
          {t('Inventaire inaccessible.', 'Inventory unavailable.')}{' '}
          <button onClick={reload}>{t('Réessayer', 'Retry')}</button>
        </Notice>
      ) : !page ? (
        <p role="status">{t('Chargement…', 'Loading…')}</p>
      ) : !page.total ? (
        <p>
          {t(
            'Aucun actif en service. Ajoutez un appareil ou un compte pour commencer.',
            'No active assets. Add a device or account to get started.',
          )}
        </p>
      ) : (
        <>
          <p>{t('Derniers ajouts', 'Recently added')}</p>
          <ul>
            {page.items.map((item) => (
              <li key={item.id}>
                <AssetIcon category={item.category} />
                <span>
                  {item.name}
                  <small>{t('Non évalué', 'Not assessed')}</small>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
