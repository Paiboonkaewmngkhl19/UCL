import React, { useEffect, useRef, useState } from 'react'
import frame from './assets/live-player/frame.png'
import backIcon from './assets/live-player/back.svg'
import timerIcon from './assets/live-player/preview-timer.svg'
import ctaIcon from './assets/live-player/cta-player.svg'
import ctaRestIcon from './assets/live-player/cta-player-rest.svg'
import switchIcon from './assets/live-player/switch-channels.svg'
import guideIcon from './assets/live-player/tv-guide.svg'
import favouriteIcon from './assets/live-player/favourite.svg'
import settingsIcon from './assets/live-player/settings.svg'
import subtitleIcon from './assets/live-player/audio-subtitle.svg'
import muteIcon from './assets/live-player/mute.svg'
import volumeDownIcon from './assets/live-player/volume-down.svg'
import volumeUpIcon from './assets/live-player/volume-up.svg'
import playIcon from './assets/live-player/play.svg'
import MiniEpg, { miniEpgChannels } from './MiniEpg'
import './tv-live-player.css'

// Seconds without remote input before the controls hide.
const idleSeconds = 3

const settings = [
  ['settings', 'Settings', settingsIcon],
  ['subtitle', 'Audio & Subtitles', subtitleIcon],
  ['mute', 'Mute', muteIcon],
  ['down', 'Volume down', volumeDownIcon],
  ['up', 'Volume up', volumeUpIcon],
]

function Tooltip({ children, className = '' }) {
  return <span className={'tv-live-tooltip ' + className} role="tooltip">
    <span className="tv-live-tooltip-body">{children}</span>
    <span className="tv-live-tooltip-arrow" aria-hidden="true" />
  </span>
}

// TV live playback screen. `preview` holds the free-preview row (with `notice`, the video is replaced by a centred message); leave it out once the viewer has access.
// `suspended` pauses idle hiding while a modal covers the player.
// After idleSeconds without input the controls hide and only the preview row stays; the next key or pointer
// press brings them back without acting on it, and focus returns to the button that had it.
// Switch Channels opens the Mini-EPG; `initialEpg` opens the player with it already showing.
export default function TvLivePlayer({ title, timeRange = '04:00 PM - 05:30 PM', labels = [], preview, backRef, onBack, initialEpg = false, suspended = false }) {
  const [idle, setIdle] = useState(false)
  const [activity, setActivity] = useState(0)
  const root = useRef(null)
  const lastFocus = useRef(null)
  const previewEnded = Boolean(preview?.ended)
  const [volume, setVolume] = useState(10)
  const [favourite, setFavourite] = useState(false)
  const [epg, setEpg] = useState(initialEpg)
  const [channels] = useState(() => miniEpgChannels(title))
  const [playing, setPlaying] = useState(118)
  const switchButton = useRef(null)
  const shownTitle = channels.find(channel => channel.number === playing)?.program ?? title
  const upFromControls = preview ? 'preview-packages' : 'tv-live-back'
  const ids = ['tv-live-switch', 'tv-live-guide', 'tv-live-favourite', ...settings.map(([id]) => 'tv-live-' + id)]
  const nav = id => {
    const index = ids.indexOf(id)
    return { 'data-remote': id, 'data-up': upFromControls, 'data-left': ids[index - 1], 'data-right': ids[index + 1] }
  }

  useEffect(() => {
    if (idle || epg || suspended) return
    const timer = window.setTimeout(() => {
      const active = document.activeElement
      lastFocus.current = root.current?.contains(active) ? active : null
      setIdle(true)
      const packages = preview?.buttonRef?.current
      if (lastFocus.current && lastFocus.current !== packages) (packages ?? lastFocus.current).focus({ preventScroll: true })
    }, idleSeconds * 1000)
    return () => window.clearTimeout(timer)
  }, [idle, epg, activity, preview?.buttonRef, suspended])

  useEffect(() => {
    if (suspended) return
    function wake(event) {
      if (!idle) { setActivity(count => count + 1); return }
      event.preventDefault()
      event.stopPropagation()
      setIdle(false)
      requestAnimationFrame(() => lastFocus.current?.focus({ preventScroll: true }))
    }
    window.addEventListener('keydown', wake, true)
    window.addEventListener('pointerdown', wake, true)
    return () => {
      window.removeEventListener('keydown', wake, true)
      window.removeEventListener('pointerdown', wake, true)
    }
  }, [idle, suspended])

  // Show the controls again when the free preview runs out, so the focused View Packages is visible.
  useEffect(() => {
    if (previewEnded) { setIdle(false); setActivity(count => count + 1) }
  }, [previewEnded])

  function closeEpg() {
    setEpg(false)
    setActivity(count => count + 1)
    requestAnimationFrame(() => switchButton.current?.focus({ preventScroll: true }))
  }

  function changeVolume(id) {
    setVolume(value => id === 'mute' ? 0 : Math.max(0, Math.min(20, value + (id === 'down' ? -1 : 1))))
  }

  return <div className={'tv-live-player' + (idle ? ' is-idle' : '') + (epg ? ' has-epg' : '') + (preview?.notice ? ' is-blocked' : '')} ref={root}>
    <div className="tv-live-frame" aria-hidden="true"><img src={frame} alt="" /></div>
    {preview?.notice && <p className="tv-live-notice" role="status">{preview.notice.map(line => <span key={line}>{line}</span>)}</p>}

    <div className="tv-live-top">
      <div className="tv-live-back-slot">
        <button type="button" ref={backRef} className="tv-live-icon-button" aria-label="Back"
          data-remote="tv-live-back" data-down={preview ? 'preview-packages' : 'tv-live-switch'} onClick={onBack}>
          <img src={backIcon} alt="" width="32" height="32" />
        </button>
      </div>
      <div className="tv-live-metadata">
        <div className="tv-live-title">
          <strong>{shownTitle}</strong>
          <small>{timeRange}</small>
        </div>
        <div className="tv-live-labels">
          {[...labels, 'PG13'].map(label => <span className="tv-live-tag" key={label}>{label}</span>)}
        </div>
      </div>
    </div>

    <img className="tv-live-play" src={playIcon} alt="" width="164" height="164" aria-hidden="true" />

    <div className="tv-live-bottom">
      <div className="tv-live-functions" />
      {preview && <div className="tv-live-preview">
        <span className="tv-live-tag tv-live-timer" role="timer">
          <img src={timerIcon} alt="" width="32" height="32" />{preview.message}
        </span>
        <div className="tv-live-package">
          <Tooltip>Special offer</Tooltip>
          <button type="button" ref={preview.buttonRef} className="tv-live-packages" data-remote="preview-packages"
            data-up="tv-live-back" data-down="tv-live-up" data-left="tv-live-switch" onClick={preview.onPackages}>
            <img className="tv-live-cta-rest" src={ctaRestIcon} alt="" width="38.1" height="38.1" />
            <img className="tv-live-cta-focus" src={ctaIcon} alt="" width="38.1" height="38.1" />{preview.action ?? 'View Packages'}
          </button>
        </div>
      </div>}

      <div className="tv-live-timebar">
        <span>16:00</span>
        <progress aria-label="Playback progress" value={50} max={100} />
        <span>17:30</span>
      </div>

      <div className="tv-live-controls">
        <div className="tv-live-group">
          <button type="button" ref={switchButton} className="tv-live-icon-button tv-live-switch" aria-haspopup="dialog"
            aria-expanded={epg} {...nav('tv-live-switch')} onClick={() => setEpg(true)}>
            <img src={switchIcon} alt="" width="32" height="32" />Switch Channels
          </button>
          <button type="button" className="tv-live-icon-button tv-live-dark-icon" aria-label="TV guide" {...nav('tv-live-guide')}>
            <img src={guideIcon} alt="" width="32" height="32" /><Tooltip>Open EPG</Tooltip>
          </button>
          <button type="button" className="tv-live-icon-button" aria-label="Favourite" aria-pressed={favourite}
            {...nav('tv-live-favourite')} onClick={() => setFavourite(value => !value)}>
            <img src={favouriteIcon} alt="" width="32" height="32" />
            <Tooltip>{favourite ? 'Remove from favourites' : 'Add to favourites'}</Tooltip>
          </button>
        </div>
        <div className="tv-live-group">
          {settings.map(([id, label, icon]) => <button type="button" key={id} className="tv-live-icon-button" aria-label={label}
            {...nav('tv-live-' + id)} onClick={['mute', 'down', 'up'].includes(id) ? () => changeVolume(id) : undefined}>
            <img src={icon} alt="" width="32" height="32" /><Tooltip>{label}</Tooltip>
          </button>)}
          <output className="tv-live-tag tv-live-volume" aria-live="polite">Volume: {volume}</output>
        </div>
      </div>
    </div>

    {epg && <MiniEpg channels={channels} playing={playing} onSwitch={channel => { setPlaying(channel.number); closeEpg() }} onClose={closeEpg} />}
  </div>
}
