import React, { useState } from 'react'
import badge from './assets/content-details/BadgeAction.png'
import dot from './assets/content-details/Ellipse5800.svg'
import play from './assets/content-details/IconGeneral.svg'
import packageIcon from './assets/content-details/LeadingIcon.svg'
import watchlist from './assets/content-details/IconButton.svg'
import like from './assets/content-details/IconButton1.svg'
import dislike from './assets/content-details/IconButton2.svg'
import netflix from './assets/watch-activation/TvImageRatio.png'
import './content-details.css'

const synopsis = 'Lorem Ipsum is simply dummy text of the printing and setting industry. Lorem Ipsum has been the industry’s standard dummy text ever since 1966, when Lorem Ipsum hass'

export function WatchActivation({ primaryRef, onActivate, onBack }) {
  return <div className="watch-activation">
    <div className="watch-activation-background" inert aria-hidden="true"><ContentDetails /></div>
    <div className="watch-activation-scrim" />
    <section className="watch-activation-panel" role="dialog" aria-modal="true" aria-labelledby="watch-activation-title"
      onKeyDown={event => {
        if (event.key !== 'Tab') return
        event.preventDefault()
        const buttons = [...event.currentTarget.querySelectorAll('button')]
        buttons.find(button => button !== document.activeElement)?.focus()
      }}>
      <div className="watch-activation-content">
        <div className="watch-activation-art"><img src={badge} alt="" /><img src={netflix} alt="Netflix" /></div>
        <div className="watch-activation-copy">
          <h2 id="watch-activation-title">Activate Netflix to watch</h2>
          <p>Netflix is included in your PLAY ULTIMATE package. Activate Netflix to watch this title.</p>
        </div>
      </div>
      <div className="checkout-actions watch-activation-actions">
        <button className="checkout-primary" ref={primaryRef} onClick={onActivate}>Activate</button>
        <button className="checkout-cancel" onClick={onBack}>Dismiss</button>
      </div>
    </section>
  </div>
}

export function ContentMetadata({ badgeImage = badge, dotImage = dot, quality = 'HD' }) {
  return <div className="content-meta">
    <span className="content-platform"><img src={badgeImage} alt="" />Platform</span>
    <strong>Genres <img src={dotImage} alt="" width="4" height="4" /> Genres</strong>
    <span>2026</span><span>2h 15m</span><span className="content-pill">16+</span><span className="content-pill">{quality}</span>
  </div>
}

export default function ContentDetails({ primaryRef, onNext, onBuy, isTV, playbackRequested }) {
  const [expanded, setExpanded] = useState(false)
  const [saved, setSaved] = useState(false)
  const [rating, setRating] = useState(null)
  const [notice, setNotice] = useState(playbackRequested ? 'This title is ready to watch. Playback is simulated in this demo.' : '')

  function dismiss(event) {
    if (event.key !== 'Escape' || (!notice && !expanded)) return
    event.preventDefault()
    event.stopPropagation()
    if (notice) setNotice('')
    else setExpanded(false)
  }

  return <article className="content-detail" aria-label="Content Details" onKeyDown={dismiss}>
    <section className="content-hero">
      <img className="content-backdrop" src={badge} alt="" />
      <button className="content-play" data-return-focus="play" aria-label="Play preview" onClick={() => setNotice('Preview playback is unavailable in this demo.')}>
        <img src={play} alt="" width="80" height="80" />
      </button>
      <div className="content-info">
        <h2>Content Title /<br />Content Logo</h2>
        <ContentMetadata />
        <p className="content-synopsis">{synopsis}{expanded ? ' been used as placeholder text in layouts and publishing.' : '...'}<button aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? 'Less' : 'More'}</button></p>
        <div className="content-actions">
          <button className="content-package" ref={primaryRef} onClick={onNext}><img src={packageIcon} width="40" height="40" alt="" />View Package</button>
          <button className="content-price" data-return-focus="buy" onClick={isTV ? onBuy : () => setNotice('Purchase selected · 299 Baht')}>Buy 299 Baht</button>
          <button className="content-price" onClick={() => setNotice('Rental selected · 179 Baht')}>Rent 179 Baht</button>
          <button className="content-icon" aria-label="Watchlist" aria-pressed={saved} onClick={() => setSaved(!saved)}><img src={watchlist} width="90" height="90" alt="" /></button>
          <button className="content-icon" aria-label="Like" aria-pressed={rating === 'like'} onClick={() => setRating(rating === 'like' ? null : 'like')}><img src={like} width="90" height="90" alt="" /></button>
          <button className="content-icon" aria-label="Dislike" aria-pressed={rating === 'dislike'} onClick={() => setRating(rating === 'dislike' ? null : 'dislike')}><img src={dislike} width="90" height="90" alt="" /></button>
        </div>
      </div>
    </section>
    <div className="content-menu"><button onClick={() => setNotice('Related titles are unavailable in this demo.')}>You May Also Like</button></div>
    {notice && <div className="content-notice"><span role="status">{notice}</span><button aria-label="Dismiss message" onClick={() => { setNotice(''); primaryRef.current?.focus() }}>×</button></div>}
  </article>
}
