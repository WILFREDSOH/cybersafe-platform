import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Brand, Preferences } from '../components/Brand'
import ProtectionGraphic from '../components/ProtectionGraphic'
import { usePreferences } from '../contexts/PreferencesContext'
import { useAuth } from '../hooks/useAuth'
import '../styles/landing.css'

export default function LandingPage() {
  const { t } = usePreferences()
  const { isAuthenticated } = useAuth()
  const content = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!content.current || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.12 },
    )
    content.current
      .querySelectorAll('article, .steps li')
      .forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  const steps = [
    t('Créez un compte et connectez-vous.', 'Create an account and sign in.'),
    t(
      'Ouvrez Analyses, ajustez les cinq curseurs et vérifiez le résumé.',
      'Open Analyses, adjust the five sliders and review the summary.',
    ),
    t(
      'Lancez l’analyse pour lire votre score et votre niveau de risque.',
      'Run the analysis to see your score and risk level.',
    ),
  ]
  const features = [
    {
      title: t('Évaluez vos pratiques', 'Assess your habits'),
      text: t(
        'Ajustez cinq curseurs pour décrire vos mots de passe, votre réseau, votre configuration, vos logiciels et vos données.',
        'Use five sliders to describe your password habits, network exposure, configuration, software and data protection.',
      ),
      icon: 'M4 6h6m4 0h6M4 12h11m4 0h1M4 18h2m4 0h10M10 4v4m5 2v4m-5 2v4',
    },
    {
      title: t('Situez votre risque', 'Understand your risk'),
      text: t(
        'Obtenez un score sur 100 et un niveau de risque calculés à partir de vos réponses. Modifiez un facteur pour comparer les résultats.',
        'See a score out of 100 and a risk level based on your answers. Change a factor to compare results.',
      ),
      icon: 'M3 18a10 10 0 1 1 18 0M12 14l5-6M5 14h1m12 0h1M12 5v1',
    },
    {
      title: t('Retrouvez votre profil', 'View your profile'),
      text: t(
        'Consultez les informations de votre compte dans votre espace personnel. Déconnectez-vous depuis le menu à tout moment.',
        'View your account details in your personal workspace. Sign out from the menu at any time.',
      ),
      icon: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-7 8-7t8 7',
    },
  ]
  const login = t('Se connecter', 'Sign in')
  const workspace = t('Mon espace', 'My workspace')
  const discover = t('Fonctionnalités', 'Features')
  return (
    <div className="landing" id="home">
      <a className="skip" href="#content">
        {t('Aller au contenu', 'Skip to content')}
      </a>
      <header className="bar">
        <Brand />
        <Preferences />
        <nav aria-label={t('Navigation principale', 'Main navigation')}>
          <a href="#features">{discover}</a>
          <Link to={isAuthenticated ? '/dashboard' : '/login'}>
            {isAuthenticated ? workspace : login}
          </Link>
          {!isAuthenticated && (
            <Link className="primary" to="/register">
              {t('S’inscrire', 'Sign up')}
            </Link>
          )}
        </nav>
      </header>
      <main ref={content} id="content" tabIndex={-1}>
        <section className="hero">
          <div className="hero-copy">
            <span className="kicker">
              {t(
                'Sécurité numérique individuelle',
                'Personal digital security',
              )}
            </span>
            <h1>
              {t('Vos habitudes,', 'Your habits,')}{' '}
              <span>{t('vos risques.', 'your risks.')}</span>
            </h1>
            <p>
              {t(
                'Évaluez cinq aspects de votre sécurité numérique et découvrez quelles pratiques méritent votre attention.',
                'Assess five aspects of your digital security and see which habits deserve your attention.',
              )}
            </p>
            <div className="actions">
              <Link
                className="primary"
                to={isAuthenticated ? '/analysis' : '/register'}
              >
                {isAuthenticated
                  ? t('Nouvelle analyse', 'New analysis')
                  : t('Créer mon compte', 'Create account')}{' '}
                <span aria-hidden="true">→</span>
              </Link>
              <a href="#features">
                {t('Découvrir CyberSafe', 'Explore CyberSafe')} ↓
              </a>
            </div>
          </div>
          <ProtectionGraphic />
        </section>
        <section id="features" tabIndex={-1}>
          <span className="kicker">{discover}</span>
          <h2>{t('Dans votre espace personnel', 'Inside your workspace')}</h2>
          <div className="cards">
            {features.map(({ title, text, icon }) => (
              <article className="panel" key={icon}>
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d={icon} />
                </svg>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="steps">
          <h2>{t('Comment ça marche ?', 'How it works')}</h2>
          <ol>
            {steps.map((step, index) => (
              <li key={index}>
                <span aria-hidden="true">0{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
          <Link
            className="primary"
            to={isAuthenticated ? '/analysis' : '/register'}
          >
            {isAuthenticated
              ? t('Ouvrir les analyses', 'Open analyses')
              : t('Commencer', 'Get started')}{' '}
            →
          </Link>
        </section>
      </main>
      <footer className="bar">
        <Brand />
        <span>
          {t('Sécurité numérique', 'Digital security')} · ©{' '}
          {new Date().getFullYear()} CyberSafe
        </span>
        <a href="#home">{t('Haut de page', 'Back to top')} ↑</a>
      </footer>
    </div>
  )
}
