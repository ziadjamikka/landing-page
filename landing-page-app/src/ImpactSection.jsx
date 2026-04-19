import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin)

/* ─────────────────────────────────────────────
   GSAP CodePen SVG pattern — adapted for SYRA
   • Starburst (#bang) — polygon star + gradient
   • Organic blob (#wiggle) — bezier path + gradient
   • Spinning crescent (#spin) — arc shape
   • Sprinkles — circles, rects, pills, lightning
   • DrawSVG simulation — strokeDashoffset
   • Plane on MotionPath
   • Confetti explosion — physics simulation
   • SplitText chars — manual span split
   • elastic.out text spread (like #free / #all)
───────────────────────────────────────────── */

/* ── 12-point star polygon generator (like CodePen #bang polygon) ── */
function starPts(cx, cy, r1, r2, n) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = (i * Math.PI / n) - Math.PI / 2
    const r = i % 2 === 0 ? r1 : r2
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')
}

/* ── Confetti shapes ─ all centered at (0,0), parent translate(700,360) ── */
const CONFETTI = [
  { id: 'cf1',  type: 'circle', r: 14,   fill: '#FAF005' },
  { id: 'cf2',  type: 'circle', r: 20,   fill: '#22d3ee' },
  { id: 'cf3',  type: 'circle', r: 10,   fill: '#f97316' },
  { id: 'cf4',  type: 'circle', r: 16,   fill: '#a855f7' },
  { id: 'cf5',  type: 'circle', r: 9,    fill: '#4ade80' },
  { id: 'cf6',  type: 'circle', r: 22,   fill: '#FEC5FB' },
  { id: 'cf7',  type: 'rect',   w: 24, h: 24, rx: 4,  fill: '#397DFF' },
  { id: 'cf8',  type: 'rect',   w: 14, h: 36, rx: 6,  fill: '#FF783E' },
  { id: 'cf9',  type: 'rect',   w: 36, h: 14, rx: 6,  fill: '#BAA5F5' },
  { id: 'cf10', type: 'rect',   w: 20, h: 20, rx: 3,  fill: '#05F34A' },
  { id: 'cf11', type: 'rect',   w: 12, h: 30, rx: 6,  fill: '#FEC5FB' },
  { id: 'cf12', type: 'star',   r1: 20, r2: 9, n: 5, fill: '#FAF005' },
  { id: 'cf13', type: 'star',   r1: 16, r2: 7, n: 5, fill: '#f97316' },
  { id: 'cf14', type: 'star',   r1: 14, r2: 6, n: 4, fill: '#22d3ee' },
  { id: 'cf15', type: 'rect',   w: 40, h: 14, rx: 7,  fill: '#22d3ee' },
  { id: 'cf16', type: 'rect',   w: 14, h: 40, rx: 7,  fill: '#a855f7' },
  { id: 'cf17', type: 'circle', r: 11,   fill: '#0AE448' },
  { id: 'cf18', type: 'circle', r: 13,   fill: '#f97316' },
  { id: 'cf19', type: 'star',   r1: 12, r2: 5, n: 6, fill: '#a855f7' },
  { id: 'cf20', type: 'circle', r: 17,   fill: '#FF783E' },
]

/* ── Static sprinkle positions (scattered around SVG) ── */
const SPRINKLES = [
  { id: 'sk1',  cx: 298,  cy: 152, r: 24,  fill: '#FAF005',  type: 'circle' },
  { id: 'sk2',  cx: 1108, cy: 182, r: 38,  fill: '#FAF005',  type: 'circle' },
  { id: 'sk3',  cx: 210,  cy: 500, r: 20,  fill: '#22d3ee',  type: 'circle' },
  { id: 'sk4',  cx: 1195, cy: 458, r: 26,  fill: '#a855f7',  type: 'circle' },
  { id: 'sk5',  cx: 460,  cy: 98,  r: 16,  fill: '#05F34A',  type: 'circle' },
  { id: 'sk6',  cx: 910,  cy: 580, r: 18,  fill: '#f97316',  type: 'circle' },
  { id: 'sk7',  x: 175,  y: 285, w: 58, h: 58, rx: 8, rot: 28, fill: '#397DFF', type: 'rect' },
  { id: 'sk8',  x: 1050, y: 502, w: 42, h: 56, rx: 6, rot: -18, fill: '#FF783E', type: 'rect' },
  { id: 'sk9',  x: 300,  y: 536, w: 115, h: 30, rx: 15, rot: 12, fill: '#BAA5F5', type: 'rect' },
  { id: 'sk10', x: 958,  y: 116, w: 86, h: 24, rx: 12, rot: -22, fill: '#FEC5FB', type: 'rect' },
  { id: 'sk11', x: 152,  y: 160, w: 40, h: 16, rx: 8,  rot: 18,  fill: '#A6CFE7', type: 'rect' },
  { id: 'sk12', x: 1190, y: 310, w: 16, h: 40, rx: 8,  rot: -10, fill: '#FF783E', type: 'rect' },
]

function ConfettiShape({ def }) {
  const { type, fill } = def
  if (type === 'circle') return <circle cx={0} cy={0} r={def.r} fill={fill} />
  if (type === 'rect')   return <rect x={-def.w/2} y={-def.h/2} width={def.w} height={def.h} rx={def.rx||0} fill={fill} />
  if (type === 'star')   return <polygon points={starPts(0, 0, def.r1, def.r2, def.n)} fill={fill} />
  return null
}

function Sprinkle({ sk }) {
  if (sk.type === 'circle') return <circle cx={sk.cx} cy={sk.cy} r={sk.r} fill={sk.fill} />
  if (sk.type === 'rect') {
    const cx = sk.x + sk.w / 2, cy = sk.y + sk.h / 2
    return (
      <rect
        x={sk.x} y={sk.y} width={sk.w} height={sk.h} rx={sk.rx||6} fill={sk.fill}
        transform={sk.rot ? `rotate(${sk.rot},${cx},${cy})` : undefined}
      />
    )
  }
  return null
}

export default function ImpactSection() {
  const sectionRef = useRef(null)
  const svgRef     = useRef(null)
  const leftRef    = useRef(null)
  const rightRef   = useRef(null)

  useEffect(() => {
    const el  = sectionRef.current
    const svg = svgRef.current
    if (!el || !svg) return

    const ctx = gsap.context(() => {

      /* ══════════════════════════════════════════
         DRAWSVG SIMULATION (skill pattern):
         getTotalLength → strokeDasharray + offset
         (same as DrawSVGPlugin.from(el, 0))
      ══════════════════════════════════════════ */
      const curvePath = svg.querySelector('#imp-curve')
      const curvePath2 = svg.querySelector('#imp-curve-2')
      if (curvePath) {
        const len = curvePath.getTotalLength()
        gsap.set(curvePath, { strokeDasharray: len, strokeDashoffset: len })
      }
      if (curvePath2) {
        const len2 = curvePath2.getTotalLength()
        gsap.set(curvePath2, { strokeDasharray: len2, strokeDashoffset: len2 })
      }

      /* ── Initial states ── */
      gsap.set('#imp-bang',    { scale: 0, transformOrigin: '700px 360px' })
      gsap.set('#imp-wiggle',  { scale: 0, transformOrigin: '700px 360px' })
      gsap.set('#imp-spin',    { scale: 0, rotation: 70, transformOrigin: '700px 360px' })
      gsap.set('#imp-plane',   { autoAlpha: 0 })
      gsap.set('.imp-sk',      { scale: 0, transformOrigin: 'center center' })
      gsap.set('.imp-cf',      { x: 0, y: 0, scale: 0, autoAlpha: 0 })

      /* Text chars: random y drop (like CodePen .from([free.chars, all.chars]) ) */
      gsap.set('.imp-char', {
        y: () => gsap.utils.random([-500, -400, 400, 500]),
        rotation: () => gsap.utils.random(-30, 30),
        autoAlpha: 0,
      })

      /* ══════════════════════════════════════════
         MAIN TIMELINE — mirrors CodePen structure
      ══════════════════════════════════════════ */
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 70%',
          once : true,
        },
        delay: 0.3,
        defaults: { ease: 'expo.out' },
      })

      tl.addLabel('explode', 0.9)
      tl.addLabel('flight',  1.2)

      /* ─ Text chars fly in (like #free.chars + #all.chars) ─ */
      tl.to('.imp-char', {
        y: 0, rotation: 0, autoAlpha: 1,
        duration: 0.8,
        stagger: { from: 'random', amount: 0.35 },
      }, 0)

      /* ─ Bang/starburst scales in with back.out(3) ─ */
      tl.to('#imp-bang', {
        scale: 1, ease: 'back.out(3)', duration: 0.7,
      }, 'explode')

      /* ─ Wiggle blob scales in back.out(4) ─ */
      tl.to('#imp-wiggle', {
        scale: 1, ease: 'back.out(4)', duration: 0.65,
      }, 'explode+=0.1')

      /* ─ Spin crescent rotates and scales in ─ */
      tl.to('#imp-spin', {
        scale: 1, rotation: 0, ease: 'back.out(4)', duration: 0.6,
      }, 'explode+=0.05')

      /* ─ Text words spread apart elastically (like #free / #all) ─ */
      tl.to(leftRef.current, {
        x: -90, ease: 'elastic.out(1, 0.4)', duration: 2.2,
      }, 'explode')
      tl.to(rightRef.current, {
        x: 90, ease: 'elastic.out(1, 0.4)', duration: 2.2,
      }, 'explode')

      /* ─ Confetti explode outward — physics simulation ─ */
      tl.to('.imp-cf', {
        autoAlpha: 1,
        scale: () => gsap.utils.random(0.6, 1.6),
        x: () => gsap.utils.random(-560, 560),
        y: () => gsap.utils.random(-350, 350),
        rotation: () => gsap.utils.random(-360, 360),
        duration: () => gsap.utils.random(1.3, 2.4),
        ease: 'power2.out',
        stagger: { each: 0.04, from: 'center' },
      }, 'explode+=0.15')
      /* fade confetti out after explosion */
      tl.to('.imp-cf', {
        autoAlpha: 0, duration: 0.8, ease: 'power2.in',
      }, 'explode+=2.2')

      /* ─ Sprinkles pop in (like CodePen .sprinkle class) ─ */
      tl.to('.imp-sk', {
        scale: 1, ease: 'back.out(3)',
        stagger: { each: 0.07, from: 'start' },
        duration: 0.55,
      }, 'explode')

      /* ─ DrawSVG simulation — path reveals (like DrawSVGPlugin) ─ */
      if (curvePath)  tl.to(curvePath,  { strokeDashoffset: 0, ease: 'power2.out', duration: 0.9 }, 'explode+=0.2')
      if (curvePath2) tl.to(curvePath2, { strokeDashoffset: 0, ease: 'power2.out', duration: 0.7 }, 'flight')

      /* ─ Plane flies along MotionPath (gsap-plugins MotionPathPlugin) ─ */
      tl.set('#imp-plane', { autoAlpha: 1 }, 'flight')
      tl.from('#imp-plane', {
        duration  : 1.6,
        ease      : 'sine.inOut',
        scale     : 0.25,
        motionPath: {
          path       : '#imp-curve',
          align      : '#imp-curve',
          alignOrigin: [0.5, 0.5],
          autoRotate : 180,
          start      : 1,
          end        : 0,
        },
      }, 'flight')
      tl.to('#imp-plane', { autoAlpha: 0, duration: 0.25 }, 'flight+=1.6')

      /* ─ FFD double-arrow slides in from left (like CodePen #ffd) ─ */
      tl.from('#imp-arrow', {
        xPercent: -700, autoAlpha: 0, duration: 0.6, ease: 'back.out(2)',
      }, 'explode+=0.1')

      /* ══════════════════════════════════════════
         AMBIENT LOOPS (independent of timeline)
      ══════════════════════════════════════════ */
      /* Starburst slow continuous rotation */
      gsap.to('#imp-bang', {
        rotation: 360,
        transformOrigin: '700px 360px',
        duration: 80,
        ease: 'none',
        repeat: -1,
        delay: 1,
      })

      /* Wiggle pulse breathe */
      gsap.to('#imp-wiggle', {
        scale: 1.05,
        transformOrigin: '700px 360px',
        duration: 3.5,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        delay: 1,
      })

      /* Score number count up */
      ScrollTrigger.create({
        trigger: '#imp-score',
        start: 'top 75%',
        once: true,
        onEnter: () => {
          const el = document.querySelector('#imp-score')
          gsap.fromTo(el, { textContent: 0 }, {
            textContent: 94,
            duration: 1.8,
            ease: 'power2.out',
            snap: { textContent: 1 },
            onUpdate() { if (el) el.textContent = Math.round(+el.textContent) },
          })
        },
      })

    }, sectionRef)

    return () => ctx.revert()
  }, [])

  /* ─── Char splitter ─── */
  const toChars = (word) =>
    word.split('').map((ch, i) => (
      <span key={i} className="imp-char"
        style={{ display: 'inline-block', willChange: 'transform' }}>
        {ch === ' ' ? '\u00A0' : ch}
      </span>
    ))

  return (
    <section ref={sectionRef} className="imp-section" id="impact-cta">

      {/* ── Ambient background ── */}
      <div className="imp-ambient" aria-hidden="true">
        <div className="imp-amb-orb imp-amb-1" />
        <div className="imp-amb-orb imp-amb-2" />
      </div>

      {/* ── Eyebrow ── */}
      <p className="imp-eyebrow">
        <span className="imp-eyebrow-dot" />
        SYRA PLATFORM
        <span className="imp-eyebrow-sep"> · </span>
        READY TO TRANSFORM
      </p>

      {/* ── Main scene: text + SVG + text ── */}
      <div
        className="imp-scene"
        role="img"
        aria-label="Built Different — SYRA's 94% readiness accuracy with explosive SVG graphic"
      >
        {/* Left word (like CodePen #free) */}
        <span className="imp-word imp-word-left" id="imp-left" ref={leftRef}>
          {toChars('Built')}
        </span>

        {/* ── CENTRAL SVG — all the magic ── */}
        <svg
          ref={svgRef}
          id="imp-svg"
          viewBox="0 0 1400 720"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            {/* Bang — orange → pink (CodePen paint0) */}
            <linearGradient id="imp-grad-bang" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%"   stopColor="#FF8709" />
              <stop offset="100%" stopColor="#F7BDF8" />
            </linearGradient>
            {/* Wiggle — dark blue → purple (CodePen paint1) */}
            <linearGradient id="imp-grad-wiggle" x1="0%" y1="0%" x2="100%" y2="50%">
              <stop offset="0%"   stopColor="#0A157A" />
              <stop offset="100%" stopColor="#9D95FF" />
            </linearGradient>
            {/* Spin crescent — pink → cyan (CodePen paint2) */}
            <linearGradient id="imp-grad-spin" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%"   stopColor="#FEC5FB" />
              <stop offset="100%" stopColor="#00BAE2" />
            </linearGradient>
            {/* Score ring */}
            <linearGradient id="imp-grad-ring" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%"   stopColor="#a855f7" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
          </defs>

          {/* ═══ BANG / Starburst (CodePen #bang polygon) ═══ */}
          <g id="imp-bang">
            <polygon
              points={starPts(700, 360, 215, 88, 12)}
              fill="url(#imp-grad-bang)"
              opacity="0.92"
            />
            {/* Inner star layer — texture depth */}
            <polygon
              points={starPts(700, 360, 160, 65, 12)}
              fill="url(#imp-grad-bang)"
              opacity="0.25"
            />
          </g>

          {/* ═══ WIGGLE blob (CodePen #wiggle organic path) ═══ */}
          <g id="imp-wiggle">
            <path
              d="M700,188 C882,138 1005,254 988,378 C972,502 882,572 752,582 C622,592 502,518 486,402 C470,286 538,208 644,191 C674,185 692,191 700,188 Z"
              fill="url(#imp-grad-wiggle)"
              opacity="0.52"
            />
          </g>

          {/* ═══ SPIN crescent (CodePen #spin arc) ═══ */}
          <g id="imp-spin">
            <path
              d="M1118,348 C1119,302 1106,261 1082,230 C1067,211 1070,186 1096,187 C1149,189 1192,254 1192,348 C1192,442 1149,507 1096,509 C1070,510 1067,485 1082,466 C1106,435 1119,394 1118,348 Z"
              fill="url(#imp-grad-spin)"
            />
          </g>

          {/* ═══ CURVE PATH 1 — DrawSVG simulation (pink, like CodePen #path) ═══ */}
          <path
            id="imp-curve"
            d="M 310,500 C 420,380 560,308 700,360 C 840,412 980,450 1090,340"
            stroke="#FEC5FB"
            strokeWidth="11"
            strokeLinecap="round"
            strokeMiterlimit="10"
            fill="none"
          />

          {/* ═══ CURVE PATH 2 — (green, like CodePen #path_2) ═══ */}
          <path
            id="imp-curve-2"
            d="M 700,220 C 750,160 820,120 900,135 C 990,152 1050,220 980,290 C 920,350 855,265 940,200"
            stroke="#0AE448"
            strokeWidth="3"
            strokeLinecap="round"
            strokeMiterlimit="10"
            fill="none"
          />

          {/* ═══ PLANE — flies along #imp-curve (CodePen #plane) ═══ */}
          <g id="imp-plane">
            <path d="M0,-16 L 18,9 L 0,3 L -18,9 Z" fill="#05F34A" stroke="#1B1E1A" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M-18,9 L -8,0 L -18,-5 Z"       fill="#05F34A" stroke="#1B1E1A" strokeWidth="1.5" />
            <path d="M18,9  L 8,0  L 18,-5 Z"         fill="#05F34A" stroke="#1B1E1A" strokeWidth="1.5" />
          </g>

          {/* ═══ ARROW / FFD (CodePen #ffd double-chevron) ═══ */}
          <g id="imp-arrow">
            <path
              d="M860,330 C860,324 866,320 871,324 L902,347 C905,349 905,353 902,355 L871,378 C866,382 860,378 860,372 V354 L830,378 C825,382 819,378 819,372 V330 C819,324 825,320 830,324 L860,347 Z"
              fill="#05F34A"
            />
          </g>

          {/* ═══ SPRINKLES (CodePen .sprinkle scattered shapes) ═══ */}
          {SPRINKLES.map(sk => (
            <g key={sk.id} className="imp-sk" style={{ transformOrigin: 'center' }}>
              <Sprinkle sk={sk} />
            </g>
          ))}

          {/* ═══ CONFETTI GROUP — centered at (700,360), explodes outward ═══ */}
          <g id="imp-confetti-group" transform="translate(700,360)">
            {CONFETTI.map(def => (
              <g key={def.id} className="imp-cf">
                <ConfettiShape def={def} />
              </g>
            ))}
          </g>

          {/* ═══ CENTRAL SCORE DISPLAY (CodePen #main equivalent) ═══ */}
          <g id="imp-center-display">
            {/* Ring background */}
            <circle cx="700" cy="360" r="98"  fill="#0c0c18" opacity="0.85" />
            <circle cx="700" cy="360" r="98"  stroke="url(#imp-grad-ring)" strokeWidth="2.5" fill="none" opacity="0.6" />
            <circle cx="700" cy="360" r="82"  stroke="rgba(255,255,255,0.05)" strokeWidth="1" fill="none" />
            {/* Score number */}
            <text id="imp-score" x="700" y="346" textAnchor="middle"
              fontSize="58" fontWeight="900" fill="#f0e8d5"
              fontFamily="Space Grotesk, sans-serif" letterSpacing="-2">
              94
            </text>
            <text x="700" y="376" textAnchor="middle"
              fontSize="11" fontWeight="700" fill="rgba(168,85,247,0.8)"
              fontFamily="Space Grotesk, sans-serif" letterSpacing="5">
              READINESS
            </text>
            <text x="700" y="394" textAnchor="middle"
              fontSize="9" fontWeight="500" fill="rgba(240,232,213,0.3)"
              fontFamily="Space Grotesk, sans-serif" letterSpacing="3">
              SCORE
            </text>
          </g>

        </svg>

        {/* Right word (like CodePen #all) */}
        <span className="imp-word imp-word-right" id="imp-right" ref={rightRef}>
          {toChars('Different.')}
        </span>
      </div>

      {/* ── CTA block ── */}
      <div className="imp-cta-block">
        <p className="imp-cta-copy">
          Transform how you evaluate, develop, and deploy your workforce.
        </p>
        <div className="imp-cta-buttons">
          <a className="imp-btn-primary" href="#contact" role="button">
            <span className="imp-btn-text">Request Demo</span>
            <span className="imp-btn-arrow">→</span>
          </a>
          <a className="imp-btn-secondary" href="#how-it-works" role="button">
            See How It Works
          </a>
        </div>
        <p className="imp-cta-footnote">
          <span className="imp-dot-green" /> Deployed in 30+ countries · No hardware required
        </p>
      </div>

    </section>
  )
}
