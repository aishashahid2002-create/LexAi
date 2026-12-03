import { useEffect, useState } from 'react'
import { apiRequest } from './api.js'
import BrandLogo from './BrandLogo.jsx'
import FeatureIcon from './FeatureIcon.jsx'
import legalReviewHero from './assets/legal-review-hero.svg'
import { InfoPage, SiteFooter } from './InfoPages.jsx'
import Workspace from './Workspace.jsx'
import './App.css'

const publicNavigation = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'faq', label: 'FAQ' },
  { id: 'contact', label: 'Contact' },
]

function AuthForm({ mode, onSuccess, onSwitch }) {
  const isSignup = mode === 'signup'
  const [values, setValues] = useState({ fullName: '', email: '', phoneNumber: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    if (isSignup && values.password !== values.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsSubmitting(true)
    try {
      const result = await apiRequest(`/api/auth/${mode}`, {
        method: 'POST',
        body: isSignup
          ? { fullName: values.fullName, email: values.email, phoneNumber: values.phoneNumber, password: values.password }
          : { email: values.email, password: values.password },
      })
      onSuccess(result.user)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <span className="eyebrow">Secure LexAI account</span>
        <h1 id="auth-title">{isSignup ? 'Create your account' : 'Welcome back'}</h1>
        <p className="auth-intro">{isSignup ? 'Create an account to start reviewing your documents.' : 'Log in to continue to your legal workspace.'}</p>
        <form className="auth-form" onSubmit={submit}>
          {isSignup && <label>Full name
            <input type="text" name="fullName" autoComplete="name" required maxLength={120} value={values.fullName} onChange={updateField} />
          </label>}
          <label>Email address
            <input type="email" name="email" autoComplete="email" required maxLength={254} value={values.email} onChange={updateField} />
          </label>
          {isSignup && <label>Phone number
            <input type="tel" name="phoneNumber" autoComplete="tel" required pattern="\+?[0-9\s().-]{8,20}" title="Enter a valid phone number." value={values.phoneNumber} onChange={updateField} />
          </label>}
          <label>Password
            <input type="password" name="password" autoComplete={isSignup ? 'new-password' : 'current-password'} required minLength={8} maxLength={72} value={values.password} onChange={updateField} />
          </label>
          {isSignup && <label>Re-enter password
            <input type="password" name="confirmPassword" autoComplete="new-password" required minLength={8} maxLength={72} value={values.confirmPassword} onChange={updateField} />
          </label>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="primary-button auth-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}</button>
        </form>
        <p className="auth-switch">
          {isSignup ? 'Already have an account?' : 'New to LexAI?'}
          <button type="button" onClick={() => onSwitch(isSignup ? 'login' : 'signup')}>{isSignup ? 'Log in' : 'Create an account'}</button>
        </p>
      </section>
    </main>
  )
}

function LandingPage({ onNavigate }) {
  return (
    <main className="landing-page">
      <section className="landing-hero-layout">
        <div className="landing-hero">
          <span className="eyebrow">Understand. Analyze. Protect.</span>
          <h1>Legal documents, <span>made clearer.</span></h1>
          <p>Get a plain-language summary, identify key clauses and potential risks, and ask a professional when you need human guidance.</p>
          <div className="landing-actions"><button className="primary-button" type="button" onClick={() => onNavigate('signup')}>Get started</button></div>
          <p className="landing-disclaimer">AI reviews are preliminary and cannot verify authenticity or replace independent legal advice.</p>
        </div>
        <div className="landing-illustration">
          <img src={legalReviewHero} alt="Illustration of legal document review with key clauses and a protection shield" />
        </div>
      </section>
      <section className="landing-features">
        <article><FeatureIcon className="landing-feature-icon" name="upload" /><h2>Upload a document</h2><p>Submit a PDF, JPG/PNG, DOC/DOCX, TXT, XLS/XLSX, or PPT/PPTX up to 10 MB.</p></article>
        <article><FeatureIcon className="landing-feature-icon" name="review" /><h2>Understand the details</h2><p>Review summaries, key clauses, risk flags, and legal terms.</p></article>
        <article><FeatureIcon className="landing-feature-icon" name="chat" /><h2>Get human help</h2><p>Send follow-up questions to a legal professional.</p></article>
      </section>
    </main>
  )
}

function App() {
  const [user, setUser] = useState(null)
  const [page, setPage] = useState('home')
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [notice, setNotice] = useState('')
  const isAuthPage = page === 'login' || page === 'signup'

  function navigateToPage(nextPage) {
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [page])

  useEffect(() => {
    let active = true
    apiRequest('/api/auth/me')
      .then((result) => {
        if (active) setUser(result.user)
      })
      .catch((error) => {
        if (active && error.message !== 'Please log in to continue.' && error.message !== 'Your session has expired. Please log in again.') {
          setNotice('The authentication service is unavailable. Please try again later.')
        }
      })
      .finally(() => {
        if (active) setIsCheckingSession(false)
      })
    return () => { active = false }
  }, [])

  async function logout() {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' })
      setUser(null)
      setPage('home')
    } catch (error) {
      setNotice(error.message)
    }
  }

  function handleAuth(userData) {
    setUser(userData)
    setPage('home')
    setNotice('')
  }

  async function updateProfile(fullName) {
    const result = await apiRequest('/api/auth/profile', { method: 'PATCH', body: { fullName } })
    setUser(result.user)
    return result.user
  }

  if (isCheckingSession) return <div className="app-shell"><div className="app-loading">Loading your secure workspace…</div></div>

  return (
    <div className={`app-shell${!user && isAuthPage ? ' auth-shell' : ''}`}>
      {!user && <header className={`site-header guest-header${isAuthPage ? ' auth-route-header' : ''}`}>
        <button className="brand-button guest-logo-button" type="button" onClick={() => navigateToPage('home')} aria-label="LexAI home">
          <span className="guest-brand-lockup">
            <BrandLogo className="guest-logo" />
            <span className="brand-slogan">Legal clarity, within reach.</span>
          </span>
        </button>
        {!isAuthPage && <>
          <nav className="public-header-nav" aria-label="Main navigation">
            {publicNavigation.map((item) => <button className={page === item.id ? 'active' : ''} aria-current={page === item.id ? 'page' : undefined} type="button" key={item.id} onClick={() => navigateToPage(item.id)}>{item.label}</button>)}
          </nav>
          <nav className="guest-actions" aria-label="Account navigation">
            <button className="auth-nav-button" type="button" onClick={() => navigateToPage('login')}>Log in</button>
            <button className="auth-nav-button primary" type="button" onClick={() => navigateToPage('signup')}>Sign up</button>
          </nav>
        </>}
      </header>}
      {!user && notice && <div className="workspace-notice" role="alert">{notice}</div>}
      {!user && page === 'home' && <LandingPage onNavigate={navigateToPage} />}
      {!user && (page === 'login' || page === 'signup') && <AuthForm mode={page} onSuccess={handleAuth} onSwitch={setPage} />}
      {!user && ['about', 'how-it-works', 'faq', 'contact', 'privacy', 'terms'].includes(page) && <InfoPage page={page} onNavigate={setPage} canAskProfessional="signup" />}
      {!user && !isAuthPage && <SiteFooter onNavigate={navigateToPage} />}
      {user && <Workspace user={user} onLogout={logout} onProfileUpdated={updateProfile} />}
    </div>
  )
}

export default App
