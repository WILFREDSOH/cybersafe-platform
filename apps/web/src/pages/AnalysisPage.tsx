import { useState } from 'react'
import '../App.css'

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

const FACTOR_LABELS: Record<string, string> = {
  password_security: 'Sécurité des mots de passe',
  network_exposure: 'Exposition réseau',
  configuration: 'Configuration',
  software_security: 'Sécurité des logiciels',
  data_protection: 'Protection des données',
}

const RISK_LABELS: Record<RiskLevel, string> = {
  low: 'Faible',
  medium: 'Modéré',
  high: 'Élevé',
  critical: 'Critique',
}

function App() {
  const [factors, setFactors] = useState<RiskFactor[]>(DEFAULT_FACTORS)
  const [summary, setSummary] = useState(
    'Analyse de sécurité de mon environnement numérique.',
  )
  const [result, setResult] = useState<AnalysisResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updateFactorScore = (index: number, score: number) => {
    setFactors((current) =>
      current.map((factor, factorIndex) =>
        factorIndex === index ? { ...factor, score } : factor,
      ),
    )
  }

  const analyze = async () => {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch('http://localhost:8000/api/v1/analysis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          factors,
          summary,
        }),
      })

      if (!response.ok) {
        throw new Error(`Erreur API (${response.status})`)
      }

      const data: AnalysisResponse = await response.json()
      setResult(data)
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Impossible de contacter le serveur.',
      )
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setFactors(DEFAULT_FACTORS)
    setSummary('Analyse de sécurité de mon environnement numérique.')
    setResult(null)
    setError(null)
  }

  return (
    <div className="app">
      <header className="navbar">
        <div className="brand">
          <div className="brand-mark">C</div>
          <span>CyberSafe</span>
        </div>

        <span className="status">
          <span className="status-dot" />
          Protection numérique
        </span>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-content">
            <span className="eyebrow">CYBERSÉCURITÉ SIMPLIFIÉE</span>

            <h1>
              Comprenez votre
              <span> niveau de risque.</span>
            </h1>

            <p>
              Évaluez rapidement la sécurité de votre environnement numérique
              et identifiez les domaines qui nécessitent votre attention.
            </p>
          </div>
        </section>

        <section className="analysis-layout">
          <div className="analysis-card">
            <div className="card-header">
              <div>
                <span className="step">ÉTAPE 1</span>
                <h2>Évaluez votre sécurité</h2>
              </div>

              <button className="reset-button" onClick={reset} type="button">
                Réinitialiser
              </button>
            </div>

            <div className="factors">
              {factors.map((factor, index) => (
                <div className="factor" key={factor.name}>
                  <div className="factor-heading">
                    <label htmlFor={factor.name}>
                      {FACTOR_LABELS[factor.name] ?? factor.name}
                    </label>

                    <strong>{factor.score}/100</strong>
                  </div>

                  <input
                    id={factor.name}
                    type="range"
                    min="0"
                    max="100"
                    value={factor.score}
                    onChange={(event) =>
                      updateFactorScore(index, Number(event.target.value))
                    }
                  />

                  <div className="range-labels">
                    <span>Faible</span>
                    <span>Élevé</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="summary-field">
              <label htmlFor="summary">Résumé de l'analyse</label>

              <textarea
                id="summary"
                value={summary}
                onChange={(event) => setSummary(event.target.value)}
                rows={4}
                placeholder="Décrivez brièvement l'environnement analysé..."
              />
            </div>

            <button
              className="analyze-button"
              type="button"
              onClick={analyze}
              disabled={loading}
            >
              {loading ? 'Analyse en cours...' : 'Lancer l’analyse'}
              {!loading && <span>→</span>}
            </button>

            {error && (
              <div className="error-message" role="alert">
                <strong>Impossible de réaliser l’analyse.</strong>
                <span>{error}</span>
                <small>
                  Vérifiez que l’API CyberSafe est bien démarrée sur le port
                  8000.
                </small>
              </div>
            )}
          </div>

          <aside className="result-card">
            <span className="step">ÉTAPE 2</span>
            <h2>Votre résultat</h2>

            {!result && !loading && (
              <div className="empty-result">
                <div className="shield">✓</div>
                <h3>Prêt pour l’analyse</h3>
                <p>
                  Ajustez les facteurs de sécurité puis lancez votre première
                  analyse.
                </p>
              </div>
            )}

            {loading && (
              <div className="empty-result">
                <div className="spinner" />
                <h3>Analyse en cours</h3>
                <p>Le moteur CyberSafe calcule votre niveau de risque.</p>
              </div>
            )}

            {result && !loading && (
              <div className="result">
                <div className={`risk-badge ${result.risk_level}`}>
                  {RISK_LABELS[result.risk_level]}
                </div>

                <div className="score">
                  <strong>{result.score}</strong>
                  <span>/100</span>
                </div>

                <p className="result-summary">{result.summary}</p>

                <div className="result-message">
                  <strong>
                    Niveau de risque : {RISK_LABELS[result.risk_level]}
                  </strong>
                  <p>
                    Utilisez ce résultat comme point de départ pour identifier
                    les mesures de sécurité à renforcer.
                  </p>
                </div>
              </div>
            )}
          </aside>
        </section>
      </main>

      <footer>
        <span>CyberSafe</span>
        <span>Protect Yourself Before It's Too Late.</span>
      </footer>
    </div>
  )
}

export default App