import { useEffect, useRef } from 'react'
import gsap from 'gsap'

const AMOUNT      = 20
const SINE_DOTS   = Math.floor(AMOUNT * 0.3)   // 6
const DOT_SIZE    = 26
const IDLE_TIMEOUT = 150

export default function GoooCursor() {
  const cursorRef = useRef(null)

  useEffect(() => {
    /* touch / mobile — skip entirely */
    if (window.matchMedia('(hover: none)').matches) return

    const cursor  = cursorRef.current
    if (!cursor) return

    let mousePos = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    let idle      = false
    let timeoutID = null
    let lastFrame = performance.now()
    let rafId     = null
    let dots      = []

    /* ── Build dot objects + DOM spans ── */
    for (let i = 0; i < AMOUNT; i++) {
      const el    = document.createElement('span')
      const scale = 1 - 0.05 * i
      const range = DOT_SIZE / 2 - (DOT_SIZE / 2) * scale + 2

      gsap.set(el, { scale, x: mousePos.x, y: mousePos.y })
      cursor.appendChild(el)

      dots.push({
        index: i,
        x: mousePos.x, y: mousePos.y,
        lockX: 0, lockY: 0,
        scale, range,
        anglespeed: 0.05,
        angleX: Math.PI * 2 * Math.random(),
        angleY: Math.PI * 2 * Math.random(),
        element: el,
      })
    }

    /* ── Lock dots in place when idle ── */
    const lockDot = (dot) => {
      dot.lockX = dot.x
      dot.lockY = dot.y
      dot.angleX = Math.PI * 2 * Math.random()
      dot.angleY = Math.PI * 2 * Math.random()
    }

    /* ── Draw each dot each frame ── */
    const drawDot = (dot) => {
      if (!idle || dot.index <= SINE_DOTS) {
        gsap.set(dot.element, { x: dot.x, y: dot.y })
      } else {
        dot.angleX += dot.anglespeed
        dot.angleY += dot.anglespeed
        dot.y = dot.lockY + Math.sin(dot.angleY) * dot.range
        dot.x = dot.lockX + Math.sin(dot.angleX) * dot.range
        gsap.set(dot.element, { x: dot.x, y: dot.y })
      }
    }

    /* ── Position all dots with trail ── */
    const positionCursor = () => {
      let x = mousePos.x
      let y = mousePos.y
      dots.forEach((dot, i) => {
        const next = dots[i + 1] || dots[0]
        dot.x = x
        dot.y = y
        drawDot(dot)
        if (!idle || i <= SINE_DOTS) {
          x += (next.x - dot.x) * 0.35
          y += (next.y - dot.y) * 0.35
        }
      })
    }

    /* ── RAF loop ── */
    const render = (ts) => {
      lastFrame = ts
      positionCursor()
      rafId = requestAnimationFrame(render)
    }

    /* ── Idle detection ── */
    const goIdle = () => {
      idle = true
      dots.forEach(lockDot)
    }
    const resetIdle = () => {
      clearTimeout(timeoutID)
      idle = false
      timeoutID = setTimeout(goIdle, IDLE_TIMEOUT)
    }

    /* ── Mouse / Touch handlers ── */
    const onMouseMove = (e) => {
      mousePos.x = e.clientX - DOT_SIZE / 2
      mousePos.y = e.clientY - DOT_SIZE / 2
      resetIdle()
    }
    const onTouchMove = (e) => {
      mousePos.x = e.touches[0].clientX - DOT_SIZE / 2
      mousePos.y = e.touches[0].clientY - DOT_SIZE / 2
      resetIdle()
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    rafId = requestAnimationFrame(render)

    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('touchmove', onTouchMove)
      cancelAnimationFrame(rafId)
      clearTimeout(timeoutID)
      /* clean up DOM spans */
      dots.forEach(d => d.element.remove())
    }
  }, [])

  return (
    <>
      {/* SVG Goo filter — must be in DOM */}
      <svg style={{ display: 'none' }} aria-hidden="true">
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
            <feColorMatrix
              in="blur" mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 35 -15"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Cursor dots container */}
      <div ref={cursorRef} className="goo-cursor" id="goo-cursor" aria-hidden="true" />
    </>
  )
}
