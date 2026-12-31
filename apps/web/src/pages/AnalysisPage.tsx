import Notice from '../components/Notice'
import { useState } from 'react'
import { usePreferences } from '../contexts/PreferencesContext'
import { apiRequest, ApiError } from '../api/client'

type RiskLevel = 'low' | 'medium' | 'high' | 'critical'

interface RiskFactor {
  name: string
  score: number
  weight: number
}

interface AnalysisResponse {
  score: number
  risk_level: RiskLevel
  summary: string
}

const DEFAULT_FACTORS: RiskFactor[] = [
  {
    name: 'password_security',
    score: 50,
    weight: 0.2,
  },
  {
    name: 'network_exposure',
    score: 50,
    weight: 0.25,
  },
  {
    name: 'configuration',
    score: 50,
    weight: 0.2,
  },
  {
    name: 'software_security',
    score: 50,
    weight: 0.2,
  },
  {
    name: 'data_protection',
    score: 50,
    weight: 0.15,
  },
]

export default function AnalysisPage() {
  const { t } = usePreferences()
  const labels: Record<string, string> = {
    password_security: t('Sécurité des mots de passe', 'Password security'),
    network_exposure: t('Exposition réseau', 'Network exposure'),
    configuration: 'Configuration',
    software_security: t('Sécurité des logiciels', 'Software security'),
    data_protection: t('Protection des données', 'Data protection'),
  }
  const levels = {
    low: t('Faible', 'Low'),
    medium: t('Modéré', 'Medium'),
    high: t('Élevé', 'High'),
    critical: t('Critique', 'Critical'),
  }
  const defaultSummary = t(
    'Analyse de sécurité de mon environnement numérique.',
    'Security assessment of my digital environment.',
  )
  const [factors, setFactors] = useState(DEFAULT_FACTORS)
  const [summary, setSummary] = useState<string | null>(null)
  const [result, setResult] = useState<AnalysisResponse | null>(null)
  const [resultVersion, setResultVersion] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<number | null>(null)

  function reset() {
    setFactors(DEFAULT_FACTORS)
    setSummary(null)
    setResult(null)
    setError(null)
  }

  async function analyze() {
    if (loading) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      setResult(
        await apiRequest<AnalysisResponse>('/analysis', {
          method: 'POST',
          body: JSON.stringify({ factors, summary: summary ?? defaultSummary }),
        }),
      )
      setResultVersion((current) => current + 1)
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.status : 0)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <span className="kicker">{t('Analyses', 'Analyses')}</span>
      <h1>{t('Votre niveau de risque', 'Your risk level')}</h1>
      <div className="columns">
        <section className="panel">
          <fieldset disabled={loading}>
            <div className="bar">
              <h2>{t('Évaluez votre sécurité', 'Assess your security')}</h2>
              <button type="button" onClick={reset}>
                {t('Réinitialiser', 'Reset')}
              </button>
            </div>
            {factors.map((factor, index) => (
              <div key={factor.name}>
                <div className="bar">
                  <label htmlFor={factor.name}>{labels[factor.name]}</label>
                  <strong>{factor.score}/100</strong>
                </div>
                <input
                  id={factor.name}
                  type="range"
                  min="0"
                  max="100"
                  value={factor.score}
                  onChange={(event) => {
                    const score = Number(event.target.value)
                    setFactors((current) =>
                      current.map((item, i) =>
                        i === index ? { ...item, score } : item,
                      ),
                    )
                  }}
                />
                <div className="bar">
                  <small>{levels.low}</small>
                  <small>{levels.high}</small>
                </div>
              </div>
            ))}
            <label>
              {t('Résumé de l’analyse', 'Analysis summary')}
              <textarea
                rows={4}
                value={summary ?? defaultSummary}
                onChange={(event) => setSummary(event.target.value)}
                placeholder={t(
                  'Décrivez votre environnement…',
                  'Describe your environment…',
                )}
              />
            </label>
            <button
              type="button"
              className="primary"
              aria-busy={loading}
              onClick={analyze}
            >
              {loading
                ? t('Analyse en cours…', 'Analyzing…')
                : t('Lancer l’analyse', 'Run analysis')}
            </button>
            {error !== null && (
              <Notice tone="error">
                {error === 422
                  ? t('Vérifiez le résumé.', 'Check your summary.')
                  : t(
                      'Analyse impossible. Vérifiez la connexion au serveur.',
                      'Analysis failed. Check your server connection.',
                    )}{' '}
                {error || ''}
              </Notice>
            )}
          </fieldset>
        </section>
        <aside className="panel result" aria-live="polite">
          <h2>{t('Votre résultat', 'Your result')}</h2>
          {loading ? (
            <p>{t('Calcul du niveau de risque…', 'Calculating risk level…')}</p>
          ) : result ? (
            <>
              <Notice tone="success">
                {t('Analyse terminée.', 'Analysis complete.')}
              </Notice>
              <div className={'score ' + result.risk_level}>
                {result.score}
                <small>/100</small>
              </div>
              <div
                key={resultVersion}
                className="score-track"
                aria-hidden="true"
              >
                <span style={{ width: `${result.score}%` }} />
              </div>
              <strong>
                {t('Niveau de risque', 'Risk level')} ·{' '}
                {levels[result.risk_level]}
              </strong>
              <p>{result.summary}</p>
              <p>
                {t(
                  'Utilisez ce résultat pour identifier les mesures de sécurité à renforcer.',
                  'Use this result to identify security measures to improve.',
                )}
              </p>
            </>
          ) : (
            <p>
              {t(
                'Ajustez les facteurs et lancez une analyse pour afficher votre score.',
                'Adjust the factors and run an analysis to see your score.',
              )}
            </p>
          )}
        </aside>
      </div>
    </>
  )
}
