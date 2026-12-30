// Shared by the pre-paint check and the hydrated player.
export const desktopRoom = '(min-width: 960px) and (min-height: 580px)'

export function revealRoom() {
  document.getElementById('room-arrival')?.removeAttribute('data-waiting')
}
