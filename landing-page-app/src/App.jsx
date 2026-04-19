import { useEffect, useRef, useState, useCallback } from 'react'
import Spline from '@splinetool/react-spline'
import ShinyText from './ShinyText'
import Navbar from './Navbar'
import GoooCursor from './GoooCursor'
import LightRays from './LightRays'
import HowItWorks from './HowItWorks'
import SimulationSection from './SimulationSection'
import IntelligenceSection from './IntelligenceSection'
import ValueSection from './ValueSection'
import WhySyraSection from './WhySyraSection'
import FinalCTASection from './FinalCTASection'
import { gsap } from 'gsap'
import './App.css'


/* ─── constants ─── */
const TOTAL_FRAMES_1 = 241
const TOTAL_FRAMES_2 = 361
const TOTAL_FRAMES_3 = 121
const TOTAL_FRAMES_4 = 303
const AUTO_END = 151
const FPS = 24
const SCROLL_PX = 18

const SET1_SCROLL = (TOTAL_FRAMES_1 - AUTO_END) * SCROLL_PX  // 1 620
const SET2_SCROLL = TOTAL_FRAMES_2 * SCROLL_PX               // 6 498
const SET3_SCROLL = TOTAL_FRAMES_3 * SCROLL_PX               // 2 178
const PROBLEM_SCROLL = 1500                                      // frozen zone
const SET4_SCROLL = TOTAL_FRAMES_4 * SCROLL_PX               // 5 454

const ROBOT_SCROLL = 2500                                     // galaxy zone

// stage 0..5 = extra px thresholds
const ROBOT_STAGES = [100, 450, 850, 1250, 1700, 2100]

// camera-orbit base per stage (theta=horizontal, phi=vertical)
// model-viewer: theta- = camera moves left (model faces left), phi high = looking slightly up
const GAL_BASE_ORBITS = [
  { theta: 0, phi: 85 },   // 0: front
  { theta: -14, phi: 82 },  // 1: camera left  → hand faces right
  { theta: 14, phi: 88 },  // 2: camera right → hand faces left
  { theta: -8, phi: 84 },  // 3: slight left
  { theta: 0, phi: 85 },  // 4: center pullback
  { theta: 0, phi: 85 },  // 5: center CTA
]

const S2_END = SET1_SCROLL + SET2_SCROLL                      //  8 118
const S3_END = S2_END + SET3_SCROLL                           // 10 296
const PROB_END = S3_END + PROBLEM_SCROLL                        // 11 796
const S4_END = PROB_END + SET4_SCROLL                         // 17 250
const MAX_SCROLL = S4_END + ROBOT_SCROLL                        // 18 150

// Set-2 cinematic text  (sc2 = scroll within set2)
const S2_WORDS = [
  { word: 'Traditional', accent: false },
  { word: 'Fitness Checks', accent: false },
  { word: 'Are', accent: false },
  { word: 'Slow.', accent: true },
  { word: 'Subjective.', accent: true },
  { word: 'Incomplete.', accent: true },
]
const S2_THRESHOLDS = [80, 350, 620, 890, 1160, 1430]
const S2_HIDE_AT = 2000

// Problem section — FROZEN ZONE after set3 (extra = scrolled - S3_END)
const PROBLEM_CARDS = [
  { title: 'Decision Bottlenecks', desc: 'Manual processes delay decisions' },
  { title: 'Inconsistent Judgments', desc: 'Inconsistent evaluations reduce reliability' },
  { title: 'Blind Workforce Insights', desc: 'Limited visibility into real workforce readiness' },
  { title: 'Scaling Limitations', desc: 'High operational cost with low scalability' },
]
const PROB_HEADING_AT = 60
const PROB_CARD_STARTS = [260, 510, 760, 1010]   // extra px per card

// Solution section — appears during set4 (sc4 = scroll within set4)
// SET4_SCROLL = 5 454 px  (303 frames × 18 px)
const SOL_HEADING_AT = 300    // sc4 px: "THE SOLUTION" drops
const SOL_LEFT_AT = 700    // sc4 px: left text slides in
const SOL_RIGHT_AT = 1100   // sc4 px: right text slides in
const SOL_HIDE_AT = 5000   // sc4 px: everything fades before set4 ends

const frame1Src = (n) => `/frames/${String(n).padStart(5, '0')}.jpg`
const frame2Src = (n) => `/frames2/${String(n).padStart(5, '0')}.jpg`
const frame3Src = (n) => `/frames3/${String(n).padStart(5, '0')}.jpg`
const frame4Src = (n) => `/frames4/${String(n).padStart(5, '0')}.jpg`

const td = (s) => ({ transitionDelay: `${s}s` })

const SHINE_BASE = { speed: 3, spread: 110, color: 'rgba(255,255,255,0.72)', shineColor: '#ffffff' }
const SHINE_GRAD = { speed: 2.5, spread: 100, color: '#a78bfa', shineColor: '#f0abfc' }
const SHINE_ACCENT = { speed: 2, spread: 100, color: '#f87171', shineColor: '#fca5a5' }

function App() {
  const canvasRef = useRef(null)
  const imgs1 = useRef([])
  const imgs2 = useRef([])
  const imgs3 = useRef([])
  const imgs4 = useRef([])
  const activeSet = useRef(1)
  const activeFrame = useRef(1)
  const phaseRef = useRef('idle')
  const rafRef = useRef(null)
  const dragStart = useRef(null)
  const wrapperRef = useRef(null)
  const heroRef = useRef(null)
  const textStageRef = useRef(-1)
  const s2StageRef = useRef(-1)
  const probStageRef = useRef(-1)
  const sol4StageRef = useRef(-1)
  const robotStageRef = useRef(-1)
  const galBgRef = useRef(null)
  const modelViewerRef = useRef(null)
  const galCardRef = useRef(null)
  const galHeroRef = useRef(null)
  const robotOverlayRef = useRef(null)   // ← robot-overlay that was blocking Spline events
  const galCardWrapperRef = useRef(null) // ← model-viewer card, hidden when in HIW zone
  const galCardSheenRef = useRef(null)

  const [phaseState, setPhaseState] = useState('idle')
  const [loadPct, setLoadPct] = useState(0)
  const [textStage, setTextStage] = useState(-1)
  const [s2Stage, setS2Stage] = useState(-1)
  const [probStage, setProbStage] = useState(-1)
  const [sol4Stage, setSol4Stage] = useState(-1)
  const [robotStage, setRobotStage] = useState(-1)

  /* ── Mouse-look + per-stage base orbit on robot hand ── */
  useEffect(() => {
    if (robotStage < 0) return
    const base = GAL_BASE_ORBITS[Math.min(Math.max(robotStage, 0), GAL_BASE_ORBITS.length - 1)]
    let targetTheta = base.theta, targetPhi = base.phi
    let curTheta = base.theta, curPhi = base.phi
    let raf = null

    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2
      const ny = (e.clientY / window.innerHeight - 0.5) * 2
      // Mouse adds ±7 deg on top of the stage base orbit
      targetTheta = base.theta + nx * 7
      targetPhi = base.phi + ny * 4
      // Card sheen
      if (galCardRef.current) {
        const r = galCardRef.current.getBoundingClientRect()
        galCardRef.current.style.setProperty('--mouse-x', `${e.clientX - r.left}px`)
        galCardRef.current.style.setProperty('--mouse-y', `${e.clientY - r.top}px`)
      }
    }
    const tick = () => {
      const idle = Math.sin(Date.now() / 3200) * 1.5  // subtle idle sway
      curTheta += (targetTheta - curTheta) * 0.042 + (idle - curTheta) * 0.003
      curPhi += (targetPhi - curPhi) * 0.042
      if (modelViewerRef.current)
        modelViewerRef.current.setAttribute('camera-orbit', `${curTheta.toFixed(2)}deg ${curPhi.toFixed(2)}deg auto`)
      raf = requestAnimationFrame(tick)
    }
    window.addEventListener('mousemove', onMove)
    raf = requestAnimationFrame(tick)
    return () => { window.removeEventListener('mousemove', onMove); cancelAnimationFrame(raf) }
  }, [robotStage])

  /* ── GSAP: animate galaxy card on each robotStage ── */
  useEffect(() => {
    const card = galCardRef.current
    const hero = galHeroRef.current
    if (!card) return

    if (robotStage < 0) {
      // Reset — card hidden below viewport
      gsap.set(card, { y: window.innerHeight + 300, autoAlpha: 1, width: '88vw', height: '88vh', borderRadius: '36px' })
      if (hero) gsap.set(hero, { autoAlpha: 1, scale: 1, filter: 'blur(0px)' })
      return
    }

    if (robotStage === 0) {
      // Card rises from below — cinematic entry
      gsap.to(card, { y: 0, duration: 1.6, ease: 'power3.out', overwrite: true })
    }
    if (robotStage === 1) {
      // Hero text blurs out, card expands to fill screen
      if (hero) gsap.to(hero, { autoAlpha: 0, scale: 1.06, filter: 'blur(18px)', duration: 1.1, ease: 'power2.inOut' })
      gsap.to(card, { width: '100%', height: '100%', borderRadius: '0px', duration: 1.6, ease: 'power3.inOut', overwrite: false })
    }
    if (robotStage >= 5) {
      // Pull back (CinematicHero “pullback” moment)
      gsap.to(card, { width: '88vw', height: '88vh', borderRadius: '32px', duration: 1.5, ease: 'expo.inOut', overwrite: false })
    }
  }, [robotStage])

  /* ── draw ── */
  const drawInner = useCallback((images, n) => {
    const canvas = canvasRef.current
    const img = images[n - 1]
    if (!canvas || !img?.complete || !img.naturalWidth) return
    const cw = canvas.offsetWidth, ch = canvas.offsetHeight
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch }
    const ctx = canvas.getContext('2d')
    const { naturalWidth: iw, naturalHeight: ih } = img
    const s = Math.max(cw / iw, ch / ih)
    const sw = iw * s, sh = ih * s
    ctx.clearRect(0, 0, cw, ch)
    ctx.drawImage(img, (cw - sw) / 2, (ch - sh) / 2, sw, sh)
  }, [])

  const draw1 = useCallback((n) => { activeSet.current = 1; activeFrame.current = n; drawInner(imgs1.current, n) }, [drawInner])
  const draw2 = useCallback((n) => { activeSet.current = 2; activeFrame.current = n; drawInner(imgs2.current, n) }, [drawInner])
  const draw3 = useCallback((n) => { activeSet.current = 3; activeFrame.current = n; drawInner(imgs3.current, n) }, [drawInner])
  const draw4 = useCallback((n) => { activeSet.current = 4; activeFrame.current = n; drawInner(imgs4.current, n) }, [drawInner])

  const redraw = useCallback(() => {
    const arr = [imgs1, imgs2, imgs3, imgs4][activeSet.current - 1].current
    drawInner(arr, activeFrame.current)
  }, [drawInner])

  /* ── preload ── */
  useEffect(() => {
    let done = 0
    imgs1.current = Array.from({ length: TOTAL_FRAMES_1 }, (_, i) => {
      const img = new Image()
      img.onload = () => { done++; setLoadPct(Math.round((done / TOTAL_FRAMES_1) * 100)); if (i === 0) draw1(1) }
      img.src = frame1Src(i + 1); return img
    })
    imgs2.current = Array.from({ length: TOTAL_FRAMES_2 }, (_, i) => { const img = new Image(); img.src = frame2Src(i + 1); return img })
    imgs3.current = Array.from({ length: TOTAL_FRAMES_3 }, (_, i) => { const img = new Image(); img.src = frame3Src(i + 1); return img })
    imgs4.current = Array.from({ length: TOTAL_FRAMES_4 }, (_, i) => { const img = new Image(); img.src = frame4Src(i + 1); return img })
  }, [draw1])

  useEffect(() => { window.addEventListener('resize', redraw); return () => window.removeEventListener('resize', redraw) }, [redraw])

  /* ── autoplay ── */
  const startAutoplay = useCallback(() => {
    if (phaseRef.current !== 'idle') return
    phaseRef.current = 'playing'; setPhaseState('playing')
    let frame = 1; let lastTs = null; const delay = 1000 / FPS
    const tick = (ts) => {
      if (!lastTs) lastTs = ts
      if (ts - lastTs >= delay) {
        draw1(frame); frame++; lastTs = ts
        if (frame > AUTO_END) {
          draw1(AUTO_END); phaseRef.current = 'scrollable'; setPhaseState('scrollable')
          if (wrapperRef.current) wrapperRef.current.style.height = `calc(100vh + ${MAX_SCROLL}px)`
          return
        }
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [draw1])

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }, [])

  /* ── drag / swipe ── */
  useEffect(() => {
    const hero = heroRef.current; if (!hero) return
    const onStart = (e) => { dragStart.current = e.clientX ?? e.touches?.[0]?.clientX ?? 0 }
    const onMove = (e) => {
      if (dragStart.current === null || phaseRef.current !== 'idle') return
      const x = e.clientX ?? e.touches?.[0]?.clientX ?? 0
      if (dragStart.current - x > 55) { dragStart.current = null; startAutoplay() }
    }
    const onEnd = () => { dragStart.current = null }
    hero.addEventListener('mousedown', onStart); window.addEventListener('mousemove', onMove); window.addEventListener('mouseup', onEnd)
    hero.addEventListener('touchstart', onStart, { passive: true }); hero.addEventListener('touchmove', onMove, { passive: true }); hero.addEventListener('touchend', onEnd)
    return () => {
      hero.removeEventListener('mousedown', onStart); window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onEnd)
      hero.removeEventListener('touchstart', onStart); hero.removeEventListener('touchmove', onMove); hero.removeEventListener('touchend', onEnd)
    }
  }, [startAutoplay])

  /* ── scroll: set1 → set2 → set3 → FROZEN problem → set4 ── */
  useEffect(() => {
    if (phaseState !== 'scrollable') return

    const clr = (set, ref) => { if (ref.current !== -1) { ref.current = -1; set(-1) } }

    const onScroll = () => {
      const scrolled = window.scrollY
      const canvas = canvasRef.current

      // ── Hero fade: last 700px of galaxy zone reveals HOW IT WORKS below ──
      const FADE_START = S4_END + ROBOT_SCROLL - 700
      const heroFade = Math.min(Math.max((scrolled - FADE_START) / 700, 0), 1)
      if (heroRef.current) {
        heroRef.current.style.opacity = heroFade > 0 ? String(1 - heroFade) : ''
        heroRef.current.style.pointerEvents = heroFade > 0.5 ? 'none' : ''
      }
      // ── Kill pointer-events on fp-canvas + robot-overlay so HOW IT WORKS Spline gets mouse ──
      if (canvas) canvas.style.pointerEvents = heroFade > 0.5 ? 'none' : ''
      if (robotOverlayRef.current)
        robotOverlayRef.current.style.pointerEvents = heroFade > 0.5 ? 'none' : ''
      // ── Fully hide gal-card-wrapper (model-viewer) when hero is gone ──
      if (galCardWrapperRef.current)
        galCardWrapperRef.current.style.display = heroFade > 0.5 ? 'none' : ''

      if (scrolled <= SET1_SCROLL) {
        /* ── Set 1 ── */
        if (canvas) canvas.style.transform = ''
        const pct = scrolled / SET1_SCROLL
        draw1(Math.min(AUTO_END + Math.round(pct * (TOTAL_FRAMES_1 - AUTO_END)), TOTAL_FRAMES_1))
        const stage = pct < 0.05 ? -1 : pct < 0.30 ? 0 : pct < 0.58 ? 1 : pct < 0.83 ? 2 : 3
        if (stage !== textStageRef.current) { textStageRef.current = stage; setTextStage(stage) }
        clr(setS2Stage, s2StageRef); clr(setProbStage, probStageRef)

      } else if (scrolled <= S2_END) {
        /* ── Set 2 + cinematic text ── */
        if (canvas) canvas.style.transform = ''
        const sc2 = scrolled - SET1_SCROLL
        draw2(Math.min(1 + Math.round((sc2 / SET2_SCROLL) * (TOTAL_FRAMES_2 - 1)), TOTAL_FRAMES_2))
        clr(setTextStage, textStageRef); clr(setProbStage, probStageRef)
        let newS2 = -1
        if (sc2 >= S2_THRESHOLDS[0] && sc2 < S2_HIDE_AT)
          for (let i = S2_THRESHOLDS.length - 1; i >= 0; i--)
            if (sc2 >= S2_THRESHOLDS[i]) { newS2 = i; break }
        if (newS2 !== s2StageRef.current) { s2StageRef.current = newS2; setS2Stage(newS2) }

      } else if (scrolled <= S3_END) {
        /* ── Set 3 — clean ── */
        if (canvas) canvas.style.transform = ''
        const sc3 = scrolled - S2_END
        draw3(Math.min(1 + Math.round((sc3 / SET3_SCROLL) * (TOTAL_FRAMES_3 - 1)), TOTAL_FRAMES_3))
        clr(setTextStage, textStageRef); clr(setS2Stage, s2StageRef); clr(setProbStage, probStageRef)

      } else if (scrolled <= PROB_END) {
        /* ── FROZEN: last frame of set3 + problem overlay ── */
        draw3(TOTAL_FRAMES_3)
        const extra = scrolled - S3_END
        if (canvas) canvas.style.transform = `translateY(${Math.min(extra * 0.04, 50)}px)`
        clr(setTextStage, textStageRef); clr(setS2Stage, s2StageRef)

        let newProb = -1
        if (extra >= PROB_HEADING_AT) {
          newProb = 0
          for (let i = PROB_CARD_STARTS.length - 1; i >= 0; i--)
            if (extra >= PROB_CARD_STARTS[i]) { newProb = i + 1; break }
        }
        if (newProb !== probStageRef.current) { probStageRef.current = newProb; setProbStage(newProb) }

      } else if (scrolled <= S4_END) {
        /* ── Set 4 — clean continuation + solution overlay ── */
        if (canvas) canvas.style.transform = ''
        const sc4 = scrolled - PROB_END
        draw4(Math.min(1 + Math.round((sc4 / SET4_SCROLL) * (TOTAL_FRAMES_4 - 1)), TOTAL_FRAMES_4))
        clr(setTextStage, textStageRef); clr(setS2Stage, s2StageRef); clr(setProbStage, probStageRef)
        clr(setRobotStage, robotStageRef)

        // Solution overlay: appears then fades before set4 ends
        let newSol = -1
        if (sc4 >= SOL_HEADING_AT && sc4 < SOL_HIDE_AT) {
          newSol = 0
          if (sc4 >= SOL_LEFT_AT) newSol = 1
          if (sc4 >= SOL_RIGHT_AT) newSol = 2
        }
        if (newSol !== sol4StageRef.current) { sol4StageRef.current = newSol; setSol4Stage(newSol) }

      } else {
        /* ── Robot / Galaxy zone ── */
        draw4(TOTAL_FRAMES_4)
        const extra = scrolled - S4_END

        // 1. Canvas fades in first 220px (2D frame → galaxy transition)
        if (canvas) {
          canvas.style.transform = ''
          canvas.style.opacity = String(Math.max(1 - extra / 220, 0))
        }

        // 2. Parallax: galaxy BG moves up while hand stays pinned
        if (galBgRef.current) {
          const parallax = Math.min(extra * 0.14, 180)
          galBgRef.current.style.transform =
            `perspective(1100px) rotateX(-12deg) translateY(${-parallax}px)`
        }

        clr(setTextStage, textStageRef); clr(setS2Stage, s2StageRef)
        clr(setProbStage, probStageRef); clr(setSol4Stage, sol4StageRef)

        let newRobot = -1
        if (extra >= ROBOT_STAGES[0]) {
          newRobot = 0
          for (let i = ROBOT_STAGES.length - 1; i >= 0; i--)
            if (extra >= ROBOT_STAGES[i]) { newRobot = i; break }
        }
        if (newRobot !== robotStageRef.current) { robotStageRef.current = newRobot; setRobotStage(newRobot) }
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [phaseState, draw1, draw2, draw3, draw4])


  const on = (n) => textStage === n

  return (
    <>
      {/* ── GOO CURSOR ── */}
      <GoooCursor />

      {/* ── NAVBAR — hidden during 3D hero, slides in when scrollable ── */}
      <Navbar visible={phaseState === 'scrollable'} />

      <div ref={wrapperRef} className="page-wrapper">
        <div
          ref={heroRef}
          className={['hero', phaseState === 'idle' ? 'hero-grab' : '', phaseState === 'scrollable' ? 'hero-scrollable' : ''].join(' ')}
        >
          {/* Spline */}
          <div className={`spline-wrap ${phaseState !== 'idle' ? 'spline-hidden' : ''}`}>
            <Spline scene="https://prod.spline.design/NOC53eNgJwIO2nFT/scene.splinecode" />
          </div>

          {/* Frame canvas */}
          <canvas ref={canvasRef} className={['fp-canvas', phaseState !== 'idle' ? 'fp-visible' : ''].join(' ')} />

          {/* Loading bar */}
          {loadPct < 100 && phaseState === 'idle' && (
            <div className="fp-loadbar"><div className="fp-loadbar-fill" style={{ width: `${loadPct}%` }} /></div>
          )}

          {/* Drag hint */}
          {phaseState === 'idle' && (
            <button className="drag-hint" onClick={startAutoplay} aria-label="Drag to play">
              <span className="drag-label">DRAG</span>
              <div className="drag-circle">
                <svg viewBox="0 0 24 24" fill="none" className="drag-svg">
                  <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="drag-line"><div className="drag-line-inner" /></div>
            </button>
          )}

          {/* ══ SET-1 TEXT ══ */}
          {phaseState === 'scrollable' && (
            <div className="txt-overlay">
              <div className={`txt-block txt-left ${on(0) ? 'txt-on' : ''}`}>
                <p className="txt-eye">THE FUTURE OF WORK</p>
                <h2 className="txt-head">
                  <span className="txt-w" style={td(0.05)}><ShinyText text="Redefining" {...SHINE_BASE} /></span>{' '}
                  <span className="txt-w" style={td(0.18)}><ShinyText text="Workforce"  {...SHINE_BASE} /></span>{' '}
                  <span className="txt-w" style={td(0.31)}><ShinyText text="Readiness"  {...SHINE_GRAD} /></span>
                </h2>
              </div>
              <div className={`txt-block txt-right ${on(1) ? 'txt-on' : ''}`}>
                <p className="txt-eye">POWERED BY AI</p>
                <h2 className="txt-head">
                  <span className="txt-w" style={td(0.05)}><ShinyText text="AI-Powered"       {...SHINE_BASE} /></span><br />
                  <span className="txt-w" style={td(0.20)}><ShinyText text="Fitness-for-Duty" {...SHINE_GRAD} /></span>
                </h2>
              </div>
              <div className={`txt-block txt-left ${on(2) ? 'txt-on' : ''}`}>
                <div className="bdg-row">
                  <div className="bdg" style={td(0.05)}><span className="p-dot" /><span>Measured</span></div>
                  <div className="bdg" style={td(0.18)}><span className="v-check">✓</span><span>Verified</span></div>
                  <div className="bdg" style={td(0.31)}><span className="l-track"><span className="l-fill" /></span><span>Continuous</span></div>
                </div>
                <h2 className="txt-head" style={{ marginTop: '1.5rem' }}>
                  <span className="txt-w" style={td(0.10)}><ShinyText text="Measured."   {...SHINE_BASE} /></span>{' '}
                  <span className="txt-w" style={td(0.25)}><ShinyText text="Verified."   {...SHINE_GRAD} /></span>{' '}
                  <span className="txt-w" style={td(0.40)}><ShinyText text="Continuous." {...SHINE_BASE} /></span>
                </h2>
              </div>
              <div className={`txt-block txt-left ${on(3) ? 'txt-on' : ''}`}>
                <h2 className="txt-head-sm">
                  <span className="txt-w" style={td(0.05)}><ShinyText text="An AI-powered system"             {...SHINE_BASE} speed={3.5} /></span><br />
                  <span className="txt-w" style={td(0.22)}><ShinyText text="that evaluates workforce fitness" {...SHINE_GRAD} speed={3} /></span>
                </h2>
                <p className="txt-body">
                  <span className="txt-w" style={td(0.42)}>through advanced cognitive, behavioral,</span><br />
                  <span className="txt-w" style={td(0.56)}>and physical simulations</span>
                </p>
              </div>
            </div>
          )}

          {/* ══ SET-2 CINEMATIC TEXT ══ */}
          {phaseState === 'scrollable' && (
            <div className={`s2-overlay ${s2Stage >= 0 ? 's2-on' : ''}`}>
              <p className="s2-label">THE PROBLEM</p>
              <h1 className="s2-headline">
                {S2_WORDS.map((item, i) => (
                  <span key={i} className={`s2w ${s2Stage >= i ? 's2w-on' : ''}`} style={td(i * 0.05)}>
                    <ShinyText text={item.word} {...(item.accent ? SHINE_ACCENT : SHINE_BASE)} speed={item.accent ? 2 : 3} />
                    {i < S2_WORDS.length - 1 ? ' ' : ''}
                  </span>
                ))}
              </h1>
            </div>
          )}

          {/* ══ PROBLEM SECTION — frozen zone after set3 ══ */}
          {phaseState === 'scrollable' && (
            <div className={`prob-overlay ${probStage >= 0 ? 'prob-on' : ''}`}>
              {/* LightRays background */}
              <LightRays
                raysOrigin="top-center"
                raysColor="#A855F7"
                raysSpeed={0.8}
                lightSpread={1.2}
                rayLength={1.5}
                followMouse={true}
                mouseInfluence={0.08}
                noiseAmount={0.05}
                distortion={0.03}
                fadeDistance={1.2}
              />
              <div className={`prob-heading ${probStage >= 0 ? 'prob-heading-on' : ''}`}>
                <ShinyText text="THE PROBLEM" {...SHINE_BASE} speed={2.5} spread={110} />
              </div>
              <div className="prob-grid">
                {PROBLEM_CARDS.map((card, i) => (
                  <div key={i} className={`prob-col ${probStage >= i + 1 ? 'prob-col-on' : ''}`}>
                    <div className="prob-col-title">
                      <ShinyText text={card.title} {...SHINE_BASE} speed={2.5} />
                    </div>
                    <div className="prob-col-card">
                      <p className="prob-card-desc">{card.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ══ SOLUTION SECTION — during set4 ══ */}
          {phaseState === 'scrollable' && (
            <div className={`sol-overlay ${sol4Stage >= 0 ? 'sol-on' : ''}`}>
              {/* LightRays background — teal/blue for solution */}
              <LightRays
                raysOrigin="top-center"
                raysColor="#7C3AED"
                raysSpeed={0.9}
                lightSpread={1.4}
                rayLength={1.6}
                followMouse={true}
                mouseInfluence={0.1}
                noiseAmount={0.04}
                distortion={0.04}
                fadeDistance={1.3}
              />
              {/* "THE SOLUTION" drops from top */}
              <div className={`sol-heading ${sol4Stage >= 0 ? 'sol-heading-on' : ''}`}>
                <ShinyText text="THE SOLUTION" {...SHINE_GRAD} speed={2.5} spread={110} />
              </div>

              {/* Left side — "A New Standard for" */}
              <div className={`sol-left ${sol4Stage >= 1 ? 'sol-side-on' : ''}`}>
                <p className="sol-eye">OUR APPROACH</p>
                <h2 className="sol-text">
                  <span className="sol-w" style={td(0.00)}><ShinyText text="A New"    {...SHINE_BASE} speed={3} /></span>
                  <span className="sol-w" style={td(0.15)}><ShinyText text="Standard" {...SHINE_BASE} speed={3} /></span>
                  <span className="sol-w" style={td(0.30)}><ShinyText text="for"      {...SHINE_BASE} speed={3} /></span>
                </h2>
              </div>

              {/* Right side — "Workforce Readiness" */}
              <div className={`sol-right ${sol4Stage >= 2 ? 'sol-side-on' : ''}`}>
                <p className="sol-eye">THE OUTCOME</p>
                <h2 className="sol-text">
                  <span className="sol-w" style={td(0.00)}><ShinyText text="Workforce" {...SHINE_GRAD} speed={2.5} /></span>
                  <span className="sol-w" style={td(0.18)}><ShinyText text="Readiness" {...SHINE_GRAD} speed={2.5} /></span>
                </h2>
              </div>
            </div>
          )}

          {/* ══ GALAXY / ROBOT SECTION ══ */}
          {phaseState === 'scrollable' && (
            <div ref={robotOverlayRef} className={`robot-overlay ${robotStage >= 0 ? 'robot-on' : ''}`}>

              {/* ── Layer 0: Galaxy BG parallax ── */}
              <div ref={galBgRef} className="gal-bg">
                <div className="gal-nebula" />
                <div className="gal-stars s1" />
                <div className="gal-stars s2" />
                <div className="gal-stars s3" />
              </div>

              {/* ── Layer 1: Ghost echo + hero text (behind card) ── */}
              <div ref={galHeroRef} className="gal-hero-text-layer">
                <div className="gal-ghost" aria-hidden="true">SYRA</div>
                <h1 className="gal-bg-title">
                  <span className={`gal-bgt-w ${robotStage >= 0 ? 'gal-bgt-on' : ''}`} style={td(0.04)}>SYRA</span>
                  <span className={`gal-bgt-w ${robotStage >= 0 ? 'gal-bgt-on' : ''}`} style={td(0.18)}>Work-Fit</span>
                  <span className={`gal-bgt-w gal-accent ${robotStage >= 0 ? 'gal-bgt-on' : ''}`} style={td(0.32)}>Hub.</span>
                </h1>
              </div>

              {/* ── Layer 2: The physical deep card (GSAP-animated) ── */}
              <div ref={galCardWrapperRef} className="gal-card-wrapper">
                <div ref={galCardRef} className="gal-main-card">

                  {/* Card sheen */}
                  <div ref={galCardSheenRef} className="gal-card-sheen" aria-hidden="true" />

                  {/* ── BG ShinyText words (z:3, BEHIND model-viewer z:5) ── */}
                  <div className="gal-shiny-bg" aria-hidden="true">
                    {[
                      { word: 'SOLVE', stage: 1 },
                      { word: 'DATA', stage: 2 },
                      { word: 'AI', stage: 3 },
                      { word: 'READY', stage: 4 },
                    ].map(({ word, stage }) => (
                      <div
                        key={word}
                        className={`gal-shiny-word ${robotStage === stage ? 'gsw-active' :
                          robotStage > stage ? 'gsw-past' : ''
                          }`}
                      >
                        <ShinyText
                          text={word}
                          speed={2}
                          spread={180}
                          color="rgba(139,92,246,0.18)"
                          shineColor="rgba(168,85,247,0.55)"
                        />
                      </div>
                    ))}
                  </div>

                  {/* ── model-viewer 3D (z:5, in front of shiny words) ── */}
                  {/* @ts-ignore */}
                  <model-viewer
                    ref={modelViewerRef}
                    src="/hand_robot.glb"
                    alt="AI Robot Hand"
                    disable-zoom
                    interaction-prompt="none"
                    shadow-intensity="0"
                    exposure="1.4"
                    environment-image="neutral"
                    camera-orbit="0deg 85deg auto"
                    style={{
                      position: 'absolute',
                      bottom: '-25vh',
                      left: '0',
                      width: '100%',
                      height: '110%',
                      background: 'transparent',
                      '--progress-bar-color': 'transparent',
                      '--poster-color': 'transparent',
                      zIndex: 5,
                    }}
                  />

                  {/* ── Nav bar (z:30) ── */}
                  <div className={`gal-nav ${robotStage >= 1 ? 'gal-nav-on' : ''}`}>
                    <div className="gal-nav-brand">
                      <span className="gal-dot" />
                      <span className="gal-eyebrow" style={{ color: 'rgba(168,85,247,0.9)' }}>THE SOLUTION</span>
                    </div>
                    <div className="gal-slide-dots">
                      {[1, 2, 3, 4].map(s => (
                        <span key={s} className={`gal-sdot ${robotStage === s ? 'gal-sdot-on' : ''}`} />
                      ))}
                    </div>
                    <span className="gal-eyebrow" style={{ color: 'rgba(255,255,255,0.2)' }}>WORK-FIT.AI</span>
                  </div>

                  {/* ══ SLIDE 1 — Brand intro (stage 1) ══ */}
                  <div className={`gal-slide ${robotStage === 1 ? 'gsl-active' : robotStage > 1 ? 'gsl-past' : ''
                    }`}>
                    <div className="gsl-left">
                      <p className="gal-eyebrow" style={{ marginBottom: '1rem' }}>OUR PLATFORM</p>
                      <h2 className="gsl-big">
                        <span style={td(0.0)}>SYRA</span><br />
                        <span style={td(0.1)}>Work-<span className="gal-accent">Fit</span></span><br />
                        <span style={td(0.2)} className="gal-accent">Hub.</span>
                      </h2>
                    </div>
                    <div className="gsl-right">
                      <p className="gal-eyebrow" style={{ marginBottom: '0.8rem', color: 'rgba(255,255,255,0.3)' }}>WHAT WE DO</p>
                      <p className="gsl-body">
                        Transforms fitness-for-duty<br />into a continuous,<br />
                        <span style={{ color: 'rgba(168,85,247,0.85)' }}>data-driven system.</span>
                      </p>
                    </div>
                  </div>

                  {/* ══ SLIDE 2 — Tech (stage 2) ══ */}
                  <div className={`gal-slide ${robotStage === 2 ? 'gsl-active' : robotStage > 2 ? 'gsl-past' : ''
                    }`}>
                    <div className="gsl-left">
                      <p className="gal-eyebrow" style={{ marginBottom: '1rem', color: 'rgba(34,211,238,0.7)' }}>THE TECHNOLOGY</p>
                      <h2 className="gsl-big" style={{ fontSize: 'clamp(2.5rem,5vw,5.5rem)' }}>
                        <span style={td(0.0)}>Using <span style={{ color: 'rgba(34,211,238,0.85)' }}>AI,</span></span><br />
                        <span style={td(0.1)}>simulation</span><br />
                        <span style={td(0.2)}>&amp; vision.</span>
                      </h2>
                    </div>
                    <div className="gsl-right">
                      <p className="gal-eyebrow" style={{ marginBottom: '0.8rem', color: 'rgba(255,255,255,0.3)' }}>HOW IT WORKS</p>
                      <p className="gsl-body">
                        It evaluates employees<br />in <span style={{ color: 'rgba(34,211,238,0.8)' }}>real conditions</span> —<br />
                        not assumptions.
                      </p>
                    </div>
                  </div>

                  {/* ══ SLIDE 3 — Core Values (stage 3) ══ */}
                  <div className={`gal-slide ${robotStage === 3 ? 'gsl-active' : robotStage > 3 ? 'gsl-past' : ''
                    }`}>
                    <div className="gsl-left">
                      <p className="gal-eyebrow" style={{ marginBottom: '1rem', color: 'rgba(168,85,247,0.7)' }}>CORE VALUES</p>
                      <h2 className="gsl-big" style={{ fontSize: 'clamp(2rem,4vw,4.5rem)' }}>
                        <span style={td(0.0)}>What makes</span><br />
                        <span style={td(0.1)}>us <span className="gal-accent">different.</span></span>
                      </h2>
                    </div>
                    <div className="gsl-right gsl-values-col">
                      {[
                        { label: 'Real performance', sub: 'not self-reported data', color: '#a855f7' },
                        { label: 'Continuous monitoring', sub: 'not one-time checks', color: '#6366f1' },
                        { label: 'Objective scoring', sub: 'not subjective judgment', color: '#22d3ee' },
                      ].map((v, i) => (
                        <div key={i} className="gsl-val-row" style={td(i * 0.15)}>
                          <span className="gsl-val-dot" style={{ background: v.color }} />
                          <div>
                            <p className="gsl-val-label">{v.label}</p>
                            <p className="gsl-val-sub">{v.sub}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* ══ SLIDE 4 — CTA (stage 4+) ══ */}
                  <div className={`gal-slide gsl-cta-slide ${robotStage >= 4 ? 'gsl-active' : ''
                    }`}>
                    <div className="gsl-cta-center">
                      <p className="gal-eyebrow" style={{ marginBottom: '1.2rem', textAlign: 'center' }}>START TODAY</p>
                      <h2 className="gsl-cta-title">
                        Ready to<br /><span className="gal-accent">transform</span><br />your workforce?
                      </h2>
                      <button className="gal-cta" style={{ marginTop: '2rem' }}>EXPLORE NOW →</button>
                    </div>
                  </div>

                  {/* ── Bottom bar with slide progress ── */}
                  <div className={`gal-bottom-bar ${robotStage >= 1 ? 'gal-bar-in' : ''}`}>
                    <span className="gal-credit">
                      {['—', 'PLATFORM', 'TECHNOLOGY', 'VALUES', 'START'][Math.min(Math.max(robotStage, 0), 4)]}
                    </span>
                    <span className="gal-credit">WORK-FIT.AI</span>
                  </div>

                </div>
              </div>

            </div>
          )}

        </div>
      </div>

      {/* ── HOW IT WORKS — only mounts after galaxy experience starts ── */}
      {phaseState === 'scrollable' && <HowItWorks />}

      {/* ── SIMULATION SYSTEM — GSAP-powered cinematic section ── */}
      {phaseState === 'scrollable' && <SimulationSection />}

      {/* ── INTELLIGENCE LAYER — word reveal + marquee ── */}
      {phaseState === 'scrollable' && <IntelligenceSection />}

      {/* ── VALUE + INDUSTRIES — madewithgsap clone ── */}
      {phaseState === 'scrollable' && <ValueSection />}

      {/* ── WHY SYRA — Section 9 ── */}
      {phaseState === 'scrollable' && <WhySyraSection />}

      {/* ── FINAL CTA — Section 10 ── */}
      {phaseState === 'scrollable' && <FinalCTASection />}

    </>
  )
}

export default App




