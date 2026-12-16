import React, { useState } from 'react'
import { billingAccount, CheckoutModal, OtpEntry, otpPhone } from './Checkout'
import successIcon from './assets/purchase-result/Icon1.svg'
import './plan-change.css'

export const monthlyEnd = '8 Dec 2026'
export const yearlyStart = '9 Dec 2026'
export const planOptions = [
  { id: 'yearly', label: 'Yearly', benefit: 'Same PLAY ULTIMATE benefits', price: '4,999', total: '5,348.93' },
  { id: 'yearly-sports', label: 'Yearly + Sports', benefit: 'PLAY ULTIMATE with extra sports coverage', price: '5,999', total: '6,418.93' },
]

export function getPlan(id) {
  return planOptions.find(plan => plan.id === id) ?? planOptions[0]
}

function PlanChangePage({ title, subtitle, children, onKeyDown, complete = false }) {
  return <article className="subscription-success plan-change" aria-label={title} onKeyDown={onKeyDown}>
    <div className="success-body">
      <header className="result-header">
        {complete && <img src={successIcon} width="60" height="60" alt="" />}
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </header>
      {children}
    </div>
  </article>
}

function PlanChangeSummary({ rows }) {
  return <dl className="success-receipt plan-change-summary">
    {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>
}

export function ReviewPlanChange({ primaryRef, onNext, onBack, selectedPlan, planBackdrop }) {
  const plan = getPlan(selectedPlan)
  return <CheckoutModal kind="confirm" title="Confirm plan change" backdrop={planBackdrop} className="plan-change-confirm">
    <PlanChangeSummary rows={[
      ['Plan', plan.label + ' · Auto renews'],
      ['Monthly access through', monthlyEnd],
      ['New plan starts', yearlyStart],
      ['Due today', '0 Baht'],
      ['Charge on ' + yearlyStart, plan.total + ' Baht · VAT included'],
      ['Payment method', 'AIS Bill · ' + billingAccount],
    ]} />
    <p className="checkout-instructions">We’ll send a 4-digit OTP to <strong>{otpPhone}</strong><br />to confirm the scheduled plan change.</p>
    <div className="checkout-actions">
      <button className="checkout-cancel" onClick={onBack}>Cancel</button>
      <button className="checkout-primary" ref={primaryRef} onClick={onNext}>Confirm switch</button>
    </div>
  </CheckoutModal>
}

export function PlanChangeOtp({ selectedPlan, planBackdrop, ...props }) {
  const plan = getPlan(selectedPlan)
  return <OtpEntry {...props} backdropPanel={planBackdrop}
    description={<><strong>Switch to {plan.label} on {yearlyStart}.</strong><br />No charge today. {plan.total} Baht on {yearlyStart}.</>} />
}

export function PlanChangeScheduled({ primaryRef, onBack, scheduledPlan, selectedPlan }) {
  const plan = getPlan(scheduledPlan ?? selectedPlan)
  return <PlanChangePage title="Plan change scheduled" subtitle={plan.label + ' starts on ' + yearlyStart + '.'} complete>
    <PlanChangeSummary rows={[
      ['Monthly remains active through', monthlyEnd],
      ['Due today', '0 Baht'],
      ['Charge on ' + yearlyStart, plan.total + ' Baht · VAT included'],
    ]} />
    <p className="plan-change-note">You can cancel the scheduled switch in Manage Package before {yearlyStart}.</p>
    <div className="checkout-actions plan-change-done">
      <button className="checkout-primary" ref={primaryRef} onClick={onBack}>Done</button>
    </div>
  </PlanChangePage>
}

export function ManagePlanChange({ primaryRef, onBack, scheduledPlan, onCancelSchedule, onComparePlans }) {
  const [confirming, setConfirming] = useState(false)
  return <PlanChangePage title={confirming ? 'Cancel the scheduled switch?' : 'Manage Package'} subtitle="PLAY ULTIMATE Monthly is active" onKeyDown={event => {
    if (event.key === 'Escape' && confirming) {
      event.stopPropagation()
      setConfirming(false)
      primaryRef.current?.focus()
    }
  }}>
    <PlanChangeSummary rows={[
      ['Current plan', 'Monthly · Auto renews'],
      ['Scheduled plan', scheduledPlan ? getPlan(scheduledPlan).label + ' · ' + yearlyStart : 'No change scheduled'],
    ]} />
    {confirming && <p className="plan-change-note">Your Monthly plan continues and its regular auto-renewal stays active.</p>}
    <div className="checkout-actions result-actions">
      {!scheduledPlan && <button className="checkout-cancel" onClick={onComparePlans}>Compare yearly plans</button>}
      {scheduledPlan && <button className="checkout-cancel" onClick={() => {
        if (confirming) {
          onCancelSchedule()
          setConfirming(false)
        } else setConfirming(true)
        primaryRef.current?.focus()
      }}>{confirming ? 'Cancel switch' : 'Cancel scheduled switch'}</button>}
      <button className="checkout-primary" ref={primaryRef} onClick={confirming ? () => setConfirming(false) : onBack}>
        {confirming ? 'Keep scheduled switch' : 'Done'}
      </button>
    </div>
  </PlanChangePage>
}
