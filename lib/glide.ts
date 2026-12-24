/** How long (ms) the page takes to glide to an in-page link: further away, a calmer ride. */
export function glideTime(target: Element) {
  const screens = Math.abs(target.getBoundingClientRect().top) / window.innerHeight
  return 900 + Math.min(1, screens / 7) * 700
}
