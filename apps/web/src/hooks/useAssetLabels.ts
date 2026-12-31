import type { Category, Importance } from '../api/assets'
import { usePreferences } from '../contexts/PreferencesContext'

export function useAssetLabels() {
  const { t } = usePreferences()
  const category: Record<Category, string> = {
    computer: t('Ordinateur', 'Computer'),
    smartphone: 'Smartphone',
    tablet: t('Tablette', 'Tablet'),
    network: t('Réseau', 'Network'),
    online_account: t('Compte en ligne', 'Online account'),
    iot_device: t('Objet connecté', 'IoT device'),
    website: t('Site web', 'Website'),
    server: t('Serveur', 'Server'),
    storage: t('Stockage', 'Storage'),
    other: t('Autre', 'Other'),
  }
  const importance: Record<Importance, string> = {
    low: t('Faible', 'Low'),
    medium: t('Moyenne', 'Medium'),
    high: t('Élevée', 'High'),
    critical: t('Critique', 'Critical'),
  }
  return { category, importance }
}
