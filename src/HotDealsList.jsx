import React, { useState } from 'react'
import './package-list.css'

export default function HotDealsList({ primaryRef, onBack, isTV }) {
  const categories = ['Package', 'Offer', 'Points']
  const [selected, setSelected] = useState('Package')
  return <section className={'package-list hot-deals-list' + (isTV ? '' : ' mobile-hot-deals-list')} aria-label="Hot Deals">
    <header className="package-list-header">
      <button type="button" className="package-bundle-filter" data-remote="deals-back"
        data-right={'deals-' + selected} onClick={onBack} aria-label="Back">{isTV ? '‹ Back' : '‹'}</button>
      {!isTV && <h1>Hot Deals</h1>}
      <div className="package-list-filters" role="group" aria-label="Deal type">
        {categories.map((category, index) => <button type="button" key={category}
          ref={index === 0 ? primaryRef : undefined} aria-pressed={selected === category}
          data-remote={'deals-' + category} data-left={index ? 'deals-' + categories[index - 1] : 'deals-back'}
          data-right={index < categories.length - 1 ? 'deals-' + categories[index + 1] : undefined}
          onClick={() => setSelected(category)}>{category}</button>)}
      </div>
    </header>
  </section>
}
