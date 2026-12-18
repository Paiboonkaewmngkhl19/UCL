import { useEffect } from 'react'

// Slides a scroll container to a new position instead of jumping there.
// Duration and easing are fixed so every TV page moves the same way; a new call on the same element and axis
// takes over from wherever the running slide has got to. With "reduce motion" on, the position is set at once.
const duration = 300
const running = new WeakMap()
const easeOut = t => 1 - Math.pow(1 - t, 3)

export const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

// Native scrollTo / scrollIntoView behaviour for the same preference.
export const scrollBehavior = () => reduceMotion() ? 'auto' : 'smooth'

// Move `element` so its scroll position on `axis` ('top' or 'left') ends at `target`.
export function slideTo(element, axis, target) {
  if (!element) return
  const prop = axis === 'left' ? 'scrollLeft' : 'scrollTop'
  const max = axis === 'left' ? element.scrollWidth - element.clientWidth : element.scrollHeight - element.clientHeight
  const end = Math.max(0, Math.min(max, target))
  const animations = running.get(element) ?? {}
  running.set(element, animations)
  cancelAnimationFrame(animations[prop])
  const start = element[prop]
  if (reduceMotion() || Math.abs(end - start) < 1) {
    element[prop] = end
    return
  }
  const startTime = performance.now()
  const step = now => {
    const progress = Math.min(1, (now - startTime) / duration)
    element[prop] = start + (end - start) * easeOut(progress)
    animations[prop] = progress < 1 ? requestAnimationFrame(step) : undefined
  }
  animations[prop] = requestAnimationFrame(step)
}

// Move `element` by `delta` pixels from where it is now.
export const slideBy = (element, axis, delta) => slideTo(element, axis, (axis === 'left' ? element.scrollLeft : element.scrollTop) + delta)

// Rails fade out as they slide off the top of `ref`'s scroll container and fade back in as they return:
// a rail's opacity is the share of its height still below the container's top edge.
function fadeRails(view, selector) {
  const top = view.getBoundingClientRect().top
  for (const rail of view.querySelectorAll(selector)) {
    const { top: railTop, bottom, height } = rail.getBoundingClientRect()
    const visible = railTop >= top || !height ? 1 : Math.max(0, Math.min(1, (bottom - top) / height))
    rail.style.opacity = visible === 1 ? '' : visible.toFixed(3)
  }
}

export function useFadeOnScroll(ref, selector) {
  // Runs after every render: the rails on show may have changed, and the scroll container may have been
  // replaced (a page that swaps to the player and back mounts a new one).
  useEffect(() => {
    const view = ref.current
    if (!view) return
    fadeRails(view, selector)
    let frame
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => fadeRails(view, selector))
    }
    view.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      view.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  })
}
