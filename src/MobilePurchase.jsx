import React, { useEffect, useRef, useState } from 'react'
import { billingAccount, otpPhone } from './Checkout'
import './mobile-purchase.css'
import { MyAISHeader, MyAISPackageCard, MyAISBadge, MyAISIcon, myAISCategories, myAISCategoryLabel } from './MobileMyAIS'

const assets = import.meta.glob('./assets/mobile-purchase/*', { eager: true, query: '?url&no-inline', import: 'default' })
const urls = Object.fromEntries(Object.entries(assets).map(([path, url]) => [path.split('/').at(-1).split('.')[0], url]))
const packageName = 'PLAY ULTIMATE Package'
const contentName = 'Content Title / Content Logo'
const demoCode = '4827'
const aisCategory = 'AIS PLAY'
const moviesCategory = 'Movies & Series'
const shortDramaCategory = 'Short Drama'
const sportsCategory = 'Sports'
const categories = ['Recommend', aisCategory, moviesCategory, shortDramaCategory, sportsCategory]
const priceBands = [
  ['All'], ['Less than 50 Baht', 0, 49], ['51-100 Baht', 51, 100], ['101-200 Baht', 101, 200],
  ['201-300 Baht', 201, 300], ['301-500 Baht', 301, 500], ['More than 500 Baht', 501, Infinity],
]
const advancedFilters = [
  ['type', 'Package type', ['One time', 'Recurring']],
  ['validity', 'Validity', ['1 Day', '3 Days', 'Month', 'Year']],
  ['price', 'Price', priceBands.slice(1).map(([label]) => label)],
]
const aisModes = ['by Content', 'by Package']
const defaultFilters = { category: categories[0], aisMode: aisModes[0], subcategories: {}, type: [], validity: [], price: [] }

// Subcategory assignments are prototype data.
const aisSubgroups = {
  'by Content': [{ key: 'content', label: 'Category', artwork: true, options: [
    ['Netflix', ['ultimate']], ['Premier league', []], ['HBO Max', ['ultimate', 'premium-plus', 'inter', 'premium']], ['NBA', []],
    ['Bundesliga', []], ['WeTV', ['ultimate', 'premium-plus', 'asian']], ['Monomax', []], ['OneD', []], ['3Plus', []],
  ] }],
  'by Package': [{ key: 'bundle', label: 'AIS PLAY bundle', options: [
    ['PLAY ULTIMATE', ['ultimate']], ['PLAY PREMIUM PLUS', ['premium-plus']], ['PLAY INTER', ['inter']],
    ['PLAY Disney+', ['play-disney']], ['PLAY PREMIUM', ['premium']], ['PLAY ASIAN', ['asian']],
  ] }],
}
const categorySubgroups = {
  [moviesCategory]: [{ key: 'apps', label: 'Streaming apps', artwork: true, options: [
    ['Netflix', []], ['HBO Max', ['hbo-month', 'hbo-year']], ['Disney+', ['disney-standard', 'disney-premium']],
    ['iQIYI', []], ['viu', []], ['WeTV', []], ['Monomax', []], ['OneD', []], ['3Plus', []],
  ] }],
  [shortDramaCategory]: [{ key: 'apps', label: 'Streaming apps', artwork: true, options: [
    ['ReelShort', []], ['DramaBox', []], ['ShortMax', ['shortmax']], ['FlareFlow', ['flareflow']],
  ] }],
  [sportsCategory]: [
    { key: 'sport', label: 'Sport Category', artwork: true, options: [
      ['Football', ['sports-standard', 'play-all']], ['Motorsport', []], ['Golf', ['play-all']],
      ['Basketball', ['play-all']], ['Tennis', ['play-all']], ['Rugby', []], ['Boxing', ['sports-basic', 'sports-standard']],
    ] },
    { key: 'league', label: 'League & Tournament', artwork: true, options: [
      ['Premier league', ['sports-standard']], ['UEFA Champions League', []], ['Bundesliga', ['play-all']],
      ['MotoGP', []], ['NBA', ['play-all']], ['xxxxx', []], ['xxxxx', []], ['xxxx', []], ['xxxxxxxx', []],
    ] },
  ],
}

const myAISSubgroups = {
  [moviesCategory]: { key: 'streaming', label: 'Streaming app', options: [
    ['Disney+', ['disney-standard', 'disney-premium', 'disney-standard-year', 'disney-premium-year'], 'disney'],
    ['Netflix', [], 'netflix'], ['HBO Max', ['hbo-month', 'hbo-year'], 'hbo'], ['Prime', [], 'prime'], ['VIU', [], 'viu'],
    ['IQIYI', [], 'iqiyi'], ['WeTV', [], 'wetv'], ['oneD', [], 'oned'], ['MONOMAX', [], 'monomax'],
    ['3Plus', [], '3plus'], ['Good TV', [], 'goodtv'],
  ] },
  [shortDramaCategory]: { key: 'streaming', label: 'Streaming app', options: [
    ['ReelShort', [], 'reelshort'], ['ShortMax', ['shortmax'], 'shortmax'], ['Drama Box', [], 'dramabox'],
  ] },
  [sportsCategory]: { key: 'streaming', label: 'Streaming app', options: [
    ['Football', ['sports-standard', 'play-all'], 'football'], ['NBA', ['play-all'], 'nba'],
    ['Volleyball', ['sports-basic', 'sports-standard'], 'volleyball'], ['Golf Plus', ['play-all'], 'golf'],
  ] },
}
const myAISDefault = { ...defaultFilters, category: moviesCategory, subcategories: { streaming: [0] } }
const myAISValidityLabels = { Month: '30 Days', Year: '365 Days' }

function subgroupsFor({ category, aisMode }, version) {
  if (version === 'myais') return myAISSubgroups[category] ? [myAISSubgroups[category]] : []
  return category === aisCategory ? aisSubgroups[aisMode] : categorySubgroups[category] ?? []
}

function changeCategory(filters, category) {
  return filters.category === category ? filters : { ...filters, category, subcategories: {} }
}

function selectedSubcategories(filters) {
  return Object.values(filters.subcategories).reduce((count, options) => count + options.length, 0)
}

function toggleSelection(selected, value) {
  if (value === null) return []
  return selected.includes(value) ? selected.filter(option => option !== value) : [...selected, value]
}

// Names and reference prices are from the AIS PLAY, Streaming App and Sport pages.
const catalog = [
  { id: 'ultimate', name: packageName, price: 999, category: aisCategory, featured: true, tag: 'Recommend' },
  { id: 'premium-plus', name: 'PLAY PREMIUM PLUS', price: 299, category: aisCategory, tag: 'Best Seller' },
  { id: 'inter', name: 'PLAY INTER', price: 279, category: aisCategory },
  { id: 'play-disney', name: 'PLAY Disney+', price: 999, category: aisCategory, validity: 'Year' },
  { id: 'premium', name: 'PLAY PREMIUM', price: 199, category: aisCategory },
  { id: 'asian', name: 'PLAY ASIAN', price: 159, category: aisCategory, vatIncluded: true },
  { id: 'hbo-month', name: 'HBO Max Standard', price: 199, category: moviesCategory },
  { id: 'hbo-year', name: 'HBO Max Standard', price: 1390, category: moviesCategory, validity: 'Year' },
  { id: 'disney-standard', name: 'Disney+ Standard', price: 199, category: moviesCategory },
  { id: 'disney-premium', name: 'Disney+ Premium', price: 289, category: moviesCategory },
  { id: 'shortmax', name: 'PLAY ShortMax', price: 99, category: shortDramaCategory },
  { id: 'flareflow', name: 'FlareFlow', price: 39, category: shortDramaCategory, vatIncluded: true },
  { id: 'sports-basic', name: 'MONOMAX Sports Basic', price: 199, category: sportsCategory },
  { id: 'sports-standard', name: 'MONOMAX Sports Standard', price: 399, category: sportsCategory },
  { id: 'play-all', name: 'PLAY ALL', price: 299, category: sportsCategory },
  // Sample passes keep the one-time and short-validity states available for testing.
  { id: 'demo-day-pass', name: 'Demo 1-day pass', price: 49, category: moviesCategory, type: 'One time', validity: '1 Day' },
  { id: 'demo-three-day-pass', name: 'Demo 3-day pass', price: 149, category: shortDramaCategory, type: 'One time', validity: '3 Days' },
].map(offer => ({
  type: 'Recurring',
  validity: 'Month',
  ...offer,
  total: (offer.vatIncluded ? offer.price : offer.price * 1.07).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }),
}))
const offers = catalog.slice(0, 3)

const myAISCatalog = [...catalog, ...[
  ['disney-standard-year', 'Disney+ Standard', 1590, '1,701.30'],
  ['disney-premium-year', 'Disney+ Premium', 2290, '2,450.30'],
].map(([id, name, price, total]) => ({ id, name, price, total, category: moviesCategory, validity: 'Year', type: 'Recurring' }))]

function matchesMainCategory(offer, category) {
  return category === categories[0] || offer.category === category
}

function matchesSubgroup(offer, options, selected) {
  return !selected?.length || selected.some(index => options[index][1].includes(offer.id))
}

function packagesForCategory(filters, version) {
  const subgroups = subgroupsFor(filters, version)
  return (version === 'myais' ? myAISCatalog : catalog).filter(offer => matchesMainCategory(offer, filters.category) &&
    subgroups.every(({ key, options }) => matchesSubgroup(offer, options, filters.subcategories[key])))
}

function priceDistance(offer, min, max) {
  const price = offer.vatIncluded ? offer.price / 1.07 : offer.price
  return Math.max(min - price, price - max, 0)
}

function matchesAdvancedOption(offer, key, value) {
  if (key !== 'price') return offer[key] === value
  const [, min, max] = priceBands.find(([label]) => label === value)
  return priceDistance(offer, min, max) === 0
}

function matchesAdvancedGroup(offer, key, values) {
  return !values.length || values.some(value => matchesAdvancedOption(offer, key, value))
}

function similarPackages(filters, version) {
  const packages = version === 'myais' ? myAISCatalog : catalog
  const inCategory = packages.filter(offer => matchesMainCategory(offer, filters.category))
  const subgroups = subgroupsFor(filters, version).filter(({ key }) => filters.subcategories[key]?.length)
  const advanced = advancedFilters.filter(([key]) => filters[key].length)
  const priceRanges = priceBands.filter(([label]) => filters.price.includes(label))
  return (inCategory.length ? inCategory : packages).map(offer => ({
    offer,
    matches: subgroups.filter(({ key, options }) => matchesSubgroup(offer, options, filters.subcategories[key])).length +
      advanced.filter(([key]) => matchesAdvancedGroup(offer, key, filters[key])).length,
    distance: priceRanges.length ? Math.min(...priceRanges.map(([, min, max]) => priceDistance(offer, min, max))) : 0,
  })).sort((first, second) => second.matches - first.matches || first.distance - second.distance)
    .slice(0, 3).map(({ offer }) => offer)
}

const myAISCommonOptions = { type: 'Recurring', validity: 'Month' }

function availableAdvancedOptions(packages, version) {
  return Object.fromEntries(advancedFilters.map(([key, , options]) => [
    key, options.filter(value => (version === 'myais' && myAISCommonOptions[key] === value) ||
      packages.some(offer => matchesAdvancedOption(offer, key, value))),
  ]))
}

function activeAdvancedSelections(filters, available) {
  return Object.fromEntries(advancedFilters.map(([key]) => [
    key, filters[key].filter(value => available[key].includes(value)),
  ]))
}

const periodFor = offer => offer.validity ?? 'Month'
const billingCycle = offer => offer.type === 'One time' ? 'One-time payment' : periodFor(offer) === 'Year' ? 'Renews yearly' : 'Renews monthly'
const receiptDates = { Month: '9 Sep - 8 Oct 2026', Year: '9 Sep 2026 - 8 Sep 2027', '1 Day': '9 Sep 2026', '3 Days': '9 Sep - 11 Sep 2026' }
const money = amount => amount.toLocaleString('en-US') + ' Baht'
const services = ['AISPLAY', 'Netflix', 'HBO Max', 'Disney+', 'iQIYI', 'Viu', 'WeTV']
const appLogo = index => 'ImageRatio' + (index || '')
const numericKeys = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ']]

function Art({ frame, name, alt = '', className }) {
  return <img src={urls[frame + '-' + name]} alt={alt} className={className} />
}

function StatusBar({ frame, split = frame >= 3 && frame <= 5 }) {
  return <div className="mp-status" aria-hidden="true">
    <span>9:41</span>
    <div>{split
      ? ['Cellular', 'WiFi', 'Rectangle'].map(name => <Art key={name} frame={frame} name={name} />)
      : <Art frame={frame} name="Symbol" />}</div>
  </div>
}

function TopBar({ frame, title, back }) {
  return <div className="mp-topbar">
    <StatusBar frame={frame} />
    <header><button type="button" className="mp-icon-button" aria-label="Back" onClick={back}><Art frame={frame} name="Icon" /></button><h2>{title}</h2></header>
  </div>
}

function Action({ children, variant = 'solid', ...props }) {
  return <button type="button" className={'mp-action mp-' + variant} {...props}>{children}</button>
}

function HomeBar() {
  return <div aria-hidden="true" className="mp-home-bar" />
}

function Artwork({ frame, background, image, size, alt, children }) {
  return <span className={'mp-artwork' + (image ? ' mp-branded' : '')} style={{ '--art-size': size + 'px' }} data-art={image}>
    <Art frame={frame} name={background} className="mp-art-background" />
    {image && <Art frame={frame} name={image} alt={alt} className="mp-art-logo" />}
    {children}
  </span>
}

function ContentMeta({ frame, series }) {
  return <div className="mp-meta">
    <span className="mp-platform" style={{ backgroundImage: 'url(' + urls[frame + '-' + (frame === 1 ? 'MobileBadge' : 'Image')] + ')' }}>Platform</span>
    <span>Genres</span>{series ? <span>3 Seasons</span> : <><span>2026</span><span>1h 28m</span></>}
    <span className="mp-pill">16+</span><span className="mp-pill">HD</span>
  </div>
}

function ContentScreen({ frame, onAction, onBack, onPlay, notice }) {
  const series = frame !== 0
  const tabs = [...(series ? ['Episodes'] : []), 'You May Also Like', 'Details']
  const [tab, setTab] = useState(tabs[0])
  const [saved, setSaved] = useState(false)
  const [liked, setLiked] = useState(false)
  const [message, setMessage] = useState('')
  const actions = [
    ['Trailer', () => setMessage('Trailer preview')],
    ['My List', () => setSaved(value => !value), saved],
    ['Like', () => setLiked(value => !value), liked],
    ['Share', async () => {
      try {
        await navigator.clipboard.writeText(window.location.href)
        setMessage('Link copied')
      } catch {
        setMessage('Use Share on the prototype board to copy the link.')
      }
    }],
  ]

  return <div className="mp-content">
    <StatusBar frame={frame} />
    <div className="mp-content-scroll">
      <div className="mp-content-hero">
        <Art frame={frame} name="Image" className="mp-poster" />
        <div className="mp-art-indicator"><Art frame={frame} name="Icon" /><span>2:3</span></div>
        <div className="mp-content-nav">
          <button type="button" className="mp-icon-button" aria-label="Back" onClick={onBack}><Art frame={frame} name="IconGeneral" /></button>
          <button type="button" className="mp-icon-button" aria-label="Cast" onClick={() => setMessage('No devices available')}><Art frame={frame} name="Icon1" /></button>
        </div>
        <div className="mp-content-info">
          <h2>{contentName}</h2><ContentMeta frame={frame} series={series} />
          <Action onClick={onAction}><Art frame={frame} name={series ? 'IconGeneral3' : 'IconGeneral1'} />{series ? 'Play' : 'Get Access'}</Action>
        </div>
      </div>
      <div className="mp-content-actions">
        {actions.map(([label, action, pressed], index) => <button key={label} type="button" aria-pressed={pressed} onClick={action}>
          <Art frame={frame} name={'Icon' + (index + (series ? 4 : 3))} />{label}
        </button>)}
      </div>
      <div className="mp-content-tabs" aria-label="Content sections">
        {tabs.map(name => <button type="button" key={name} aria-pressed={tab === name} onClick={() => setTab(name)}>{name}</button>)}
      </div>
      {tab === 'Episodes' && <div className="mp-extra-content">
        <div className="mp-episode-tools"><span className="mp-chip">Season 1</span><button type="button" onClick={() => setMessage('Season download selected')}><Art frame={frame} name="IconGeneral1" />Download Season<Art frame={frame} name="IconGeneral2" /></button></div>
        {[1, 2, 3, 4].map(episode => <button className="mp-episode" type="button" key={episode} onClick={onPlay}>
          <Artwork frame={frame} background="Image" size={108} /><span>Episode {episode}</span><Art frame={frame} name="Icon3" />
        </button>)}
      </div>}
      {tab === 'You May Also Like' && <div className="mp-recommendations">
        {[0, 1, 2].map(index => <div key={index}><Art frame={frame} name="Image" className="mp-art-background" /><Art frame={frame} name="Icon2" /><span>2:3</span></div>)}
      </div>}
      {tab === 'Details' && <p className="mp-extra-content">{contentName}</p>}
    </div>
    {(notice || message) && <button type="button" className="mp-toast" role="status" onClick={() => setMessage('')}>{notice || message}</button>}
  </div>
}

function PackageCard({ offer, onChoose }) {
  return <article className="mp-offer">
    {offer.tag && <div className="mp-offer-tag">{offer.tag}</div>}
    <div className="mp-offer-body">
      <div className="mp-offer-name"><Artwork frame={1} background="MobileBadge" image={offer.featured ? 'ImageRatio' : undefined} size={48} />{offer.name}</div>
      <div className="mp-offer-benefits">
        <div>{Array.from({ length: 7 }, (_, icon) => <Artwork key={icon} frame={1} background="MobileBadge" image={offer.featured && icon < 3 ? appLogo(icon + 1) : undefined} size={32} />)}<span>+2</span></div>
        <p>+99 Premium Channels</p>
      </div>
      <div className="mp-offer-specs"><Art frame={1} name="IconGeneral" alt="4K" /><Art frame={1} name="Ellipse1" /><Art frame={1} name="IconGeneral1" alt="Dolby Atmos" /><Art frame={1} name="Ellipse1" /><span>4 Screen at once</span></div>
      <div className="mp-offer-price"><span><strong>{money(offer.price)}</strong> / {periodFor(offer)}</span><Action onClick={() => onChoose(offer)}>View details</Action></div>
    </div>
  </article>
}

function PackageOptions({ onChoose, onBack, onAccount, onOpenList }) {
  const [active, setActive] = useState(0)
  const cards = useRef(null)

  return <>
    <TopBar frame={1} title="Package Details" back={onBack} />
    <div className="mp-options-body">
      <div className="mp-options-intro"><h3>{contentName}</h3><ContentMeta frame={1} /></div>
      <div className="mp-offers" ref={cards} onScroll={event => setActive(Math.min(offers.length - 1, Math.round(event.currentTarget.scrollLeft / 353)))}>
        {offers.map(offer => <PackageCard key={offer.id} offer={offer} onChoose={onChoose} />)}
      </div>
      <div className="mp-dots" aria-label="Package carousel">
        {offers.map((offer, index) => <button type="button" key={index} aria-label={'Show package ' + (index + 1)} aria-pressed={active === index} onClick={() => cards.current.children[index]?.scrollIntoView({ block: 'nearest', inline: 'start', behavior: 'smooth' })} />)}
      </div>
    </div>
    <footer className="mp-footer mp-options-footer"><Action onClick={onOpenList}>See all packages</Action><p>I already have my account</p>
      <Action variant="outline" onClick={onAccount}><Art frame={1} name="IconGeneral2" />bring me to&nbsp; xxxxxxxxx</Action>
    </footer>
  </>
}

function FilterChoices({ label, options, isSelected, onSelect, note }) {
  return <fieldset>
    <legend>{label}{note && <small>{note}</small>}</legend>
    <div className="mp-filter-choices">
      {options.map(({ value, label: text, artwork, icon, disabled }) => <button key={value ?? 'all'} type="button"
        disabled={disabled} aria-pressed={!disabled && isSelected(value)} data-thumbnail={artwork || undefined} onClick={() => onSelect(value)}>
        {icon && <MyAISBadge name={icon} />}
        {artwork && <span className="mp-filter-thumbnail">
          <Art frame={artwork === 'bundesliga' ? 2 : 'filter'} name={artwork === 'bundesliga' ? 'CoverageLogo1' : 'Placeholder'} />
        </span>}{text}
      </button>)}
    </div>
  </fieldset>
}

const textChoices = options => options.map(value => ({ value, label: value }))
const allChoice = { value: null, label: 'All' }

function PackageFilter({ filters, version, onApply, onClose }) {
  const [draft, setDraft] = useState(filters)
  const close = useRef(null)
  const myais = version === 'myais'
  const available = availableAdvancedOptions(packagesForCategory(draft, version), version)
  const categoryChoices = myais ? myAISCategories.map(([value, icon]) => ({ value, label: myAISCategoryLabel(value), icon })) : textChoices(categories)
  const active = activeAdvancedSelections(draft, available)

  useEffect(() => { close.current.focus({ preventScroll: true }) }, [])

  function handleKey(event) {
    if (event.key === 'Escape') onClose()
    if (event.key !== 'Tab') return
    const buttons = [...event.currentTarget.querySelectorAll('button:not(:disabled)')]
    const index = buttons.indexOf(document.activeElement)
    event.preventDefault()
    buttons[(index + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length].focus()
  }

  return <div className="mp-filter-overlay">
    <section className="mp-filter-sheet" role="dialog" aria-modal="true" aria-labelledby="mp-filter-title" onKeyDown={handleKey}>
      <div className="mp-filter-handle" aria-hidden="true" />
      <header><h2 id="mp-filter-title">Filter</h2>
        <button type="button" className="mp-icon-button" ref={close} aria-label="Close filter" onClick={onClose}>{myais ? <MyAISIcon name="close" /> : <Art frame="filter" name="IconGeneral" />}</button>
      </header>
      <div className="mp-filter-fields">
        <FilterChoices label={myais ? "Category type" : "Category"} options={categoryChoices} isSelected={value => draft.category === value}
          onSelect={value => setDraft(current => changeCategory(current, value))} />
        {myais && <MyAISIcon name="handle-divider" className="myais-category-divider" />}
        {!myais && draft.category === aisCategory && <FilterChoices label="Filter by" options={textChoices(aisModes)}
          isSelected={value => draft.aisMode === value}
          onSelect={value => setDraft(current => current.aisMode === value ? current : { ...current, aisMode: value, subcategories: {} })} />}
        {subgroupsFor(draft, version).map(({ key, label, options, artwork }) => {
          const selected = draft.subcategories[key] ?? []
          return <FilterChoices key={key} label={label}
            options={[...(myais ? [] : [allChoice]), ...options.map(([text, , icon], index) => ({
              value: index, label: text, icon, artwork: artwork && (text === 'Bundesliga' && key === 'league' ? 'bundesliga' : 'placeholder'),
            }))]}
            isSelected={value => value === null ? !selected.length : selected.includes(value)}
            onSelect={value => setDraft(current => ({
              ...current,
              subcategories: { ...current.subcategories, [key]: toggleSelection(current.subcategories[key] ?? [], value) },
            }))} />
        })}
        {advancedFilters.map(([key, label, options]) => <FilterChoices key={key} label={label}
          note={!myais && key === 'price' ? '*Exclude VAT' : undefined}
          options={[allChoice, ...textChoices(myais && key === 'validity' ? ['1 Day', '3 Days', '7 Days', 'Month', 'Year'] : options).map(option => ({
            ...option,
            label: myais && key === 'validity' ? myAISValidityLabels[option.value] ?? option.label :
              myais && key === 'price' ? option.label.replace('Baht', '฿') : option.label,
            disabled: !available[key].includes(option.value),
          }))]}
          isSelected={value => value === null ? !active[key].length : active[key].includes(value)}
          onSelect={value => setDraft(current => ({ ...current, [key]: toggleSelection(current[key], value) }))} />)}
      </div>
      {myais && <MyAISIcon name="footer-divider" className="myais-filter-divider" />}
      <footer className="mp-filter-actions">
        <Action onClick={() => onApply(draft)}>{myais ? 'Apply' : 'Show Package'}</Action>
        <Action variant="outline" onClick={() => {
          setDraft(defaultFilters)
          close.current.closest('.mp-filter-sheet').querySelector('.mp-filter-fields').scrollTop = 0
        }}>Reset</Action>
      </footer>
      <HomeBar />
    </section>
  </div>
}

function PackageCatalog({ filters, setFilters, scrollPosition, version, onChoose, onBuy, onBack, onHome }) {
  const [compact, setCompact] = useState(scrollPosition.current >= 144)
  const [filterOpen, setFilterOpen] = useState(false)
  const [toast, setToast] = useState('')
  const scroller = useRef(null)
  const trigger = useRef(null)
  const filterOpener = useRef(null)
  const notification = useRef(null)
  const myais = version === 'myais'
  const Card = myais ? MyAISPackageCard : PackageCard
  const candidates = packagesForCategory(filters, version)
  const active = activeAdvancedSelections(filters, availableAdvancedOptions(candidates, version))
  const selections = Object.entries(active)
  const visible = candidates.filter(offer => selections.every(([key, values]) => matchesAdvancedGroup(offer, key, values)))
  const appliedCount = selectedSubcategories(filters) + selections.reduce((count, [, values]) => count + values.length, 0)

  useEffect(() => {
    scroller.current.scrollTop = scrollPosition.current
    return () => window.clearTimeout(notification.current)
  }, [scrollPosition])

  function notify(message) {
    setToast(message)
    window.clearTimeout(notification.current)
    notification.current = window.setTimeout(() => setToast(''), 2600)
  }

  function openFilter(event) {
    filterOpener.current = event.currentTarget
    setFilterOpen(true)
  }

  function changeListCategory(category) {
    setFilters(current => changeCategory(current, category))
    scroller.current.scrollTop = 0
  }

  function changeListSubcategory(key, value) {
    setFilters(current => ({
      ...current,
      subcategories: { ...current.subcategories, [key]: toggleSelection(current.subcategories[key] ?? [], value) },
    }))
    scroller.current.scrollTop = 0
  }

  function closeFilter() {
    setFilterOpen(false)
    window.requestAnimationFrame(() => {
      const target = filterOpener.current?.isConnected ? filterOpener.current : trigger.current
      target?.focus({ preventScroll: true })
    })
  }

  return <>
    <div className="mp-catalog" inert={filterOpen || undefined}>
      {myais && <MyAISHeader filters={filters} subgroup={myAISSubgroups[filters.category]} onBack={onBack}
        filterCount={appliedCount - selectedSubcategories(filters)} trigger={trigger} onOpenFilter={openFilter} onCategory={changeListCategory} onSubcategory={changeListSubcategory} />}
      <div className="mp-catalog-scroll" ref={scroller} onScroll={event => {
        scrollPosition.current = event.currentTarget.scrollTop
        setCompact(scrollPosition.current >= 144)
      }}>
        {visible.length > 0 ? <>
          <p className="mp-result-count" role="status">{visible.length} {visible.length === 1 ? 'package' : 'packages'}</p>
          <div className="mp-catalog-cards">{visible.map(offer => <Card key={offer.id} offer={offer} onChoose={onChoose} onBuy={onBuy} />)}</div>
        </> : <>
          <div className="mp-empty">
            <h3 role="status">No packages match your filters</h3>
            <Action variant="outline" aria-haspopup="dialog" onClick={openFilter}>Edit filters</Action>
          </div>
          <section className="mp-catalog-suggestions" aria-labelledby="mp-similar-packages">
            <h3 id="mp-similar-packages">Similar packages</h3>
            <div className="mp-catalog-cards">{similarPackages(filters, version).map(offer => <Card key={offer.id} offer={offer} onChoose={onChoose} onBuy={onBuy} />)}</div>
          </section>
        </>}
      </div>
      {!myais && <div className="mp-topbar mp-catalog-header" data-compact={compact || undefined}>
        <StatusBar frame={3} />
        <header>
          <button type="button" className="mp-icon-button" aria-label={compact ? 'Back to categories' : 'Back'} onClick={compact ? () => scroller.current.scrollTo({ top: 0, behavior: 'smooth' }) : onBack}>
            <Art frame={compact ? 'compact' : 0} name={compact ? 'Icon' : 'IconGeneral'} />
          </button>
          <h2>{compact ? filters.category : 'Package lists'}</h2>
          <button type="button" ref={trigger} className="mp-icon-button mp-filter-trigger" aria-label="Filter packages" aria-haspopup="dialog" onClick={openFilter}>
            <Art frame="list" name="Icon1" />{appliedCount > 0 && <span aria-label={appliedCount + ' filters applied'}>{appliedCount}</span>}
          </button>
        </header>
        {!compact && <div className="mp-catalog-tabs" aria-label="Package categories">
          {categories.map(category => <button key={category} type="button" aria-pressed={filters.category === category} onClick={() => changeListCategory(category)}>{category}</button>)}
        </div>}
      </div>}
      {myais && <div className="myais-list-home"><HomeBar /></div>}
      {toast && <div className="mp-catalog-toast" role="status"><Art frame="list" name="Icon1" />{toast}</div>}
      {!myais && <div className="mp-catalog-nav">
        <nav aria-label="App navigation">{['Home', 'TV', 'Shorts', 'Search', 'Profile'].map((label, index) => <button key={label} type="button" onClick={index === 0 ? onHome : () => notify(label + ' is outside this purchase flow')}>
          <span>{index === 4 ? <Art frame={0} name="Image" /> : <Art frame="nav" name={'Icon' + (index || '')} />}</span>{label}
        </button>)}</nav>
        <HomeBar />
      </div>}
    </div>
    {filterOpen && <PackageFilter filters={filters} version={version} onClose={closeFilter} onApply={next => {
      setFilters(next)
      scroller.current.scrollTop = 0
      closeFilter()
      if (!myais) notify('Filters applied')
    }} />}
  </>
}

const packageDescription = "Lorem Ipsum is simply dummy text of the printing and setting industry. Lorem Ipsum has been the industry's standard dummy text ever since 1966, when Lorem Ipsum hassasdfasdf Lorem Ipsum is simply dummy text of the printing and setting industry. Lorem Ipsum has been the industry's standard dummy text ever."

function CoverageSection({ title, start, note }) {
  return <section className="mp-streaming mp-coverage-section">
    <details>
      <summary>{title}<Art frame="plan" name="Icon1" /></summary>
      <div className="mp-coverage-expanded">{Array.from({ length: 4 }, (_, index) => <Artwork key={index} frame={2} background="ImageRatio" image={'CoverageLogo' + (start + index || '')} size={48} />)}</div>
    </details>
    <div className="mp-coverage">
      {Array.from({ length: 7 }, (_, index) => <Artwork key={index} frame={2} background="ImageRatio" image={index < 4 ? 'CoverageLogo' + (start + index || '') : undefined} size={32}>
        {index >= 4 && <span className="mp-tile-indicator"><Art frame="plan" name="Icon2" />1:1</span>}
      </Artwork>)}
      <span className="mp-channel-count">13+</span>
    </div>
    {note && <p>{note}</p>}
  </section>
}

function PackagePlan({ offer, plan, choosePlan, onBack, onContinue }) {
  const [detailTab, setDetailTab] = useState('Description')
  const period = periodFor(offer)
  const planTitle = period === 'Month' ? 'Monthly plan' : period === 'Year' ? 'Yearly plan' : period + ' pass'
  const planOptions = period === 'Month' ? [0, 1] : [0]
  return <>
    <TopBar frame={2} title="Package Details" back={onBack} />
    <div className="mp-plan-scroll">
      <section className="mp-plan-card">
        {offer.tag && <span className="mp-chip">{offer.tag}</span>}
        <div className="mp-offer-name"><Artwork frame={2} background="ImageRatio" image={offer.featured ? 'ImageRatio1' : undefined} size={60} />{offer.name}</div>
        <div className="mp-plan-options" aria-label="Plan options">
          {planOptions.map(index => <button key={index} type="button" aria-label={planTitle + (planOptions.length > 1 ? ' ' + (index + 1) : '')} aria-pressed={plan === index} onClick={event => { choosePlan(index); event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }) }}>
            <span>{planTitle}</span>{plan === index && <Art frame={2} name="CheckCircle" />}<span><strong>{money(offer.price)}</strong> / {period}</span>
          </button>)}
        </div>
        <p className="mp-renew"><Art frame={2} name="CalendarDots" />{offer.type === 'One time' ? 'Valid for ' + period.toLowerCase() : 'Auto renews every ' + period.toLowerCase()}</p>
      </section>
      <section className="mp-streaming">
        <h3>Streaming apps</h3>
        {[...services, 'xxxxxxxxxxxxxx', 'xxxxxxxxxxxxxx'].map((name, index) => <div className="mp-streaming-app" key={index}>
          <Artwork frame={2} background="ImageRatio" image={index < services.length ? appLogo(index + 2) : undefined} size={40} />
          <div>{name}<div className="mp-streaming-specs"><span>{[5, 4, 4, 4][index] ?? 2} screens</span><span className="mp-small-pill">{index < services.length ? '4K' : 'Full HD'}</span><Art frame={2} name="IconGeneral" alt="Dolby Atmos" /></div></div>
        </div>)}
        <p>*** 4K is supported on compatible devices.</p>
      </section>
      <CoverageSection title="Sports" start={0} />
      <CoverageSection title="Free & Premium Channels" start={4} note="Enjoy Premium Channels on AIS PLAY" />
      <section className="mp-streaming"><h3>Available on</h3>
        <div className="mp-devices">{['TV', 'Phone', 'Tablet', 'Laptop'].map((name, i) => <span key={name}><Art frame={2} name={['StreamingIcon', 'PhoneIcon', 'TabletIcon', 'LaptopIcon'][i]} />{name}</span>)}</div>
      </section>
      <section className="mp-streaming mp-plan-description">
        <div className="mp-content-tabs" aria-label="Package information">
          {['Description', 'Terms & Conditions'].map(tab => <button key={tab} type="button" aria-pressed={detailTab === tab} onClick={() => setDetailTab(tab)}>{tab}</button>)}
        </div>
        <p>{detailTab === 'Description' ? packageDescription :
          offer.type === 'One time' ? 'Access lasts for ' + period.toLowerCase() + ' from activation.' : 'Your plan renews every ' + period.toLowerCase() + ' until cancelled.'}</p>
      </section>
    </div>
    <footer className="mp-footer mp-plan-footer"><p>VAT Included: <strong>{offer.total} Baht</strong></p><Action onClick={onContinue}>Continue</Action></footer>
  </>
}

function Receipt({ frame, offer, complete }) {
  return <section className="mp-receipt">
    <div className="mp-offer-name"><Artwork frame={frame} background="PlayUltimateArtwork" image={offer.featured ? 'PlayUltimateArtwork1' : undefined} size={48} />{offer.name} {money(offer.price)}</div>
    <span className="mp-chip">{billingCycle(offer)}</span><strong>{offer.total} Baht / {periodFor(offer)}</strong><p>VAT included</p>
    {complete && <><Art frame={frame} name="Line1" /><small>{receiptDates[periodFor(offer)]}</small><small>Charge to AIS Bill: {billingAccount}</small></>}
  </section>
}

function Payment({ offer, onBack, onConfirm }) {
  return <>
    <TopBar frame={3} title="Choose how to pay" back={onBack} />
    <div className="mp-payment-body">
      <Receipt frame={3} offer={offer} />
      <label className="mp-payment-option">
        <input type="radio" checked readOnly name="payment-method" aria-label="Charge to AIS Bill" />
        <span className="mp-payment-art"><Art frame={3} name="PlayUltimateArtwork" className="mp-art-background" /><Art frame={3} name="Icon1" /><small>1:1</small></span>
        <span>Charge to AIS Bill<br />{billingAccount}</span><Art frame={3} name="Icon2" />
      </label>
    </div>
    <footer className="mp-footer mp-payment-footer">
      <Art frame={3} name="Divider" />
      <p>Next, we'll send a 4-digit OTP to <strong>{otpPhone}.</strong><br />You won't be charged until you enter it.</p>
      <Action onClick={onConfirm}>Confirm</Action><HomeBar />
    </footer>
  </>
}

function MobileOtp({ code, setCode, offer, onBack, onConfirm }) {
  const [resendAt, setResendAt] = useState(() => Date.now() + 59000)
  const [remaining, setRemaining] = useState(59)
  const frame = code.length === 4 ? 5 : 4
  useEffect(() => {
    const tick = () => setRemaining(Math.max(0, Math.ceil((resendAt - Date.now()) / 1000)))
    tick()
    const timer = window.setInterval(tick, 250)
    return () => window.clearInterval(timer)
  }, [resendAt])

  function append(digit) {
    if (code.length < 4) setCode(code + digit)
  }

  return <>
    <TopBar frame={frame} title="Enter the 4-digit OTP code" back={onBack} />
    <div className="mp-otp-body">
      <p><strong>{offer.total} Baht</strong> {offer.type === 'One time' ? 'as a one-time payment' : 'Renews every ' + periodFor(offer).toLowerCase() + ' until you cancel'}<br />to your billing account: <strong>{billingAccount}</strong></p>
      <div className="mp-pin">
        <input aria-label="4-digit OTP code" inputMode="none" autoComplete="one-time-code" value={code}
          onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 4))}
          onKeyDown={event => { if (event.key === 'Enter' && code.length === 4) onConfirm() }} />
        {Array.from({ length: 4 }, (_, index) => <span key={index} aria-hidden="true" data-current={index === code.length || undefined}>
          {code[index] || (index === code.length && <Art frame={4} name="Caret" />)}
        </span>)}
      </div>
      <p className="mp-otp-notice">OTP has been sent to {otpPhone}</p>
      <Action disabled={code.length < 4} onClick={onConfirm}>Continue</Action>
      <Action variant="outline" disabled={remaining > 0} onClick={() => { setCode(''); setResendAt(Date.now() + 59000) }}>
        <Art frame={frame} name="IconGeneral" />Resend OTP{remaining > 0 && ' (' + remaining + 's)'}
      </Action>
    </div>
    <div className="mp-keyboard" aria-label="Numeric keypad">
      <button className="mp-otp-autofill" type="button" onClick={() => setCode(demoCode)} aria-label={'Autofill OTP ' + demoCode}>From Messages<strong>{demoCode}</strong></button>
      <div className="mp-number-keys">
        {numericKeys.map(([digit, letters]) => <button type="button" aria-label={digit} key={digit} onClick={() => append(digit)}>{digit}<small>{letters}</small></button>)}
        <span aria-hidden="true"><Art frame={frame} name="KeysIPhoneNumericFlat" /></span>
        <button type="button" onClick={() => append('0')}>0</button>
        <button type="button" className="mp-delete-key" aria-label="Delete digit" onClick={() => setCode(code.slice(0, -1))}><Art frame={frame} name="KeysIPhoneNumericFlat1" /></button>
      </div>
    </div>
  </>
}

function PurchaseComplete({ offer, onWatch, onActivate }) {
  return <>
    <StatusBar frame={6} />
    <div className="mp-complete-body">
      <div className="mp-complete-title"><Art frame={6} name="CheckCircle" /><h2>Purchase complete</h2></div>
      <Receipt frame={6} offer={offer} complete />
      <div className="mp-complete-next"><span className="mp-chip">Next Step</span><p>Activate your app to start watching content</p>
        <div className="mp-complete-logos">{Array.from({ length: 10 }, (_, index) => <Artwork key={index} frame={6} background="PlayUltimateArtwork" image={index < 6 ? appLogo(index) : undefined} size={40} alt={services[index + 1]} />)}</div>
      </div>
      <p className="mp-sms"><Art frame={6} name="Sms" />We have sent your details by SMS within 5 minutes.</p>
    </div>
    <footer className="mp-footer mp-complete-footer"><Action onClick={onWatch}>Start watching</Action><Action variant="outline" onClick={onActivate}>Activate apps</Action><HomeBar /></footer>
  </>
}

function NetflixActivation({ offer, onActivate, onDismiss }) {
  const primary = useRef(null)
  const dismiss = useRef(null)

  useEffect(() => {
    primary.current.focus({ preventScroll: true })
  }, [])

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      onDismiss()
    } else if (event.key === 'Tab') {
      event.preventDefault()
      const next = document.activeElement === primary.current ? dismiss : primary
      next.current.focus({ preventScroll: true })
    }
  }

  return <>
    <div className="mp-activation-backdrop" inert><ContentScreen frame={7} /></div>
    <div className="mp-scrim" onClick={onDismiss} />
    <section className="mp-activation-sheet" role="dialog" aria-modal="true" aria-labelledby="mp-activation-title" onKeyDown={handleKeyDown}>
      <Artwork frame={7} background="Media169" image="Media170" size={193} alt="Netflix" />
      <h2 id="mp-activation-title">Activate Netflix to watch</h2>
      <p>{offer.featured && <>Netflix is included in your PLAY ULTIMATE package.<br /></>}Activate Netflix to watch this title.</p>
      <Action ref={primary} onClick={onActivate}>Activate</Action>
      <Action ref={dismiss} variant="plain" onClick={onDismiss}>Dismiss</Action>
      <HomeBar />
    </section>
  </>
}

export default function MobilePurchase({ screen, goTo, version, onCatalogBack }) {
  const [offer, setOffer] = useState(offers[0])
  const [planOrigin, setPlanOrigin] = useState('packages')
  const [filters, setFilters] = useState(defaultFilters)
  const [myAISFilters, setMyAISFilters] = useState(myAISDefault)
  const catalogScroll = useRef(0)
  const myAISScroll = useRef(0)
  const [paymentOrigin, setPaymentOrigin] = useState('plan')
  const [plan, setPlan] = useState(0)
  const [code, setCode] = useState(screen === 'otp-filled' ? demoCode : '')
  const [activated, setActivated] = useState(screen === 'play')
  const [notice, setNotice] = useState('')
  const isOtp = screen === 'otp' || screen === 'otp-filled'
  const goto = next => { setNotice(''); goTo(next) }
  const play = () => activated ? setNotice('Playing in the prototype') : goto('activate')

  function enterCode(value) {
    setCode(value)
    const next = value.length === 4 ? 'otp-filled' : 'otp'
    if (screen !== next) goto(next)
  }

  function chooseOffer(selected) {
    setOffer(selected)
    setPlanOrigin(screen)
    setPlan(0)
    goto('plan')
  }

  let content
  if (screen === 'content') content = <ContentScreen frame={0} onAction={() => goto('packages')} onBack={() => setNotice('You’re at the start of the flow')} notice={notice} />
  if (screen === 'packages') content = <PackageOptions onBack={() => goto('content')} onAccount={() => goto('activate')} onOpenList={() => goto('list')} onChoose={chooseOffer} />
  if (screen === 'list') content = <PackageCatalog key={version} version={version}
    filters={version === 'myais' ? myAISFilters : filters} setFilters={version === 'myais' ? setMyAISFilters : setFilters}
    scrollPosition={version === 'myais' ? myAISScroll : catalogScroll} onChoose={chooseOffer}
    onBuy={selected => { setOffer(selected); setPaymentOrigin('list'); goto('payment') }}
    onBack={onCatalogBack ?? (() => goto('packages'))} onHome={() => goto('content')} />
  if (screen === 'plan') content = <PackagePlan offer={offer} plan={plan} choosePlan={setPlan} onBack={() => goto(planOrigin)} onContinue={() => { setPaymentOrigin('plan'); goto('payment') }} />
  if (screen === 'payment') content = <Payment offer={offer} onBack={() => goto(paymentOrigin)} onConfirm={() => { setCode(''); goto('otp') }} />
  if (isOtp) content = <MobileOtp code={code} setCode={enterCode} offer={offer} onBack={() => goto('payment')} onConfirm={() => goto('complete')} />
  if (screen === 'complete') content = <PurchaseComplete offer={offer} onWatch={() => goto(activated ? 'play' : 'activate')} onActivate={() => goto(activated ? 'play' : 'activate')} />
  if (screen === 'activate') content = <NetflixActivation offer={offer} onDismiss={() => goto('play')}
    onActivate={() => { setActivated(true); goto('play') }} />
  if (screen === 'play') content = <ContentScreen frame={8} onAction={play} onPlay={play} onBack={() => goto('content')} notice={notice} />
  return <article className="mobile-purchase" data-screen={screen} data-ui={version}>{content}</article>
}
