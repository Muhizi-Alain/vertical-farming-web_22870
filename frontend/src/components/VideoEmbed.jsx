import { useCallback, useEffect, useRef, useState } from 'react'
import { video } from '../content/learn'
import Icon from './Icon'

// Wide, looping video that plays only while it is on screen.
// It starts muted (browsers only allow muted autoplay); the visitor can unmute and set the volume.
// Clicking or tapping the video (or pressing Enter/Space on it) pauses and resumes it.
// Visitors with "reduce motion" turned on get no autoplay.
const params = new URLSearchParams({
  enablejsapi: '1',
  mute: '1',
  loop: '1',
  playlist: video.id,
  controls: '0',
  playsinline: '1',
  rel: '0',
  modestbranding: '1',
  iv_load_policy: '3',
  disablekb: '1',
})

export default function VideoEmbed() {
  const frame = useRef(null)
  const iframe = useRef(null)
  const [near, setNear] = useState(false) // load the player shortly before it is needed
  const [ready, setReady] = useState(false)
  const [visible, setVisible] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(0) // 0 means muted
  const lastVolume = useRef(60)
  const userPaused = useRef(false)
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const command = useCallback((func, args = []) => {
    iframe.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*')
  }, [])

  useEffect(() => {
    const el = frame.current
    const nearObserver = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '400px' })
    const viewObserver = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 })
    nearObserver.observe(el)
    viewObserver.observe(el)
    return () => {
      nearObserver.disconnect()
      viewObserver.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!ready) return
    if (visible && !userPaused.current && !reduced) {
      command('playVideo')
      setPlaying(true)
    } else {
      command('pauseVideo')
      setPlaying(false)
    }
  }, [visible, ready, reduced, command])

  function applyVolume(level) {
    setVolume(level)
    if (level === 0) {
      command('mute')
    } else {
      lastVolume.current = level
      command('unMute')
      command('setVolume', [level])
    }
  }

  function togglePlay() {
    if (!ready) return
    userPaused.current = playing
    command(playing ? 'pauseVideo' : 'playVideo')
    setPlaying(!playing)
  }

  const src = `https://www.youtube-nocookie.com/embed/${video.id}?${params}&origin=${encodeURIComponent(window.location.origin)}`

  return (
    <div className="video-wide-frame" ref={frame}>
      {near && (
        <iframe
          ref={iframe}
          src={src}
          title={`Background video: ${video.title}`}
          tabIndex={-1}
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => setReady(true)}
        />
      )}
      <button type="button" className="video-surface" onClick={togglePlay} aria-label={playing ? 'Pause the video' : 'Play the video'} aria-pressed={!playing} disabled={!ready} />
      <a className="video-credit" href={video.watchUrl} target="_blank" rel="noopener noreferrer">
        Video: {video.channel}<span className="sr-only"> (opens on YouTube in a new tab)</span>
      </a>
      <div className="video-volume">
        <button type="button" className="video-mute" onClick={() => applyVolume(volume === 0 ? lastVolume.current : 0)} aria-label={volume === 0 ? 'Unmute the video' : 'Mute the video'} disabled={!ready}>
          <Icon name={volume === 0 ? 'volume-off' : 'volume'} size={22} />
        </button>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={volume}
          onChange={(e) => applyVolume(Number(e.target.value))}
          aria-label="Video volume"
          aria-valuetext={volume === 0 ? 'Muted' : `${volume} percent`}
          disabled={!ready}
        />
      </div>
    </div>
  )
}
