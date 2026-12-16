import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import './checkout.css'

const images = import.meta.glob('./assets/checkout/*', { eager: true, query: '?url', import: 'default' })
const asset = name => images['./assets/checkout/' + name]
export const otpPhone = '081-XXX-0082'
export const billingAccount = '880-XXX-4456'
const otpCooldown = 59
const keypad = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['delete', '0']]

export function CheckoutModal({ kind, title, children, onKeyDown, backdrop, className = '', topBar }) {
  return <div className={'checkout checkout-' + kind + ' ' + className}>
    {typeof backdrop === 'object' ? <div className="checkout-backdrop" inert aria-hidden="true">{backdrop}</div> :
      <img className="checkout-backdrop" src={backdrop ?? asset(kind === 'confirm' ? 'confirm-Image5986.png' : 'otp-Image5987.png')} alt="" />}
    <div className="checkout-shade" />
    {topBar}
    <section className="checkout-dialog" role="dialog" aria-modal="true" aria-labelledby="checkout-title" onKeyDown={event => {
      onKeyDown?.(event)
      if (event.key !== 'Tab') return
      const buttons = [...event.currentTarget.querySelectorAll('button:not(:disabled)')]
      const current = buttons.indexOf(document.activeElement)
      event.preventDefault()
      buttons[(current + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus()
    }}>
      <h2 id="checkout-title">{title}</h2>
      {children}
    </section>
  </div>
}

export function ConfirmSubscription({ primaryRef, onNext, onBack }) {
  return <CheckoutModal kind="confirm" title="Confirm Subscribe">
    <div className="checkout-summary">
      <div className="checkout-summary-top">
        <div className="checkout-plan-logo"><img src={asset('confirm-ImageRatio.png')} alt="" /><img src={asset('confirm-ImageRatio1.png')} alt="" /></div>
        <div>PLAY ULTIMATE<br />Monthly Package<br />999 Baht</div>
        <div className="checkout-total"><strong>1,068.93 Baht / Month</strong><br />VAT Included</div>
      </div>
      <p>Renews every month until you cancel<br />Charge to AIS Bill: {billingAccount}</p>
    </div>
    <p className="checkout-instructions">Next, We’ll send a 4-digit OTP code to <strong>{otpPhone}</strong>.<br />You won't be charged until you enter it.</p>
    <div className="checkout-actions">
      <button className="checkout-cancel" onClick={onBack}>Cancel</button>
      <button className="checkout-primary" ref={primaryRef} onClick={onNext}>Confirm</button>
    </div>
  </CheckoutModal>
}

export function OtpEntry({ primaryRef, onBack, onNext, purchase, description, backdropPanel, verification, offer, mobileOffer }) {
  const [code, setCode] = useState('')
  const [resendAt, setResendAt] = useState(() => Date.now() + (verification ? 0 : otpCooldown * 1000))
  const [remaining, setRemaining] = useState(verification ? 0 : otpCooldown)
  const canConfirm = code.length === 4
  const canResend = remaining === 0
  const confirmButton = useRef(null)

  useLayoutEffect(() => {
    if (canConfirm) confirmButton.current?.focus({ preventScroll: true })
  }, [canConfirm])

  useEffect(() => {
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((resendAt - Date.now()) / 1000))
      setRemaining(seconds)
      if (seconds === 0) window.clearInterval(timer)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [resendAt])

  function enterDigit(digit) {
    setCode(value => digit === 'clear' ? '' : digit === 'delete' ? value.slice(0, -1) : (value + digit).slice(0, 4))
  }

  function handleTyping(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (offer && event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onBack()
      return
    }
    const digit = /^Digit[0-9]$/.test(event.code) || (offer && /^Numpad[0-9]$/.test(event.code) && /^[0-9]$/.test(event.key))
    if (!digit && event.key !== 'Backspace') return
    event.preventDefault()
    enterDigit(event.key === 'Backspace' ? 'delete' : event.code.slice(-1))
  }

  function resend() {
    primaryRef.current?.focus()
    setCode('')
    setRemaining(otpCooldown)
    setResendAt(Date.now() + otpCooldown * 1000)
  }

  if (mobileOffer) return <form className="mobile-player-otp" aria-label="Enter the 4-digit OTP code"
    onSubmit={event => { event.preventDefault(); if (canConfirm) onNext() }}>
    <header><button type="button" aria-label="Back" onClick={onBack}>‹</button><h1>{offer.title}</h1></header>
    <div className="mobile-player-otp-price"><strong>{mobileOffer.price}</strong><p>{mobileOffer.detail}</p></div>
    <p>Internet Number: {billingAccount}</p>
    <div className="mobile-player-pin">
      <input ref={primaryRef} aria-label="OTP code" inputMode="numeric" autoComplete="one-time-code"
        value={code} onChange={event => setCode(event.target.value.replace(/[^0-9]/g, '').slice(0, 4))} />
      {Array.from({ length: 4 }, (_, index) => <span key={index} aria-hidden="true" data-current={index === code.length}>{code[index]}</span>)}
    </div>
    <p role="status">OTP has been sent to your Mobile Number<br />{offer.phone}
      {!canResend && <><br />Did not receive OTP? Resend available in {remaining} seconds.</>}</p>
    <button className="mobile-player-continue" type="submit" ref={confirmButton} disabled={!canConfirm}>Done</button>
    <button type="button" disabled={!canResend} onClick={resend}>Request OTP</button>
  </form>

  const bottomTargets = ['close', canResend ? 'resend' : canConfirm ? 'verify' : 'close', canConfirm ? 'verify' : 'close']

  const keys = verification ? [...keypad.slice(0, 3), ['clear', '0', 'delete']] : keypad
  return <CheckoutModal kind="otp" title={offer?.title ?? "Enter the 4-digit OTP code"} onKeyDown={handleTyping} backdrop={backdropPanel ?? purchase?.backdrop}
    className={offer ? 'sports-details-modal sports-offer-otp' : verification ? 'activation-otp-modal' : ''} topBar={verification?.topBar}>
    <p className="checkout-otp-description">{description ?? <><strong>{purchase?.total ?? '1,068.93'} Baht</strong> {purchase ? 'as a one-time payment.' : 'Renews every month until you cancel'}<br />to your billing account: <strong>{billingAccount}</strong></>}</p>
    <div className="checkout-otp-content">
      <div className="checkout-pin" role="status" aria-label={code.length + ' of 4 digits entered'}>
        {Array.from({ length: 4 }, (_, index) => <span className={index === code.length ? 'checkout-pin-current' : ''} key={index} aria-hidden="true">
          {code[index] || (verification ? <span className="activation-otp-placeholder">0</span> : index === code.length && <img src={asset('otp-Caret.svg')} alt="" />)}
        </span>)}
      </div>
      <div className="checkout-keypad" role="group" aria-label="OTP keypad">
        {keys.map((row, line) => row.map((key, column) => <button key={key} ref={key === '1' ? primaryRef : undefined}
          data-remote={key} data-left={row[column - 1]} data-right={row[column + 1]}
          data-up={keys[line - 1]?.[column]}
          data-down={keys[line + 1]?.[column] ?? bottomTargets[column]}
          aria-label={key === 'delete' ? 'Delete digit' : key === 'clear' ? 'Clear code' : undefined} onClick={() => enterDigit(key)}>
          {key === 'delete' || key === 'clear' ? <img src={key === 'clear' ? verification.clearIcon : asset('otp-Backspace.svg')} width="36" height="36" alt="" /> : key}
        </button>))}
      </div>
      <p className="checkout-otp-notice" role="status">OTP has been sent to <strong>{offer?.phone ?? verification?.phone ?? otpPhone}</strong>
        {offer && remaining > 0 && <><br />Did not receive OTP? Resend available in {remaining} seconds.</>}</p>
    </div>
    <div className="checkout-actions">
      <button className={offer ? "checkout-cancel" : "checkout-close"} aria-label={offer || verification ? 'Back' : 'Close OTP'} data-remote="close" data-up={verification ? 'clear' : 'delete'} data-right={canResend ? 'resend' : canConfirm ? 'verify' : undefined} onClick={onBack}>
        {offer ? '‹  Back' : <><img src={asset('otp-TvIconButton.svg')} width="84" height="84" alt="" /><img src={verification?.backIcon ?? asset('otp-Icon.svg')} width={verification ? 32 : 42} height={verification ? 32 : 42} alt="" /></>}
      </button>
      <button className="checkout-resend" data-remote="resend" data-up="0" data-left="close" data-right={canConfirm ? 'verify' : undefined}
        disabled={!canResend} onClick={resend}>
        <img src={verification?.resendIcon ?? asset('otp-LeadingIcon.svg')} width="32" height="32" alt="" />Resend OTP{!offer && remaining > 0 && ' (' + remaining + 's)'}
      </button>
      <button className="checkout-primary" ref={confirmButton} data-remote="verify" data-up="9" data-left={canResend ? 'resend' : 'close'} disabled={!canConfirm}
        onClick={onNext}>{verification && <img src={verification.confirmIcon} width="32" height="32" alt="" />}{offer ? 'Done' : verification?.confirmLabel ?? 'Confirm'}</button>
    </div>
    {verification?.handoffHint && <p className="activation-otp-handoff">{verification.handoffHint}</p>}
  </CheckoutModal>
}

const purchaseImages = import.meta.glob('./assets/purchase-result/*', { eager: true, query: '?url', import: 'default' })
const resultAsset = name => purchaseImages['./assets/purchase-result/' + name]
const resultArtwork = index => resultAsset('ImageRatio' + (index || '') + '.png')
const resultApps = ['Netflix', 'HBO Max', 'Disney+ Hotstar', 'iQIYI', 'viu', 'WeTV']

function ResultLogo({ artwork, label, className = '' }) {
  return <span className={'result-logo ' + className} data-artwork={artwork}>
    {(artwork !== 3) && <img className="result-logo-background" src={resultArtwork(0)} alt="" />}
    {artwork && <img className="result-logo-artwork" src={resultArtwork(artwork)} alt={label} />}
  </span>
}

export function SubscriptionSuccess({ primaryRef, onNext, onActivate }) {
  return <article className="subscription-success" aria-labelledby="subscription-success-title">
    <div className="success-body">
      <header className="result-header">
        <img src={resultAsset('Icon1.svg')} width="60" height="60" alt="" />
        <h2 id="subscription-success-title">Purchase complete</h2>
      </header>
      <section className="success-receipt" aria-label="Package receipt">
        <div className="result-plan">
          <ResultLogo artwork={1} label="" />
          <div className="result-plan-name">
            <p>PLAY ULTIMATE Monthly Package <span>999 Baht</span></p>
            <span className="result-badge">Renews monthly</span>
          </div>
          <div className="result-total"><strong>1,068.93 Baht / Month</strong><span>VAT Included</span></div>
        </div>
        <p className="result-billing"><span>9 Sep - 8 Oct 2026</span><span aria-hidden="true">|</span><span>Charge to AIS Bill: {billingAccount}</span></p>
      </section>
      <section className="result-next" aria-label="Next step">
        <div className="result-next-heading"><span className="result-badge">Next Step</span><p>Activate your app to start watching content</p></div>
        <div className="result-apps">
          {resultApps.map((label, index) => <ResultLogo key={label} artwork={index + 2} label={label} />)}
          <ResultLogo className="result-placeholder" /><ResultLogo className="result-placeholder" />
        </div>
        <p className="result-sms"><img src={resultAsset('Sms.svg')} width="40" height="40" alt="" />We’ve sent your details by SMS within 5 minutes.</p>
      </section>
      <div className="checkout-actions result-actions">
        <button className="checkout-cancel" onClick={onActivate}>Activate apps</button>
        <button className="checkout-primary" ref={primaryRef} onClick={onNext}>Start watching</button>
      </div>
    </div>
  </article>
}
