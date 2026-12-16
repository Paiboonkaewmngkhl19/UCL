import React from 'react'
import { billingAccount } from './Checkout'
import { getPlan, monthlyEnd, planOptions, yearlyStart } from './PlanChange'
import activeImageIcon from './assets/subscribed-package/Icon1.svg'
import upgradeIcon from './assets/subscribed-package/IconGeneral1.svg'
import manageIcon from './assets/subscribed-package/IconGeneral2.svg'
import manageSecondaryIcon from './assets/subscribed-package/TrailingIcon.svg'
import './package-details.css'

const assets = import.meta.glob('./assets/package-details/*', { eager: true, query: '?url', import: 'default' })
const asset = name => assets['./assets/package-details/' + name]
const artwork = index => asset('ImageRatio' + (index || '') + '.png')
const services = [
  ['AIS PLAY', 5, '4K', 2], ['Netflix', 4, '4K', 3], ['HBO Max', 4, '4K', 4],
  ['Disney+ Hotstar', 4, 'Full HD', 5], ['iQIYI', 2, '4K', 6], ['viu', 5, 'Full HD', 7],
  ['WeTV', 2, '4K', 8], ['Monomax', 5, '4K'], ['OneD', 5, '4K'],
]
const devices = [
  ['TV', 'StreamingIcon'], ['Phone', 'PhoneIcon'], ['Tablet', 'TabletIcon'], ['Laptop', 'LaptopIcon'],
]

function ChannelGroup({ name, logos, remaining }) {
  return <section className="pd-channel-group">
    <h3>{name}</h3>
    <div className="pd-channel-logos">
      {logos.map(id => <span key={id} className="pd-channel-tile" data-artwork={id}><img src={artwork(id)} alt="" /></span>)}
      {Array.from({ length: 11 }, (_, index) => <span key={index} className="pd-channel-tile pd-channel-placeholder" aria-hidden="true">
        <img src={artwork(0)} alt="" /><span><img src={asset('Icon.svg')} alt="" />1:1</span>
      </span>)}
      <span className="pd-channel-tile pd-channel-count">{remaining}+</span>
    </div>
  </section>
}

function SubscribedOptions({ primaryRef, onUpgrade, onManagePackage, selectedPlan, onSelectPlan, scheduledPlan, compare }) {
  const scheduled = scheduledPlan && getPlan(scheduledPlan)
  const options = compare ? planOptions : planOptions.slice(0, 1)
  const selected = options.find(plan => plan.id === selectedPlan)
  const lastOption = options.at(-1).id

  return <section className={'pd-options pd-subscribed-options pd-plan-picker' + (compare ? '' : ' pd-subscribed-compact')}>
    <div className="pd-active-status">
      {(!compare || scheduled) && <div className="pd-active-art" aria-hidden="true">
        <img className="pd-active-art-fill" src={artwork(0)} alt="" />
        <span><img src={activeImageIcon} width="16" height="16" alt="" />16:9</span>
      </div>}
      <div>
        <h2>{compare ? 'Compare yearly plans' : 'You’re already subscribed'}</h2>
        <p>{scheduled ? <>Monthly remains active through {monthlyEnd}.</> :
          <>This package is currently active.<br />You can subscribe again after it expires.</>}</p>
      </div>
    </div>
    <div className="pd-upgrade">
      <h2>{scheduled ? scheduled.label + ' scheduled' : 'Change plan'}</h2>
      {scheduled ? <p className="pd-scheduled-label">Starts {yearlyStart} · {scheduled.total} Baht including VAT</p> :
        <div className="pd-switch-options" role="group" aria-label="Available plans">
          {!compare && <div className="pd-plan pd-upgrade-plan pd-current-plan">
            <img src={upgradeIcon} width="32" height="32" alt="" />
            <div className="pd-plan-name">Monthly plan <span>Current plan</span></div>
            <div className="pd-price"><div>999 Baht <small>/ Month</small></div><small className="pd-upgrade-vat">VAT included: 1,068.93 Baht</small></div>
          </div>}
          {options.map((plan, index) => <button key={plan.id} className="pd-plan pd-upgrade-plan"
            ref={index === 0 ? primaryRef : undefined}
            data-remote={plan.id} data-up={options[index - 1]?.id}
            data-down={options[index + 1]?.id ?? (selected ? 'review-plan' : 'manage')}
            aria-pressed={selectedPlan === plan.id} onClick={() => onSelectPlan?.(plan.id)}>
            <img src={selectedPlan === plan.id ? asset('CheckCircle.svg') : upgradeIcon} width="32" height="32" alt="" />
            <span><span className="pd-plan-name">{compare ? plan.label : 'Yearly plan'}{!compare && <span>Auto renews</span>}</span>
              {compare && <small>{plan.benefit}</small>}</span>
            <span className="pd-price"><span>{plan.price} Baht <small>/ Year</small></span><small className="pd-upgrade-vat">VAT included: {plan.total} Baht</small></span>
          </button>)}
        </div>}
    </div>
    <div className="pd-payment pd-manage">
      {!scheduled && <button className="pd-bill" data-remote="review-plan" data-up={lastOption} data-down="manage"
        disabled={!selected} onClick={onUpgrade}>
        Change plan<img src={manageIcon} width="32" height="32" alt="" />
      </button>}
      <button className={'pd-bill' + (scheduled ? '' : ' pd-manage-secondary')} ref={scheduled ? primaryRef : undefined} data-remote="manage"
        data-up={scheduled ? undefined : selected ? 'review-plan' : lastOption} onClick={onManagePackage}>
        Manage Package<img src={scheduled ? manageIcon : manageSecondaryIcon} width="32" height="32" alt="" />
      </button>
      <p>{scheduled ? 'You can cancel the scheduled switch in Manage Package.' : selected ? 'Starts ' + yearlyStart + ' · 0 Baht due today' : 'To change plan or cancel auto-renewal, go to Manage Package.'}</p>
    </div>
  </section>
}

export function SubscribedPackageDetails(props) {
  return <PackageDetails {...props} subscribed />
}

export function ComparePlanDetails(props) {
  return <PackageDetails {...props} subscribed compare />
}

export default function PackageDetails({ primaryRef, onNext, subscribed = false, onUpgrade, onManagePackage, selectedPlan, onSelectPlan, scheduledPlan, compare = false }) {
  return <article className="package-details" aria-label="Package Details">
    <section className="pd-summary">
      <h2>Package Details</h2>
      <div className="pd-summary-content">
        <div className="pd-description">
          <div className="pd-service-logo"><img src={artwork(1)} alt="" /></div>
          <div className="pd-description-copy">
            <h3>{subscribed ? 'PLAY ULTIMATE Package' : 'PLAY ULTIMATE Monthly Package'}</h3>
            <div className="pd-tags"><span>Package Description</span><span>Terms and Conditions</span></div>
            <p>Package description Lorem Ipsum is simply dummy text of the printing and setting industry. Lorem Ipsum has been the industry's standard dummy text ever since 1966, when Lorem Ipsum hassasdfasdf Lorem Ipsum is simply dummy text of the printing and setting industry.</p>
          </div>
        </div>
        <section aria-label="Streaming services">
          <div className="pd-services">{services.map(([name, screens, resolution, logo]) => <div className="pd-service" key={name}>
            <div className={'pd-service-logo' + (logo ? '' : ' pd-service-placeholder')} data-artwork={logo}><img src={artwork(logo)} alt="" /></div>
            <div><div className="pd-service-title">{name}</div><div className="pd-service-spec">
              {screens} screens <span>{resolution}</span><img src={asset('IconGeneral.svg')} width="40" height="40" alt="Dolby Atmos" />
            </div></div>
          </div>)}</div>
          <p className="pd-support">*** 4K is supported on compatible devices.</p>
        </section>
        <div className="pd-channels">
          <ChannelGroup name="Sports" logos={[9, 10, 11, 12]} remaining={13} />
          <ChannelGroup name="Free & Premium Channels" logos={[13, 14, 15, 16]} remaining={99} />
          <section className="pd-channel-group"><h3>Available on</h3><div className="pd-devices">
            {devices.map(([name, icon]) => <span key={name}><img src={asset(icon + '.svg')} width="24" height="24" alt="" />{name}</span>)}
          </div></section>
        </div>
      </div>
    </section>
    {subscribed ? <SubscribedOptions {...{ primaryRef, onUpgrade, onManagePackage, selectedPlan, onSelectPlan, scheduledPlan, compare }} /> : <section className="pd-options">
      <div><h2>Package Options</h2><div className="pd-plan">
        <img src={asset('CheckCircle.svg')} width="32" height="32" alt="Selected" />
        <div className="pd-plan-name">Monthly plan <span>Auto renews</span></div>
        <div className="pd-price"><div>999 Baht <small>/ Month</small></div><p>VAT Included: 1,068.93 Baht</p></div>
      </div></div>
      <div className="pd-payment">
        <h2>Choose how to pay</h2>
        <button className="pd-bill" ref={primaryRef} onClick={onNext}>Charge to AIS Bill: {billingAccount}<img src={asset('TrailingIcon.svg')} width="32" height="32" alt="" /></button>
        <p>You'll be asked to verify with OTP before payment complete</p>
      </div>
    </section>}
  </article>
}
