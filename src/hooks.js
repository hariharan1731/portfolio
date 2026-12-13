import { createContext, useContext, useEffect, useRef, useState } from 'react'

export const MotionCtx = createContext(true)
export const useMotion = () => useContext(MotionCtx)

export const prefersReduced = () =>
  typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** True once the element has scrolled into view. Always true when motion is off. */
export function useInView(opts = {}) {
  const ref = useRef(null)
  const motion = useMotion()
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') { setSeen(true); return }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect() }
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px', ...opts })
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return [ref, seen || !motion]
}

/**
 * Page-wide motion: progress bar, cursor ring, grid glow, hero drift,
 * scroll-speed marquee, active nav link, magnetic buttons, card tilt, click sparks.
 */
export function useSiteEffects(motion, ringRef, progRef) {
  const onRef = useRef(motion)
  onRef.current = motion

  useEffect(() => {
    const on = () => onRef.current
    const fine = window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches
    const ring = ringRef.current
    const prog = progRef.current
    let tx = -100, ty = -100, rx = -100, ry = -100
    let lastY = window.scrollY, vel = 0, mqa = null, raf = 0, magnet = null, tilt = null

    const mq = document.querySelector('.marquee:not(.alt) > div')
    const lns = [...document.querySelectorAll('.hero h1 .ln')]
    const secs = [...document.querySelectorAll('main section.s')]
    const navs = [...document.querySelectorAll('nav a, .sdots a')]
    const tl = document.querySelector('.tl')

    const onMove = (e) => {
      if (!fine) return
      tx = e.clientX; ty = e.clientY
      ring.classList.add('show')
      document.body.style.setProperty('--px', (tx / window.innerWidth - 0.5).toFixed(3))
      document.body.style.setProperty('--py', (ty / window.innerHeight - 0.5).toFixed(3))
      const g = e.target.closest('.schem,.now>div,details.card,.paper,.process>div')
      if (g) {
        const gr = g.getBoundingClientRect()
        g.style.setProperty('--sx', e.clientX - gr.left + 'px')
        g.style.setProperty('--sy', e.clientY - gr.top + 'px')
      }
      document.body.style.setProperty('--mx', tx + 'px')
      document.body.style.setProperty('--my', ty + 'px')

      const m = e.target.closest('.submit,.btn,.mark,.toggle')
      if (magnet && magnet !== m) { magnet.style.transform = ''; magnet = null }
      if (m && on()) {
        const r = m.getBoundingClientRect()
        m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.28}px,${(e.clientY - r.top - r.height / 2) * 0.38}px)`
        magnet = m
      }

      const t = e.target.closest('.schem')
      if (tilt && tilt !== t) { tilt.style.transform = ''; tilt = null }
      if (t && on()) {
        const r = t.getBoundingClientRect()
        const px = (e.clientX - r.left) / r.width - 0.5
        const py = (e.clientY - r.top) / r.height - 0.5
        t.style.transform = `perspective(900px) rotateY(${px * 9}deg) rotateX(${-py * 9}deg)`
        tilt = t
      }
    }
    const onOver = (e) => {
      if (fine) ring.classList.toggle('big', !!e.target.closest('a,button,summary,.ltr,input,textarea'))
    }
    const onLeave = () => ring.classList.remove('show')

    const onDown = (e) => {
      if (!on() || e.target.closest('input,textarea,.ltr')) return
      const rp = document.createElement('span')
      rp.className = 'ripple'
      rp.style.left = e.clientX + 'px'
      rp.style.top = e.clientY + 'px'
      document.body.appendChild(rp)
      setTimeout(() => rp.remove(), 800)
      for (let i = 0; i < 7; i++) {
        const s = document.createElement('span')
        s.textContent = '✦'
        s.setAttribute('aria-hidden', 'true')
        s.style.cssText = `position:fixed;left:${e.clientX}px;top:${e.clientY}px;color:${['#8b6bff', '#22d3ee', '#ff4d8d'][i % 3]};font-size:${10 + Math.random() * 10}px;pointer-events:none;z-index:250;line-height:1`
        document.body.appendChild(s)
        const a = (Math.PI * 2 * i) / 7 + Math.random() * 0.6
        const d = 34 + Math.random() * 34
        s.animate([
          { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
          { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) scale(.2) rotate(120deg)`, opacity: 0 },
        ], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => s.remove()
      }
    }

    const frame = () => {
      const y = window.scrollY
      const h = document.documentElement.scrollHeight - window.innerHeight
      prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`
      vel += (y - lastY - vel) * 0.15
      lastY = y

      if (on()) {
        const d = Math.min(y, 700) * 0.13
        lns.forEach((l, i) => { l.style.transform = `translateX(${(i % 2 ? 1 : -1) * d}px)` })
        if (!mqa && mq && mq.getAnimations) mqa = mq.getAnimations()[0] || null
        if (mqa) mqa.playbackRate = Math.max(-7, Math.min(7, 1 + vel * 0.4))
        if (fine) {
          rx += (tx - rx) * 0.2; ry += (ty - ry) * 0.2
          ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`
        }
      } else {
        lns.forEach((l) => { l.style.transform = '' })
        if (mqa) mqa.playbackRate = 1
      }

      if (tl) {
        const r = tl.getBoundingClientRect()
        const p = Math.max(0, Math.min(1, (window.innerHeight * 0.65 - r.top) / r.height))
        tl.style.setProperty('--p', on() ? p.toFixed(3) : 1)
      }

      let cur = ''
      secs.forEach((s) => { if (s.getBoundingClientRect().top < window.innerHeight * 0.4) cur = s.id })
      navs.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + cur))
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    window.addEventListener('pointermove', onMove)
    document.addEventListener('pointerover', onOver)
    document.documentElement.addEventListener('pointerleave', onLeave)
    document.addEventListener('pointerdown', onDown)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('pointerdown', onDown)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
