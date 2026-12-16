import React, { useEffect, useRef, useState } from 'react'
import { CheckoutModal, OtpEntry } from './Checkout'
import partnerUrls from './activation-partners.json'
import './activation.css'

const assets = import.meta.glob('./assets/activation/*', { eager: true, query: '?url&no-inline', import: 'default' })
const asset = (frame, name) => assets['./assets/activation/' + frame + '-' + name]
const image = (frame, index) => asset(frame, 'ImageRatio' + (index || '') + '.png')
const updatedAssets = import.meta.glob('./assets/activation-update/*', { eager: true, query: '?url&no-inline', import: 'default' })
const updated = name => updatedAssets['./assets/activation-update/' + name]
export const defaultPartner = 'disney'
export const demoPhone = '0810000082'
export const partnerUrl = partner => partnerUrls[partner]
const partners = {
  netflix: ['Netflix', 1], hbo: ['HBO Max', 2], disney: ['Disney+', 3],
  iqiyi: ['iQIYI', 4], viu: ['viu', 5], wetv: ['WeTV', 6], monomax: ['Monomax'], oned: ['OneD'],
}
const partnerIds = Object.keys(partners)
export const isActivationPartner = id => Object.hasOwn(partners, id)
export const activationMethod = id => ({ hbo: 'qr', iqiyi: 'ais', viu: 'manual' })[id] ?? 'tv'
const phoneKeys = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['Clear', '0', 'Delete']]
function PartnerLogo({ id, large, frame = 0 }) {
  const [, index] = partners[id]
  const branded = id === defaultPartner && frame !== 0
  return <span className={'activation-logo' + (large ? ' activation-logo-large' : '')} data-partner={id}>
    <img className="activation-logo-underlay" src={image(frame, 0)} alt="" />
    {(index || branded) && <img src={branded ? image(frame, 1) : image(0, index)} alt="" />}
  </span>
}

export function ActivationGuide({ primaryRef, onBack, onNext, activation }) {
  const action = useRef(null)
  const help = useRef(null)
  const closeHelpButton = useRef(null)
  const [showHelp, setShowHelp] = useState(false)
  const selected = activation.partner
  const manual = id => activation.confirmed.includes(id)
  const ready = id => partnerIds.indexOf(id) >= 5 || activation.ready.includes(id) || manual(id)
  const waiting = partnerIds.filter(id => !ready(id))
  const available = partnerIds.filter(ready)
  const ordered = [...waiting, ...available]
  const name = partners[selected][0]
  const method = activationMethod(selected)
  const isReady = ready(selected)
  const canOpen = isReady && partnerUrl(selected)
  const deviceChoice = method === 'tv' && !isReady
  const onMobile = activation.device === 'mobile'
  const activeTab = 'device-' + activation.device

  useEffect(() => {
    if (showHelp) closeHelpButton.current?.focus()
  }, [showHelp])

  function closeHelp() {
    setShowHelp(false)
    window.requestAnimationFrame(() => help.current?.focus({ preventScroll: true }))
  }

  function actionFor(id) {
    if (ready(id)) return partnerUrl(id) ? 'activate' : 'guide-back'
    if (activationMethod(id) === 'tv') return activeTab
    return ['qr', 'manual'].includes(activationMethod(id)) ? 'activate-mobile' : 'activate'
  }
  const firstAction = actionFor(selected)

  function group(title, ids, isReady) {
    return <section className="activation-partner-group" aria-label={title}>
      <div className="activation-group-heading">{title}<span>{ids.length}</span></div>
      {ids.map(id => {
        const i = ordered.indexOf(id)
        return <button key={id} className="activation-partner" data-current={id === selected || undefined}
          ref={id === activation.partner ? primaryRef : undefined}
          data-remote={id} data-up={ordered[i - 1]} data-down={ordered[i + 1] ?? 'guide-back'}
          data-right={actionFor(id)}
          onFocus={event => {
            activation.selectPartner(id)
            const button = event.currentTarget
            const scroll = button.closest('.activation-guide-scroll')
            if (button.offsetTop < scroll.scrollTop + 4) scroll.scrollTop = button.offsetTop - 4
            else if (button.offsetTop + button.offsetHeight > scroll.scrollTop + scroll.clientHeight - 4) {
              scroll.scrollTop = button.offsetTop + button.offsetHeight - scroll.clientHeight + 4
            }
          }} onClick={event => {
            if (id !== selected) {
              activation.selectPartner(id)
              event.currentTarget.focus({ preventScroll: true })
            } else action.current?.focus({ preventScroll: true })
          }}>
          <PartnerLogo id={id} /><span>{partners[id][0]}{isReady && id !== 'wetv' && <small>{manual(id) ? 'Confirmed by you' : 'Log in via the partner app.'}</small>}</span>
        </button>
      })}
    </section>
  }

  const guide = <article className="activation-screen activation-guide" aria-label="Activation Hub">
    <div className="activation-guide-body">
      <aside className="activation-guide-nav">
        <h2>Activation Hub</h2>
        <div className="activation-guide-scroll">
          {group('Activate to start watching', waiting, false)}
          {group('Ready to watch', available, true)}
        </div>
      </aside>
      <section className="activation-guide-main" aria-label={name} data-method={!isReady ? method : undefined}>
        {canOpen && <span className="activation-status"><span aria-hidden="true">✓</span> {manual(selected) ? 'Confirmed by you' : 'Activated'}</span>}
        <h2>{isReady ? name + ' ready to watch' : 'Activate ' + name + ' to watch'}</h2>
        {deviceChoice ? <>
          <div className="activation-device-switch" role="group" aria-label="Activation method">
            {['tv', 'mobile'].map(device => <button key={device} type="button" ref={activation.device === device ? action : undefined}
              data-remote={'device-' + device} aria-pressed={activation.device === device}
              data-left={device === 'tv' ? selected : 'device-tv'} data-right={device === 'tv' ? 'device-mobile' : undefined}
              data-down={device === 'mobile' ? 'confirm-watch' : 'activate'}
              onFocus={() => activation.setDevice(device)} onClick={() => activation.setDevice(device)}>{device === 'tv' ? 'On TV' : 'On Mobile'}</button>)}
          </div>
          {onMobile ? <div className="activation-inline-mobile">
            <p>Scan the QR code with your phone to activate.<br />Or use the link in your SMS.</p>
            <div className="activation-inline-qr">
              <img src={updated('qr-' + selected + '.png')} width="250" height="250" alt={'QR code for ' + name} />
              <PartnerLogo id={selected} />
            </div>
          </div> : <PartnerLogo id={selected} large />}
          <div className="activation-device-actions">
            {!onMobile && <button className="activation-continue" type="button" data-remote="activate" data-up={activeTab}
              data-left={selected} data-right="confirm-watch" data-down="guide-back" onClick={onNext}>Activate</button>}
            <button className="activation-back" type="button" data-remote="confirm-watch" data-up={activeTab}
              data-left={onMobile ? selected : 'activate'} data-right="activation-help" data-down="guide-back"
              onClick={activation.openManualCheck}>I can watch now</button>
            <button className="activation-help-button" type="button" ref={help} aria-label="How to activate" data-remote="activation-help"
              data-up={activeTab} data-left="confirm-watch" data-down="guide-back" onClick={() => setShowHelp(true)}>
              <img src={updated('hub-help-frame.svg')} alt="" /><img src={updated('hub-help-icon.svg')} alt="" />
            </button>
          </div>
        </> : <>
          {method !== 'ais' || isReady ? <PartnerLogo id={selected} large /> : <AisButtonGuide partner={selected} name={name} />}
          {isReady ? <>
            <p>{manual(selected) ? 'You confirmed that you can watch in the partner app.' : 'Log in via the partner app.'}</p>
            {canOpen && <button ref={action} className="activation-continue" data-remote="activate" data-left={selected} data-down="guide-back"
              onClick={() => openPartner(selected)}>Open {name}</button>}
          </> : <div className="activation-guide-actions">
            {method === 'ais' ? <>
              <p>Open {name}, go to Sign in, then select the AIS button.</p>
              <button ref={action} className="activation-continue" data-remote="activate" data-left={selected} data-down="guide-back"
                onClick={activation.openAisDemo}>Open {name}</button>
            </> : <>
              <p>{method === 'manual' ?
                'Activate in the partner app and try playing a title. Confirm here once it plays.' :
                'Scan the QR code with your phone to activate.'}</p>
              <div className="activation-guide-choices">
                <button ref={action} className="activation-continue" data-remote="activate-mobile" data-left={selected}
                  data-right={method === 'manual' ? 'confirm-watch' : undefined} data-down="guide-back" onClick={activation.openQr}>Show QR code</button>
                {method === 'manual' && <button className="activation-back" data-remote="confirm-watch" data-left="activate-mobile" data-down="guide-back"
                  onClick={activation.openManualCheck}>I can watch now</button>}
              </div>
            </>}
          </div>}
        </>}
      </section>
    </div>
    <footer className="activation-guide-footer">
      <span><img src={asset(0, 'IconGeneral.svg')} width="32" height="32" alt="" /><span>View activation steps anytime in <strong>Package Activation Guide Menu</strong></span></span>
      <button className="activation-back" data-remote="guide-back" data-up={firstAction === 'guide-back' ? selected : firstAction} data-left={selected} onClick={onBack}>Back to “Content x...”</button>
    </footer>
  </article>

  if (!showHelp) return guide
  return <CheckoutModal kind="confirm" title={'How to activate ' + name} className="activation-manual-modal" backdrop={guide}
    onKeyDown={event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        closeHelp()
      }
    }}>
    <p className="checkout-instructions">On TV, confirm your mobile number and enter the OTP. On mobile, scan the QR code or use the link in your SMS.</p>
    <div className="activation-requirements" aria-label="Have these ready">
      <span><img src={asset(0, 'TrailingIcon.svg')} width="32" height="32" alt="" />Mobile number</span>
      <span><img src={asset(0, 'TrailingIcon1.svg')} width="32" height="32" alt="" />Email address</span>
    </div>
    <p className="checkout-instructions">Once you can play a title in {name}, select “I can watch now”.</p>
    <div className="checkout-actions"><button type="button" ref={closeHelpButton} className="checkout-primary" onClick={closeHelp}>Back to hub</button></div>
  </CheckoutModal>
}

function openPartner(partner) {
  window.open(partnerUrl(partner), '_blank', 'noopener,noreferrer')
}

function AisButtonGuide({ partner, name }) {
  return <figure className="activation-ais-guide">
    <div className="activation-ais-example" role="img" aria-label={name + ' sign-in example with the Continue with AIS button highlighted'}>
      <div className="activation-ais-app"><PartnerLogo id={partner} />{name}</div>
      <strong>Sign in</strong>
      <span className="activation-ais-option">Continue with AIS</span>
    </div>
    <figcaption>Example sign-in screen</figcaption>
  </figure>
}

export function ActivationManualCheck({ primaryRef, onBack, activation }) {
  const name = partners[activation.partner][0]
  return <CheckoutModal kind="confirm" className="activation-manual-modal" title={'Can you watch on ' + name + '?'}
    backdrop={<ActivationGuide activation={activation} />}>
    <p className="checkout-instructions">We can’t check activation for this app. If a title plays in {name}, mark it as ready here.</p>
    <div className="checkout-actions">
      <button className="checkout-cancel" ref={primaryRef} onClick={onBack}>Not yet</button>
      <button className="checkout-primary" onClick={activation.confirmWatch}>Mark as ready</button>
    </div>
  </CheckoutModal>
}

export function ActivationAisSignIn({ primaryRef, onBack, activation }) {
  const name = partners[activation.partner][0]
  return <article className="activation-screen" aria-label={name + ' sign-in demo'}>
    <header className="activation-header">
      <div className="activation-brand"><PartnerLogo id={activation.partner} />{name}</div>
      <span>Partner app demo</span>
    </header>
    <section className="activation-done">
      <h2>Sign in to {name}</h2>
      <p>Use AIS to activate your package.</p>
      <button className="activation-continue" ref={primaryRef} data-remote="ais-sign-in" data-down="ais-back"
        onClick={activation.confirmAis}>Continue with AIS</button>
      <button className="activation-back" data-remote="ais-back" data-up="ais-sign-in" onClick={onBack}>Back to guide</button>
    </section>
  </article>
}

function ActivationHeader({ partner, step, frame }) {
  const name = partners[partner][0]
  return <header className="activation-header">
    <div className="activation-brand"><PartnerLogo id={partner} frame={frame} />{name}</div>
    <div className="activation-stepper">
      <span className="activation-step-count">Step {step} of 3</span>
      <ol className="activation-progress" aria-label="Activation progress">
      {['Check mobile number', 'Verify OTP', 'Open ' + name].map((label, index) => <li key={label} data-reached={index < step - 1 || undefined} aria-current={index === step - 1 ? 'step' : undefined}>
        <span>{index + 1}</span>{label}
      </li>)}
      </ol>
    </div>
  </header>
}

function ActivationKeyboard({ primaryRef, activeContinue, onKey }) {
  const after = activeContinue ? 'continue' : 'activation-back'
  const id = (line, col) => 'key-' + line + '-' + col
  return <div className="activation-keyboard activation-phone-keys" aria-label="On-screen keyboard" role="group">
    {phoneKeys.map((row, line) => <div className="activation-key-row" key={line}>
      {row.map((key, column) => <button key={key} ref={line === 0 && column === 0 ? primaryRef : undefined}
        data-remote={id(line, column)}
        data-left={column > 0 ? id(line, column - 1) : undefined}
        data-right={column < row.length - 1 ? id(line, column + 1) : after}
        data-up={line > 0 ? id(line - 1, column) : undefined}
        data-down={line < phoneKeys.length - 1 ? id(line + 1, column) : after}
        aria-label={key === 'Delete' ? 'Delete digit' : undefined} onClick={() => onKey(key)}>
        {key === 'Delete' ? '⌫' : key}
      </button>)}
    </div>)}
  </div>
}

export function ActivationMobileNumber({ primaryRef, onNext, onBack, activation }) {
  const { partner, phone, setPhone } = activation
  const valid = /^0[0-9]{9}$/.test(phone)

  function keyAction(key) {
    if (key === 'Clear') setPhone('')
    else if (key === 'Delete') setPhone(value => value.slice(0, -1))
    else setPhone(value => (value + key).slice(0, 10))
  }

  function handleTyping(event) {
    if (event.target instanceof HTMLInputElement) {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onBack?.() }
      return
    }
    if (event.altKey || event.ctrlKey || event.metaKey || event.code.startsWith('Numpad')) return
    if (event.key === 'Backspace' || /^[0-9]$/.test(event.key)) {
      event.preventDefault()
      keyAction(event.key === 'Backspace' ? 'Delete' : event.key)
    }
  }

  return <article className="activation-screen" aria-label="Enter Mobile number" onKeyDown={handleTyping}>
    <ActivationHeader partner={partner} step={1} frame={1} />
    <div className="activation-form-layout">
      <ActivationKeyboard primaryRef={valid ? undefined : primaryRef} activeContinue={valid} onKey={keyAction} />
      <form className="activation-form" onSubmit={event => { event.preventDefault(); if (valid) onNext?.() }}>
        <h2><img src={asset(1, 'TrailingIcon.svg')} width="32" height="32" alt="" />Enter Mobile number</h2>
        <label>Mobile number<input value={phone} type="tel" maxLength={10} placeholder="09X-XXX-XXXX"
          onChange={event => setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))} /></label>
        <div className="activation-form-actions">
          <button type="submit" ref={valid ? primaryRef : undefined} className="activation-continue" data-remote="continue" data-left="key-0-0" data-down="activation-back" disabled={!valid}>Continue<img src={asset(2, 'TrailingIcon1.svg')} width="32" height="32" alt="" /></button>
          <button type="button" className="activation-back" data-remote="activation-back" data-left="key-0-0" data-up={valid ? 'continue' : 'key-0-0'} onClick={onBack}>Back</button>
        </div>
      </form>
    </div>
  </article>
}

export function ActivationVerification({ activation, ...props }) {
  const phone = activation.phone || demoPhone
  const name = partners[activation.partner][0]
  const masked = phone.slice(0, 3) + '-XXX-' + phone.slice(-4)
  return <OtpEntry {...props}
    backdropPanel={activation.partner === defaultPartner ? updated('3-Image6028.png') : <ActivationMobileNumber activation={activation} />}
    description={<>Mobile Number: {masked}.</>}
    verification={{
      phone: masked,
      clearIcon: updated('3-Trash.svg'),
      backIcon: updated('3-ArrowLeft.svg'),
      resendIcon: updated('3-LeadingIcon.svg'),
      confirmIcon: updated('3-LeadingIcon1.svg'),
      confirmLabel: 'Verify & open ' + name,
      handoffHint: 'After verification, ' + name + ' will open in a new tab.',
      topBar: <ActivationHeader partner={activation.partner} step={2} frame={1} />,
    }} />
}

export function ActivationMobileQr({ primaryRef, onBack, activation }) {
  const [remaining, setRemaining] = useState(100)
  const [expiresAt, setExpiresAt] = useState(() => Date.now() + 100000)
  const method = activationMethod(activation.partner)
  const name = partners[activation.partner][0]

  useEffect(() => {
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000))
      setRemaining(seconds)
      if (seconds === 0) window.clearInterval(timer)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [expiresAt])

  return <CheckoutModal kind="otp" title="QR Code" className="activation-qr-modal"
    backdrop={activation.partner === defaultPartner ? updated('2-Image6029.png') : <ActivationGuide activation={activation} />}>
    <p className="checkout-instructions">{method === 'tv' ? 'Scan the QR code with your phone to continue.' :
      'Scan with your phone to open ' + name + '.'}</p>
    <div className="activation-qr-code">
      <img src={updated('qr-' + activation.partner + '.png')} width="348" height="348" alt={'QR code for ' + name} />
      <PartnerLogo id={activation.partner} />
    </div>
    {method === 'tv' && <p className="activation-qr-note">Or tap the link in your SMS.</p>}
    {method === 'manual' && <p className="activation-qr-note">Once a title plays, return here and select “I can watch now”.</p>}
    <div className="checkout-actions">
      <button className="checkout-cancel" ref={primaryRef} onClick={onBack}>{method === 'tv' ? 'Cancel' : 'Back to guide'}</button>
      <button className="checkout-resend" disabled={remaining > 0} onClick={() => {
        primaryRef.current?.focus()
        setRemaining(100)
        setExpiresAt(Date.now() + 100000)
      }}><img src={updated('2-LeadingIcon.svg')} width="32" height="32" alt="" />Get a new QR{remaining > 0 && ' (' + remaining + 's)'}</button>
    </div>
  </CheckoutModal>
}

export function ActivationDone({ primaryRef, onNext, activation }) {
  return <article className="activation-screen" aria-label="Activation complete">
    <ActivationHeader partner={activation.partner} step={3} frame={3} />
    <section className="activation-done">
      <img src={asset(3, 'Icon.svg')} width="120" height="120" alt="" />
      <h2>{partners[activation.partner][0]} Ready to watch</h2>
      <PartnerLogo id={activation.partner} frame={3} large />
      <button className="activation-continue" ref={primaryRef} onClick={onNext}>Done<img src={asset(3, 'TrailingIcon.svg')} width="32" height="32" alt="" /></button>
      <button className="activation-back" onClick={() => window.open(partnerUrl(activation.partner), '_blank', 'noopener,noreferrer')}>Open {partners[activation.partner][0]}</button>
    </section>
  </article>
}
