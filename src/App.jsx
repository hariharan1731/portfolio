import { useEffect, useRef, useState } from 'react'
import { MotionCtx, prefersReduced, useSiteEffects } from './hooks'
import { R, Heading, Curtain, Stat, Proj, Play, Contact } from './components'
import { cats, projects, skills, wins, links } from './data'

const words = ['Sketch', 'Build', 'Break', 'Refine']
const marqueeA = [...words, ...words, ...words, ...words]
const hire = ['Open to internships', 'Java backend', 'Full-stack', 'AI/ML', 'Digital infrastructure']
const marqueeB = [...hire, ...hire]
const heroLines = ['Build small.', 'Ship honest.', 'Keep learning.']

function Tags({ list }) {
  return <div className="tags">{list.map((s) => <span key={s}>{s}</span>)}</div>
}

export default function App() {
  const [motion, setMotion] = useState(() => !prefersReduced())
  const [filter, setFilter] = useState('All')
  const ringRef = useRef(null)
  const progRef = useRef(null)

  useEffect(() => { document.body.dataset.motion = motion ? 'on' : 'off' }, [motion])
  useSiteEffects(motion, ringRef, progRef)

  const shown = projects.filter((p) => filter === 'All' || p.cat.includes(filter))

  return (
    <MotionCtx.Provider value={motion}>
      <a className="skip" href="#main">Skip to content</a>
      <div id="prog" ref={progRef} aria-hidden="true" />
      <div className="gridbg" aria-hidden="true" />
      <div id="ring" ref={ringRef} aria-hidden="true" />
      <Curtain />

      <header className="bar">
        <div className="wrap">
          <a className="mark" href="#top" aria-label="hari, home">hari<i>.</i></a>
          <span className="label loc">Tiruchirappalli, India · IST</span>
          <nav aria-label="Main">
            <a href="#work">Work</a><a href="#about">About</a><a href="#journey">Journey</a>
            <a href="#play">Play</a><a href="#now">Now</a><a href="#contact">Contact</a>
          </nav>
        </div>
      </header>

      <main id="main">
        <div className="wrap hero" id="top">
          <h1 aria-label="Build small. Ship honest. Keep learning.">
            {heroLines.map((l) => (
              <span className="ln" aria-hidden="true" key={l}>
                <span>{[...l].map((c, i) => (c === ' ' ? ' ' : <span className="ch" key={i}>{c}</span>))}</span>
              </span>
            ))}
          </h1>
          <p className="sub">
            I'm Hariharan, a second-year CS and AI student who builds apps, backends and research prototypes. Currently chasing{' '}
            <span className="rot"><span className="sr">Java backend, full-stack, AI/ML and digital infrastructure</span>
              <span className="rot-in" aria-hidden="true">
                <b>Java backend</b><b>full-stack</b><b>AI/ML</b><b>digital infrastructure</b><b>Java backend</b>
              </span>
            </span>{' '}internships.
          </p>
          <div className="cue"><b /><span className="label">Scroll to discover</span></div>
          <div className="index" aria-label="Section index">
            <a href="#intro"><b>01</b>Intro</a><a href="#work"><b>02</b>Work</a><a href="#about"><b>03</b>About</a>
            <a href="#journey"><b>04</b>Journey</a><a href="#achievements"><b>05</b>Achievements</a><a href="#play"><b>06</b>Play</a>
          </div>
        </div>

        <div className="marquee" aria-hidden="true">
          <div>{marqueeA.map((w, i) => <span key={i}>{w}</span>)}</div>
        </div>

        <section className="s" id="intro">
          <div className="wrap">
            <Heading n="01">Hello, I'm Hari.</Heading>
            <R as="p" className="lead">
              I work across web backends, mobile apps and applied AI. I like projects where a real person, like a patient, a driver or my own dad, ends up using the thing. <a href="#about">More about me</a>.
            </R>
            <div className="stats">
              <Stat i={0} n={projects.length} label="projects below" />
              <Stat i={1} n={2} label="research proposals" />
              <Stat i={2} n={1} label="internship completed" />
            </div>
          </div>
        </section>

        <section className="s" id="work">
          <div className="wrap">
            <Heading n="02">Selected work</Heading>
            <R className="chips" role="group" aria-label="Filter projects">
              {cats.map((c) => (
                <button key={c} className="chip" type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}>{c}</button>
              ))}
            </R>
            <div>
              {shown.map((p) => <Proj key={filter + p.t} p={p} />)}
            </div>
          </div>
        </section>

        <section className="s" id="about">
          <div className="wrap">
            <Heading n="03">A builder's habits. A researcher's questions.</Heading>
            <div className="about">
              <R i={0}>
                <p>I'm a Computer Science and AI undergraduate at SRM Institute of Science and Technology, Tiruchirappalli. I started in June 2025 and graduate in 2029.</p>
                <p>I did a full-stack internship at Marcello in Trichy, then used what I learned to build my own iOS app. I'm also part of a research group working on an ICMR grant proposal, which is where I learned to read papers before writing code.</p>
                <p>I'm still early. I know a little Python and C and a bit of Java, and I'd rather say that than pad a skills list. I learn by shipping something small and fixing what breaks.</p>
              </R>
              <R i={1}>
                <h3>Interested in right now</h3>
                <ul className="list">
                  <li>Java backend engineering</li>
                  <li>Cloud computing and digital infrastructure</li>
                  <li>AI that explains itself, such as Grad-CAM on medical images</li>
                  <li>Building apps for iPhone</li>
                </ul>
              </R>
            </div>
            <div className="process" aria-label="How I work">
              <R i={0}><span className="label">Step 1</span><b>Sketch</b><p>Write down who it's for and what done looks like.</p></R>
              <R i={1}><span className="label">Step 2</span><b>Build</b><p>Get the smallest working version in front of someone.</p></R>
              <R i={2}><span className="label">Step 3</span><b>Break</b><p>Test it on a slow phone, bad input and a tired user.</p></R>
              <R i={3}><span className="label">Step 4</span><b>Refine</b><p>Cut what isn't needed and fix what is.</p></R>
            </div>
            <div className="threads">
              <R className="thread" i={0}><h3>Backend and full-stack</h3><p>Where I spent my internship.</p><Tags list={skills.backend} /></R>
              <R className="thread" i={1}><h3>AI and research</h3><p>From the ICMR and ICSSR proposals.</p><Tags list={skills.ai} /></R>
              <R className="thread" i={2}><h3>Mobile and hardware</h3><p>Apps on iPhone, boards on a bench.</p><Tags list={skills.mobile} /></R>
            </div>
          </div>
        </section>

        <section className="s" id="journey">
          <div className="wrap">
            <Heading n="04">Experience and education</Heading>
            <div className="tl">
              <R as="article" i={0}>
                <div className="when">15 Jun – 14 Jul 2026</div>
                <div>
                  <h3>Full-stack developer intern<small>Marcello, Trichy</small></h3>
                  <p>A month of hands-on full-stack work. I used what I learned afterwards in my own apps.</p>
                </div>
              </R>
              <R as="article" i={1}>
                <div className="when">2025 – present</div>
                <div>
                  <h3>Research group member<small>ICMR grant proposal, SRM IST Tiruchirappalli</small></h3>
                  <p>Wrote and expanded the Topic 55 proposal on AI-based diabetic retinopathy detection, working with the group's principal coordinator.</p>
                </div>
              </R>
              <R as="article" i={2}>
                <div className="when">Jun 2025 – Jun 2029 (expected)</div>
                <div>
                  <h3>B.Tech, Computer Science and AI<small>SRM Institute of Science and Technology, Tiruchirappalli Campus</small></h3>
                  <p>Second year. Active IEEE student member.</p>
                </div>
              </R>
            </div>
          </div>
        </section>

        <section className="s" id="achievements">
          <div className="wrap">
            <Heading n="05">Achievements</Heading>
            <div className="cards">
              {wins.map((w, i) => (
                <R as="details" className="card" i={i % 2} key={w.t}>
                  <summary>
                    <div><h3>{w.t}</h3><small>{w.s}</small></div>
                    <span className="plus" aria-hidden="true">+</span>
                  </summary>
                  <div className="body"><strong>Details &amp; evidence.</strong> {w.b}{w.link && <> <a href={w.link} target="_blank" rel="noopener noreferrer">View certificate</a></>}</div>
                </R>
              ))}
            </div>
          </div>
        </section>

        <Play />

        <section className="s" id="research">
          <div className="wrap">
            <Heading n="07">Research desk</Heading>
            <div className="desk">
              <R className="paper" i={0}>
                <span className="label">ICMR · Topic 55</span>
                <h3>AI-based diabetic retinopathy detection</h3>
                <p>A 23-page proposal (later expanded to a full research version) built around cross-dataset training on APTOS 2019, EyePACS and IDRiD, Grad-CAM explanations, and a model small enough to run on edge devices.</p>
                <p className="limit">Proposal stage. No accuracy or clinical results are claimed.</p>
              </R>
              <R className="paper" i={1}>
                <span className="label">ICSSR · Topic 16</span>
                <h3>AI in education</h3>
                <p>Our team's pick for the ICSSR Major/Minor Research Proposal call for 2026–27, on how AI fits into teaching and learning.</p>
                <p className="limit">Proposal stage. Nothing here has been funded or published.</p>
              </R>
            </div>
          </div>
        </section>

        <section className="s" id="now">
          <div className="wrap">
            <Heading n="08">Now</Heading>
            <div className="now">
              <R i={0}><span className="label">Building</span><h3>My Fit, an iOS calorie tracker</h3><p>Adding AI meal logging and workout sets. Daily weight tracking is next.</p></R>
              <R i={1}><span className="label">Planning</span><h3>Swift Student Challenge 2027</h3><p>I want to enter. I haven't settled on the app idea yet.</p></R>
              <R i={2}><span className="label">Looking for</span><h3>Internships</h3><p>Software development, Java backend, full-stack, digital infrastructure and AI/ML.</p></R>
            </div>
          </div>
        </section>

        <section className="s" id="contact">
          <div className="wrap">
            <Heading n="09">Say hello</Heading>
            <div className="contact">
              <R i={0}>
                <p className="big">Got an idea, an internship or a bug nobody wants?</p>
                <a className="mail" href={`mailto:${links.email}`}>{links.email}</a>
              </R>
              <R i={1}><Contact /></R>
            </div>
          </div>
        </section>
      </main>

      <div className="marquee alt" aria-hidden="true">
        <div>{marqueeB.map((w, i) => <span key={i}>{w}</span>)}</div>
      </div>

      <footer>
        <div className="wrap">
          <span className="mark">hari<i>.</i></span>
          <div className="soc">
            <a href={links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </div>
          <button className="toggle" type="button" aria-pressed={motion} onClick={() => setMotion(!motion)}>
            {motion ? 'Motion on' : 'Motion off'}
          </button>
          <a href="#top">Back to top</a>
          <span className="end">© 2026 Hariharan B. That's the whole page.</span>
        </div>
      </footer>
    </MotionCtx.Provider>
  )
}
