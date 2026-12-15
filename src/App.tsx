import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { fallbackProjects, skills } from './data'
import type { Project } from './types'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

const navItems = [
  ['about', 'ABOUT'],
  ['capabilities', 'CAPABILITIES'],
  ['projects', 'WORK'],
  ['skills', 'SKILLS'],
  ['journey', 'JOURNEY'],
  ['connect', 'CONNECT'],
  ['resume', 'RESUME'],
] as const

function Arrow() {
  return <span aria-hidden="true" className="arrow-mark">↗</span>
}

function ProjectGraphic({ project }: { project: Project }) {
  const snippets: Record<string, string[]> = {
    'brandguard-ai': ['review campaign.pdf', 'claim: detected ≠ approved', 'status: needs correction'],
    'manthan-2026': ['POST /registration', 'pass: QR-coded', 'admin: fest management'],
    'file-encryption-tool': ['open(source, read)', 'transform file data', 'write(output)'],
  }

  return (
    <div className="project-graphic" aria-hidden="true">
      <div className="graphic-badge">{project.graphic_label}</div>
      <div className="code-visual">
        {(snippets[project.slug] || []).map((line, index) => (
          <span className="code-line" key={line}>
            <span className={index === 0 ? 'c-key' : index === 1 ? 'c-accent' : 'c-dim'}>{line}</span>
          </span>
        ))}
      </div>
      <div className="graphic-orbit" />
    </div>
  )
}

function ProjectCard({ project, index, onOpen }: { project: Project; index: number; onOpen: (project: Project) => void }) {
  return (
    <article className="project-card" data-project={project.slug}>
      <div className="project-meta-top">
        <span className="project-category">{project.category}</span>
        <span className="project-date">{project.date_label}</span>
      </div>
      <div className="project-card-inner">
        <div className="project-info">
          <p className="project-index">0{index + 1} <span> / FEATURED PROJECT</span></p>
          <h3 className="project-title">{project.title}</h3>
          <p className="project-tagline">{project.tagline}</p>
          <p className="project-description">{project.description}</p>
          <div className="project-tech-stack">
            {project.technologies.map((technology) => <span className="tech-pill" key={technology}>{technology}</span>)}
          </div>
          <div className="project-action-row">
            <button className="project-btn project-btn-primary" onClick={() => onOpen(project)}>
              <span>CASE STUDY</span><Arrow />
            </button>
            {project.live_url && <a className="project-btn project-btn-secondary" href={project.live_url} target="_blank" rel="noreferrer">LIVE PROJECT <Arrow /></a>}
            {project.repo_url && <a className="project-btn project-btn-secondary" href={project.repo_url} target="_blank" rel="noreferrer">GITHUB REPO <Arrow /></a>}
          </div>
        </div>
        <ProjectGraphic project={project} />
      </div>
    </article>
  )
}

function App() {
  const [projects, setProjects] = useState<Project[]>(fallbackProjects)
  const [apiOnline, setApiOnline] = useState(false)
  const [activeProject, setActiveProject] = useState<Project | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [connectOpen, setConnectOpen] = useState(false)
  const [formState, setFormState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [formMessage, setFormMessage] = useState('')

  const orderedProjects = useMemo(() => [...projects].sort((a, b) => fallbackProjects.findIndex((item) => item.slug === a.slug) - fallbackProjects.findIndex((item) => item.slug === b.slug)), [projects])

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${API_BASE}/projects`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Could not load projects')
        return response.json() as Promise<Project[]>
      })
      .then((data) => {
        if (data.length) setProjects(data)
        setApiOnline(true)
      })
      .catch(() => setApiOnline(false))
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const navbar = document.getElementById('navbar')
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight
        const progress = scrollable > 0 ? window.scrollY / scrollable : 0
        const progressBar = document.getElementById('scrollProgress')
        if (progressBar) progressBar.style.transform = `scaleX(${Math.min(Math.max(progress, 0), 1)})`
        navbar?.classList.toggle('scrolled', window.scrollY > 40)
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  useEffect(() => {
    const heroItems = document.querySelectorAll<HTMLElement>('#hero .reveal-item')
    const timers = [...heroItems].map((item, index) => window.setTimeout(() => item.classList.add('revealed'), 180 + index * 110))
    const heroText = document.querySelector<HTMLElement>('.hero-bg-text-wrapper')
    const textTimer = window.setTimeout(() => { if (heroText) heroText.style.opacity = '0.35' }, 700)
    const targets = document.querySelectorAll<HTMLElement>('.section-header, .about-story, .profile-card, .capability-card, .project-card, .skill-category-card, .timeline-node, .public-card, .contact-box, .resume-preview-card')
    if (!('IntersectionObserver' in window)) {
      targets.forEach((target) => target.classList.add('revealed'))
      return () => { timers.forEach(window.clearTimeout); window.clearTimeout(textTimer) }
    }
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed')
          currentObserver.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' })
    targets.forEach((target) => {
      target.classList.add('reveal-item')
      observer.observe(target)
    })
    return () => { observer.disconnect(); timers.forEach(window.clearTimeout); window.clearTimeout(textTimer) }
  }, [orderedProjects])

  useEffect(() => {
    const space = document.getElementById('projectOrbitSpace')
    const stage = document.getElementById('projectOrbitStage')
    const label = document.getElementById('orbitProjectName')
    const cards = [...document.querySelectorAll<HTMLElement>('.project-card')]
    const desktopMotion = window.matchMedia('(min-width: 1000px) and (prefers-reduced-motion: no-preference)')
    if (!space || !stage || !label || !desktopMotion.matches || cards.length < 2) return

    space.classList.add('orbit-enabled')
    cards.forEach((card) => card.classList.add('orbit-card'))
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const range = Math.max(space.offsetHeight - stage.offsetHeight, 1)
        const progress = Math.min(Math.max(-space.getBoundingClientRect().top / range, 0), 1)
        const rotation = progress * 240
        let frontIndex = 0
        let bestFacing = -1
        cards.forEach((card, index) => {
          const angle = index * (360 / cards.length) - rotation
          const facing = (1 + Math.cos(angle * Math.PI / 180)) / 2
          card.style.setProperty('--orbit-angle', `${angle}deg`)
          card.style.setProperty('--orbit-scale', `${0.9 + facing * 0.1}`)
          card.style.setProperty('--orbit-glow', `${0.025 + facing * 0.09}`)
          card.style.opacity = `${0.86 + facing * 0.14}`
          card.style.filter = `saturate(${0.9 + facing * 0.1})`
          card.style.zIndex = String(Math.round(facing * 100))
          if (facing > bestFacing) { bestFacing = facing; frontIndex = index }
        })
        label.textContent = cards[frontIndex].querySelector('.project-title')?.textContent || 'SELECTED WORK'
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [orderedProjects])

  useEffect(() => {
    if (!activeProject) return
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setActiveProject(null) }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [activeProject])

  async function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const payload = Object.fromEntries(form.entries())
    const mailSubject = String(payload.subject || 'Portfolio message')
    const mailBody = [
      `Name: ${String(payload.name || '')}`,
      `Email: ${String(payload.email || '')}`,
      '',
      String(payload.message || ''),
    ].join('\n')
    const mailtoHref = `mailto:ayan09072007@gmail.com?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`
    if (!apiOnline) {
      setFormState('error')
      setFormMessage('API is offline. An email draft is opening; review it and press Send.')
      window.location.href = mailtoHref
      return
    }
    setFormState('sending')
    setFormMessage('')
    try {
      const response = await fetch(`${API_BASE}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const responseBody = await response.text()
      let result: { message?: string; detail?: string | Array<{ msg?: string }> } = {}
      try {
        if (responseBody) result = JSON.parse(responseBody)
      } catch {
        throw new Error(`The server returned an unexpected response (HTTP ${response.status}).`)
      }
      if (!response.ok) {
        const detail = Array.isArray(result.detail) ? result.detail[0]?.msg : result.detail
        throw new Error(detail || 'The server could not process your message. Please try again.')
      }
      if (!result.message) throw new Error('The server response was incomplete. Please try again.')
      setFormState('sent')
      setFormMessage(result.message)
      formElement.reset()
    } catch (error) {
      setFormState('error')
      if (error instanceof TypeError) {
        setFormMessage('API is offline. An email draft is opening; review it and press Send.')
        window.location.href = mailtoHref
      } else {
        setFormMessage(error instanceof Error ? error.message : 'The message could not be sent. Please try again.')
      }
    }
  }

  return (
    <>
      <div className="scroll-progress" id="scrollProgress" aria-hidden="true" />
      <div className="ambient-glow ambient-glow-1" aria-hidden="true" />
      <div className="ambient-glow ambient-glow-2" aria-hidden="true" />

      <header className="navbar" id="navbar">
        <nav className="nav-container" aria-label="Main navigation">
          <a href="#hero" className="nav-brand" aria-label="Ayan Sharma home">
            <img src="/assets/images/avatar.jpg" alt="" className="brand-avatar-img" />
            <span className="brand-monogram">AYAN</span>
          </a>
          <ul className={`nav-menu ${menuOpen ? 'open' : ''}`}>
            {navItems.map(([id, label]) => <li key={id}><a href={`#${id}`} className="nav-link" onClick={() => setMenuOpen(false)}>{label}</a></li>)}
            <li className={`nav-connect-item ${connectOpen ? 'menu-open' : ''}`}>
              <button className="nav-link cta-link" aria-expanded={connectOpen} onClick={() => setConnectOpen((open) => !open)}>LET&apos;S CONNECT <span className="nav-cta-arrow">⌄</span></button>
              <div className="nav-connect-dropdown">
                <div className="nav-dropdown-header">CONNECT WITH AYAN</div>
                <a className="connect-menu-item" href="https://www.linkedin.com/in/ayan-sharma-420218369/" target="_blank" rel="noreferrer"><span className="connect-icon-wrap">in</span><span className="connect-item-info"><b className="item-title">LinkedIn</b><small className="item-sub">Professional profile</small></span></a>
                <a className="connect-menu-item" href="https://github.com/Ayansh15" target="_blank" rel="noreferrer"><span className="connect-icon-wrap">⌘</span><span className="connect-item-info"><b className="item-title">GitHub</b><small className="item-sub">Code repos</small></span></a>
                <a className="connect-menu-item" href="https://x.com/AyanSh527" target="_blank" rel="noreferrer"><span className="connect-icon-wrap">𝕏</span><span className="connect-item-info"><b className="item-title">X</b><small className="item-sub">@AyanSh527</small></span></a>
              </div>
            </li>
          </ul>
          <button className={`menu-toggle ${menuOpen ? 'active' : ''}`} aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><span className="hamburger-bar" /><span className="hamburger-bar" /></button>
        </nav>
      </header>

      <main id="mainContent">
        <div className="hero-transition-stage">
          <section className="hero-section" id="hero">
            <div className="hero-visual-container"><img src="/assets/images/hero.png" alt="Cinematic backlit portrait of Ayan Sharma" className="hero-image" fetchPriority="high" /><div className="hero-image-vignette" /></div>
            <div className="hero-bg-text-wrapper" aria-hidden="true"><span className="hero-bg-text">AYAN</span></div>
            <div className="hero-content">
              <p className="hero-kicker reveal-item"><span className="badge-line" /> CSE &apos;29 · JAIPUR, INDIA</p>
              <h1 className="hero-name reveal-item">AYAN SHARMA</h1>
              <p className="hero-tagline reveal-item">FULL-STACK DEVELOPER</p>
              <p className="hero-philosophy reveal-item">I build useful products, learn in public, and explore what&apos;s next in AI/ML.</p>
              <div className="hero-actions reveal-item">
                <a href="#projects" className="btn btn-primary"><span>EXPLORE MY WORK</span><Arrow /></a>
                <a href="https://www.linkedin.com/in/ayan-sharma-420218369/" target="_blank" rel="noreferrer" className="btn btn-secondary">LET&apos;S CONNECT <Arrow /></a>
              </div>
              <div className="hero-social-strip reveal-item"><span className="social-label">FIND ME</span><a className="hero-social-link" href="https://www.linkedin.com/in/ayan-sharma-420218369/" target="_blank" rel="noreferrer">LinkedIn</a><a className="hero-social-link" href="https://github.com/Ayansh15" target="_blank" rel="noreferrer">GitHub</a><a className="hero-social-link" href="https://x.com/AyanSh527" target="_blank" rel="noreferrer">X</a></div>
            </div>
            <a className="scroll-indicator" href="#about" aria-label="Scroll to about"><span className="mouse-icon"><span className="wheel" /></span><span className="indicator-text">SCROLL TO BEGIN</span></a>
            <div className="hero-coordinate" aria-hidden="true">26°54&apos; N<br />75°47&apos; E</div>
          </section>
          <section className="section about-section" id="about">
            <div className="section-container">
              <div className="section-header"><span className="section-num">01 / PROFILE</span><h2 className="section-title">BUILT WITH<br />CURIOSITY.</h2><p className="section-subtitle">A computer science undergraduate turning ideas into working software.</p></div>
              <div className="about-grid">
                <div className="about-story">
                  <blockquote className="about-quote">“I learn by building—and get better by shipping.”</blockquote>
                  <p className="about-paragraph">I&apos;m a Computer Science and Engineering undergraduate at <strong>Poornima College of Engineering</strong> in Jaipur, pursuing my B.Tech from 2025 to 2029.</p>
                  <p className="about-paragraph">My work spans full-stack web applications, Python services, database-backed products, and practical programming projects. I&apos;m especially interested in AI, Machine Learning, and Generative AI.</p>
                  <p className="about-paragraph highlight-text">At CodeNexus India 2026, I participated as team leader with the participating team TriX. We reached National Finalist status, ranking 43rd among 50 finalist teams selected from 1,537 teams.</p>
                  <div className="about-credentials"><div className="credential-item"><span className="cred-label">STUDYING</span><span className="cred-val">B.Tech · Computer Science &amp; Engineering</span></div><div className="credential-item"><span className="cred-label">COLLEGE</span><span className="cred-val">Poornima College of Engineering</span></div><div className="credential-item"><span className="cred-label">BASED IN</span><span className="cred-val">Jaipur, Rajasthan, India</span></div></div>
                </div>
                <div className="about-interactive-panel">
                  <div className="dev-terminal-card"><div className="terminal-header"><div className="terminal-dots"><span className="dot red" /><span className="dot yellow" /><span className="dot green" /></div><span className="terminal-title">ayan@portfolio: ~/status</span><span className={`terminal-badge ${apiOnline ? 'api-online' : ''}`}>{apiOnline ? 'API LIVE' : 'LOCAL MODE'}</span></div><div className="terminal-body"><div className="term-line prompt"><span className="term-prefix">$</span><span className="term-cmd">GET /api/projects</span></div><div className="term-line output"><span className="json-key">"role"</span>: <span className="json-str">"Full-Stack Developer"</span>,</div><div className="term-line output"><span className="json-key">"education"</span>: <span className="json-str">"B.Tech CSE '29"</span>,</div><div className="term-line output"><span className="json-key">"achievement"</span>: <span className="json-str">"CodeNexus National Finalist"</span>,</div><div className="term-line output"><span className="json-key">"projects"</span>: <span className="json-highlight">{orderedProjects.length} featured builds</span></div><div className="term-line prompt"><span className="term-prefix">$</span><span className="term-cmd typing-caret">currently shipping</span></div></div><div className="terminal-chips"><span className="term-action-chip">React + TypeScript</span><span className="term-action-chip">FastAPI</span><span className="term-action-chip">PostgreSQL</span></div></div>
                  <div className="dev-status-strip"><div className="status-metric"><span className="metric-num">CSE</span><span className="metric-desc">CLASS OF &apos;29</span></div><div className="status-metric"><span className="metric-num">43rd</span><span className="metric-desc">CODE NEXUS FINALIST</span></div><div className="status-metric"><span className="metric-num">AI/ML</span><span className="metric-desc">EXPLORING NEXT</span></div></div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <section className="section capabilities-section" id="capabilities"><div className="section-container"><div className="section-header"><span className="section-num">02 / WHAT I DO</span><h2 className="section-title">IDEAS INTO<br />INTERFACES.</h2><p className="section-subtitle">The tools and practices I use to take a problem from concept to working software.</p></div><div className="capabilities-grid">
          {[
            ['BUILD', 'Full-Stack Products', 'Frontend experiences connected to practical backend services and data.', ['React + TypeScript', 'FastAPI / Node.js', 'PostgreSQL / MongoDB']],
            ['DESIGN', 'Useful Interfaces', 'Responsive, considered interfaces with clear information and purposeful motion.', ['Semantic HTML', 'CSS systems', 'Accessible interactions']],
            ['EXPLORE', 'AI / ML Systems', 'Exploring Artificial Intelligence, Machine Learning, Generative AI, and prompt engineering.', ['Artificial Intelligence', 'Machine Learning', 'Generative AI']],
            ['SHIP', 'Collaborative Delivery', 'Working through real constraints, team workflows, and clear project milestones.', ['Team leadership', 'Hackathon builds', 'Git + GitHub']],
          ].map(([verb, title, body, tags]) => <article className="capability-card" key={title as string}><div className="cap-header"><span className="cap-action">{verb as string}</span><span className="cap-indicator">0{['Full-Stack Products', 'Useful Interfaces', 'AI / ML Systems', 'Collaborative Delivery'].indexOf(title as string) + 1}</span></div><h3 className="cap-title">{title as string}</h3><p className="cap-text">{body as string}</p><ul className="cap-tags">{(tags as string[]).map((tag) => <li key={tag}>{tag}</li>)}</ul></article>)}
        </div></div></section>

        <section className="section projects-section" id="projects"><div className="section-container"><div className="section-header"><span className="section-num">03 / SELECTED WORK</span><h2 className="section-title">MADE TO<br />MOVE THINGS.</h2><p className="section-subtitle">Scroll to move through the orbit. Each project has its own story.</p></div>
          <div className="project-orbit-space" id="projectOrbitSpace"><div className="project-orbit-stage" id="projectOrbitStage"><div className="orbit-center-mark" aria-hidden="true"><span>AYAN / PROJECT ARCHIVE</span><i /></div><div className="projects-list" id="projectsList">{orderedProjects.map((project, index) => <ProjectCard key={project.slug} project={project} index={index} onOpen={setActiveProject} />)}</div><div className="orbit-hud" aria-live="polite"><span id="orbitProjectName">{orderedProjects[0]?.title || 'SELECTED WORK'}</span><span>SCROLL TO ROTATE <b>↓</b></span></div></div></div>
          <div className="projects-api-note">{apiOnline ? <><span className="status-pulse" /> PROJECTS SERVED FROM THE PORTFOLIO API</> : <><span className="status-pulse offline" /> SHOWING PROJECT PREVIEW · API CONNECTS WHEN RUNNING</>}</div>
        </div></section>

        <section className="section skills-section" id="skills"><div className="section-container"><div className="section-header"><span className="section-num">04 / TOOLKIT</span><h2 className="section-title">TOOLS I<br />BUILD WITH.</h2><p className="section-subtitle">A growing toolkit grounded in hands-on projects.</p></div><div className="skills-editorial-grid">
          {[["LANGUAGES", skills.languages], ["WEB & DATA", skills.web], ["TOOLS & INTERESTS", skills.tools]].map(([title, items]) => <article className="skill-category-card" key={title as string}><h3 className="category-heading">{title as string}</h3><div className="skill-tags-cloud">{(items as string[]).map((item) => <span className={`skill-chip ${['Generative AI', 'Machine Learning', 'Artificial Intelligence'].includes(item) ? 'highlight-chip' : ''}`} key={item}>{item}</span>)}</div></article>)}
        </div></div></section>

        <section className="section journey-section" id="journey"><div className="section-container"><div className="section-header"><span className="section-num">05 / THE JOURNEY</span><h2 className="section-title">MILESTONES<br />IN MOTION.</h2></div><div className="timeline-wrapper"><div className="timeline-line" aria-hidden="true" />
          <div className="timeline-node"><div className="timeline-marker" /><div className="timeline-time">AUG 2025 — JUL 2029</div><div className="timeline-content"><div className="timeline-badge">EDUCATION</div><h3 className="timeline-title">B.Tech, Computer Science &amp; Engineering</h3><p className="timeline-org">Poornima College of Engineering · Jaipur</p></div></div>
          <div className="timeline-node"><div className="timeline-marker" /><div className="timeline-time">2026</div><div className="timeline-content"><div className="timeline-badge">FULL-STACK PROJECT</div><h3 className="timeline-title">Manthan 2026</h3><p className="timeline-org">Poddar Group of Institutions</p><p className="timeline-text">Built event registration, QR-coded passes, and an admin panel using React, Node.js, and MongoDB.</p></div></div>
          <div className="timeline-node"><div className="timeline-marker" /><div className="timeline-time">2026</div><div className="timeline-content"><div className="timeline-badge">HACKATHON PRESENTATION</div><h3 className="timeline-title">TRICON · 2nd NextGen Hackathon</h3><p className="timeline-org">ACM Fremont Chapter, USA · with SCRS</p><p className="timeline-text">Presented TRICON as part of a four-member team.</p></div></div>
          <div className="timeline-node"><div className="timeline-marker active" /><div className="timeline-time">NOV 2026</div><div className="timeline-content"><div className="timeline-badge">NATIONAL FINALIST · TEAM LEADER</div><h3 className="timeline-title">CodeNexus India 2026 · BrandGuard AI</h3><p className="timeline-org">Participating team TriX · 43rd among 50 finalist teams from 1,537 participants</p><p className="timeline-text">Helped build a brand-compliance platform with OCR processing and a structured reviewer workflow.</p></div></div>
        </div></div></section>

        <section className="section public-section" id="connect"><div className="section-container"><div className="section-header"><span className="section-num">06 / OUT IN THE WORLD</span><h2 className="section-title">SAY HELLO.</h2><p className="section-subtitle">Find me on LinkedIn and X, or send a message directly.</p></div><div className="connect-layout">
          <div className="public-grid public-grid-two"><article className="public-card"><div className="public-icon-row"><span className="channel-tag">PROFESSIONAL PROFILE</span></div><h3 className="public-title">LinkedIn</h3><p className="public-text">Follow my projects, learning, and professional journey.</p><div className="public-meta"><a className="link-anchor" href="https://www.linkedin.com/in/ayan-sharma-420218369/" target="_blank" rel="noreferrer">Connect on LinkedIn <Arrow /></a></div></article><article className="public-card"><div className="public-icon-row"><span className="channel-tag">@AyanSh527</span></div><h3 className="public-title">X</h3><p className="public-text">Notes and updates on software, full-stack development, and AI/ML.</p><div className="public-meta"><a className="link-anchor" href="https://x.com/AyanSh527" target="_blank" rel="noreferrer">Follow on X <Arrow /></a></div></article></div>
          <form className="contact-box" onSubmit={submitContact}><div className="contact-heading"><span className="cred-label">A SMALL MESSAGE GOES A LONG WAY</span><h3>Let&apos;s make<br />something useful.</h3></div><label htmlFor="contactName">Your name</label><input id="contactName" name="name" required minLength={2} maxLength={100} autoComplete="name" placeholder="Name" /><label htmlFor="contactEmail">Email address</label><input id="contactEmail" name="email" required type="email" maxLength={254} autoComplete="email" placeholder="you@example.com" /><label htmlFor="contactSubject">Subject</label><input id="contactSubject" name="subject" required minLength={3} maxLength={160} placeholder="What would you like to talk about?" /><label htmlFor="contactMessage">Message</label><textarea id="contactMessage" name="message" required minLength={10} maxLength={5000} rows={4} placeholder="Write a few lines..." /><label className="honeypot-field" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label><button className="btn btn-primary contact-submit" type="submit" disabled={formState === 'sending'}><span>{formState === 'sending' ? 'SENDING…' : 'SEND MESSAGE'}</span><Arrow /></button><p className={`form-feedback ${formState}`} role="status">{formMessage || (apiOnline ? 'Messages are securely stored for follow-up.' : 'Start the API to enable the contact form.')}</p></form>
        </div></div></section>

        <section className="section resume-section" id="resume"><div className="section-container"><div className="section-header"><span className="section-num">07 / ONE-PAGE PROFILE</span><h2 className="section-title">THE SHORT<br />VERSION.</h2><p className="section-subtitle">A quick look at my CV. Open the PDF for a clear, printable copy.</p></div><div className="resume-preview-card"><a href="/assets/resume.pdf" target="_blank" rel="noreferrer" aria-label="Open resume PDF"><img src="/assets/images/resume-preview.png" alt="Preview of Ayan Sharma's one-page resume" loading="lazy" /></a><div className="resume-actions"><a className="btn btn-primary" href="/assets/resume.pdf" target="_blank" rel="noreferrer"><span>OPEN RESUME PDF</span><Arrow /></a><a className="btn btn-secondary" href="/assets/resume.pdf" download="Ayan-Sharma-Resume.pdf"><span>DOWNLOAD PDF</span><Arrow /></a></div></div></div></section>
      </main>

      <aside className={`floating-connect-widget ${connectOpen ? 'menu-open' : ''}`} aria-label="Quick connect"><div className="avatar-connect-menu"><span className="connect-menu-header">CONNECT WITH AYAN</span><a className="connect-menu-item" href="mailto:ayan09072007@gmail.com"><span className="connect-icon-wrap">@</span><span className="connect-item-info"><b className="item-title">Email</b><small className="item-sub">Send me a note</small></span></a><a className="connect-menu-item" href="https://x.com/AyanSh527" target="_blank" rel="noreferrer"><span className="connect-icon-wrap">𝕏</span><span className="connect-item-info"><b className="item-title">X</b><small className="item-sub">@AyanSh527</small></span></a></div><button className="avatar-trigger-btn" onClick={() => setConnectOpen((open) => !open)} aria-label="Open quick connect" aria-expanded={connectOpen}><span className="avatar-img-wrap"><img className="avatar-img" src="/assets/images/avatar.jpg" alt="" /><span className="avatar-online-ping" /></span></button></aside>

      <footer className="footer"><div className="footer-container"><div className="footer-left"><span className="footer-brand">AYAN SHARMA</span><span className="footer-role">Full-Stack Developer · CSE &apos;29</span><p className="footer-stack-note">Made with curiosity, React, TypeScript &amp; FastAPI.</p></div><div className="footer-center"><p>© 2026 Ayan Sharma.</p><p className="footer-stack-note">A portfolio that keeps moving.</p></div><div className="footer-right"><a href="https://www.linkedin.com/in/ayan-sharma-420218369/" target="_blank" rel="noreferrer">LinkedIn</a><a href="https://github.com/Ayansh15" target="_blank" rel="noreferrer">GitHub</a><a href="https://x.com/AyanSh527" target="_blank" rel="noreferrer">X</a><a href="#hero">Top ↑</a></div></div></footer>

      {activeProject && <div className="case-study-modal open" role="dialog" aria-modal="true" aria-labelledby="modalTitle" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveProject(null) }}><div className="modal-backdrop" /><div className="modal-dialog"><button className="modal-close-btn" onClick={() => setActiveProject(null)} aria-label="Close case study">×</button><div className="modal-header-section"><span className="modal-category">{activeProject.category}</span><h2 className="modal-title" id="modalTitle">{activeProject.title}</h2><p className="modal-subtitle">{activeProject.tagline}</p></div><div className="modal-block"><h4>Overview</h4><p>{activeProject.case_study.overview}</p></div><div className="modal-block"><h4>My role</h4><p>{activeProject.case_study.role}</p></div><div className="modal-block"><h4>Technology</h4><div className="project-tech-stack">{activeProject.case_study.technologies.map((technology) => <span className="tech-pill" key={technology}>{technology}</span>)}</div></div><div className="modal-block"><h4>Highlights</h4><ul className="modal-list">{activeProject.case_study.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul></div><div className="modal-block"><h4>Challenge</h4><p>{activeProject.case_study.challenge}</p></div><div className="modal-block"><h4>Outcome</h4><p>{activeProject.case_study.result}</p></div><div className="project-action-row">{activeProject.live_url && <a className="project-btn project-btn-primary" href={activeProject.live_url} target="_blank" rel="noreferrer">LIVE PROJECT <Arrow /></a>}{activeProject.repo_url && <a className="project-btn project-btn-secondary" href={activeProject.repo_url} target="_blank" rel="noreferrer">GITHUB REPO <Arrow /></a>}</div></div></div>}
    </>
  )
}

export default App
