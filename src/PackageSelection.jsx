import React, { useState } from 'react'
import { ContentMetadata } from './ContentDetails'
import './package-selection.css'

const assets = import.meta.glob('./assets/package-selection/*', { eager: true, query: '?url', import: 'default' })
const artwork = name => assets['./assets/package-selection/' + name]
const backdrop = artwork('PlaySubscriptionSelectPackage.png')
const image = index => artwork('ImageRatio' + (index || '') + '.png')
const feature = index => artwork('IconGeneral' + (index || '') + '.svg')

const packages = [
  { name: 'PLAY ULTIMATE Monthly Package', badge: 'Recommend', logo: 0, services: [1, 2, 3, 4, 5], channelCount: 99, channels: [null, null, null, null, null, null], price: '999' },
  { name: 'HBO MAX Standard Package', badge: 'Best Seller', logo: 2, services: [2], channelCount: 6, channels: [6, 7, 8, 9, 10], price: '199' },
  { name: 'PLAY ALL', logo: 11, services: [12, 13, 14, 15, 16, 17, 18, 20], channelCount: 99, channels: [null, null, null, null, null, null], price: '1,999', annual: true },
]

function LogoTile({ index, className = '' }) {
  return <span className={'pkg-logo ' + className} data-logo={index}>
    {index === 20 && <img src={image(19)} alt="" />}
    {index === null ? <>
      <img className="pkg-placeholder-bg" src={backdrop} alt="" />
      <span className="pkg-placeholder-mark"><img src={artwork('Icon.svg')} alt="" />1:1</span>
    </> : <img src={image(index)} alt="" />}
  </span>
}

export function PackageCard({ plan, buttonRef, remote, onSelect, onFocus, renderLogo = index => <LogoTile index={index} />, featureIcon = feature }) {
  return <button className="pkg-card" aria-label={'Subscribe to ' + plan.name}
    ref={buttonRef} {...remote} onClick={onSelect} onFocus={onFocus}>
    {plan.badge && <span className="pkg-ribbon">{plan.badge}</span>}
    <span className="pkg-card-body">
      <span className="pkg-name">{renderLogo(plan.logo, 'title')}<span className="pkg-title">{plan.name}</span></span>
      <span className="pkg-benefits">
        <span className="pkg-channels">
          <span className="pkg-services">{plan.services.map((id, index) => <React.Fragment key={index}>{renderLogo(id, 'service')}</React.Fragment>)}</span>
          <span>{plan.channelCount} Premium Channels</span>
          <span className="pkg-channel-logos">{plan.channels.map((id, index) => <React.Fragment key={index}>{renderLogo(id, 'channel')}</React.Fragment>)}</span>
        </span>
        <span className="pkg-features">
          <span><img src={featureIcon(plan.annual ? 4 : 0)} width="40" height="40" alt="" />{plan.annual ? 'Full HD 1080p' : 'Up to 4K Ultra HD Resolution'}</span>
          {plan.audio !== false && <span><img src={featureIcon(1)} width="40" height="40" alt="" />Audio 5.1 Up to Dolby Atmos</span>}
          <span><img src={featureIcon(2)} width="40" height="40" alt="" />4 Screen at once</span>
        </span>
      </span>
      <span className="pkg-price">
        <span><strong>{plan.price}</strong> Baht <small>{plan.annual ? '/Year' : '/ Month'}</small></span>
        <span className="pkg-tax">(Exclude VAT)</span>
        <span className="pkg-subscribe">Subscribe <img src={featureIcon(3)} width="32" height="32" alt="" /></span>
      </span>
    </span>
  </button>
}

export default function PackageSelection({ primaryRef, onBack, onNext, onOpenList, isTV }) {
  const [notice, setNotice] = useState('')

  return <article className="package-selection" aria-label="Select Package" onKeyDown={event => {
    if (event.key === 'Escape' && notice) {
      event.stopPropagation()
      setNotice('')
    }
  }}>
    <img className="package-backdrop" src={backdrop} alt="" />
    <button className="pkg-mobile-back" onClick={onBack}>‹ Content Details</button>
    <section className="pkg-metadata">
      <div><p>Get Access to</p><h2>Content Title</h2><ContentMetadata badgeImage={backdrop} dotImage={artwork('Ellipse5800.svg')} /></div>
      <div className="pkg-account"><p>I already have my account</p><button data-remote="account" data-right="0" data-down="all" onClick={() => setNotice('HBO Max sign-in is unavailable in this demo.')}>bring me to&nbsp; HBO Max</button></div>
    </section>
    <section className="pkg-options" aria-label="Available packages">
      <div className="pkg-cards">{packages.map((plan, index) => <PackageCard key={plan.name} plan={plan} buttonRef={index === 0 ? primaryRef : undefined}
        remote={{ 'data-remote': String(index), 'data-left': index === 0 ? 'account' : String(index - 1), 'data-right': index < packages.length - 1 ? String(index + 1) : undefined, 'data-down': 'all' }}
        onSelect={() => {
        if (isTV && index === 0) onNext()
        else setNotice(plan.name + ' selected · ' + plan.price + ' Baht')
      }} />)}</div>
      <button className="pkg-all" data-remote="all" data-up="1" data-left="account" onClick={isTV ? onOpenList : () => setNotice('You’re viewing all three packages in this demo.')}>See&nbsp; all Packages</button>
    </section>
    {notice && <div className="pkg-notice"><span role="status">{notice}</span><button aria-label="Dismiss message" onClick={() => { setNotice(''); primaryRef.current?.focus() }}>×</button></div>}
  </article>
}
