import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { STEPS } from './steps'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const LAST = STEPS.length - 1

export type StepPlayer = {
  index: number
  playing: boolean
  animated: boolean
  root: RefObject<HTMLElement | null>
  show: (index: number) => void
  togglePlaying: () => void
  replay: () => void
}

export function useStepPlayer({ autoplay }: { autoplay: boolean }): StepPlayer {
  const [index, setIndex] = useState(LAST)
  const [animated, setAnimated] = useState(false)
  const [paused, setPaused] = useState(!autoplay)
  const [visible, setVisible] = useState(true)
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (window.matchMedia(REDUCED_MOTION).matches) return
    setAnimated(true)
    if (autoplay) setIndex(0)
  }, [autoplay])

  useEffect(() => {
    const element = root.current
    if (element === null) return
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const playing = animated && !paused && visible

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(
      () => setIndex((index + 1) % STEPS.length),
      STEPS[index].durationMs,
    )
    return () => clearTimeout(timer)
  }, [playing, index])

  return {
    index,
    playing,
    animated,
    root,
    show: setIndex,
    togglePlaying: () => {
      if (paused && index === LAST) setIndex(0)
      setPaused(!paused)
    },
    replay: () => {
      setIndex(0)
      setPaused(false)
    },
  }
}
