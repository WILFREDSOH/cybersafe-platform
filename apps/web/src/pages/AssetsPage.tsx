import { useEffect, useRef, useState } from 'react'
import {
  categories,
  importanceLevels,
  getAsset,
  type Asset,
  type AssetFilters,
  type Category,
  type Importance,
} from '../api/assets'
import AssetDialog, { type AssetAction } from '../components/AssetDialog'
import Notice from '../components/Notice'
import AssetIcon from '../components/AssetIcon'
import { useAssetLabels } from '../hooks/useAssetLabels'
import { useAuth } from '../hooks/useAuth'
import { useAssets } from '../hooks/useAssets'
import { usePreferences } from '../contexts/PreferencesContext'

const initial: AssetFilters = { page: 1, limit: 12, archived: false }

export default function AssetsPage() {
  const { token } = useAuth()
  const { t } = usePreferences()
  const labels = useAssetLabels()
  const [filters, setFilters] = useState(initial)
  const { page, error, reload } = useAssets(filters)
  const [selected, setSelected] = useState<Asset | null>()
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const [success, setSuccess] = useState<AssetAction | null>(null)
  const [list, setList] = useState(false)
  const [search, setSearch] = useState('')
  const detailRequest = useRef<AbortController | null>(null)
  const add = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const messages = {
    create: t('Actif ajouté.', 'Asset added.'),
    edit: t('Actif mis à jour.', 'Asset updated.'),
    archive: t('Actif archivé.', 'Asset archived.'),
    restore: t('Actif restauré.', 'Asset restored.'),
  }
  useEffect(() => () => detailRequest.current?.abort(), [])

  function changeFilters(changes: Partial<AssetFilters>) {
    detailRequest.current?.abort()
    setLoading(false)
    setSuccess(null)
    setFailed(false)
    setFilters({ ...filters, page: 1, ...changes })
  }
  async function showDetails(id: number, button: HTMLButtonElement) {
    if (!token) return
    detailRequest.current?.abort()
    const request = new AbortController()
    detailRequest.current = request
    opener.current = button
    setLoading(true)
    setFailed(false)
    setSuccess(null)
    try {
      const data = await getAsset(token, id, request.signal)
      if (!request.signal.aborted) setSelected(data)
    } catch {
      if (!request.signal.aborted) setFailed(true)
    } finally {
      if (!request.signal.aborted) setLoading(false)
    }
  }

  function saved(action: AssetAction) {
    setSelected(undefined)
    setSuccess(action)
    if (action === 'create') {
      setSearch('')
      setFilters(initial)
    } else if (
      page?.items.length === 1 &&
      filters.page > 1 &&
      action !== 'edit'
    ) {
      setFilters({ ...filters, page: filters.page - 1 })
    }
    reload()
    add.current?.focus()
  }

  return (
    <>
      <span className="kicker">{t('Espace personnel', 'Workspace')}</span>
      <div className="bar asset-heading">
        <h1>{t('Mes actifs', 'My assets')}</h1>
        <button
          className="primary"
          ref={add}
          onClick={() => {
            detailRequest.current?.abort()
            setLoading(false)
            setFailed(false)
            setSuccess(null)
            opener.current = add.current
            setSelected(null)
          }}
        >
          + {t('Ajouter un actif', 'Add asset')}
        </button>
      </div>
      <p>
        {t(
          'Inventoriez vos appareils et vos services numériques.',
          'Keep track of your devices and digital services.',
        )}
      </p>
      <div className="bar asset-tools">
        <div className="tools">
          <button
            aria-pressed={!filters.archived}
            onClick={() => changeFilters({ archived: false })}
          >
            {t('Actifs', 'Active')}
          </button>
          <button
            aria-pressed={filters.archived}
            onClick={() => changeFilters({ archived: true })}
          >
            {t('Archives', 'Archived')}
          </button>
        </div>
        <div className="tools">
          <button aria-pressed={!list} onClick={() => setList(false)}>
            {t('Cartes', 'Cards')}
          </button>
          <button aria-pressed={list} onClick={() => setList(true)}>
            {t('Liste', 'List')}
          </button>
        </div>
      </div>
      <form
        className="asset-filters"
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          changeFilters({ search: search.trim() })
        }}
      >
        <label>
          {t('Nom de l’actif', 'Asset name')}
          <input
            type="search"
            maxLength={120}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label>
          {t('Catégorie', 'Category')}
          <select
            value={filters.category ?? ''}
            onChange={(event) =>
              changeFilters({ category: event.target.value as Category | '' })
            }
          >
            <option value="">{t('Toutes', 'All')}</option>
            {categories.map((value) => (
              <option key={value} value={value}>
                {labels.category[value]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Importance
          <select
            value={filters.importance ?? ''}
            onChange={(event) =>
              changeFilters({
                importance: event.target.value as Importance | '',
              })
            }
          >
            <option value="">{t('Toutes', 'All')}</option>
            {importanceLevels.map((value) => (
              <option key={value} value={value}>
                {labels.importance[value]}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">{t('Rechercher', 'Search')}</button>
        <button
          type="button"
          onClick={() => {
            setSearch('')
            changeFilters({ category: '', importance: '', search: '' })
          }}
        >
          {t('Réinitialiser', 'Reset')}
        </button>
      </form>
      {success && <Notice tone="success">{messages[success]}</Notice>}
      {loading && <Notice tone="info">{t('Ouverture…', 'Opening…')}</Notice>}
      {(error || failed) && (
        <Notice tone="error">
          {t('Chargement impossible.', 'Unable to load.')}{' '}
          <button
            onClick={() => {
              setFailed(false)
              reload()
            }}
          >
            {t('Actualiser', 'Refresh')}
          </button>
        </Notice>
      )}
      {!page && !error && (
        <Notice tone="info">
          {t('Chargement des actifs…', 'Loading assets…')}
        </Notice>
      )}
      {page && (
        <>
          <p role="status">
            {t('Résultats', 'Results')} · {page.total}
          </p>
          {!page.items.length ? (
            <section className="panel">
              <h2>
                {filters.category || filters.importance || filters.search
                  ? t(
                      'Aucun actif ne correspond à ces critères.',
                      'No assets match your filters.',
                    )
                  : filters.archived
                    ? t('Les archives sont vides.', 'The archive is empty.')
                    : t(
                        'Votre inventaire est vide.',
                        'Your inventory is empty.',
                      )}
              </h2>
              <p>
                {filters.category || filters.importance || filters.search
                  ? t(
                      'Modifiez la recherche ou réinitialisez les filtres.',
                      'Change your search or reset the filters.',
                    )
                  : filters.archived
                    ? t(
                        'Les actifs archivés pourront être restaurés ici.',
                        'Restore archived assets here.',
                      )
                    : t(
                        'Ajoutez votre premier appareil ou compte en ligne.',
                        'Add your first device or online account.',
                      )}
              </p>
            </section>
          ) : (
            <div className={list ? 'asset-grid rows' : 'asset-grid'}>
              {page.items.map((asset) => (
                <button
                  key={asset.id}
                  className="panel asset-card"
                  onClick={(event) =>
                    showDetails(asset.id, event.currentTarget)
                  }
                >
                  <AssetIcon category={asset.category} />
                  <span>
                    <strong>{asset.name}</strong>
                    <small>{labels.category[asset.category]}</small>
                  </span>
                  <span>
                    Importance · {labels.importance[asset.importance]}
                  </span>
                  <small>{t('Non évalué', 'Not assessed')}</small>
                  <span className="asset-link">
                    {t('Détails', 'Details')} →
                  </span>
                </button>
              ))}
            </div>
          )}
          {page.total > page.limit && (
            <nav className="bar asset-pages" aria-label="Pagination">
              <button
                disabled={page.page === 1}
                onClick={() => changeFilters({ page: page.page - 1 })}
              >
                {t('Précédent', 'Previous')}
              </button>
              <span>
                {page.page} / {Math.ceil(page.total / page.limit)}
              </span>
              <button
                disabled={page.page * page.limit >= page.total}
                onClick={() => changeFilters({ page: page.page + 1 })}
              >
                {t('Suivant', 'Next')}
              </button>
            </nav>
          )}
        </>
      )}
      {selected !== undefined && (
        <AssetDialog
          asset={selected}
          onSaved={saved}
          onClose={() => {
            setSelected(undefined)
            opener.current?.focus()
          }}
        />
      )}
    </>
  )
}
