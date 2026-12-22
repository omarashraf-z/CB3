import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import type { SceneBuilder, SceneDef } from './types'
import type { MotionMode } from './motion'
import { emit } from './progress'

gsap.registerPlugin(ScrollTrigger)
// Phones show and hide the address bar while scrolling; don't re-measure for that.
ScrollTrigger.config({ ignoreMobileResize: true })

type CameraApi = {
  mode: MotionMode
  /** A scene hands the camera its moves. Call once, from the scene component. */
  register: (id: string, build: SceneBuilder) => void
  /** Glide to one of a scene's resting points (default: its first), or its section in reduced motion. */
  goTo: (id: string, rest?: number) => void
}

const CameraContext = createContext<CameraApi | null>(null)

export function useCamera() {
  const api = useContext(CameraContext)
  if (!api) throw new Error('useCamera must be used inside <Camera>')
  return api
}

/** Register this scene's camera moves. `build` receives a timeline measured in screens. */
export function useSceneTimeline(id: string, build: SceneBuilder) {
  const { register } = useCamera()
  const ref = useRef(build)
  ref.current = build
  // Child layout effects run before the parent's, so the camera sees every scene.
  useLayoutEffect(() => register(id, (tl) => ref.current(tl)), [id, register])
}

/** How long one scroll takes, in seconds, for a move of `distance` screens. Tweak here to speed up or slow down. */
const glideTime = (distance: number) => Math.min(1.5, Math.max(0.7, 0.6 + distance * 0.3))
/** Jumps further than this (in screens) cut instead of gliding: see `cut` below. */
const CUT_OVER = 1.5
const FADE_OUT = 220 // ms
const FADE_IN = 380 // ms

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export function Camera({ scenes, mode, overlay, children }: { scenes: SceneDef[]; mode: MotionMode; overlay?: ReactNode; children: ReactNode }) {
  const trackRef = useRef<HTMLElement>(null)
  const builders = useRef(new Map<string, SceneBuilder>())
  const lenisRef = useRef<Lenis | null>(null)
  const restsRef = useRef<number[]>([])
  const freeRef = useRef<[number, number][]>([])
  const triggerRef = useRef<ScrollTrigger | null>(null)
  // moves the camera to a scroll position (set up in the effect below); used by goTo too
  const moveRef = useRef<((target: number) => void) | null>(null)

  const total = scenes.reduce((s, sc) => s + sc.length, 0)

  const register = useCallback((id: string, build: SceneBuilder) => {
    builders.current.set(id, build)
  }, [])

  const goTo = useCallback(
    (id: string, rest = 0) => {
      const idx = scenes.findIndex((s) => s.id === id)
      if (idx < 0) return
      const st = triggerRef.current
      if (mode === 'full' && st && lenisRef.current) {
        const startAt = scenes.slice(0, idx).reduce((s, sc) => s + sc.length, 0)
        const unit = (st.end - st.start) / total
        const r = scenes[idx].rests
        const target = st.start + (startAt + (r[Math.min(rest, r.length - 1)] ?? 0)) * unit
        moveRef.current?.(target)
      } else {
        document.getElementById(`scene-${id}`)?.scrollIntoView({ behavior: 'auto' })
      }
    },
    [mode, scenes, total],
  )

  useLayoutEffect(() => {
    document.documentElement.dataset.motion = mode

    if (mode === 'reduced') {
      // No camera: scenes are stacked. Still report progress for the viewfinder.
      const onScroll = () => {
        const max = document.documentElement.scrollHeight - innerHeight
        const p = max > 0 ? scrollY / max : 0
        const sections = scenes.map((s) => document.getElementById(`scene-${s.id}`))
        let scene = 0
        sections.forEach((el, i) => { if (el && el.getBoundingClientRect().top < innerHeight / 2) scene = i })
        emit({ progress: p, scene })
      }
      onScroll()
      addEventListener('scroll', onScroll, { passive: true })
      return () => removeEventListener('scroll', onScroll)
    }

    // --- Lenis only animates the camera's glides. Scroll input is handled below: one scroll, one stop. ---
    // virtualScroll → false: Lenis ignores wheel/touch/keys entirely (it would otherwise stop a
    // running glide or snap on every wheel event); it only animates the scroll positions we give it.
    const lenis = new Lenis({ autoRaf: false, smoothWheel: false, syncTouch: false, virtualScroll: () => false })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    // --- one master timeline for the whole journey ---
    const ctx = gsap.context(() => {
      const master = gsap.timeline({ defaults: { ease: 'none' } })
      const rests: number[] = []
      const frees: [number, number][] = []
      let t = 0
      scenes.forEach((sc) => {
        master.addLabel(sc.id, t)
        const sub = gsap.timeline({ defaults: { ease: 'none' } })
        builders.current.get(sc.id)?.(sub)
        // pad so every scene takes exactly its length, whatever its tweens add up to
        if (sub.duration() < sc.length) sub.set({}, {}, sc.length)
        master.add(sub, t)
        sc.rests.forEach((r) => rests.push(t + r))
        if (sc.free) frees.push([t + sc.free[0], t + sc.free[1]])
        t += sc.length
      })
      if (master.duration() > total + 1e-6) console.warn('A scene runs past its length; check the scene timelines.')
      restsRef.current = rests
      // The whole journey scrolls like a page: the camera follows the scroll, and when the
      // scrolling stops it settles on a stop. (Scenes can still mark their own stretch with
      // `free`; it's covered by this one.)
      freeRef.current = rests.length > 1 ? [[rests[0], rests[rests.length - 1]], ...frees] : frees

      const sceneStarts = scenes.map((_, i) => scenes.slice(0, i).reduce((s, sc) => s + sc.length, 0))
      triggerRef.current = ScrollTrigger.create({
        trigger: trackRef.current,
        start: 'top top',
        end: 'bottom bottom',
        animation: master,
        // the scroll is already smoothed once; the camera follows it exactly (no lag behind it)
        scrub: true,
        // scenes may size their moves from the screen: recompute them on resize
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const at = self.progress * total
          let scene = 0
          // a scene's last resting point still belongs to it, not to the next scene
          sceneStarts.forEach((s, i) => { if (i === 0 || at > s + 0.001) scene = i })
          emit({ progress: self.progress, scene })
        },
      })
    }, trackRef)

    // ---------------------------------------------------------------------------------------------
    // One scroll = one stop. Any wheel notch, trackpad flick, swipe or arrow key moves the camera
    // all the way to the next resting point; it never stops in between. (Except in a scene's free
    // stretch, e.g. the projects strip: there it scrolls like a normal page.) While it moves (and while
    // a trackpad is still coasting) further input is ignored, so one gesture never skips a stop.
    // ---------------------------------------------------------------------------------------------
    const root = document.documentElement
    const unit = () => { const st = triggerRef.current; return st ? (st.end - st.start) / total : 1 }
    const restPx = () => { const st = triggerRef.current; return st ? restsRef.current.map((r) => st.start + r * unit()) : [] }

    let locked = false // a glide is running, or input is still coming in from the last gesture
    let gliding = false
    let lastInput = 0
    let quietTimer = 0
    const QUIET = 200 // ms without input before the next gesture counts
    const releaseWhenQuiet = () => {
      clearTimeout(quietTimer)
      const since = performance.now() - lastInput
      if (since >= QUIET) locked = false
      else quietTimer = window.setTimeout(releaseWhenQuiet, QUIET - since + 10)
    }
    // While the camera moves, the moving layers get their own GPU layer (smooth); at rest they redraw sharp.
    const promote = () => root.classList.add('cam-moving')

    const glide = (target: number, duration?: number) => {
      const distance = Math.abs(target - scrollY) / unit()
      if (distance < 0.002) return
      locked = true
      gliding = true
      promote()
      lenis.scrollTo(target, {
        duration: duration ?? glideTime(distance),
        easing: easeInOut,
        force: true,
        lock: true,
        onComplete: () => {
          gliding = false
          root.classList.remove('cam-moving')
          releaseWhenQuiet()
          anchor = zoneAt(target) ? target : null
        },
      })
    }

    // A jump across the site (the header buttons, Home, End) doesn't rush the camera through every
    // scene on the way, which flashed each one past: it cuts, like a film edit. The picture dips
    // out, the camera is put straight at the new stop, and the picture comes back.
    let cutTimer = 0
    const cut = (target: number) => {
      if (Math.abs(target - scrollY) < 2) return
      locked = true
      gliding = true
      root.classList.add('cam-cut')
      clearTimeout(cutTimer)
      cutTimer = window.setTimeout(() => {
        lenis.scrollTo(target, { immediate: true, force: true })
        ScrollTrigger.update()
        anchor = zoneAt(target) ? target : null
        // two frames for the new picture to be drawn before it fades back in
        requestAnimationFrame(() => requestAnimationFrame(() => {
          root.classList.remove('cam-cut')
          cutTimer = window.setTimeout(() => { gliding = false; releaseWhenQuiet() }, FADE_IN)
        }))
      }, FADE_OUT)
    }
    /** Near: glide there. Far: cut there. */
    const move = (target: number) => {
      if (Math.abs(target - scrollY) / unit() > CUT_OVER) cut(target)
      else glide(target)
    }
    moveRef.current = move

    /** Glide to the next stop up or down from `from` (default: where the page is now). */
    const step = (dir: number, from = scrollY) => {
      const y = from
      const pts = restPx()
      const target = dir > 0 ? pts.find((p) => p > y + 2) : [...pts].reverse().find((p) => p < y - 2)
      if (target !== undefined) glide(target)
    }

    // ----- free scrolling (e.g. the projects strip): moves by however much you scroll -----
    const zonePx = () => {
      const st = triggerRef.current
      return st ? freeRef.current.map(([a, b]) => [st.start + a * unit(), st.start + b * unit()] as [number, number]) : []
    }
    const zoneAt = (y: number) => zonePx().find(([a, b]) => y >= a - 2 && y <= b + 2)
    let freeTarget: number | null = null // where free scrolling is heading
    const freeTo = (y: number, immediate = false) => {
      freeTarget = y
      lenis.scrollTo(y, immediate
        ? { immediate: true, force: true }
        : { lerp: 0.12, force: true, onComplete: () => { freeTarget = null } })
    }
    const clampTo = ([a, b]: [number, number], y: number) => Math.min(b, Math.max(a, y))

    // Snapping in the free stretch: scroll freely, and when you stop, ease gently onto the
    // nearest stop (a project), like a photo carousel. A new scroll interrupts it at any time.
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
    let snapTimer = 0
    const nearestStopIn = ([a, b]: [number, number], y: number) => {
      const pts = restPx().filter((p) => p >= a - 2 && p <= b + 2)
      return pts.length ? pts.reduce((m, p) => (Math.abs(p - y) < Math.abs(m - y) ? p : m)) : y
    }
    // The stop the camera last settled on (or is settling on). A clear push away from it carries
    // on to the next stop that way, even if the scroll stopped short of halfway: a mouse-wheel
    // click and a pause is enough to go on, and the camera never rests halfway through a move.
    let anchor: number | null = null
    let gestureStart = 0 // where the page was when the current scroll gesture began
    let peak = 0 // the biggest wheel step of the current gesture
    let lastSize = 0
    const PUSH = 80 // px: a push this far (or 15% of the way, if that's less) counts
    const snapTo = (zone: [number, number], toward: number) => {
      clearTimeout(snapTimer)
      const pts = restPx().filter((p) => p >= zone[0] - 2 && p <= zone[1] + 2)
      let target = nearestStopIn(zone, toward)
      const from = anchor !== null && anchor >= zone[0] - 2 && anchor <= zone[1] + 2 ? anchor : nearestStopIn(zone, gestureStart)
      const dir = Math.sign(toward - from)
      const next = dir > 0 ? pts.find((p) => p > from + 2) : [...pts].reverse().find((p) => p < from - 2)
      if (next !== undefined && Math.abs(target - from) < 2 && Math.abs(toward - from) > Math.min(PUSH, Math.abs(next - from) * 0.15)) {
        target = next
      }
      anchor = target
      const distance = Math.abs(target - scrollY)
      if (distance < 2) { freeTarget = null; return }
      freeTarget = target
      lenis.scrollTo(target, {
        duration: Math.min(1.1, Math.max(0.4, distance / 800)),
        easing: easeOut,
        force: true,
        onComplete: () => { freeTarget = null },
      })
    }
    /** After the wheel goes quiet, settle on the project the scroll was heading for. */
    const snapSoon = (zone: [number, number]) => {
      clearTimeout(snapTimer)
      snapTimer = window.setTimeout(() => snapTo(zone, freeTarget ?? scrollY), 180)
    }

    // A dialog (the contact form) is open: the camera holds still and the page doesn't scroll
    // behind it. Only the dialog itself may scroll, if it's taller than a small phone screen.
    const openDialog = () => document.querySelector<HTMLDialogElement>('dialog[open]')
    const modalOpen = () => !!openDialog()
    /** The wheel or finger is over something inside the open dialog that can scroll (it, or a part of it). */
    const dialogScrolls = (t: EventTarget | null) => {
      const d = openDialog()
      if (!d || !(t instanceof Node) || !d.contains(t)) return false
      for (let el: Element | null = t instanceof Element ? t : t.parentElement; el; el = el.parentElement) {
        const oy = getComputedStyle(el).overflowY
        if (el.scrollHeight > el.clientHeight + 1 && (el === d || oy === 'auto' || oy === 'scroll')) return true
        if (el === d) break
      }
      return false
    }

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return // pinch-to-zoom on a trackpad
      if (modalOpen()) { if (!dialogScrolls(e.target)) e.preventDefault(); return }
      e.preventDefault()
      const now = performance.now()
      const newGesture = now - lastInput > QUIET
      lastInput = now
      if (locked) return
      if (Math.abs(e.deltaY) < 1 || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1)
      // Trackpads (MacBooks above all) keep sending a long tail of tiny, shrinking scroll events
      // for a second or more after the fingers lift. Once a flick has faded to a trickle, ignore
      // the rest, so the camera settles right away instead of creeping on and settling late.
      const size = Math.abs(dy)
      if (newGesture || size > lastSize * 1.5) { gestureStart = freeTarget ?? scrollY; peak = 0 }
      const tail = peak > 12 && size <= lastSize && size < peak * 0.12
      lastSize = size
      peak = Math.max(peak, size)
      if (tail) return
      const pos = freeTarget ?? scrollY
      const zone = zoneAt(pos)
      if (zone) {
        const leaving = (dy > 0 && pos >= zone[1] - 2) || (dy < 0 && pos <= zone[0] + 2)
        // at the end of the strip, only a new scroll leaves it (a long swipe just stops there)
        if (leaving) { if (newGesture) { freeTarget = null; step(Math.sign(dy), pos) } return }
        freeTo(clampTo(zone, pos + dy))
        snapSoon(zone)
        return
      }
      step(Math.sign(dy))
    }

    const TOUCH = 1.5 // on touch screens, the page moves this much per pixel of finger
    let touchY: number | null = null
    let touchFrom = 0 // scroll position when the finger went down
    let touchZone: [number, number] | undefined
    let samples: { t: number; y: number }[] = []
    const onTouchStart = (e: TouchEvent) => {
      clearTimeout(snapTimer)
      touchY = e.touches.length === 1 && !modalOpen() ? e.touches[0].clientY : null
      touchFrom = scrollY
      gestureStart = scrollY
      touchZone = locked ? undefined : zoneAt(scrollY)
      samples = []
    }
    const onTouchMove = (e: TouchEvent) => {
      if (modalOpen()) { if (!dialogScrolls(e.target)) e.preventDefault(); return }
      if (touchY === null || e.touches.length !== 1) return
      e.preventDefault()
      lastInput = performance.now()
      const dy = touchY - e.touches[0].clientY
      if (touchZone && !locked) {
        // the camera follows the finger (a little faster than it, so a swipe covers a scene)
        const want = touchFrom + dy * TOUCH
        const [a, b] = touchZone
        if ((want > b + 40 && touchFrom >= b - 2) || (want < a - 40 && touchFrom <= a + 2)) {
          touchZone = undefined
          touchY = null
          step(want > b ? 1 : -1)
          return
        }
        freeTo(clampTo(touchZone, want), true)
        samples.push({ t: performance.now(), y: want })
        if (samples.length > 6) samples.shift()
        return
      }
      if (!locked && Math.abs(dy) > 24) {
        step(Math.sign(dy))
        touchY = null
      }
    }
    const onTouchEnd = () => {
      // a flick in the free stretch keeps the strip coasting a little, like a normal page
      // the strip settles on the project the flick was heading for (or the nearest one)
      if (touchZone) {
        let v = 0
        if (samples.length > 1) {
          const a = samples[0], b = samples[samples.length - 1]
          v = (b.y - a.y) / Math.max(1, b.t - a.t) // px per ms
        }
        snapTo(touchZone, clampTo(touchZone, scrollY + (Math.abs(v) > 0.2 ? v * 280 : 0)))
      }
      touchY = null
      touchZone = undefined
      lastInput = 0
    }

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (modalOpen()) {
        // typing and pressing buttons work as normal; scroll keys don't move the page behind
        const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(t.tagName))
        if (!typing && /^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(e.key)) e.preventDefault()
        return
      }
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName))) return
      let dir = 0
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) dir = 1
      else if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) dir = -1
      else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault()
        const pts = restPx()
        if (!locked && pts.length) move(e.key === 'Home' ? pts[0] : pts[pts.length - 1])
        return
      }
      if (!dir) return
      e.preventDefault()
      if (!locked) step(dir)
    }

    // Scrolling some other way (dragging the scrollbar, find in page): when it stops,
    // settle on the nearest resting point.
    let settleTimer = 0
    const onScroll = () => {
      if (gliding) return
      promote()
      clearTimeout(settleTimer)
      settleTimer = window.setTimeout(() => {
        root.classList.remove('cam-moving')
        const st = triggerRef.current
        if (!st || gliding || scrollY < st.start - 2 || scrollY > st.end + 2) return
        if (freeTarget !== null) return // free stretch: its own snap handles it
        const zone = zoneAt(scrollY)
        if (zone) { snapTo(zone, scrollY); return } // e.g. after dragging the scrollbar
        const pts = restPx()
        if (!pts.length) return
        const nearest = pts.reduce((a, b) => (Math.abs(b - scrollY) < Math.abs(a - scrollY) ? b : a))
        if (Math.abs(nearest - scrollY) > 2) glide(nearest)
      }, 180)
    }

    addEventListener('wheel', onWheel, { passive: false })
    addEventListener('touchstart', onTouchStart, { passive: true })
    addEventListener('touchmove', onTouchMove, { passive: false })
    addEventListener('touchend', onTouchEnd, { passive: true })
    addEventListener('keydown', onKey)
    addEventListener('scroll', onScroll, { passive: true })

    return () => {
      removeEventListener('wheel', onWheel)
      removeEventListener('touchstart', onTouchStart)
      removeEventListener('touchmove', onTouchMove)
      removeEventListener('touchend', onTouchEnd)
      removeEventListener('keydown', onKey)
      removeEventListener('scroll', onScroll)
      clearTimeout(quietTimer)
      clearTimeout(settleTimer)
      clearTimeout(snapTimer)
      moveRef.current = null
      clearTimeout(cutTimer)
      root.classList.remove('cam-moving', 'cam-cut')
      ctx.revert()
      triggerRef.current = null
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [mode, scenes, total])

  const api = useMemo(() => ({ mode, register, goTo }), [mode, register, goTo])

  return (
    <CameraContext.Provider value={api}>
      {overlay}
      {mode === 'full' ? (
        <main className="journey" ref={trackRef} style={{ ['--screens' as string]: total }}>
          <div className="stage">{children}</div>
        </main>
      ) : (
        <main className="stack">{children}</main>
      )}
    </CameraContext.Provider>
  )
}
