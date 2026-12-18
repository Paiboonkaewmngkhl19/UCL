import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MobileRedeem } from './Checkout'
import { PackageOfferFlow, packages, SportsImage } from './SportsMain'
import TvLivePlayer from './TvLivePlayer'
import './live-preview-player.css'
import offerBack from './assets/live-preview-offer/back.svg'
import offerCrown from './assets/live-preview-offer/crown.svg'
import offerRadio from './assets/live-preview-offer/radio-selected.svg'
import offerUnlock from './assets/live-preview-offer/unlock.svg'

// Free preview length: 1 minute on TV and Mobile.
const previewSeconds = 60
const previewLength = previewSeconds / 60 + (previewSeconds === 60 ? ' minute' : ' minutes')
const clock = seconds => String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0')
const options = [
  { id: 'offer', label: '3 months access | AIS Postpaid', detail: 'Unlock UCL channels now', price: 'Free' },
  { id: 'pass', label: 'UCL Pass | Monthly subscription', detail: 'Unlock UCL channels now', price: '199.-/month' },
  { id: 'ad', label: 'Watch ad to continue', detail: 'Unlock another ' + previewLength + ' of viewing' },
]
const termsText = 'An OTP will be sent to your Mobile Number to confirm and activate the subscription purchase. By confirming to purchase, you have agreed to the Terms and Conditions.'

export default function LivePreviewPlayer({ title, onBack, offerClaimed, onClaimOffer, onOpenDealsList, playbackLabel, skipPreview = false, sponsored, mobile, onLandscapeChange, initialOffers = false, initialEpg = false }) {
  const [seconds, setSeconds] = useState(skipPreview ? 0 : previewSeconds)
  const [sponsorEnd] = useState(() => sponsored && !skipPreview && !initialOffers ? Date.now() + 15000 : null)
  const [sponsorActive, setSponsorActive] = useState(Boolean(sponsorEnd))
  const [showOffers, setShowOffers] = useState(initialOffers)
  const [adsLeft, setAdsLeft] = useState(4)
  const [selected, setSelected] = useState(offerClaimed ? 'pass' : 'offer')
  const [otp, setOtp] = useState(false)
  const [unlocked, setUnlocked] = useState(false)
  const [volume, setVolume] = useState(10)
  const [showProgram, setShowProgram] = useState(false)
  const [mobilePanel, setMobilePanel] = useState(null)
  const [favorite, setFavorite] = useState(false)
  const [showTerms, setShowTerms] = useState(false)
  const [endedModalDismissed, setEndedModalDismissed] = useState(false)
  const primary = useRef(null)
  // Remaining preview time, read when the countdown restarts so leaving the offers screen does not refill it.
  const secondsLeft = useRef(seconds)
  secondsLeft.current = seconds
  const previewEnded = !sponsorActive && seconds === 0
  // TV: when the preview runs out a modal covers the player; Back closes it and leaves the ended player behind.
  const endedModal = !mobile && previewEnded && !endedModalDismissed
  const expired = (showOffers || (skipPreview && adsLeft === 4)) && !unlocked
  const [showRedeemHint, setShowRedeemHint] = useState(playbackLabel === 'LIVE' && !skipPreview && !initialOffers)
  const heading = mobile ? (previewEnded && !skipPreview ? 'Your free preview has ended' : 'Get access to watch') : 'Special offer for you'
  const available = options.filter(option => option.id !== 'offer' || !offerClaimed)
  const canContinue = selected !== 'ad' || adsLeft > 0
  const mobileRedeem = mobile && otp && selected === 'offer'
  const offerAction = selected === 'offer' ? 'Redeem' : 'Continue'
  // Back from the offers screen returns to the player it was opened from; when the offers are the first screen, it leaves the player.
  const offersOpenedFromPlayer = expired && showOffers && !initialOffers
  function goBack() {
    if (offersOpenedFromPlayer) setShowOffers(false)
    else onBack()
  }

  useLayoutEffect(() => {
    if (!mobile) return
    onLandscapeChange(!expired)
    return () => onLandscapeChange(false)
  }, [mobile, expired, onLandscapeChange])

  useLayoutEffect(() => {
    if (!otp) primary.current?.focus({ preventScroll: true })
  }, [expired, otp, unlocked, previewEnded, endedModal])

  useEffect(() => {
    if (!showRedeemHint) return
    const timer = window.setTimeout(() => setShowRedeemHint(false), 3000)
    return () => window.clearTimeout(timer)
  }, [showRedeemHint])

  useEffect(() => {
    if (showOffers) return
    if (sponsorActive) {
      const timer = window.setTimeout(() => setSponsorActive(false), Math.max(0, sponsorEnd - Date.now()))
      return () => window.clearTimeout(timer)
    }
    if (skipPreview && adsLeft === 4) return
    if (secondsLeft.current === 0) return
    const end = Date.now() + secondsLeft.current * 1000
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setSeconds(remaining)
      if (remaining === 0) window.clearInterval(timer)
    }, 100)
    return () => window.clearInterval(timer)
  }, [adsLeft, skipPreview, showOffers, sponsorActive, sponsorEnd])

  function continueWatching() {
    if (selected === 'ad') {
      setAdsLeft(left => left - 1)
      setSeconds(previewSeconds)
      setEndedModalDismissed(false)
      setSponsorActive(false)
      setShowOffers(false)
    } else setOtp(true)
  }

  const playerActions = <div className="live-player-actions">
    <button type="button" className="live-player-round" aria-label="Program information" aria-pressed={showProgram}
      data-remote="player-program" data-up="player-back" data-right="player-mute" onClick={() => setShowProgram(value => !value)}>▣</button>
    {showProgram && <span className="live-player-program" role="status">{title} · {playbackLabel}</span>}
    <div className="live-player-volume">
      {[['Mute', '🔇', 'mute'], ['Volume down', '🔉', 'down'], ['Volume up', '🔊', 'up']].map(([label, icon, id], index) =>
        <button type="button" key={id} className="live-player-round" aria-label={label}
          data-remote={'player-' + id} data-up="player-back"
          data-left={['player-program', 'player-mute', 'player-down'][index]}
          data-right={['player-down', 'player-up'][index]}
          onClick={() => setVolume(value => index === 0 ? 0 : Math.max(0, Math.min(20, value + (index === 1 ? -1 : 1))))}>
          <span aria-hidden="true">{icon}</span>
        </button>)}
      <output aria-live="polite">Volume: {volume}</output>
    </div>
  </div>

  const packageButton = <div className="live-preview-package-action">
    {showRedeemHint && <span className="live-preview-note" id="preview-redeem-hint" role="tooltip"><span className="live-preview-note-icon" aria-hidden="true">i</span>Redeem offers to watch content</span>}
    <button type="button" ref={primary} data-remote="preview-packages" data-left={mobile ? undefined : 'preview-player-back'}
      aria-describedby={showRedeemHint ? 'preview-redeem-hint' : undefined}
      onClick={() => { setMobilePanel(null); setShowOffers(true) }}>View Packages</button>
  </div>

  const screen = <section className={'sports-main live-preview-player' + (mobile ? ' mobile-live-player' : '')} inert={mobileRedeem || undefined} aria-label={expired ? heading : (unlocked ? 'Player · ' : 'Live preview · ') + title} onKeyDown={event => {
    if (event.key !== 'Escape' && event.key !== 'Backspace') return
    event.preventDefault()
    event.stopPropagation()
    goBack()
  }}>
    {unlocked && !mobile ? <TvLivePlayer title={title} labels={[playbackLabel]} backRef={primary} onBack={onBack} />
     : expired && mobile ? <>
      <SportsImage name="placeholder" className="live-preview-art" />
      <div className="mobile-player-offers" aria-label={heading}>
        <header><h1>Unlock this match</h1><button type="button" aria-label="Close offers" onClick={goBack}>×</button></header>
        <div className="mobile-player-offer-options" role="group" aria-label="Ways to continue watching">
          <p>Choose an option to continue watching</p>
          {available.map((option, index) => <React.Fragment key={option.id}>
            {option.id === 'ad' && <p>More options</p>}
            <button type="button" ref={index === 0 ? primary : undefined} aria-pressed={selected === option.id}
              disabled={option.id === 'ad' && adsLeft === 0} onClick={() => setSelected(option.id)}>
              <strong>{option.id === 'offer' ? 'PLAY Premium' : option.id === 'pass' ? 'UCL Pass' : 'Watch ads'}</strong>
              <b>{option.id === 'offer' ? 'Free' : option.id === 'pass' ? 'THB 199/month' : adsLeft + ' Left'}</b>
              <small>{option.id === 'offer' ? 'Free for 3 months · AIS Postpaid' : option.id === 'pass' ? 'Monthly subscription' : option.detail}</small>
            </button>
          </React.Fragment>)}
          <details><summary>Terms and Conditions</summary><small>Free offer for AIS Postpaid. UCL Pass renews monthly. Watch ads for another {previewLength} of preview.</small></details>
        </div>
        <button type="button" data-remote="preview-more" onClick={onOpenDealsList}>View more packages</button>
        <button className="mobile-player-continue" type="button" disabled={!canContinue} onClick={continueWatching}>{offerAction}</button>
      </div>
    </> : expired ? <div className="live-preview-ended">
      <header>
        <button type="button" className="live-preview-back" aria-label="Back" data-remote="preview-back"
          data-right="preview-terms" data-down={'preview-' + available[0].id} onClick={goBack}><img src={offerBack} alt="" width="40" height="40" /></button>
        <div className="live-preview-heading">
          <h1>{heading}</h1>
          <p>Keep watching {title} with special offer</p>
        </div>
        <button type="button" className="live-preview-terms" data-remote="preview-terms" data-left="preview-back"
          data-down={'preview-' + available[0].id} aria-expanded={showTerms} aria-controls="preview-terms-text"
          onClick={() => setShowTerms(value => !value)}>Terms &amp; Conditions</button>
      </header>
      <div className="live-preview-ended-grid">
        <div className="live-preview-monetization">
          <div className="live-preview-program">
            <div className="live-preview-channel">
              <SportsImage name="placeholder" className="live-preview-channel-logo" />
              <span className="live-preview-channel-pill"><img src={offerCrown} alt="" width="24" height="24" />501</span>
            </div>
            <div className="live-preview-program-text"><small>ช่อง 501: Monomax1</small><strong>{title}</strong></div>
          </div>
          <p className="live-preview-disclaimer" id="preview-terms-text" data-expanded={showTerms}>{termsText}</p>
        </div>
        <div className="live-preview-option-list">
          <div className="live-preview-options" role="group" aria-label="Ways to continue watching">
            {available.map((option, index) => <button type="button" key={option.id}
              ref={index === 0 ? primary : undefined} aria-pressed={selected === option.id}
              data-remote={'preview-' + option.id}
              data-up={index ? 'preview-' + available[index - 1].id : 'preview-back'}
              data-down={index < available.length - 1 ? 'preview-' + available[index + 1].id : canContinue ? 'preview-continue' : 'preview-more'}
              disabled={option.id === 'ad' && adsLeft === 0}
              onClick={() => setSelected(option.id)}>
              <span className="live-preview-radio" aria-hidden="true">{selected === option.id && <img src={offerRadio} alt="" width="44" height="44" />}</span>
              <span className="live-preview-option-detail">
                <strong>{option.label}</strong>
                <small>{option.id !== 'ad' && <img src={offerUnlock} alt="" width="28" height="28" />}{option.detail}</small>
              </span>
              <span className="live-preview-price">{option.id === 'ad' ? adsLeft + ' Left' : option.price}</span>
            </button>)}
          </div>
          <div className="live-preview-ended-actions">
            <button type="button" data-remote="preview-more" data-up={'preview-' + available.at(-1).id}
              data-right={canContinue ? 'preview-continue' : undefined} onClick={onOpenDealsList}>View more packages</button>
            <button type="button" data-remote="preview-continue" data-up={'preview-' + selected}
              data-left="preview-more" disabled={!canContinue} onClick={continueWatching}>Continue</button>
          </div>
        </div>
      </div>
    </div> : <>
      {mobile && <SportsImage name="placeholder" className="live-preview-art" />}
      {mobile ? <>
        <header className="mobile-live-header">
          <button type="button" className="live-player-round" ref={unlocked ? primary : undefined} aria-label="Back" onClick={onBack}><span className="live-player-chevron" aria-hidden="true" /></button>
          <div className="mobile-live-identity"><span className="mobile-live-channel" aria-hidden="true">501</span><small>ช่อง 501</small></div>
          <div className="mobile-live-title"><strong>{title}</strong><small>04:00 – 05:30</small></div>
          <div className="mobile-live-header-actions">
            {sponsorActive && !unlocked && <span className="live-preview-sponsor">AIS PLAY · SPONSOR</span>}
            <span className="mobile-live-icon" aria-label={unlocked ? 'Unlocked' : 'Preview'} role="img">{unlocked ? '♙' : '▣'}</span>
            <span className="mobile-live-icon" aria-hidden="true">▱</span>
            <span className="mobile-live-icon" aria-hidden="true">↗</span>
            <button type="button" className="mobile-channel-switch" aria-expanded={mobilePanel === 'channels'}
              onClick={() => setMobilePanel(current => current === 'channels' ? null : 'channels')}>Switch Channels</button>
          </div>
        </header>
        {mobilePanel && <div className="mobile-live-panel" role="region" aria-label={mobilePanel === 'channels' ? 'Channels' : 'Player settings'}>
          {mobilePanel === 'channels' ? <strong>501 · Monomax1</strong> : playerActions}
        </div>}
        <div className="mobile-live-footer">
          {!unlocked && <div className="live-preview-controls">
            {sponsorActive
              ? <span className="live-preview-timer">Free to watch until {new Date(sponsorEnd).toLocaleTimeString('en-GB')} · Presented by SPONSOR</span>
              : <span className="live-preview-timer" role="timer">{previewEnded ? 'Free preview ended' : 'You have ' + clock(seconds) + ' of free preview left'}</span>}
            {packageButton}
          </div>}
          <div className="mobile-live-progress">
            <span>04:00</span><progress aria-label="Playback progress" value={97} max={100} /><span>05:30</span>
          </div>
          <div className="mobile-live-toolbar">
            <button type="button" className="live-player-round" aria-label="TV guide" aria-expanded={mobilePanel === 'channels'}
              onClick={() => setMobilePanel(current => current === 'channels' ? null : 'channels')}>▣</button>
            <span className="mobile-live-icon" aria-hidden="true">▤</span>
            <button type="button" className="live-player-round" aria-label="Player settings" aria-expanded={mobilePanel === 'settings'}
              onClick={() => setMobilePanel(current => current === 'settings' ? null : 'settings')}><SportsImage name="settings" /></button>
            <span className="mobile-live-icon" aria-hidden="true">◴</span>
            <button type="button" className="live-player-round" aria-label="Favorite" aria-pressed={favorite} onClick={() => setFavorite(value => !value)}>{favorite ? '♥' : '♡'}</button>
            <div className="mobile-live-view-icons" aria-hidden="true"><span>▣</span><span>⛶</span></div>
          </div>
        </div>
      </> : <>
      <div className="live-preview-player-layer" inert={endedModal || undefined}>
      <TvLivePlayer title={title} labels={sponsorActive ? [playbackLabel, 'SPONSOR'] : [playbackLabel]} onBack={onBack} initialEpg={initialEpg} suspended={endedModal}
        preview={{
          buttonRef: endedModal ? undefined : primary,
          notice: previewEnded ? ['Free preview has ended for today.', 'Watch an ad to unlock more viewing time or try again tomorrow.'] : null,
          action: previewEnded ? 'Unlock to watch this channel' : 'View Packages',
          onPackages: () => setShowOffers(true),
          ended: previewEnded,
          message: sponsorActive
            ? 'Free to watch until ' + new Date(sponsorEnd).toLocaleTimeString('en-GB') + ' · Presented by SPONSOR'
            : previewEnded ? 'Free preview has ended' : 'You have ' + clock(seconds) + ' of free preview minutes left',
        }} />
      </div>
      {endedModal && <div className="live-preview-modal-overlay">
        <div className="live-preview-modal" role="alertdialog" aria-modal="true" aria-labelledby="preview-ended-title">
          <h2 id="preview-ended-title">Please subscribe to the package to watch this channel</h2>
          <div className="live-preview-modal-actions">
            <button type="button" data-remote="modal-back" data-right="modal-packages" onClick={() => setEndedModalDismissed(true)}>Back</button>
            <button type="button" data-remote="modal-packages" data-left="modal-back" data-right="modal-offer" onClick={onOpenDealsList}>View Packages</button>
            <button type="button" ref={primary} data-remote="modal-offer" data-left="modal-packages" onClick={() => setShowOffers(true)}>Special Offer</button>
          </div>
        </div>
      </div>}
      </>}
    </>}
  </section>

  if (mobileRedeem) return <>
    {screen}
    <MobileRedeem offer={packages[0]} onClose={() => setOtp(false)} onRedeem={() => {
      setOtp(false)
      setUnlocked(true)
      onClaimOffer()
    }} />
  </>

  return <PackageOfferFlow active={otp} mobile={mobile} directOtp paid={selected === 'pass'} screen={screen} onClose={claimed => {
    setOtp(false)
    if (claimed === true) {
      if (selected === 'offer') onClaimOffer()
      setUnlocked(true)
    }
  }} />
}
