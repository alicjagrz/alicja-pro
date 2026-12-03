type Fill = (x: number, y: number, width: number, height: number, color: string) => void

// Rotate the label's pattern, keeping every painted pixel on the same grid.
export function drawPixelRecord(
  fill: Fill, cx: number, cy: number, angle: number, radius: number, labelColor: string,
) {
  const labelRadius = Math.round(radius * 0.28)
  const sin = Math.sin(angle)
  const cos = Math.cos(angle)

  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const distance = Math.hypot(dx, dy)
      if (distance > radius) continue
      let color = distance > radius - 1.2 ? '#4a4a60'
        : distance > radius - 3 ? '#28283a'
        : Math.floor(distance * 0.55) % 2 === 0 ? '#0c0c18' : '#080810'

      if (distance <= labelRadius) {
        const stripeY = -dx * sin + dy * cos
        color = Math.abs(stripeY) < 0.8 ? '#f7eaff' : labelColor
        if (dx === 0 && dy === 0) color = '#080810'
      }
      fill(cx + dx, cy + dy, 1, 1, color)
    }
  }
}
