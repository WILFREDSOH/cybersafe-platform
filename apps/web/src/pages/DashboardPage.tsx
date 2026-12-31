
import { useNavigate } from 'react-router-dom'

import { useAuth } from '../hooks/useAuth'

import '../styles/auth.css'

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <main className="auth-page">
      <header className="auth-brand">
        Cyber<span>Safe</span>
      </header>

      <section className="auth-card">
        <div className="auth-heading">
          <h1>Bienvenue, {user?.first_name}</h1>
          <p>Vous êtes connecté à votre espace CyberSafe.</p>
        </div>

        <div className="auth-form">
          <div>
            <strong>Nom complet</strong>
            <p>
              {user?.first_name} {user?.last_name}
            </p>
          </div>

          <div>
            <strong>Adresse e-mail</strong>
            <p>{user?.email}</p>
          </div>

          <button
            type="button"
            className="auth-submit"
            onClick={handleLogout}
          >
            Se déconnecter
          </button>
        </div>
      </section>
    </main>
  )
}
