'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ContactLinks } from '@/components/contact-links'
import { QAStack } from '@/components/qa-stack'
import { profiles } from '@/lib/site'
import { startPixelAnimation } from '@/lib/pixel-animation'

const SCALE = 3
const CW = 220
const CH = 120

interface Bug {
  x: number
  y: number
  kind: 0 | 1 | 2 | 3   // 0=roach 1=ladybug 2=beetle 3=spider
  vx: number
  vy: number
  alive: boolean
  age: number
  respawnAt: number
}

export default function UMDPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gameModeRef = useRef(false)
  const [gameMode, setGameMode] = useState(false)
  const scoreRef = useRef(0)
  const [score, setScore] = useState(0)
  const keysRef = useRef(new Set<string>())
  const animationRef = useRef<ReturnType<typeof startPixelAnimation> | null>(null)
  const gameButtonRef = useRef<HTMLButtonElement>(null)

  const toggleGame = useCallback(() => {
    const playing = !gameModeRef.current
    gameModeRef.current = playing
    keysRef.current.clear()
    setGameMode(playing)
    if (playing) {
      scoreRef.current = 0
      setScore(0)
      canvasRef.current?.focus({ preventScroll: true })
    } else {
      gameButtonRef.current?.focus({ preventScroll: true })
    }
    animationRef.current?.refresh()
  }, [])

  // Keep navigation and native button shortcuts available outside the game board.
  useEffect(() => {
    const keys = keysRef.current
    const controls = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'Space'])
    const onDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, button, a, [contenteditable="true"]')) return
      if (event.altKey || event.ctrlKey || event.metaKey) return

      if (!gameModeRef.current) {
        if (controls.has(event.code)) keys.add(event.code)
        if (keys.has('KeyA') && keys.has('KeyS') && keys.has('KeyD')) toggleGame()
        return
      }
      if (document.activeElement !== canvasRef.current) return
      if (event.code === 'Escape') {
        toggleGame()
        return
      }
      if (controls.has(event.code)) {
        event.preventDefault()
        keys.add(event.code)
      }
    }
    const onUp = (event: KeyboardEvent) => keys.delete(event.code)
    const clearKeys = () => keys.clear()
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    window.addEventListener('blur', clearKeys)
    return () => {
      keys.clear()
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      window.removeEventListener('blur', clearKeys)
    }
  }, [toggleGame])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.imageSmoothingEnabled = false

    const fill = (x: number, y: number, w: number, h: number, c: string) => {
      ctx.fillStyle = c
      ctx.fillRect(Math.round(x) * SCALE, Math.round(y) * SCALE, w * SCALE, h * SCALE)
    }
    const px = (x: number, y: number, c: string) => fill(x, y, 1, 1, c)

    // ── Motherboard layout ──────────────────────────────────────────────
    const HTRACE = [5, 15, 27, 39, 52, 64, 76, 90, 103, 115]
    const VTRACE = [10, 24, 38, 54, 68, 82, 96, 110, 124, 138, 154, 168, 184, 200, 212]

    const CHIPS = [
      { x: 13, y: 6,   w: 22, h: 7 },
      { x: 64, y: 17,  w: 18, h: 7 },
      { x: 112, y: 6,  w: 22, h: 7 },
      { x: 158, y: 17, w: 22, h: 7 },
      { x: 27, y: 30,  w: 16, h: 7 },
      { x: 80, y: 44,  w: 22, h: 7 },
      { x: 134, y: 30, w: 16, h: 7 },
      { x: 180, y: 44, w: 16, h: 7 },
      { x: 42, y: 58,  w: 22, h: 7 },
      { x: 110, y: 70, w: 18, h: 7 },
      { x: 162, y: 58, w: 22, h: 7 },
      { x: 10, y: 82,  w: 18, h: 7 },
      { x: 74, y: 95,  w: 22, h: 7 },
      { x: 136, y: 82, w: 18, h: 7 },
      { x: 188, y: 95, w: 22, h: 7 },
    ]

    const CAPS = [
      { x: 56, y: 6 }, { x: 92, y: 6 }, { x: 198, y: 20 },
      { x: 198, y: 6 }, { x: 5,   y: 45 }, { x: 5, y: 70 },
      { x: 5, y: 107 }, { x: 198, y: 70 }, { x: 198, y: 107 },
    ]

    const drawMB = () => {
      fill(0, 0, CW, CH, '#1a1a18')
      // subtle PCB grid
      ctx.fillStyle = '#222220'
      for (let gx = 0; gx < CW; gx += 4)
        for (let gy = 0; gy < CH; gy += 4)
          ctx.fillRect(gx * SCALE, gy * SCALE, SCALE, SCALE)

      // copper traces
      ctx.lineWidth = SCALE
      ctx.strokeStyle = '#b89012'
      for (const ty of HTRACE) {
        ctx.beginPath()
        ctx.moveTo(0, (ty + 0.5) * SCALE)
        ctx.lineTo(CW * SCALE, (ty + 0.5) * SCALE)
        ctx.stroke()
      }
      for (const tx of VTRACE) {
        ctx.beginPath()
        ctx.moveTo((tx + 0.5) * SCALE, 0)
        ctx.lineTo((tx + 0.5) * SCALE, CH * SCALE)
        ctx.stroke()
      }

      // via pads at intersections
      for (const ty of HTRACE) {
        for (const tx of VTRACE) {
          fill(tx - 1, ty - 1, 3, 3, '#c8a020')
          px(tx, ty, '#ffe860')
        }
      }

      // ICs
      for (const c of CHIPS) {
        fill(c.x, c.y, c.w, c.h, '#262620')
        fill(c.x, c.y, c.w, 1, '#333330')
        fill(c.x, c.y + c.h - 1, c.w, 1, '#141412')
        fill(c.x + 2, c.y + 2, c.w - 4, 1, '#2e2e28')
        fill(c.x + 2, c.y + 4, c.w - 4, 1, '#2e2e28')
        for (let p = 2; p < c.w - 2; p += 4) {
          px(c.x + p, c.y - 1, '#c8a020')
          px(c.x + p, c.y + c.h, '#c8a020')
        }
      }

      // capacitors
      for (const cap of CAPS) {
        fill(cap.x, cap.y, 3, 5, '#3a3a30')
        fill(cap.x, cap.y, 3, 1, '#888858')
        px(cap.x + 1, cap.y + 2, '#aaaa60')
      }
    }

    // The motherboard never changes; paint it once and reuse the bitmap.
    const board = document.createElement('canvas')
    board.width = canvas.width
    board.height = canvas.height
    drawMB()
    board.getContext('2d')?.drawImage(canvas, 0, 0)

    const drawCurrent = (fr: number) => {
      const sp = 0.13
      for (const ty of HTRACE) {
        const cx = Math.round((fr * sp) % CW)
        ctx.fillStyle = '#ffffff';  ctx.fillRect(cx * SCALE, ty * SCALE, SCALE, SCALE)
        ctx.fillStyle = '#ffff6650'; if (cx > 0) ctx.fillRect((cx - 1) * SCALE, ty * SCALE, SCALE, SCALE)
        ctx.fillStyle = '#ffff3328'; if (cx > 1) ctx.fillRect((cx - 2) * SCALE, ty * SCALE, SCALE, SCALE)
      }
      for (let i = 0; i < VTRACE.length; i++) {
        const tx = VTRACE[i]
        const cy = Math.round(((fr * sp * 0.75) + i * 9) % CH)
        ctx.fillStyle = '#88ffaa'; ctx.fillRect(tx * SCALE, cy * SCALE, SCALE, SCALE)
        ctx.fillStyle = '#88ffaa40'; if (cy > 0) ctx.fillRect(tx * SCALE, (cy - 1) * SCALE, SCALE, SCALE)
      }
    }

    // ── Mini Alicja (14 px wide body) ──────────────────────────────────
    const drawPlayer = (bx: number, by: number, right: boolean, swing: number, wf: number) => {
      // m() mirrors x within the 14 px body for left-facing
      const m = (dx: number) => right ? bx + dx : bx + 13 - dx
      const SKN = '#ffc896', HAR = '#3a1c1c', GFR = '#111111', GLS = '#1a2640', SMI = '#ff4466'

      // Hair
      for (let hx = 2; hx <= 11; hx++) px(m(hx), by, HAR)
      for (let hx = 1; hx <= 12; hx++) { px(m(hx), by + 1, HAR); px(m(hx), by + 2, HAR) }
      px(m(0), by + 3, HAR); px(m(13), by + 3, HAR)
      px(m(0), by + 4, HAR); px(m(13), by + 4, HAR)

      // Face
      for (let fx = 1; fx <= 12; fx++)
        for (let fy = 3; fy <= 10; fy++)
          px(m(fx), by + fy, SKN)

      // Left glasses 3×3
      for (let gx = 1; gx <= 3; gx++) for (let gy = 4; gy <= 6; gy++) px(m(gx), by + gy, GLS)
      px(m(1), by + 4, GFR); px(m(3), by + 4, GFR)
      px(m(1), by + 6, GFR); px(m(3), by + 6, GFR)

      // Right glasses 3×3
      for (let gx = 10; gx <= 12; gx++) for (let gy = 4; gy <= 6; gy++) px(m(gx), by + gy, GLS)
      px(m(10), by + 4, GFR); px(m(12), by + 4, GFR)
      px(m(10), by + 6, GFR); px(m(12), by + 6, GFR)

      // Bridge
      for (let gx = 4; gx <= 9; gx++) px(m(gx), by + 5, GFR)

      // Smile
      px(m(3), by + 9, SMI); px(m(10), by + 9, SMI)
      for (let sx = 4; sx <= 9; sx++) px(m(sx), by + 10, SMI)

      // Neck
      for (let nx = 5; nx <= 8; nx++) { px(m(nx), by + 11, SKN); px(m(nx), by + 12, SKN) }

      // Shirt 14×9
      for (let sx = 0; sx <= 13; sx++) for (let sy = 13; sy <= 21; sy++) px(m(sx), by + sy, '#cc2200')
      for (let sx = 0; sx <= 3;  sx++) for (let sy = 13; sy <= 17; sy++) px(m(sx), by + sy, '#1a44cc')
      for (let sx = 4; sx <= 7;  sx++) for (let sy = 13; sy <= 17; sy++) px(m(sx), by + sy, '#ffcc00')
      for (let sx = 8; sx <= 11; sx++) for (let sy = 13; sy <= 17; sy++) px(m(sx), by + sy, '#229944')
      for (let sx = 12; sx <= 13; sx++) for (let sy = 13; sy <= 17; sy++) px(m(sx), by + sy, '#ff6600')
      for (let sx = 0; sx <= 3;  sx++) for (let sy = 18; sy <= 21; sy++) px(m(sx), by + sy, '#ff6600')
      for (let sx = 10; sx <= 13; sx++) for (let sy = 18; sy <= 21; sy++) px(m(sx), by + sy, '#1a44cc')

      // Legs (2-frame walk cycle)
      const phase = Math.floor(wf / 6) % 2 === 0
      const l0 = phase ? 0 : 2, l1 = phase ? 2 : 0
      for (let ly = 0; ly < 5; ly++) {
        px(m(3), by + 22 + ly + l0, '#223378'); px(m(4), by + 22 + ly + l0, '#223378')
        px(m(9), by + 22 + ly + l1, '#223378'); px(m(10), by + 22 + ly + l1, '#223378')
      }
      // feet
      for (let fx = 2; fx <= 5; fx++) px(m(fx), by + 27 + l0, '#111111')
      for (let fx = 8; fx <= 11; fx++) px(m(fx), by + 27 + l1, '#111111')

      // Net — overhead / over-the-shoulder swing
      const ST = '#9B6E3A', NC = '#ffffffdd'
      const f = right ? 1 : -1                    // forward direction
      const sh = right ? bx + 12 : bx + 1         // shoulder x (front side of body)

      // helper: draw big oval ring, top-left corner at (rx, ry), 10×7
      const drawRing = (rx: number, ry: number) => {
        fill(rx + 1, ry, 8, 1, NC)                // top bar
        px(rx, ry + 1, NC); px(rx + 9, ry + 1, NC)
        px(rx, ry + 2, NC); px(rx + 9, ry + 2, NC)
        px(rx, ry + 3, NC); px(rx + 9, ry + 3, NC)
        px(rx, ry + 4, NC); px(rx + 9, ry + 4, NC)
        px(rx, ry + 5, NC); px(rx + 9, ry + 5, NC)
        fill(rx + 1, ry + 6, 8, 1, NC)            // bottom bar
        // mesh cross-hairs
        px(rx + 3, ry + 2, '#ffffff55'); px(rx + 6, ry + 2, '#ffffff55')
        px(rx + 3, ry + 4, '#ffffff55'); px(rx + 6, ry + 4, '#ffffff55')
      }

      if (swing === 0) {
        // Idle: net hangs relaxed at the side/back, ring pointing down
        // Handle drops from shoulder downward-back
        px(sh,          by + 14, ST)
        px(sh - f,      by + 15, ST)
        px(sh - f * 2,  by + 16, ST)
        px(sh - f * 2,  by + 17, ST)
        px(sh - f * 3,  by + 18, ST)
        // Ring hangs below, aligned with handle end
        const rx = right ? sh - f * 3 - 2 : sh - f * 3 - 7
        drawRing(rx, by + 19)
      } else {
        // Swing: handle raises from shoulder straight UP then over-head forward
        // Handle goes up from shoulder then forward
        px(sh,          by + 14, ST)
        px(sh,          by + 12, ST)
        px(sh + f,      by + 10, ST)
        px(sh + f * 2,  by + 8,  ST)
        px(sh + f * 3,  by + 6,  ST)
        // Ring is above-and-forward (peak of the overhead arc)
        const rx = right ? sh + f * 3 - 1 : sh + f * 3 - 8
        drawRing(rx, by - 1)
      }
    }

    // ── Bugs ────────────────────────────────────────────────────────────
    const drawBug = (bug: Bug, fr: number) => {
      if (!bug.alive) return
      const bx = Math.round(bug.x), by = Math.round(bug.y)
      const leg = (fr >> 3) & 1

      if (bug.kind === 0) {           // cockroach
        fill(bx + 1, by, 4, 1, '#4a3010')
        fill(bx, by + 1, 6, 2, '#6a4820')
        fill(bx + 1, by + 3, 4, 2, '#5a3810')
        px(bx + 2, by + 1, '#7a5028')
        // antennae
        px(bx, by - 1, '#3a2000'); px(bx - 1, by - 2, '#3a2000')
        px(bx + 5, by - 1, '#3a2000'); px(bx + 6, by - 2, '#3a2000')
        // legs
        if (leg) {
          px(bx - 1, by + 1, '#3a2000'); px(bx + 6, by + 1, '#3a2000')
          px(bx - 1, by + 3, '#3a2000'); px(bx + 6, by + 3, '#3a2000')
          px(bx, by + 5, '#3a2000');     px(bx + 5, by + 5, '#3a2000')
        } else {
          px(bx - 1, by + 2, '#3a2000'); px(bx + 6, by + 2, '#3a2000')
          px(bx, by + 4, '#3a2000');     px(bx + 5, by + 4, '#3a2000')
          px(bx + 1, by + 5, '#3a2000'); px(bx + 4, by + 5, '#3a2000')
        }
      } else if (bug.kind === 1) {    // ladybug
        fill(bx + 1, by - 1, 3, 1, '#111111')
        fill(bx, by, 5, 4, '#dd1111')
        fill(bx + 1, by + 4, 3, 1, '#990000')
        fill(bx + 2, by, 1, 4, '#990000')
        px(bx + 1, by + 1, '#770000'); px(bx + 3, by + 2, '#770000')
        px(bx + 1, by - 1, '#ffffff'); px(bx + 3, by - 1, '#ffffff')
        if (leg) {
          px(bx - 1, by + 1, '#660000'); px(bx + 5, by + 1, '#660000')
          px(bx - 1, by + 3, '#660000'); px(bx + 5, by + 3, '#660000')
        } else {
          px(bx - 1, by + 2, '#660000'); px(bx + 5, by + 2, '#660000')
        }
      } else if (bug.kind === 2) {    // beetle (dark)
        fill(bx + 1, by - 1, 4, 1, '#0a0820')
        fill(bx, by, 6, 4, '#1a1640')
        fill(bx + 1, by + 4, 4, 1, '#0a0820')
        px(bx + 1, by, '#2a2460'); px(bx + 2, by, '#3a3470')
        // horns
        px(bx, by - 1, '#0a0820'); px(bx + 1, by - 2, '#0a0820')
        px(bx + 5, by - 1, '#0a0820'); px(bx + 4, by - 2, '#0a0820')
        if (leg) {
          px(bx - 1, by + 1, '#111133'); px(bx + 6, by + 1, '#111133')
          px(bx - 1, by + 3, '#111133'); px(bx + 6, by + 3, '#111133')
        } else {
          px(bx - 1, by + 2, '#111133'); px(bx + 6, by + 2, '#111133')
          px(bx - 1, by + 4, '#111133'); px(bx + 6, by + 4, '#111133')
        }
      } else {                         // spider
        fill(bx + 2, by, 3, 2, '#222222')
        fill(bx + 1, by + 2, 5, 4, '#111111')
        px(bx + 2, by + 1, '#ff2200'); px(bx + 4, by + 1, '#ff2200')
        if (leg) {
          px(bx - 1, by, '#333333');     px(bx + 7, by, '#333333')
          px(bx - 2, by + 1, '#333333'); px(bx + 8, by + 1, '#333333')
          px(bx - 1, by + 3, '#333333'); px(bx + 7, by + 3, '#333333')
          px(bx - 2, by + 4, '#333333'); px(bx + 8, by + 4, '#333333')
        } else {
          px(bx - 2, by, '#333333');     px(bx + 8, by, '#333333')
          px(bx - 1, by + 1, '#333333'); px(bx + 7, by + 1, '#333333')
          px(bx - 2, by + 3, '#333333'); px(bx + 8, by + 3, '#333333')
          px(bx - 1, by + 4, '#333333'); px(bx + 7, by + 4, '#333333')
        }
      }
    }

    // ── Game state ──────────────────────────────────────────────────────
    const mkBug = (): Bug => ({
      x: 10 + Math.random() * (CW - 20),
      y: 10 + Math.random() * (CH - 20),
      kind: Math.floor(Math.random() * 4) as 0 | 1 | 2 | 3,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.6,
      alive: true,
      age: 0,
      respawnAt: 0,
    })

    // Spread initial bugs around the board
    const bugs: Bug[] = [
      { ...mkBug(), x: 30,  y: 20 },
      { ...mkBug(), x: 90,  y: 12 },
      { ...mkBug(), x: 155, y: 22 },
      { ...mkBug(), x: 200, y: 65 },
      { ...mkBug(), x: 55,  y: 95 },
      { ...mkBug(), x: 160, y: 98 },
    ]

    let plx = CW / 2, ply = CH / 2
    let facingRight = true
    let netSwing = 0
    let walkFrame = 0

    interface Popup { x: number; y: number; t: number }
    let popups: Popup[] = []

    let frame = 0

    const draw = () => {
      frame++
      const isGame = gameModeRef.current
      const keys = keysRef.current
      const spd = 1.4

      // ── Player movement ──
      if (isGame) {
        const dx = Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft'))
        const dy = Number(keys.has('KeyS') || keys.has('ArrowDown')) - Number(keys.has('KeyW') || keys.has('ArrowUp'))
        const length = Math.hypot(dx, dy)
        if (length > 0) {
          plx = Math.max(5, Math.min(CW - 25, plx + dx / length * spd))
          ply = Math.max(5, Math.min(CH - 30, ply + dy / length * spd))
          if (dx !== 0) facingRight = dx > 0
          walkFrame++
        }
        if (keys.has('Space') && netSwing === 0) netSwing = 7
      } else {
        // Demo: figure-8 auto-walk chasing nearest bug
        const t = frame * 0.007
        const nx = CW / 2 + Math.sin(t) * 75
        const ny = CH / 2 + Math.sin(t * 2) * 28
        if (nx > plx + 0.2) facingRight = true
        else if (nx < plx - 0.2) facingRight = false
        plx = nx; ply = ny
        walkFrame++
        if (frame % 80 === 40) netSwing = 7
      }

      // ── Net swing & catch ──
      if (netSwing > 0) {
        netSwing--
        if (netSwing === 3 || netSwing === 2) {
          // Ring is above-forward during swing — catch bugs in a wide arc in front
          const catchX = plx + (facingRight ? 18 : -4)
          const catchY = ply + 5
          for (const bug of bugs) {
            if (!bug.alive) continue
            if (Math.abs(bug.x - catchX) < 13 && Math.abs(bug.y - catchY) < 13) {
              bug.alive = false
              popups.push({ x: bug.x, y: bug.y - 4, t: 28 })
              if (isGame) { scoreRef.current++; setScore(scoreRef.current) }
              bug.respawnAt = frame + 54
            }
          }
        }
      }

      // ── Bug wandering ──
      for (const bug of bugs) {
        if (!bug.alive) {
          if (frame >= bug.respawnAt) Object.assign(bug, mkBug())
          else continue
        }
        bug.age++
        if (bug.age % 14 === 0) {
          bug.vx += (Math.random() - 0.5) * 0.45
          bug.vy += (Math.random() - 0.5) * 0.35
          bug.vx = Math.max(-1.0, Math.min(1.0, bug.vx))
          bug.vy = Math.max(-0.7, Math.min(0.7, bug.vy))
        }
        bug.x += bug.vx; bug.y += bug.vy
        if (bug.x < 6)        { bug.x = 6;        bug.vx *= -1 }
        if (bug.x > CW - 10)  { bug.x = CW - 10;  bug.vx *= -1 }
        if (bug.y < 6)        { bug.y = 6;        bug.vy *= -1 }
        if (bug.y > CH - 10)  { bug.y = CH - 10;  bug.vy *= -1 }
      }

      // ── Render ──
      ctx.drawImage(board, 0, 0)
      drawCurrent(frame)
      for (const bug of bugs) drawBug(bug, frame)
      drawPlayer(Math.round(plx), Math.round(ply), facingRight, netSwing > 0 ? 1 : 0, walkFrame)

      // +1 popups
      popups = popups.filter(p => p.t > 0)
      for (const p of popups) {
        ctx.font = `bold ${SCALE * 4}px monospace`
        ctx.fillStyle = `rgba(255,238,0,${p.t / 28})`
        ctx.fillText('+1', Math.round(p.x) * SCALE, Math.round(p.y) * SCALE)
        p.t--
        p.y -= 0.25
      }

    }

    const animation = startPixelAnimation(draw, {
      isInteractive: () => gameModeRef.current,
      onPause: () => keysRef.current.clear(),
    })
    animationRef.current = animation
    return () => {
      animation.stop()
      animationRef.current = null
    }
  }, [])

  return (
    <main
      className="font-pixel min-h-screen bg-[#050e18] flex flex-col items-center justify-center gap-5 px-4 py-10"
    >
      <Link
        href="/"
        className="w-full max-w-[660px] py-2 text-[#00ddff] text-[9px] hover:text-white transition-colors"
        style={{ textShadow: '0 0 6px #00ddff' }}
      >
        ◀ BACK
      </Link>

      <div className="text-center space-y-3">
        <p className="text-[#00ddff] text-[9px] tracking-widest">ALICJA.PRO / UMD</p>
        <h1
          className="text-[#ffffff] text-xl sm:text-2xl tracking-widest"
          style={{ textShadow: '0 0 12px #00ddff, 0 0 30px #00ddff66' }}
        >
          QA ENGINEER
        </h1>
        <p
          className="text-[#00ff66] text-[9px] tracking-widest"
          style={{ textShadow: '0 0 8px #00ff66' }}
        >
          TESTERKA OPROGRAMOWANIA
        </p>
      </div>

      <p lang="en" className="max-w-xl text-center font-sans text-sm font-medium leading-relaxed text-[#7ccbdc]">
        {profiles.qa.scope}
      </p>

      <div className="flex w-full max-w-[660px] flex-wrap items-center justify-between gap-4">
        <button
          ref={gameButtonRef}
          type="button"
          onClick={toggleGame}
          aria-pressed={gameMode}
          aria-controls="bug-game"
          className="min-h-11 border border-[#00ddff88] bg-[#00ddff12] px-4 py-3 text-[9px] text-[#00ddff] hover:bg-[#00ddff22]"
        >
          {gameMode ? '■ STOP GAME' : '▶ PLAY GAME'}
        </button>
        <p className="text-[9px] leading-5 text-[#ffee00]" role="status" aria-live="polite" aria-atomic="true">
          BUGS CAUGHT: {String(score).padStart(4, '0')}
        </p>
      </div>

      <div className="w-full max-w-[660px]">
        <canvas
          id="bug-game"
          ref={canvasRef}
          width={CW * SCALE}
          height={CH * SCALE}
          tabIndex={0}
          role="img"
          aria-label={gameMode ? 'Gra: Alicja łapie błędy na płycie głównej' : 'Pixel art: Alicja szuka błędów na płycie głównej'}
          aria-describedby="game-instructions"
          onBlur={() => keysRef.current.clear()}
          className="pixel-canvas"
          style={{ boxShadow: '0 0 30px #00ff4422, 0 0 1px #00ff44' }}
        />
      </div>

      <p id="game-instructions" className="max-w-[660px] text-center text-[8px] leading-5 tracking-wide text-[#92b9c8]">
        {gameMode
          ? 'WASD / ARROWS — MOVE · SPACE — CATCH · ESC — STOP'
          : 'PLAY GAME OR PRESS A + S + D TO CATCH BUGS'}
      </p>

      {gameMode && (
        <div role="group" aria-label="Sterowanie grą" className="flex flex-wrap items-end justify-center gap-5">
          <div className="grid grid-cols-3 gap-2">
            {[
              { code: 'KeyW', label: 'W górę', symbol: '▲', position: 'col-start-2' },
              { code: 'KeyA', label: 'W lewo', symbol: '◀', position: 'col-start-1 row-start-2' },
              { code: 'KeyS', label: 'W dół', symbol: '▼', position: 'col-start-2 row-start-2' },
              { code: 'KeyD', label: 'W prawo', symbol: '▶', position: 'col-start-3 row-start-2' },
              { code: 'Space', label: 'Złap błąd', symbol: 'CATCH', position: 'col-span-3' },
            ].map(({ code, label, symbol, position }) => (
              <button
                key={code}
                type="button"
                aria-label={label}
                className={`${position} min-h-11 min-w-11 touch-none select-none border border-[#00ddff66] bg-[#0a2030] px-3 text-[10px] text-[#00ddff] active:bg-[#16445a]`}
                onPointerDown={(event) => {
                  event.preventDefault()
                  event.currentTarget.setPointerCapture(event.pointerId)
                  canvasRef.current?.focus({ preventScroll: true })
                  keysRef.current.add(code)
                }}
                onPointerUp={() => keysRef.current.delete(code)}
                onPointerCancel={() => keysRef.current.delete(code)}
                onLostPointerCapture={() => keysRef.current.delete(code)}
                onKeyDown={(event) => {
                  if (event.code === 'Space' || event.code === 'Enter') {
                    event.preventDefault()
                    keysRef.current.add(code)
                  }
                }}
                onKeyUp={(event) => {
                  if (event.code === 'Space' || event.code === 'Enter') keysRef.current.delete(code)
                }}
                onBlur={() => keysRef.current.delete(code)}
              >
                {symbol}
              </button>
            ))}
          </div>
        </div>
      )}

      <QAStack />

      <ContactLinks tone="cyan" variant="qa" />

      <p className="text-[#a69aad] text-[7px] mt-2 tracking-wider">© 2026 ALICJA</p>
    </main>
  )
}
