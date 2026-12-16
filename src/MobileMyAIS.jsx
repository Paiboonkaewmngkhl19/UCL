import React, { useLayoutEffect, useRef } from 'react'
import './mobile-myais.css'

const assets = import.meta.glob('./assets/mobile-myais/*', { eager: true, query: '?url&no-inline', import: 'default' })
const images = Object.fromEntries(Object.entries(assets).map(([path, url]) => [path.split('/').at(-1).split('.')[0], url]))

export const myAISCategories = [
  ['Recommend', 'recommend'], ['AIS PLAY', 'ais'], ['Movies & Series', 'movies'],
  ['Short Drama', 'short'], ['Sports', 'sports'],
]
export const myAISCategoryLabel = value => value === 'Short Drama' ? 'Short drama' : value

export function MyAISIcon({ name, className }) {
  return <img src={images[name]} alt="" className={className} />
}

const aisLayers = [
  ['ais-a', '44.28% 64.09% 43.98% 27.65%'], ['ais-b', '44.28% 55.75% 43.98% 36.77%'],
  ['ais-c', '44.28% 36.97% 43.98% 53.58%'], ['ais-d', '44.28% 44.51% 43.98% 45%'],
  ['ais-shape', '17.91% 21.21% 17.59% 21.41%'], ['ais-mark', '17.86% 25.7% 73.91% 52.79%'],
  ['ais-mark2', '22.68% 17.51% 71.52% 69.05%'],
]
const monoLayers = [
  ['mono-a', '20.83% 32.12% 36.1% 21.53%'], ['mono-b', '28.82% 32.87% 36.84% 32.79%'],
  ['mono-c', '67.85% 16.67% 17.93% 16.67%'],
]

export function MyAISBadge({ name }) {
  const layers = name === 'ais' ? aisLayers : name === 'monomax' ? monoLayers : null
  return <span className="myais-badge" data-logo={name} aria-hidden="true">
    {layers ? layers.map(([asset, inset]) => <span key={asset} className="myais-badge-layer" style={{ inset }}><MyAISIcon name={asset} /></span>) :
      <MyAISIcon name={name} />}
  </span>
}

function HeaderChip({ label, icon, selected, onClick }) {
  return <button type="button" aria-pressed={selected} className="myais-chip" onClick={onClick}>
    <MyAISBadge name={icon} />{label}
  </button>
}

export function MyAISHeader({ filters, subgroup, onBack, onOpenFilter, onCategory, onSubcategory, trigger, filterCount }) {
  const selected = subgroup ? filters.subcategories[subgroup.key] ?? [] : []
  const strip = useRef(null)
  useLayoutEffect(() => {
    const active = strip.current.querySelector('[aria-pressed="true"]')
    if (active) strip.current.scrollLeft = (active.previousElementSibling ?? active).offsetLeft
  }, [filters.category])
  return <header className="myais-header">
    <div className="mp-status" aria-hidden="true"><span>9:41</span>
      <div>{['cellular', 'wifi', 'battery'].map(name => <MyAISIcon key={name} name={name} />)}</div>
    </div>
    <div className="myais-titlebar">
      <button className="myais-back" type="button" aria-label="Back" onClick={onBack}><MyAISIcon name="back" /></button>
      <h2>Entertain</h2>
      <button className="myais-outline myais-zone" type="button" onClick={() => onCategory('Recommend')}><MyAISIcon name="zone" />Entertain Zone</button>
    </div>
    <div className="myais-account"><span><MyAISIcon name="avatar" /></span><div>Eloise<br />091-111-1111</div></div>
    <div className="myais-main-row">
      <button className="myais-filter-trigger" ref={trigger} type="button" aria-label="Filter packages" aria-haspopup="dialog" onClick={onOpenFilter}>
        <MyAISIcon name="filter" />{filterCount > 0 && <i aria-hidden="true" />}
      </button>
      <div className="myais-chip-strip" ref={strip} role="group" aria-label="Package categories">
        {myAISCategories.map(([name, icon]) => <HeaderChip key={name} label={myAISCategoryLabel(name)} icon={icon}
          selected={filters.category === name} onClick={() => onCategory(name)} />)}
      </div>
    </div>
    {subgroup && <div className="myais-chip-strip myais-sub-row" role="group" aria-label="Streaming app">
      {subgroup.options.map(([name, , icon], index) => <HeaderChip key={name} label={name} icon={icon}
        selected={selected.includes(index)} onClick={() => onSubcategory(subgroup.key, index)} />)}
    </div>}
    <MyAISIcon name="list-divider" className="myais-list-divider" />
  </header>
}

export function MyAISPackageCard({ offer, onChoose, onBuy }) {
  const disney = offer.id.startsWith('disney-') || offer.id === 'play-disney'
  const name = disney && offer.id !== 'play-disney'
    ? 'Disney Plus Hotstar ' + (offer.id.includes('premium') ? 'Premium' : 'Standard')
    : offer.name
  const logo = disney ? 'disney' : offer.id.startsWith('hbo-') ? 'hbo' :
    offer.id.startsWith('sports-') ? 'monomax' : offer.id === 'shortmax' ? 'shortmax' :
      offer.id === 'play-all' ? 'play-all' : 'ais'
  return <article className="myais-card">
    <div className="myais-card-title">
      <h3>{name}</h3>
      <div className="myais-card-price">
        <div><strong>{offer.price.toLocaleString('en-US')} ฿</strong><MyAISIcon name="price-divider" /><strong>{offer.validity}</strong></div>
        <small>VAT included {offer.total} ฿</small>
      </div>
    </div>
    <MyAISIcon name="card-divider" />
    <div className="myais-card-services"><MyAISIcon name="star" /><span>{disney ? 'Disney+ Hotstar' : offer.name}</span>
      {disney ? <span className="myais-card-disney"><MyAISIcon name="disney-card-bg" /><MyAISIcon name="disney-card" /></span> : <MyAISBadge name={logo} />}
    </div>
    <div className="myais-card-actions">
      <button type="button" className="myais-outline" onClick={() => onChoose(offer)}>View details</button>
      <button type="button" className="myais-primary" onClick={() => onBuy(offer)}>Buy now</button>
    </div>
  </article>
}
