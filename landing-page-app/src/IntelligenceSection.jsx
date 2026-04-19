import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/* ════════════════════════════════════════════════════════
   gsap.com "home-hero__flair" pattern — CORRECT approach

   ONE master timeline per section:
   • Words reveal (clip from y:110%) → timeline position 0
   • Each flair pops IN at the SAME TIME as its word
     using position parameter:  'word1Start'  '<0.1'
   • After tl completes → tl.call() starts float loops
   • Mouse parallax: quickTo x/y with different durations

   "Morph" feel:
   • Flairs come in with scale(0) + big rotation
   • After settling, they pulse (scale 1 → 1.2 → 1)
   • Windmill rotates forever (repeat: -1)
   • Star has color-shift hue rotation
════════════════════════════════════════════════════════ */

/* ─── SVG Flair components ─── */
const StarSVG = () => (
  <svg viewBox="0 0 157 156" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="flair-star-g" cx="0" cy="0" r="1"
        gradientUnits="userSpaceOnUse"
        gradientTransform="translate(124 87) rotate(150) scale(126)">
        <stop stopColor="#FFEBE7" />
        <stop offset="0.67" stopColor="#FF9C7C" />
        <stop offset="1" stopColor="#E76F00" />
      </radialGradient>
    </defs>
    <path fillRule="evenodd" clipRule="evenodd"
      d="M82.2 104L105.5 143.6c2.76 4.69 8.79 6.27 13.49 3.51 4.7-2.74 6.3-8.77 3.58-13.48L99.6 93.9l44.41 11.52c5.27 1.37 10.65-1.78 12.03-7.04 1.39-5.27-1.74-10.66-7-12.07L104.72 74.46l39.55-23.26c4.69-2.76 6.27-8.79 3.53-13.49-2.74-4.7-8.77-6.3-13.49-3.57L94.59 57.08 106.1 12.67c1.37-5.27-1.78-10.65-7.04-12.03-5.26-1.39-10.65 1.74-12.06 7L75.14 51.96 51.88 12.41c-2.76-4.69-8.79-6.27-13.49-3.52-4.7 2.74-6.3 8.77-3.58 13.48l22.96 39.72L13.35 50.58C8.09 49.21 2.71 52.36 1.32 57.62c-1.39 5.26 1.74 10.65 7 12.06l44.32 11.86L13.1 104.8c-4.69 2.76-6.27 8.79-3.53 13.49 2.74 4.7 8.77 6.3 13.49 3.58l39.72-22.95L51.26 143.33c-1.37 5.26 1.78 10.65 7.04 12.03 5.26 1.39 10.65-1.74 12.06-7L82.2 104Z"
      fill="url(#flair-star-g)" />
  </svg>
)

const BoltSVG = () => (
  <svg viewBox="0 0 134 229" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M101 11c1.36 0 2.32 1.33 1.9 2.62L78.67 88.33c-.42 1.29.54 2.62 1.9 2.62h28.41c1.65 0 2.59 1.89 1.59 3.21L10.23 227l29.21-101.29c.37-1.28-.59-2.55-1.92-2.55H7.83c-1.38 0-2.34-1.37-1.88-2.67L44.14 12.33C44.42 11.53 45.17 11 46.02 11H101Z"
      stroke="#0AE448" strokeWidth="3" fill="#0AE448" />
  </svg>
)

const WindmillSVG = () => (
  <svg viewBox="0 0 62 63" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="flair-wm-g" cx="0" cy="0" r="1"
        gradientUnits="userSpaceOnUse"
        gradientTransform="rotate(-142 24.3 16.3) scale(34.57)">
        <stop stopColor="#F0FCFF" />
        <stop offset="0.67" stopColor="#9BEDFF" />
        <stop offset="1" stopColor="#00BAE2" />
      </radialGradient>
    </defs>
    <path fill="url(#flair-wm-g)"
      d="m34.25 27.53 10.2-13.2a.26.26 0 0 1 .36-.05L61.76 27.37a.26.26 0 0 1 .05.37c-7.39 9.34-20.88 11.07-30.39 3.92l16.97 13.11a.26.26 0 0 1 .05.36L35.34 62.08a.26.26 0 0 1-.36.05c-9.41-7.44-11.1-21.09-3.75-30.62L17.98 48.61a.26.26 0 0 1-.36.05L.66 35.63a.26.26 0 0 1-.05-.37C8 26.93 21.5 25.19 31 32.34l-16.94-13.08a.26.26 0 0 1-.04-.36L27.12.94a.26.26 0 0 1 .36-.05c8.08 6.39 10.47 17.36 6.33 26.36-.13.28.25.51.44.28Z" />
  </svg>
)

const BubbleSVG = () => (
  <svg viewBox="0 0 23 23" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="flair-bub-g" cx="0" cy="0" r="1"
        gradientUnits="userSpaceOnUse"
        gradientTransform="rotate(-31.56 22.63 3.05) scale(17.06 11.4)">
        <stop stopColor="#FFD9B0" />
        <stop offset="0.81" stopColor="#FD9F3B" />
        <stop offset="1" stopColor="#FF8709" />
      </radialGradient>
    </defs>
    <path fill="url(#flair-bub-g)" fillRule="evenodd" clipRule="evenodd"
      d="M7.96 10.05a4.37 4.37 0 0 1-.89-.17c-2.33-.7-3.64-3.17-2.93-5.53C4.85 2 7.31.66 9.63 1.36c2.33.7 3.64 3.17 2.93 5.53-.06.2-.13.39-.21.57l.46.14c.03-.2.08-.4.14-.6.71-2.35 3.17-3.69 5.49-3 2.33.7 3.64 3.18 2.93 5.53-.71 2.35-3.17 3.69-5.49 3a4.38 4.38 0 0 1-.75-.3l-.1.33c.26.03.53.08.79.16 2.33.7 3.64 3.18 2.93 5.53-.71 2.35-3.17 3.69-5.49 3-2.33-.7-3.64-3.17-2.93-5.53a4.51 4.51 0 0 1 .35-.85l-.54-.16c-.03.27-.08.53-.16.8-.71 2.35-3.17 3.69-5.5 3-2.33-.7-3.64-3.17-2.93-5.53C2.22 9 4.68 7.66 7 8.37c.3.09.57.21.84.35l.08-.28Z" />
  </svg>
)

const SquiggleSVG = () => (
  <svg viewBox="0 0 120 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M5,20 C15,5 25,35 35,20 C45,5 55,35 65,20 C75,5 85,35 95,20 C105,5 115,35 120,20"
      stroke="#a855f7" strokeWidth="5" strokeLinecap="round" fill="none" />
  </svg>
)

const DiamondSVG = () => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="8" width="32" height="32" rx="5"
      fill="#FAF005" transform="rotate(45 24 24)" />
  </svg>
)

/* ─── Key points & marquee data ─── */
const KEY_POINTS = [
  { id: 'kp1', icon: '◈', label: 'Unified readiness scoring',      color: '#a855f7' },
  { id: 'kp2', icon: '◈', label: 'Real-time performance insights', color: '#22d3ee' },
  { id: 'kp3', icon: '◈', label: 'Early risk detection',           color: '#4ade80' },
  { id: 'kp4', icon: '◈', label: 'Decision-ready outputs',         color: '#f97316' },
]
const MARQUEE_TEXT = 'Unified Readiness Scoring · Real-time Insights · Early Risk Detection · Decision-Ready Outputs · '

/* ─── Word-split component ─── */
function WordSplit({ text, className = '' }) {
  return (
    <span className={className} aria-hidden="true">
      {text.split(' ').map((word, i, arr) => (
        <span key={i} className="il-word">
          <span className="il-word-inner">{word}</span>
          {i < arr.length - 1 ? <span className="il-word-space">&nbsp;</span> : null}
        </span>
      ))}
    </span>
  )
}

export default function IntelligenceSection() {
  const sectionRef = useRef(null)
  const marqueeRef = useRef(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {

      /* ══════════════════════════════════════════
         STEP 1: SET ALL INITIAL STATES
         Everything hidden before timeline fires
      ══════════════════════════════════════════ */
      // Text words — clipped below (overflow: hidden on .il-word)
      gsap.set('.il-word-inner',   { y: '110%', rotation: 5 })
      gsap.set('.il-highlight-tag', { scaleX: 0, transformOrigin: 'left center' })

      // Flairs — all hidden above their resting position
      gsap.set('.il-flair--star',     { autoAlpha: 0, scale: 0, rotation: -60, y: -30 })
      gsap.set('.il-flair--bolt',     { autoAlpha: 0, scale: 0, y: -50 })
      gsap.set('.il-flair--windmill', { autoAlpha: 0, scale: 0, rotation: 120 })
      gsap.set('.il-flair--bubble',   { autoAlpha: 0, scale: 0, rotation: 45 })
      gsap.set('.il-flair--squiggle', { autoAlpha: 0, scaleX: 0, transformOrigin: 'left center' })
      gsap.set('.il-flair--diamond',  { autoAlpha: 0, scale: 0, rotation: -90 })
      gsap.set('.il-flair--pill',     { autoAlpha: 0, x: -40 })

      // Other elements
      gsap.set('.il-eyebrow-row',  { autoAlpha: 0, y: 16 })
      gsap.set('.il-section-rule', { scaleX: 0, transformOrigin: 'left center' })
      gsap.set('.il-kp',           { x: -70, autoAlpha: 0 })

      /* ══════════════════════════════════════════
         STEP 2: MASTER TIMELINE
         One timeline coordinates EVERYTHING.
         Words + flairs in perfect sync using
         GSAP timeline position parameter (skill):
           '<'     = same start as previous
           '<0.2'  = 0.2s after previous start
           'label' = at named label
      ══════════════════════════════════════════ */
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#il-headline-wrap',
          start: 'top 72%',
          once: true,   // ← NOT scrubbed — plays as animated sequence
        },
        defaults: { ease: 'expo.out', duration: 0.9 },
        onComplete() {
          /* ── STEP 3: After all reveals → start float loops ── */
          startFloatLoops()
          startWindmillSpin()
        },
      })

      /* ── Timeline labels for readability ── */
      tl.addLabel('eyebrow', 0)
      tl.addLabel('line1',   0.25)
      tl.addLabel('line2',   0.95)
      tl.addLabel('extras',  1.4)

      /* ── Eyebrow + rule ── */
      tl.to('.il-eyebrow-row',  { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 'eyebrow')
      tl.to('.il-section-rule', { scaleX: 1, duration: 1.2 }, 'eyebrow+=0.1')

      /* ─────────────────────────────────────────
         LINE 1: "From" + "Data" + "to"
         FLAIR TIMING (skill position param '<'):
           Star  → same start as "From" word
           Bolt  → 0.2s after line1 (= "Data")
           Windmill → 0.45s after line1 (= "to")
      ───────────────────────────────────────── */
      tl.to('.il-word-line-1 .il-word-inner', {
        y: 0, rotation: 0,
        stagger: { each: 0.12, from: 'start' },
        duration: 1,
      }, 'line1')

      tl.to('.il-highlight-tag', { scaleX: 1, duration: 0.7, ease: 'expo.out' }, 'line1+=0.18')

      /* Star pops in with "From" */
      tl.to('.il-flair--star', {
        autoAlpha: 1, scale: 1, rotation: 0, y: 0,
        ease: 'back.out(3)', duration: 0.75,
      }, 'line1+=0.05')

      /* Bolt drops in with "Data" */
      tl.to('.il-flair--bolt', {
        autoAlpha: 1, scale: 1, y: 0,
        ease: 'back.out(4)', duration: 0.7,
      }, 'line1+=0.22')

      /* Windmill spins in with "to" */
      tl.to('.il-flair--windmill', {
        autoAlpha: 1, scale: 1, rotation: 0,
        ease: 'back.out(3)', duration: 0.75,
      }, 'line1+=0.46')

      /* ─────────────────────────────────────────
         LINE 2: "Decisions"
         FLAIR TIMING:
           Bubble  → same start as line2
           Pill    → 0.12s after line2
           Squiggle unrolls → 0.25s after line2
           Diamond → 0.3s after line2
      ───────────────────────────────────────── */
      tl.to('.il-word-line-2 .il-word-inner', {
        y: 0, rotation: 0,
        stagger: { each: 0.12, from: 'start' },
        duration: 1.1,
      }, 'line2')

      tl.to('.il-flair--bubble', {
        autoAlpha: 1, scale: 1, rotation: 0,
        ease: 'back.out(3)', duration: 0.7,
      }, 'line2+=0.08')

      tl.to('.il-flair--pill', {
        autoAlpha: 1, x: 0,
        ease: 'expo.out', duration: 0.65,
      }, 'line2+=0.18')

      /* Squiggle "draws" in left→right */
      tl.to('.il-flair--squiggle', {
        autoAlpha: 1, scaleX: 1,
        ease: 'expo.out', duration: 0.85,
      }, 'line2+=0.28')

      tl.to('.il-flair--diamond', {
        autoAlpha: 1, scale: 1, rotation: 0,
        ease: 'back.out(4)', duration: 0.65,
      }, 'line2+=0.35')

      /* ── Post-reveal: PULSE each flair (morph feel) ── */
      tl.to('.il-flair', {
        scale: 1.15,
        ease: 'power2.out',
        duration: 0.25,
        stagger: { each: 0.06, from: 'random' },
      }, 'extras')
      tl.to('.il-flair', {
        scale: 1,
        ease: 'elastic.out(1, 0.4)',
        duration: 0.6,
        stagger: { each: 0.06, from: 'random' },
      }, 'extras+=0.25')

      /* ── Copy paragraph ── */
      tl.to('.il-copy .il-word-inner', {
        y: 0, rotation: 0,
        stagger: { each: 0.035, from: 'start' },
        ease: 'power3.out', duration: 0.55,
      }, 'extras')

      /* ── Key points ── */
      tl.to('.il-kp', {
        x: 0, autoAlpha: 1,
        stagger: { each: 0.14, from: 'start' },
        ease: 'expo.out', duration: 1,
      }, 'extras+=0.15')

      /* ══════════════════════════════════════════
         FLOAT LOOPS — start after tl.onComplete
         Each flair floats independently
         (different durations = natural depth feel)
      ══════════════════════════════════════════ */
      function startFloatLoops() {
        gsap.utils.toArray('.il-flair').forEach((f, i) => {
          const dur  = gsap.utils.random(2.4, 5)
          const yAmt = gsap.utils.random(14, 24)
          const xAmt = gsap.utils.random(6, 14)
          const rot  = gsap.utils.random(8, 16)
          gsap.to(f, {
            y:        `+=${yAmt}`,
            x:        `+=${xAmt}`,
            rotation: `+=${rot}`,
            duration: dur,
            ease:     'sine.inOut',
            repeat:   -1,
            yoyo:     true,
            delay:    i * 0.22,
          })
        })
      }

      function startWindmillSpin() {
        gsap.to('.il-flair--windmill svg', {
          rotation: 360,
          transformOrigin: 'center center',
          duration: 3.2,
          ease: 'none',
          repeat: -1,
        })
      }

      /* ══════════════════════════════════════════
         MOUSE PARALLAX
         quickTo per flair — 7 different speeds
         for a depth/layering feel
         (skill: gsap.quickTo for smooth tracking)
      ══════════════════════════════════════════ */
      const SPEEDS = [0.06, 0.10, 0.15, 0.04, 0.18, 0.08, 0.12]
      const allFlairs = gsap.utils.toArray('.il-flair')
      const qtx = allFlairs.map((f, i) =>
        gsap.quickTo(f, 'x', { duration: 0.3 + i * 0.06, ease: 'power2.out' })
      )
      const qty = allFlairs.map((f, i) =>
        gsap.quickTo(f, 'y', { duration: 0.3 + i * 0.06, ease: 'power2.out' })
      )

      const onMouse = (e) => {
        const dx = e.clientX - window.innerWidth  / 2
        const dy = e.clientY - window.innerHeight / 2
        allFlairs.forEach((_, i) => {
          const s = SPEEDS[i % SPEEDS.length]
          qtx[i](dx * s)
          qty[i](dy * s)
        })
      }
      el.addEventListener('mousemove', onMouse)

      /* ══════════════════════════════════════════
         MARQUEE — infinite scroll loop
      ══════════════════════════════════════════ */
      const track = marqueeRef.current
      if (track) {
        gsap.to(track, { x: '-50%', duration: 28, ease: 'none', repeat: -1 })
      }

      /* ── Stat counters ── */
      gsap.utils.toArray('.il-stat-num').forEach((counter) => {
        const target = Number(counter.dataset.target)
        ScrollTrigger.create({
          trigger: counter,
          start: 'top 80%',
          once: true,
          onEnter: () => {
            gsap.fromTo(counter,
              { textContent: 0 },
              {
                textContent: target, duration: 1.8, ease: 'power2.out',
                snap: { textContent: 1 },
                onUpdate() { counter.textContent = Math.round(+counter.textContent) + '%' },
              }
            )
          },
        })
      })

      /* ── Ambient orbs ── */
      gsap.to('.il-orb-a', { y: -40, x: 18,  scale: 1.1, duration: 7,   ease: 'sine.inOut', repeat: -1, yoyo: true })
      gsap.to('.il-orb-b', { y: 35,  x: -22, scale: 0.9, duration: 9.5, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 2 })

    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="il-section"
      id="intelligence-layer"
      aria-label="Intelligence Layer – Simplified Scoring"
    >

      {/* ── Ambient BG ── */}
      <div className="il-bg" aria-hidden="true">
        <div className="il-orb il-orb-a" />
        <div className="il-orb il-orb-b" />
        <div className="il-bg-gradient-line" />
      </div>

      <div className="il-container">

        {/* ── Eyebrow ── */}
        <div className="il-eyebrow-row">
          <span className="il-eyebrow-dot" />
          <span className="il-eyebrow-label">INTELLIGENCE LAYER</span>
          <span className="il-eyebrow-sep"> · </span>
          <span className="il-eyebrow-label">SIMPLIFIED SCORING</span>
        </div>
        <div className="il-section-rule" />

        {/* ══════════════════════════════════════════
            HEADLINE WRAP — flairs live INSIDE here
            position: relative → flairs are absolute
            GSAP targets them as part of the timeline
        ══════════════════════════════════════════ */}
        <div className="il-headline-wrap" id="il-headline-wrap">

          {/* ── FLAIR ANCHORS — positioned around the words ── */}

          {/* STAR — top-left, above "From" */}
          <div className="il-flair-anchor il-flair-anchor--tl">
            <div className="il-flair il-flair--star"><StarSVG /></div>
          </div>

          {/* BOLT — top-center, above "Data" */}
          <div className="il-flair-anchor il-flair-anchor--tc">
            <div className="il-flair il-flair--bolt"><BoltSVG /></div>
          </div>

          {/* WINDMILL — top-right, above "to" */}
          <div className="il-flair-anchor il-flair-anchor--tr">
            <div className="il-flair il-flair--windmill"><WindmillSVG /></div>
          </div>

          {/* BUBBLE — bottom-left, near start of "Decisions" */}
          <div className="il-flair-anchor il-flair-anchor--bl">
            <div className="il-flair il-flair--bubble"><BubbleSVG /></div>
          </div>

          {/* SQUIGGLE — bottom-right, after "Decisions" */}
          <div className="il-flair-anchor il-flair-anchor--br">
            <div className="il-flair il-flair--squiggle"><SquiggleSVG /></div>
          </div>

          {/* DIAMOND — mid-right */}
          <div className="il-flair-anchor il-flair-anchor--mr">
            <div className="il-flair il-flair--diamond"><DiamondSVG /></div>
          </div>

          {/* PILL — mid-left */}
          <div className="il-flair-anchor il-flair-anchor--ml">
            <div className="il-flair il-flair--pill" style={{ '--pill-color': '#a855f7' }}>
              <span>AI-Powered</span>
            </div>
          </div>

          {/* ── Headline text ── */}
          <h2 className="il-headline" aria-label="From Data to Decisions">
            <div className="il-word-line il-word-line-1">
              <div className="il-head-word">
                <WordSplit text="From" />
              </div>
              <div className="il-head-word il-head-highlighted">
                <span className="il-highlight-tag" aria-hidden="true" />
                <WordSplit text="Data" className="il-highlight-text" />
              </div>
              <div className="il-head-word il-head-to">
                <WordSplit text="to" />
              </div>
            </div>
            <div className="il-word-line il-word-line-2">
              <div className="il-head-word">
                <WordSplit text="Decisions" className="il-grad-text" />
              </div>
            </div>
          </h2>
        </div>

        {/* ── Body copy ── */}
        <p className="il-copy" aria-label="SYRA translates complex performance signals into clear readiness insights — enabling faster, smarter decisions.">
          <WordSplit text="SYRA translates complex performance signals into clear readiness insights — enabling faster, smarter decisions." />
        </p>

        {/* ── Two-column: key points + stats ── */}
        <div className="il-bottom-row">
          <div className="il-key-points">
            {KEY_POINTS.map((kp) => (
              <div key={kp.id} className="il-kp">
                <span className="il-kp-dot" style={{ color: kp.color }}>{kp.icon}</span>
                <span className="il-kp-label">{kp.label}</span>
                <span className="il-kp-arrow" style={{ color: kp.color }}>→</span>
              </div>
            ))}
          </div>
          <div className="il-stats">
            <div className="il-stat">
              <div className="il-stat-num" data-target="94">0%</div>
              <div className="il-stat-desc">Readiness Accuracy</div>
            </div>
            <div className="il-stat">
              <div className="il-stat-num" data-target="3">0%</div>
              <div className="il-stat-desc">Decision Speed</div>
            </div>
            <div className="il-stat il-stat-wide">
              <div className="il-stat-label-row">
                <span className="il-stat-badge" style={{ background:'#a855f711',color:'#a855f7',borderColor:'#a855f733' }}>Cognitive</span>
                <span className="il-stat-badge" style={{ background:'#22d3ee11',color:'#22d3ee',borderColor:'#22d3ee33' }}>Situational</span>
                <span className="il-stat-badge" style={{ background:'#4ade8011',color:'#4ade80',borderColor:'#4ade8033' }}>Ghost</span>
              </div>
              <div className="il-stat-desc il-stat-desc-wide">Unified across all simulation types</div>
            </div>
          </div>
        </div>

      </div>

      {/* ── Infinite marquee ── */}
      <div className="il-marquee-wrap" aria-hidden="true">
        <div className="il-marquee-track" ref={marqueeRef}>
          {[0, 1].map((n) => (
            <span key={n} className="il-marquee-content">{MARQUEE_TEXT}</span>
          ))}
        </div>
      </div>

    </section>
  )
}
