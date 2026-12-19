import { useEffect, useState } from 'react'
import './Archon.css'
import './MemberCard.css'
import './ProjectCards.css'

function App() {
  const [copyMessage, setCopyMessage] = useState('')

  useEffect(() => {
    const savedTheme = localStorage.getItem('a07-theme')
    document.documentElement.dataset.theme = savedTheme || 'dark'

    const loadScript = (src, type) => new Promise((resolve, reject) => {
      const script = document.createElement('script')
      if (type) script.type = type
      script.src = src
      script.onload = resolve
      script.onerror = reject
      document.body.appendChild(script)
    })

    loadScript('/data.js')
      .then(() => loadScript('/app.js'))
      .then(() => loadScript('/three-scenes.js', 'module'))
  }, [])

    function handleInquirySubmit(event) {
      event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const recipient = document.getElementById('contactEmail').href.replace(/^mailto:/, '')
    const subject = encodeURIComponent(`Project inquiry: ${formData.get('projectType')}`)
    const body = encodeURIComponent(
      `Project type: ${formData.get('projectType')}\n\nProblem: ${formData.get('problem')}\n\nEmail: ${formData.get('email')}`,
    )

    window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`
  }

  async function handleCopyEmail() {
    const email = document.getElementById('contactEmail').href.replace(/^mailto:/, '')

    try {
      await navigator.clipboard.writeText(email)
      setCopyMessage('Email copied')
    } catch {
      setCopyMessage('Could not copy the email. Use the email link above.')
    }
  }

  return (
    <div className="bezel">
      <div className="screen" id="screen">
        <div className="gridbg" aria-hidden="true" />
        <header className="top">
          <div className="top-l">
            <a href="#home" className="logo" data-go="0"><span className="logo-box">ARCHON</span><span className="logo-n">/07</span></a>
            <div className="top-meta mono">
              <span>DEVELOPER COLLECTIVE</span><span>EST. 2026 // IN</span>
            </div>
          </div>
          <div className="top-r">
            <div className="top-meta mono r">
              <span>OF A METHODOLOGICAL</span><span>APPROACH TO CODE</span>
            </div>
            <span className="mono clock" id="clock">IST 00:00:00</span>
            <button className="theme" id="themeBtn" aria-label="Toggle light and dark mode">
              <span className="theme-track"><span className="theme-knob" /></span>
              <span className="mono theme-lbl" id="themeLbl">DARK</span>
            </button>
          </div>
          <div className="dotline" aria-hidden="true">
            <span className="mono idx" id="idx">01 / 05 — HOME</span>
          </div>
        </header>

        <div className="panels" id="panels">
          <section className="panel" id="home" data-label="HOME">
            <canvas id="field" aria-hidden="true" />
            <svg className="track" id="track" aria-hidden="true" />
            <div className="scroller">
              <div className="hero">
                <div className="h-top">
                  <div className="c-intro rv">
                    <span className="sq" />
                    <p className="mono small">FOUR ENGINEERS.<br />ONE SHARED STACK.<br />FROM PIXEL TO PRODUCTION.</p>
                  </div>
                  <h1 className="disp rv">
                    <span className="ln">WE BUILD</span>
                    <span className="ln">COMPLEX SYSTEMS</span>
                    <span className="ln o">THAT FEEL EFFORTLESS</span>
                  </h1>
                  <div className="c-tag mono tiny muted rv">
                    SOURCE_GRAPH<br />// ACTIVE<br /><br />NODES: 04<br />// ONLINE
                  </div>
                </div>
                <div className="h-bot">
                  <div className="h-left rv">
                    <div className="stats">
                      <div><b className="disp-n" data-count="4">00</b><span className="mono tiny muted">ENGINEERS</span></div>
                      <div><b className="disp-n" data-count="28">00</b><span className="mono tiny muted">TECHNOLOGIES</span></div>
                      <div><b className="disp-n" id="buildsCount" data-count="0">00</b><span className="mono tiny muted">BUILDS</span></div>
                    </div>
                    <a href="#team" className="cta"><span className="arrow">↓</span><span className="mono">MEET THE TEAM</span></a>
                  </div>
                  <div className="wordmark rv" aria-label="Archon/07">ARCHON<span>/</span>07</div>
                </div>
              </div>
            </div>
          </section>

          <section className="panel" id="team" data-label="TEAM">
            <div className="scroller">
              <div className="sec-head split">
                <div>
                  <span className="mono tiny muted rv">02 // THE_NODES</span>
                  <h2 className="disp h-sec rv">FOUR MINDS.<br />ONE MACHINE.</h2>
                </div>
                <p className="lead rv">Every node has its own job. Together we cover the whole lifecycle, from the first wireframe to the last deploy. Pick a card to see that person's stack in orbit.</p>
              </div>
              <div className="members" id="members" />
            </div>
          </section>

          <section className="panel" id="skills" data-label="SKILLS">
            <div className="scroller">
              <div className="skills">
                <div className="sec-head">
                  <span className="mono tiny muted rv">03 // CAPABILITY_GLOBE</span>
                  <h2 className="disp h-sec rv">THE STACK,<br />IN ORBIT.</h2>
                  <p className="lead rv">Drag to spin the globe. Pick a node to light up the tools that person works with.</p>
                  <div className="filters rv" id="filters" />
                  <div className="legend mono tiny rv" id="legend" />
                </div>
                <div className="globe-wrap">
                  <canvas id="globe" />
                  <div className="labels" id="labels" />
                  <span className="mono tiny muted gl tlx">LAT 24.81 / LON 93.94</span>
                  <span className="mono tiny muted gl brx" id="gstat">SKILLS: 28 // ROT AUTO</span>
                </div>
              </div>
            </div>
          </section>

          <section className="panel" id="projects" data-label="PROJECTS">
            <canvas id="orbit" aria-hidden="true" />
            <div className="scroller">
              <div className="sec-head split">
                <div>
                  <span className="mono tiny muted rv">04 // SHIPPED</span>
                  <h2 className="disp h-sec rv">SELECTED<br />BUILDS.</h2>
                </div>
                <div className="pfilters mono rv" id="pfilters" />
              </div>
              <div className="pgrid" id="pgrid" />
            </div>
          </section>

          <section className="panel" id="contact" data-label="CONTACT">
            <div className="scroller">
              <div className="contact">
                <div className="ct-l">
                  <span className="mono tiny muted rv">05 // OPEN_CHANNEL</span>
                  <h2 className="disp h-big rv">GOT A HARD<br />PROBLEM?</h2>
                  <p className="lead rv">Tell us what you're building. We usually reply within a day.</p>
                  {/* <a className="mail rv" id="contactEmail" href="mailto:hello@archon07.dev">hello@archon07.dev <span>↗</span></a> */}
                </div>
                <div className="ct-r rv">
                  <div className="ct-row mono"><span className="muted">STATUS</span><span><i className="live" /> <span id="contactStatus">TAKING PROJECTS</span></span></div>
                  <div className="ct-row mono"><span className="muted">BASE</span><span id="contactLocation">INDIA // REMOTE</span></div>
                  <div className="ct-row mono"><span className="muted">RESPONSE</span><span id="contactResponse">&lt; 24 H</span></div>
                  <div className="ct-row mono"><span className="muted">GITHUB</span><a id="contactGithub" href="https://github.com" target="_blank" rel="noopener noreferrer">@archon07 ↗</a></div>
                  <div className="ct-row mono"><span className="muted">LINKEDIN</span><a id="contactLinkedin" href="https://linkedin.com" target="_blank" rel="noopener noreferrer">/archon07 ↗</a></div>
                </div>
                <form className="contact-form rv" onSubmit={handleInquirySubmit}>
                  <fieldset>
                    <legend>What kind of project is it?</legend>
                    <div className="project-options">
                      {['Web app', 'Mobile app', 'AI / ML', 'Automation', 'Not sure yet'].map((project, index) => (
                        <label className="project-option" key={project}>
                          <input type="radio" name="projectType" value={project} required={index === 0} />
                          <span>{project}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <label className="contact-field">
                    <span>What's the problem?</span>
                    <textarea name="problem" rows="3" placeholder="Describe it in a few sentences. Rough is fine." required onWheel={(e) => e.stopPropagation()}/>
                  </label>
                  <label className="contact-field">
                    <span>Your email</span>
                    <input type="email" name="email" placeholder="you@company.com" required />
                  </label>
                  <div className="contact-form-actions">
                    <button className="contact-submit" type="submit">Send to ARCHON/07</button>
                    <button className="copy-email" type="button" onClick={handleCopyEmail}>Copy contact email</button>
                    <span className="copy-message" aria-live="polite">{copyMessage}</span>
                  </div>
                </form>
              </div>
              <div className="bigmark" aria-hidden="true">ARCHON<span>/</span>07</div>
              <footer className="foot mono tiny">
                <span>ARCHON/07 — NMB 00007 &nbsp; 2026</span>
                <span className="muted">IDENTIFICATION NUMBER - J.M.K.S-0726</span>
                <span>000000000007</span>
              </footer>
            </div>
          </section>
        </div>

        <svg className="wire" id="wire" aria-hidden="true" />
        <div className="cross" aria-hidden="true">
          <i className="cx" /><i className="cy" /><span className="cxy mono">X 0000 / Y 0000</span>
        </div>
      </div>

      <nav className="nnav" id="nnav" aria-label="Sections">
        <div className="ntab" id="ntab"><i /><span id="ntabLbl">HOME</span></div>
      </nav>
      <a href="#contact" className="nmold mono"><span>BREAK THE MOLD</span><i /></a>
      <button className="nhandle" id="nhandle" aria-label="Next section"><span className="hbar"><b id="hfill" /></span></button>
      <div className="drawer" id="drawer" aria-hidden="true">
        <div className="drawer-bg" data-close />
        <article className="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="dTitle">
          <header className="drawer-header">
            <h3 className="d-title" id="dTitle">PROJECT</h3>
            <button className="close mono" data-close aria-label="Close">CLOSE ✕</button>
          </header>
          <div className="drawer-content" id="dBody" />
        </article>
      </div>
    </div>
  )
}

export default App
