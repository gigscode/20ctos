'use client'

import { useRef, useState } from 'react'
import { ArrowRight, ArrowUp, ArrowUpRight, Check, CircleCheck, Copy, Download, ExternalLink, LockKeyhole } from 'lucide-react'
import CaseStudySection from './case-study-section'

const workbookItems = [
  'A list of proof that people already pay for your skill',
  'A clear picture of where you want to be in twelve months',
  'Five principles that fix the five ways skilled people stay stuck',
  'A one-page offer a stranger can understand',
  'A 14-day plan to your first paying person',
]

const howItWorksSteps = [
  {
    number: '01',
    title: 'Download it. It is 27 pages.',
    description: 'Open it on a laptop or print a copy so you have room to think and write.',
  },
  {
    number: '02',
    title: 'Do one part per sitting.',
    description: 'Give each part 60 to 90 minutes. Every exercise has an example underneath to guide you.',
  },
  {
    number: '03',
    title: 'Send your message to five people who already trust you.',
    description: 'Test your one-page offer in the real world instead of guessing in private.',
  },
]

const questions = [
  {
    question: 'Is it really free?',
    answer:
      'Yes. Enter your first name and email to unlock the instant download right on this page. I will only send you email updates if you tick the optional box on the form.',
  },
  {
    question: 'Do I need AI?',
    answer: 'No. The workbook shows where AI saves you time and where it should not be trusted.',
  },
  {
    question: 'Can I fill it on my phone?',
    answer: 'Some phone PDF viewers cannot type into fields. Print it, or open it on a laptop.',
  },
]

function isValidEmail(email: string) {
  const normalized = email.trim()
  return normalized.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)
}

function track(event: string) {
  window.dispatchEvent(new CustomEvent('campaign-event', { detail: { event } }))
}

export default function CampaignPage() {
  const [firstName, setFirstName] = useState('')
  const [email, setEmail] = useState('')
  const [emailUpdatesConsent, setEmailUpdatesConsent] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState('')
  const [alreadyRequested, setAlreadyRequested] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const firstNameInputRef = useRef<HTMLInputElement>(null)

  function focusForm() {
    setMenuOpen(false)
    const formElement = document.getElementById('workbook-form')
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    window.setTimeout(() => {
      firstNameInputRef.current?.focus()
    }, 200)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const trimmedName = firstName.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName) {
      setError('Please enter your first name.')
      return
    }
    if (!isValidEmail(trimmedEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    setSaving(true)

    try {
      const response = await fetch('/api/workbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: trimmedName,
          email: trimmedEmail,
          emailUpdatesConsent,
        }),
      })

      const result: unknown = await response.json().catch(() => null)
      if (!response.ok) {
        const message =
          typeof result === 'object' &&
          result !== null &&
          'error' in result &&
          typeof result.error === 'string'
            ? result.error
            : 'We could not unlock the workbook right now. Please try again.'
        throw new Error(message)
      }

      const returnedUrl =
        typeof result === 'object' &&
        result !== null &&
        'downloadUrl' in result &&
        typeof result.downloadUrl === 'string'
          ? result.downloadUrl
          : ''

      if (!returnedUrl) {
        throw new Error('The download link was not returned. Please try again.')
      }

      const wasExisting =
        typeof result === 'object' &&
        result !== null &&
        'alreadyRequested' in result &&
        result.alreadyRequested === true

      setAlreadyRequested(wasExisting)
      setDownloadUrl(returnedUrl)
      track('Workbook unlocked')
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'We could not unlock the workbook right now. Please try again.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function copyDownloadLink() {
    if (!downloadUrl) return
    const fullUrl = new URL(downloadUrl, window.location.origin).toString()
    try {
      await navigator.clipboard.writeText(fullUrl)
      setCopiedLink(true)
      window.setTimeout(() => setCopiedLink(false), 2500)
    } catch {
      setCopiedLink(false)
    }
  }

  return (
    <main>
      <header className="topbar">
        <a className="wordmark" href="#home" aria-label="Olajide Igbalaye, home">
          OI<span>.</span>
        </a>
        <button
          className={menuOpen ? 'menu-toggle is-open' : 'menu-toggle'}
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span className="menu-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="menu-toggle-label">{menuOpen ? 'CLOSE' : 'MENU'}</span>
        </button>
        <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'} aria-label="Main navigation">
          <a href="#problem" onClick={() => setMenuOpen(false)}>
            The problem
          </a>
          <a href="#inside" onClick={() => setMenuOpen(false)}>
            What you get
          </a>
          <a href="#example" onClick={() => setMenuOpen(false)}>
            Example
          </a>
          <a href="#about" onClick={() => setMenuOpen(false)}>
            About
          </a>
          <a href="#questions" onClick={() => setMenuOpen(false)}>
            Questions
          </a>
          <button className="nav-cta" type="button" onClick={focusForm}>
            Get the workbook <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </nav>
      </header>

      <section className="hero workbook-hero page-pad" id="home">
        <div className="workbook-hero-grid">
          <div className="workbook-hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" /> OLAJIDE IGBALAYE <span className="eyebrow-divider">/</span> FREE WORKBOOK
            </div>
            <h1>
              People already pay for your skill. <span>Now build the offer.</span>
            </h1>
            <p className="hero-intro">
              A free workbook for skilled people who want to turn what they know into a paid program. Fillable, with an
              example under every exercise.
            </p>
            <div className="availability">
              <span className="availability-mark">
                <CircleCheck size={16} aria-hidden="true" />
              </span>
              <span>
                <strong>27-page fillable PDF</strong>
                <small>With a real example under every exercise</small>
              </span>
            </div>
          </div>

          <div className="workbook-form-card" id="workbook-form">
            {downloadUrl ? (
              <div className="workbook-success" role="status" aria-live="polite">
                <div className="success-icon">
                  <Check size={20} aria-hidden="true" />
                </div>
                <span className="small-label">INSTANT DOWNLOAD READY</span>
                <h2>Your workbook is ready.</h2>
                <p>
                  {alreadyRequested
                    ? 'We already had your email on file. You can download your copy below.'
                    : 'Your details are saved. Download your copy below.'}
                </p>
                <div className="workbook-download-actions">
                  <a
                    className="button button-dark"
                    href={downloadUrl}
                    download="From-Trapped-Skill-to-Paid-Program-Workbook.pdf"
                    onClick={() => track('Workbook downloaded')}
                  >
                    <Download size={17} aria-hidden="true" /> Download the workbook (PDF)
                  </a>
                  <div className="workbook-secondary-links">
                    <a
                      className="text-link"
                      href={downloadUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open in new tab <ExternalLink size={14} aria-hidden="true" />
                    </a>
                    <button className="copy-link-button" type="button" onClick={copyDownloadLink}>
                      <Copy size={14} aria-hidden="true" /> {copiedLink ? 'Link copied' : 'Copy link for laptop'}
                    </button>
                  </div>
                </div>
                <p className="workbook-phone-tip">
                  On a phone? Some phone PDF viewers cannot type into fields. Copy the link to open on a laptop, or
                  print it.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="workbook-card-header">
                  <span className="small-label">FREE 27-PAGE WORKBOOK</span>
                  <h2>Get the workbook</h2>
                </div>

                <label className="workbook-field" htmlFor="workbook-first-name">
                  <span>First name</span>
                  <input
                    ref={firstNameInputRef}
                    id="workbook-first-name"
                    name="firstName"
                    type="text"
                    autoComplete="given-name"
                    maxLength={100}
                    required
                    placeholder="Your first name"
                    value={firstName}
                    onChange={(event) => {
                      setFirstName(event.target.value)
                      if (error) setError('')
                    }}
                  />
                </label>

                <label className="workbook-field" htmlFor="workbook-email">
                  <span>Your email</span>
                  <input
                    id="workbook-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      if (error) setError('')
                    }}
                  />
                </label>

                <label className="workbook-consent">
                  <input
                    type="checkbox"
                    checked={emailUpdatesConsent}
                    onChange={(event) => setEmailUpdatesConsent(event.target.checked)}
                  />
                  <span>Optional: send me occasional updates from Olajide.</span>
                </label>

                {error && (
                  <p className="workbook-error" role="alert">
                    {error}
                  </p>
                )}

                <button className="button button-dark workbook-submit" type="submit" disabled={saving}>
                  {saving ? 'Preparing workbook...' : 'Get the workbook'} <ArrowRight size={17} aria-hidden="true" />
                </button>

                <p className="workbook-under-button">Free. Print it, or fill it on a laptop.</p>
                <p className="workbook-privacy-footnote">
                  <LockKeyhole size={14} aria-hidden="true" /> Your details stay private. Instant download on the next
                  screen.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      <section className="problem section-pad" id="problem" aria-labelledby="problem-title">
        <div className="section-kicker">
          THE PROBLEM YOU MAY NOT SEE <span>01 / 06</span>
        </div>
        <div className="problem-grid">
          <h2 id="problem-title">
            That is proof. <em>It is not an offer.</em>
          </h2>
          <div className="problem-copy">
            <p>
              You are good at what you do. Maybe you have a job. Maybe you do side work. Someone has already paid you
              for your help.
            </p>
            <p className="problem-highlight">That is proof. It is not an offer.</p>
            <p>
              Without an offer, you only get paid when someone remembers you. And you only get paid for your time.
            </p>
          </div>
        </div>
      </section>

      <section className="inside section-pad" id="inside" aria-labelledby="inside-title">
        <div className="section-kicker">
          WHAT YOU GET <span>02 / 06</span>
        </div>
        <div className="inside-grid">
          <div className="inside-heading">
            <h2 id="inside-title">
              Five things you leave <em>with.</em>
            </h2>
            <p>Fillable pages with a real example under every exercise, so you are never staring at a blank box.</p>
          </div>
          <ol className="deliverables-list">
            {workbookItems.map((item, index) => (
              <li className="deliverable-row" key={item}>
                <span>0{index + 1}</span>
                <p>{item}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="how-it-works section-pad" id="how-it-works" aria-labelledby="how-title">
        <div className="section-kicker">
          HOW IT WORKS <span>03 / 06</span>
        </div>
        <div className="how-heading">
          <h2 id="how-title">
            Do it at your pace. <em>Finish with a real test.</em>
          </h2>
        </div>
        <div className="how-steps">
          {howItWorksSteps.map((step) => (
            <article className="how-step" key={step.number}>
              <span>{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <CaseStudySection />

      <section className="fit section-pad" id="who" aria-labelledby="fit-title">
        <div className="section-kicker">
          WHO THIS IS FOR <span>05 / 06</span>
        </div>
        <div className="fit-header">
          <h2 id="fit-title">Is this right for where you are?</h2>
        </div>
        <div className="fit-grid">
          <article className="fit-card fit-card-yes">
            <span className="small-label">FOR YOU IF</span>
            <p>
              Someone already pays you for what you know, and you want it to pay you more than your time.
            </p>
          </article>
          <article className="fit-card fit-card-no">
            <span className="small-label">NOT FOR YOU IF</span>
            <p>You want a shortcut, a get-rich plan, or you have no skill people pay for yet.</p>
          </article>
        </div>
      </section>

      <section className="about-workbook section-pad" id="about" aria-labelledby="about-title">
        <div className="section-kicker">
          ABOUT <span>06 / 06</span>
        </div>
        <div className="about-workbook-grid">
          <figure className="about-portrait">
            <img
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Cinematic%20Creator%20Portrait%20with%20Warm%20Rim%20Light-YD6jISnSpNz4i4WuHmEQ7h5hmChwLd.png"
              alt="Olajide Igbalaye smiling in a black shirt"
            />
            <figcaption>
              OLAJIDE IGBALAYE <span>·</span> DEVELOPER &amp; DESIGNER
            </figcaption>
          </figure>
          <div className="about-workbook-copy">
            <h2 id="about-title">
              I learned how offers work <em>the hard way.</em>
            </h2>
            <p>
              I am Olajide. I am a developer and designer. I have built over 100 products, and many of them never sold. I
              did not know how to find the person with the problem, or how to say it clearly. I learned that the hard
              way.
            </p>
            <p>Now I help skilled people build the page, the offer and the plan.</p>
            <div className="about-links">
              <a
                href="https://www.linkedin.com/in/olajide-igbalaye/"
                target="_blank"
                rel="noreferrer"
                className="under-link"
              >
                LinkedIn <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a href="https://jdev-live.vercel.app/" target="_blank" rel="noreferrer" className="under-link">
                See my work <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="faq section-pad" id="questions" aria-labelledby="faq-title">
        <div className="section-kicker">
          QUESTIONS <span>FAQ</span>
        </div>
        <div className="faq-grid">
          <h2 id="faq-title">Common questions</h2>
          <dl className="faq-list">
            {questions.map((item) => (
              <div className="faq-item" key={item.question}>
                <dt>{item.question}</dt>
                <dd>{item.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="closing page-pad">
        <div className="closing-mark">
          FREE 27-PAGE WORKBOOK <span>→</span>
        </div>
        <h2>
          Turn what you know into an offer <em>a stranger can understand.</em>
        </h2>
        <p>Fillable PDF, with an example under every exercise. Print it, or fill it on a laptop.</p>
        <button className="button button-light" type="button" onClick={focusForm}>
          Get the workbook <ArrowUp size={16} aria-hidden="true" />
        </button>
      </section>

      <footer className="footer">
        <a className="wordmark" href="#home" aria-label="Olajide Igbalaye, back to top">
          OI<span>.</span>
        </a>
        <div className="footer-name">
          <strong>Olajide Igbalaye</strong>
          <span>Free workbook for skilled people</span>
        </div>
        <div className="footer-links">
          <a href="https://www.linkedin.com/in/olajide-igbalaye/" target="_blank" rel="noreferrer">
            LinkedIn <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          <a href="https://jdev-live.vercel.app/" target="_blank" rel="noreferrer">
            My work <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
        <span className="copyright">© {new Date().getFullYear()} OLAJIDE IGBALAYE</span>
      </footer>
    </main>
  )
}
