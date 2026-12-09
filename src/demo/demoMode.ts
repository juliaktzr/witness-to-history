/**
 * Hidden demo mode for class presentations. Open the site with ?demo to turn
 * it on for this browser tab (it survives refreshes and in-game navigation),
 * or with ?demo=off to turn it off. Nothing links here, and without the flag
 * the game is unchanged.
 *
 * Demo mode only adds "Fill in" buttons next to the writing fields, so a live
 * demo does not stall on typing. Everything else plays normally.
 */
const KEY = 'wth-demo'

function read(): boolean {
  const params = new URLSearchParams(window.location.search)
  try {
    if (params.has('demo')) {
      const off = params.get('demo') === 'off'
      if (off) sessionStorage.removeItem(KEY)
      else sessionStorage.setItem(KEY, '1')
      return !off
    }
    return sessionStorage.getItem(KEY) === '1'
  } catch {
    // Storage blocked: the flag still works for this page load.
    return params.has('demo') && params.get('demo') !== 'off'
  }
}

export const demoMode: boolean = typeof window !== 'undefined' && read()
