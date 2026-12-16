import React, { useState } from 'react'
import { billingAccount, CheckoutModal, OtpEntry, otpPhone } from './Checkout'
import { ContentMetadata } from './ContentDetails'
import './buy-content.css'

const images = import.meta.glob('./assets/buy-content/*', { eager: true, query: '?url', import: 'default' })
const asset = name => images['./assets/buy-content/' + name]
const title = 'Content Title xxxxxxxxxxxxxxxxx'
const billing = 'Charge to AIS Bill: ' + billingAccount
const description = 'Lorem Ipsum is simply dummy text of the printing and setting industry. Lorem Ipsum has been the industry’s standard dummy text ever since 1966, when Lorem Ipsum hassasdfasdf Lorem Ipsum is simply dummy text of the printing and setting industry. Lorem Ipsum has been the industry’s standard dummy text ever since 1966, when Lorem Ipsum'
const formats = {
  hd: { label: 'Full HD', price: '299', total: '319.93' },
  ultra: { label: '4K', price: '399', total: '426.93' },
}

function Poster({ frame }) {
  const icon = frame === '11921' ? 'Icon2' : 'Icon'
  return <span className="buy-poster" aria-hidden="true">
    <img className="buy-poster-fill" src={asset(frame + '-ImageRatio.png')} alt="" />
    <span><img src={asset(frame + '-' + icon + '.svg')} width="16" height="16" alt="" />2:3</span>
  </span>
}

export function BuyDetails({ primaryRef, onNext, buyQuality, onBuyQuality }) {
  const [terms, setTerms] = useState(false)
  return <article className="package-details buy-details" aria-label="Title Details">
    <section className="pd-summary">
      <h2>Title Details</h2>
      <div className="buy-title-info">
        <Poster frame="11670" />
        <div className="buy-description">
          <h3>{title}</h3>
          <ContentMetadata badgeImage={asset('11670-ImageRatio.png')} dotImage={asset('11670-Ellipse5800.svg')} quality={formats[buyQuality].label} />
          <div className="pd-tags" role="group" aria-label="Title information">
            <button data-remote="synopsis" data-right="terms" aria-pressed={!terms} onClick={() => setTerms(false)}>Synopsis</button>
            <button data-remote="terms" data-left="synopsis" data-right={buyQuality} aria-pressed={terms} onClick={() => setTerms(true)}>Terms and Conditions</button>
          </div>
          <p>{terms ? 'This is a simulated one-time purchase. Watch the purchased title from My Rental & Buy.' : 'Content Synopsis ' + description + ' ' + description}</p>
        </div>
      </div>
    </section>
    <section className="pd-options">
      <div>
        <h2>Options</h2>
        <div className="buy-options" role="group" aria-label="Video quality">
          {Object.entries(formats).map(([key, option], index) => <button key={key} className="pd-plan" data-remote={key}
            data-up={index ? 'hd' : undefined} data-down={index ? 'pay' : 'ultra'} data-left="terms"
            aria-pressed={buyQuality === key} onClick={() => onBuyQuality(key)}>
            <img src={asset('11670-' + (buyQuality === key ? 'CheckCircle' : 'IconGeneral') + '.svg')} width="32" height="32" alt="" />
            <span className="pd-plan-name">{option.label}</span>
            <span className="pd-price">{option.price} Baht<small>VAT Included: {option.total} Baht</small></span>
          </button>)}
        </div>
      </div>
      <div className="pd-payment">
        <h2>Choose how to pay</h2>
        <button className="pd-bill" ref={primaryRef} data-remote="pay" data-up={buyQuality} data-left="terms" onClick={onNext}>{billing}<img src={asset('11670-TrailingIcon.svg')} width="32" height="32" alt="" /></button>
        <p>You'll be asked to verify with OTP before payment completes</p>
      </div>
    </section>
  </article>
}

function backdrop(quality, filename) {
  return quality === 'ultra' ? asset(filename) : <BuyDetails buyQuality={quality} />
}

export function ConfirmBuy({ primaryRef, onNext, onBack, buyQuality }) {
  const format = formats[buyQuality]
  return <CheckoutModal kind="confirm" title="Confirm Buy" backdrop={backdrop(buyQuality, '11830-Image6011.png')} className="checkout-buy-confirm">
    <div className="checkout-summary">
      <div className="checkout-summary-top">
        <Poster frame="11830" />
        <div>{title}<br />{format.price} Baht<br /><span className="buy-quality-badge">{format.label}</span></div>
        <div className="checkout-total"><strong>{format.total} Baht</strong><br />VAT Included</div>
      </div>
      <p>{billing}</p>
    </div>
    <p className="checkout-instructions">Next, We’ll send a 4-digit OTP code to <strong>{otpPhone}</strong>.<br />You won't be charged until you enter it.</p>
    <div className="checkout-actions">
      <button className="checkout-cancel" onClick={onBack}>Cancel</button>
      <button className="checkout-primary" ref={primaryRef} onClick={onNext}>Confirm</button>
    </div>
  </CheckoutModal>
}

export function BuyOtp({ buyQuality, ...props }) {
  return <OtpEntry {...props} purchase={{
    total: formats[buyQuality].total,
    backdrop: backdrop(buyQuality, '11882-Image6012.png'),
  }} />
}

export function BuyComplete({ primaryRef, onWatchPurchase, buyQuality }) {
  const [showLibrary, setShowLibrary] = useState(false)
  const format = formats[buyQuality]
  return <article className="subscription-success buy-complete" aria-label="Purchase complete" onKeyDown={event => {
    if (event.key === 'Escape' && showLibrary) {
      event.stopPropagation()
      setShowLibrary(false)
    }
  }}>
    <div className="success-body">
      <header className="result-header"><img src={asset('11921-Icon1.svg')} width="60" height="60" alt="" /><h2>Purchase complete</h2></header>
      <section className="success-receipt" aria-label="Purchase receipt">
        <div className="result-plan">
          <Poster frame="11921" />
          <div className="result-plan-name"><p>{title} <span>{format.price} Baht</span></p><span className="result-badge">{format.label}</span></div>
          <div className="result-total"><strong>{format.total} Baht</strong><span>VAT Included</span></div>
        </div>
        <p className="result-billing">{billing}</p>
      </section>
      <section className="result-next">
        <div className="result-next-heading"><p>Find it anytime from “My Rental &amp; Buy”</p></div>
        <p className="result-sms"><img src={asset('11921-Sms.svg')} width="40" height="40" alt="" />We’ve sent your details by SMS within 5 minutes.</p>
      </section>
      <div className="checkout-actions result-actions">
        <button className="checkout-cancel" aria-expanded={showLibrary} onClick={() => setShowLibrary(value => !value)}>My Rental &amp; Buy</button>
        <button className="checkout-primary" ref={primaryRef} onClick={onWatchPurchase}>Start watching</button>
      </div>
      {showLibrary && <p className="buy-library" role="status">My Rental &amp; Buy · {title} · Purchased in {format.label}</p>}
    </div>
  </article>
}
