import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  categories,
  importanceLevels,
  saveAsset,
  changeArchive,
  type Asset,
  type Category,
  type Importance,
} from '../api/assets'
import { ApiError } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { useAssetLabels } from '../hooks/useAssetLabels'
import { usePreferences } from '../contexts/PreferencesContext'
import Notice from './Notice'
import AssetIcon from './AssetIcon'

export type AssetAction = 'create' | 'edit' | 'archive' | 'restore'
interface Props {
  asset: Asset | null
  onClose: () => void
  onSaved: (action: AssetAction) => void
}

export default function AssetDialog({ asset, onClose, onSaved }: Props) {
  const { token } = useAuth()
  const { t, language } = usePreferences()
  const labels = useAssetLabels()
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [mode, setMode] = useState<AssetAction | 'details'>(
    asset ? 'details' : 'create',
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<number | null>(null)
  const [category, setCategory] = useState<Category>(
    asset?.category ?? 'computer',
  )
  const [importance, setImportance] = useState<Importance>(
    asset?.importance ?? 'medium',
  )
  const editing = mode === 'create' || mode === 'edit'
  const titles = {
    create: t('Ajouter un actif', 'Add asset'),
    edit: t('Modifier un actif', 'Edit asset'),
    details: asset?.name,
    archive: t('Archiver cet actif ?', 'Archive this asset?'),
    restore: t('Restaurer cet actif ?', 'Restore this asset?'),
  }

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])
  useEffect(() => {
    heading.current?.focus()
  }, [mode])

  function closeDialog() {
    dialog.current?.close()
    onClose()
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !token || mode === 'details') return
    const form = new FormData(event.currentTarget)
    const field = (name: string) => String(form.get(name) ?? '').trim()
    setBusy(true)
    setError(null)
    try {
      if (mode === 'create' || mode === 'edit') {
        await saveAsset(
          token,
          {
            name: field('name'),
            category,
            importance,
            operating_system: field('operating_system') || null,
            description: field('description') || null,
          },
          asset?.id,
        )
      } else if (asset) {
        await changeArchive(token, asset.id, mode)
      }
      dialog.current?.close()
      onSaved(mode)
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.status : 500)
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={dialog}
      className="panel asset-dialog"
      aria-labelledby="asset-title"
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) closeDialog()
      }}
    >
      <div className="bar">
        <AssetIcon category={category} />
        <button type="button" disabled={busy} onClick={closeDialog}>
          {t('Fermer', 'Close')}
        </button>
      </div>
      <h2 ref={heading} tabIndex={-1} id="asset-title">
        {titles[mode]}
      </h2>
      {mode === 'details' && asset ? (
        <>
          <dl>
            <dt>{t('Catégorie', 'Category')}</dt>
            <dd>{labels.category[asset.category]}</dd>
            <dt>Importance</dt>
            <dd>{labels.importance[asset.importance]}</dd>
            <dt>{t('Évaluation', 'Assessment')}</dt>
            <dd>{t('Non évalué', 'Not assessed')}</dd>
            <dt>{t('Système d’exploitation', 'Operating system')}</dt>
            <dd>{asset.operating_system || '—'}</dd>
            <dt>Description</dt>
            <dd>{asset.description || '—'}</dd>
            <dt>{t('Création', 'Created')}</dt>
            <dd>{new Date(asset.created_at).toLocaleString(language)}</dd>
            <dt>{t('Dernière modification', 'Last updated')}</dt>
            <dd>{new Date(asset.updated_at).toLocaleString(language)}</dd>
            {asset.archived_at && (
              <>
                <dt>{t('Archivage', 'Archived')}</dt>
                <dd>{new Date(asset.archived_at).toLocaleString(language)}</dd>
              </>
            )}
          </dl>
          <div className="bar">
            {asset.archived_at ? (
              <button className="primary" onClick={() => setMode('restore')}>
                {t('Restaurer', 'Restore')}
              </button>
            ) : (
              <>
                <button onClick={() => setMode('archive')}>
                  {t('Archiver', 'Archive')}
                </button>
                <button className="primary" onClick={() => setMode('edit')}>
                  {t('Modifier', 'Edit')}
                </button>
              </>
            )}
          </div>
        </>
      ) : (
        <form onSubmit={submit} method="post">
          <fieldset disabled={busy}>
            {editing ? (
              <>
                <small>
                  {t(
                    'Ne saisissez aucun mot de passe, jeton ou clé privée.',
                    'Never enter passwords, tokens or private keys.',
                  )}
                </small>
                <label>
                  {t('Nom', 'Name')}
                  <input
                    name="name"
                    required
                    maxLength={120}
                    pattern=".*\S.*"
                    defaultValue={asset?.name}
                  />
                </label>
                <label>
                  {t('Catégorie', 'Category')}
                  <select
                    value={category}
                    onChange={(event) =>
                      setCategory(event.target.value as Category)
                    }
                  >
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
                    value={importance}
                    onChange={(event) =>
                      setImportance(event.target.value as Importance)
                    }
                  >
                    {importanceLevels.map((value) => (
                      <option key={value} value={value}>
                        {labels.importance[value]}
                      </option>
                    ))}
                  </select>
                </label>
                <small>
                  {t(
                    'L’importance indique l’impact d’une perte, pas le niveau de risque.',
                    'Importance reflects the impact of a loss, not the risk level.',
                  )}
                </small>
                <label>
                  {t(
                    'Système d’exploitation (facultatif)',
                    'Operating system (optional)',
                  )}
                  <input
                    name="operating_system"
                    maxLength={100}
                    defaultValue={asset?.operating_system ?? ''}
                  />
                </label>
                <label>
                  {t('Description (facultative)', 'Description (optional)')}
                  <textarea
                    name="description"
                    rows={3}
                    maxLength={1000}
                    defaultValue={asset?.description ?? ''}
                  />
                </label>
              </>
            ) : (
              <p>
                <strong>{asset?.name}</strong> ·{' '}
                {mode === 'archive'
                  ? t(
                      'Cet actif quittera votre inventaire actif. Vous pourrez le restaurer depuis les archives.',
                      'This asset will leave your active inventory. You can restore it from the archive.',
                    )
                  : t(
                      'Cet actif réintégrera votre inventaire actif.',
                      'This asset will return to your active inventory.',
                    )}
              </p>
            )}
            {error && (
              <Notice tone="error">
                {error === 422
                  ? t(
                      'Vérifiez les champs et retirez toute information secrète.',
                      'Check the fields and remove any secrets.',
                    )
                  : error === 404 || error === 409
                    ? t(
                        'L’actif a changé. Fermez et actualisez la liste.',
                        'Asset changed. Close and refresh the list.',
                      )
                    : t(
                        'Enregistrement impossible. Réessayez.',
                        'Unable to save. Try again.',
                      )}
              </Notice>
            )}
            <div className="bar">
              <button type="button" onClick={closeDialog}>
                {t('Annuler', 'Cancel')}
              </button>
              <button type="submit" className="primary" aria-busy={busy}>
                {editing ? t('Enregistrer', 'Save') : t('Confirmer', 'Confirm')}
              </button>
            </div>
          </fieldset>
        </form>
      )}
    </dialog>
  )
}
