'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { ContactLinks } from '@/components/contact-links'
import { profiles } from '@/lib/site'
import { startPixelAnimation } from '@/lib/pixel-animation'
import { drawPixelRecord } from '@/lib/pixel-record'

const SCALE = 3
const CW = 200
const CH = 80

export default function AlicjaDJPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.imageSmoothingEnabled = false

    const fill = (x: number, y: number, w: number, h: number, c: string) => {
      ctx.fillStyle = c
      ctx.fillRect(Math.round(x) * SCALE, Math.round(y) * SCALE, Math.round(w) * SCALE, Math.round(h) * SCALE)
    }
    const px = (x: number, y: number, c: string) => fill(x, y, 1, 1, c)

    // Pixel musical note
    const drawNote = (x: number, y: number, c: string) => {
      px(x + 1, y, c); px(x + 2, y, c); px(x + 3, y, c)
      px(x + 3, y + 1, c); px(x + 3, y + 2, c); px(x + 3, y + 3, c)
      px(x + 3, y + 4, c)
      fill(x, y + 4, 3, 2, c)
    }

    // Pixel waveform
    const waveAmps = [3, 5, 8, 10, 12, 10, 8, 5, 3, 2, 4, 7, 9, 11, 9, 7, 4, 2]
    const drawWave = (startX: number, y: number, offset: number, color: string) => {
      for (let i = 0; i < waveAmps.length; i++) {
        const h = waveAmps[(i + offset) % waveAmps.length]
        fill(startX + i * 5, y - h, 4, h * 2, color)
      }
    }

    const STARS = Array.from({ length: 12 }, (_, i) => ({
      x: Math.floor((i * 17.3 + 5) % CW),
      y: Math.floor((i * 5.1 + 2) % CH),
      phase: i * 0.9,
    }))

    // Floating note positions
    const notes = Array.from({ length: 6 }, (_, i) => ({
      x: 10 + i * 32,
      y: 8 + (i % 2) * 6,
      phase: i * 1.0,
    }))

    let frame = 0

    const draw = () => {
      frame++

      ctx.fillStyle = '#0a0018'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      for (const s of STARS) {
        if (Math.sin(frame * 0.07 + s.phase) > 0.2) px(s.x, s.y, '#ffffff')
      }

      // Animated waveform (center)
      const woff = Math.floor(frame * 0.15) % waveAmps.length
      drawWave(6, CH / 2, woff, '#ff008844')
      drawWave(CW - 6 - (waveAmps.length * 5 - 1), CH / 2, woff, '#00ddff44')

      // Floating music notes
      for (let i = 0; i < notes.length; i++) {
        const n = notes[i]
        const yOff = Math.sin(frame * 0.04 + n.phase) * 3
        const col = ['#ff0088', '#ffee00', '#00ddff', '#ff6600', '#8800ff', '#00ff66'][i]
        drawNote(Math.round(n.x), Math.round(n.y + yOff), col)
      }

      // Two spinning records
      drawPixelRecord(fill, 45, 45, frame * 0.025, 20, '#ff0088')
      drawPixelRecord(fill, 155, 45, -(frame * 0.025), 20, '#ffee00')

      // Decorative pixel border
      fill(0, 0, CW, 1, '#ff0088')
      fill(0, CH - 1, CW, 1, '#ff0088')

    }

    return startPixelAnimation(draw).stop
  }, [])

  return (
    <main
      className="font-pixel min-h-screen bg-[#0a0018] flex flex-col items-center justify-center gap-6 px-4 py-10"
    >
      {/* Nav */}
      <Link
        href="/"
        className="w-full max-w-[600px] py-2 text-[#ff0088] text-[9px] hover:text-white transition-colors"
        style={{ textShadow: '0 0 6px #ff0088' }}
      >
        ◀ BACK
      </Link>

      <div className="text-center space-y-3">
        <p className="text-[#ff0088] text-[9px] tracking-widest">ALICJA.PRO /</p>
        <h1
          className="text-[#ffffff] text-xl sm:text-2xl tracking-widest"
          style={{ textShadow: '0 0 12px #ff0088, 0 0 30px #ff008866' }}
        >
          DJ ALICJA
        </h1>
        <p
          className="text-[#ff0088] text-[9px] tracking-widest"
          style={{ textShadow: '0 0 8px #ff0088' }}
        >
          ★ OPEN FORMAT DJ ★
        </p>
      </div>

      <p lang="en" className="max-w-xl text-center font-sans text-sm font-medium leading-relaxed text-[#f08abf]">
        {profiles.dj.scope}
      </p>

      <canvas
        ref={canvasRef}
        width={CW * SCALE}
        height={CH * SCALE}
        className="pixel-canvas max-w-[600px]"
        role="img"
        aria-label="Pixel art: dwie płyty winylowe, nuty i kolorowa fala dźwięku"
        style={{
          imageRendering: 'pixelated',
          boxShadow: '0 0 30px #ff008844',
        }}
      />

      {/* Content blocks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl w-full">
        {[
          { label: 'GENRE', value: 'OPEN FORMAT' },
          { label: 'VIBE', value: 'HOUSE / DISCO / FUNK' },
          { label: 'GEAR', value: 'CDJ + MIXER' },
        ].map(({ label, value }) => (
          <div
            key={label}
            className={`border border-[#ff008844] bg-[#150025] p-3 ${label === 'GEAR' ? 'sm:col-span-2' : ''}`}
          >
            <div className="text-[#ff0088] text-[7px] mb-1">{label}</div>
            <div className="text-[#ffffff] text-[9px]">{value}</div>
          </div>
        ))}
      </div>

      <ContactLinks title="BOOKINGS" />

      <p className="text-[#a69aad] text-[7px] mt-2 tracking-wider">© 2026 ALICJA</p>
    </main>
  )
}
