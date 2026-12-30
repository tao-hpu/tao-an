// The pre-paint check and the hydrated player must select the same view.
export const desktopRoom = '(min-width: 960px) and (min-height: 580px)'

export function startArrival(imageCount: number) {
  const sign = document.querySelector<HTMLElement>('#room-arrival[data-waiting]')
  const bar = sign?.querySelector<HTMLElement>('[role="progressbar"]')
  const value = sign?.querySelector('output')
  const caption = sign?.querySelector('small')
  // Count real milestones: WebGL, module, each decoded image, vinyl, room and verified frame.
  const total = imageCount + 5
  let finished = 0

  function step(next: string) {
    if (!sign?.hasAttribute('data-waiting') || !bar || !value || !caption) return
    const percent = Math.round(100 * ++finished / total)
    caption.textContent = next
    value.textContent = percent + '%'
    bar.setAttribute('aria-valuenow', String(percent))
    bar.style.setProperty('--progress', percent + '%')
  }
  function close() {
    sign?.removeAttribute('data-waiting')
  }
  return { step, close }
}

export type Arrival = ReturnType<typeof startArrival>

// Check the actual drawing buffer before revealing the controls. The fixed view
// crosses the sleeve, platter and desk at mid-height. A clear or solid frame fails.
export function hasRoomImage(gl: WebGLRenderingContext | WebGL2RenderingContext) {
  const { drawingBufferWidth: width, drawingBufferHeight: height } = gl
  if (width < 32 || height < 32 || gl.isContextLost()) return false
  const row = new Uint8Array(width * 4)
  gl.readPixels(0, Math.floor(height / 2), width, 1, gl.RGBA, gl.UNSIGNED_BYTE, row)
  let min = 765, max = 0, opaque = 0
  for (let i = 0; i < row.length; i += 4) {
    if (row[i + 3] < 128) continue
    const light = row[i] + row[i + 1] + row[i + 2]
    min = Math.min(light, min)
    max = Math.max(light, max)
    opaque++
  }
  return opaque > width / 2 && max - min > 40
}
