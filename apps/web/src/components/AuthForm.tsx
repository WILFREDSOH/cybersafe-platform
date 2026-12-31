import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { register } from '../api/auth'
import { ApiError } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { usePreferences } from '../contexts/PreferencesContext'
import Notice from './Notice'
import { Brand, Preferences } from './Brand'
import '../styles/auth.css'

function PasswordField({
  name,
  label,
  isNew,
}: {
  name: string
  label: string
  isNew: boolean
}) {
  const [visible, setVisible] = useState(false)
  const { t } = usePreferences()
  const action = visible ? t('Masquer', 'Hide') : t('Afficher', 'Show')
  return (
    <div>
      <label htmlFor={name}>{label}</label>
      <div className="password">
        <input
          id={name}
          name={name}
          type={visible ? 'text' : 'password'}
          required
          minLength={isNew ? 8 : 1}
          maxLength={128}
          autoComplete={isNew ? 'new-password' : 'current-password'}
        />
        <button
          type="button"
          aria-label={action + ' · ' + label}
          onClick={() => setVisible(!visible)}
        >
          {action}
        </button>
      </div>
    </div>
  )
}

export default function AuthForm({ signup }: { signup: boolean }) {
  const { isAuthenticated, expired, login } = useAuth()
  const { t } = usePreferences()
  const navigate = useNavigate()
  const location = useLocation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<
    number | 'mismatch' | 'name' | 'network' | null
  >(null)
  const request = useRef<AbortController | null>(null)
  useEffect(() => () => request.current?.abort(), [])

  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  const messages: Record<string, string> = {
    mismatch: t('Les mots de passe diffèrent.', 'Passwords do not match.'),
    name: t(
      'Indiquez votre prénom et votre nom.',
      'Enter your first and last names.',
    ),
    network: t(
      'Serveur inaccessible. Vérifiez votre connexion.',
      'Cannot reach the server. Check your connection.',
    ),
    401: t(
      'Adresse e-mail ou mot de passe incorrect.',
      'Incorrect email or password.',
    ),
    409: t(
      'Cette adresse e-mail est déjà utilisée.',
      'This email is already in use.',
    ),
    422: t(
      'Vérifiez votre adresse e-mail et les champs saisis.',
      'Check your email address and form fields.',
    ),
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (request.current) return
    const form = new FormData(event.currentTarget)
    const field = (name: string) => String(form.get(name) ?? '')
    const email = field('email').trim()
    const password = field('password')
    const first_name = field('first_name').trim()
    const last_name = field('last_name').trim()
    if (signup && (!first_name || !last_name)) return setError('name')
    if (signup && password !== field('confirmation'))
      return setError('mismatch')
    const controller = new AbortController()
    request.current = controller
    setBusy(true)
    setError(null)
    try {
      if (signup) {
        await register(
          { email, password, first_name, last_name },
          controller.signal,
        )
        if (!controller.signal.aborted)
          navigate('/login', { replace: true, state: { registered: true } })
      } else {
        await login({ email, password }, controller.signal)
      }
    } catch (reason) {
      if (!controller.signal.aborted) {
        setError(
          reason instanceof ApiError
            ? reason.status
            : reason instanceof TypeError
              ? 'network'
              : 500,
        )
      }
    } finally {
      request.current = null
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <header className="bar">
        <Brand />
        <Preferences />
      </header>
      <main className="auth-grid" tabIndex={-1}>
        <section className="intro">
          <span className="kicker">
            {t('Sécurité numérique', 'Digital security')}
          </span>
          <h1>
            {t('Votre sécurité,', 'Your security,')}{' '}
            <span>{t('à votre rythme.', 'at your pace.')}</span>
          </h1>
          <p>
            {t(
              'Évaluez vos pratiques et repérez les risques dans votre environnement numérique.',
              'Assess your habits and identify risks in your digital environment.',
            )}
          </p>
          <div className="orbit" aria-hidden="true">
            <img src="/favicon.svg" alt="" />
          </div>
        </section>
        <section className="panel auth-card">
          <h2>
            {signup
              ? t('Créer un compte', 'Create an account')
              : t('Connexion', 'Sign in')}
          </h2>
          <p>
            {signup
              ? t(
                  'Renseignez vos informations personnelles.',
                  'Enter your personal details.',
                )
              : t(
                  'Accédez à votre espace CyberSafe.',
                  'Access your CyberSafe workspace.',
                )}
          </p>
          {!signup &&
            !error &&
            !busy &&
            (location.state?.registered ? (
              <Notice tone="success">
                {t(
                  'Compte créé. Vous pouvez vous connecter.',
                  'Account created. You can now sign in.',
                )}
              </Notice>
            ) : (
              expired && (
                <Notice tone="info">
                  {t(
                    'Session expirée. Reconnectez-vous.',
                    'Session expired. Sign in again.',
                  )}
                </Notice>
              )
            ))}
          <form onSubmit={submit} method="post">
            <fieldset disabled={busy}>
              {signup && (
                <div className="names">
                  <label>
                    {t('Prénom', 'First name')}
                    <input
                      name="first_name"
                      autoComplete="given-name"
                      maxLength={100}
                      required
                    />
                  </label>
                  <label>
                    {t('Nom', 'Last name')}
                    <input
                      name="last_name"
                      autoComplete="family-name"
                      maxLength={100}
                      required
                    />
                  </label>
                </div>
              )}
              <label>
                {t('Adresse e-mail', 'Email address')}
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                />
              </label>
              <PasswordField
                name="password"
                label={t('Mot de passe', 'Password')}
                isNew={signup}
              />
              {signup && (
                <>
                  <small>
                    {t('8 à 128 caractères', '8 to 128 characters')}
                  </small>
                  <PasswordField
                    name="confirmation"
                    label={t('Confirmer le mot de passe', 'Confirm password')}
                    isNew
                  />
                </>
              )}
              {error && (
                <Notice tone="error">
                  {messages[error] ??
                    t(
                      'Service indisponible. Réessayez plus tard.',
                      'Service unavailable. Try again later.',
                    )}
                </Notice>
              )}
              <button type="submit" className="primary" aria-busy={busy}>
                {busy
                  ? t('Envoi en cours…', 'Submitting…')
                  : signup
                    ? t('Créer mon compte', 'Create account')
                    : t('Se connecter', 'Sign in')}{' '}
                {!busy && <span aria-hidden="true">→</span>}
              </button>
            </fieldset>
          </form>
          <div className="switch">
            {signup
              ? t('Déjà un compte ?', 'Already registered?')
              : t('Pas encore de compte ?', 'New here?')}{' '}
            <Link to={signup ? '/login' : '/register'}>
              {signup
                ? t('Se connecter', 'Sign in')
                : t('Créer un compte', 'Create an account')}
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}
