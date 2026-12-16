import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { PackageCard } from './PackageSelection'
import PackageCategoryPreview, { AppliedAppLogos, categoryIcon, categoryRows, matchesCategoryOptions } from './PackageCategoryPreview'
import PackageAdvancedFilters, { advancedRows, matchesAdvanced, toggleFilter } from './PackageAdvancedFilters'
import './package-list.css'
import bundleIcon from './assets/package-filter-new/0-LeadingIcon.svg'

const newCategoryIcons = import.meta.glob('./assets/package-filter-new/1-*.svg', { eager: true, query: '?url', import: 'default' })
const aisCategoryIcons = ['LeadingIcon', 'IconGeneral', 'IconGeneral1', 'IconGeneral2', 'IconGeneral3'].map(name =>
  newCategoryIcons['./assets/package-filter-new/1-' + name + '.svg']
)

const images = import.meta.glob('./assets/package-list/*', { eager: true, query: '?url', import: 'default' })
const asset = (card, name) => images['./assets/package-list/' + card + '-' + name]
const image = (card, index) => asset(card, 'ImageRatio' + (index || '') + '.png')
const filterImages = import.meta.glob('./assets/package-filters/*.svg', { eager: true, query: '?url', import: 'default' })
const filterIcon = name => filterImages['./assets/package-filters/' + name + '.svg']
const periods = ['All', 'Daily', 'Monthly', 'Yearly']
const categories = [
  'Recommend', 'AIS PLAY', 'Movies & Series', 'Short Drama', 'Sports',
]
const shortDramaCategory = categories.indexOf('Short Drama')
const placeholderName = 'Package Title Lorem ipsum dolor sit amet, consectetur Lorem ipsum dolor sit amet, consectetur'
const placeholders = count => Array(count).fill(null)
const plans = [
  { name: 'PLAY ULTIMATE Monthly Package', badge: 'Recommend', logo: 1, services: [2, 3, 4, 5, 6], channels: placeholders(7), channelCount: 99, price: '999' },
  { name: 'HBO MAX Standard Package', badge: 'Best Seller', logo: 1, services: [1], channels: [2, 3, 4, 5, 6], channelCount: 6, price: '199' },
  { name: 'PLAY ALL', logo: 0, services: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12], channels: placeholders(7), channelCount: 99, price: '1,999', annual: true },
  ...[4, 10, 10].map((count, index) => ({
    name: placeholderName, logo: null, services: placeholders(count), channels: placeholders(7),
    channelCount: 'xx', price: '199', audio: index !== 0,
  })),
].map((plan, index) => ({ ...plan, id: index + 1 }))

function ListLogo({ card, index, slot, filtersOpen }) {
  const placeholder = index === null
  const background = card === 3 ? 1 : 0
  const icon = card >= 4 && slot === 'channel' ? 'Icon1.svg' : 'Icon.svg'
  const placeholderIcon = filtersOpen ? filterIcon(slot === 'channel' ? 'Icon' : 'Icon1') : asset(card, icon)
  const dark = (card <= 2 && slot === 'title') || (card === 1 && [2, 3].includes(index)) || card === 2 || (card === 3 && slot === 'title')
  return <span className="pkg-logo list-logo" data-card={card} data-art={index} data-slot={slot} data-dark={dark || undefined}>
    <img className="pkg-placeholder-bg" src={image(card, background)} alt="" />
    {!placeholder && <img className="list-logo-art" src={image(card, index)} alt="" />}
    {card === 3 && index === 12 && <img className="list-logo-underlay" src={image(card, 11)} alt="" />}
    {placeholder && slot !== 'title' && <span className="pkg-placeholder-mark"><img src={placeholderIcon} alt="" />1:1</span>}
  </span>
}

function featureIcon(card, index) {
  if (index === 3) return asset(1, 'IconGeneral3.svg')
  const iconIndex = index === 4 ? 0 : card === 4 && index === 2 ? 1 : index
  return asset(card, 'IconGeneral' + (iconIndex || '') + '.svg')
}

export function HotDealsList({ primaryRef, onBack, isTV }) {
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

export default function PackageList({ primaryRef, onChoosePackage, filterVersion }) {
  const explicitApply = filterVersion === 'new'
  const [period, setPeriod] = useState('All')
  const [category, setCategory] = useState(0)
  const [draftCategory, setDraftCategory] = useState(0)
  const [appliedOptions, setAppliedOptions] = useState({})
  const [draftOptions, setDraftOptions] = useState({})
  const [advanced, setAdvanced] = useState({})
  const [draftAdvanced, setDraftAdvanced] = useState({})
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const loadingTimer = useRef(null)
  const filterTrigger = useRef('filters')
  const [focusedFilter, setFocusedFilter] = useState('')
  const [notice, setNotice] = useState('')
  const list = useRef(null)
  const pendingFocus = useRef(null)
  const rail = useRef(null)
  const shownCategory = filtersOpen ? draftCategory : category
  const showAdvanced = explicitApply && filtersOpen && filterTrigger.current === 'filters'
  const shownOptions = filtersOpen ? draftOptions : appliedOptions
  const rows = categoryRows(shownCategory)
  const bottomRow = rows.at(-1) ?? 'category'
  const showApplyHint = !explicitApply && filtersOpen && focusedFilter.startsWith(bottomRow + '-')
  const appliedBadges = [
    ...(category > 1 ? [categories[category]] : []),
    ...(appliedOptions.subgroup ?? []),
    ...advancedRows.flatMap(({ key }) => advanced[key] ?? []),
  ]

  function matchingPlans(categoryId, options, advancedSelection = {}) {
    return plans.filter(plan =>
    (period === 'All' || period === (plan.annual ? 'Yearly' : 'Monthly')) &&
    (categoryId !== shortDramaCategory || plan.id !== 1) &&
    matchesCategoryOptions(plan.id, options) && matchesAdvanced(plan, advancedSelection))
  }

  const listed = explicitApply ? matchingPlans(category, appliedOptions, advanced) : matchingPlans(shownCategory, shownOptions)
  const firstCard = listed[0]?.id

  useEffect(() => () => window.clearTimeout(loadingTimer.current), [])

  useLayoutEffect(() => {
    if (!pendingFocus.current) return
    const buttons = [...list.current.querySelectorAll('button')]
    const button = buttons.find(item => item.dataset.remote === pendingFocus.current) ??
      buttons.find(item => item.matches('.package-category-apps button[aria-pressed=true]'))
    button?.focus({ preventScroll: true })
    pendingFocus.current = null
  }, [filtersOpen])

  function openFilters(trigger = 'bundle') {
    filterTrigger.current = trigger
    const initialCategory = explicitApply && trigger === 'bundle' ? 1 : category
    pendingFocus.current = explicitApply && trigger === 'filters'
      ? 'billing-0'
      : !explicitApply && categoryRows(category).length ? 'bottom-filter' : 'category-' + initialCategory
    setDraftCategory(initialCategory)
    setDraftOptions(initialCategory === category ? appliedOptions : {})
    setDraftAdvanced(advanced)
    setFiltersOpen(true)
    setNotice('')
  }

  function previewCategory(index) {
    if (loading) return
    if (index === draftCategory) return
    setDraftCategory(index)
    setDraftOptions(index === category ? appliedOptions : {})
    setNotice('')
    rail.current.scrollLeft = 0
  }

  function applyCategory(focusCard) {
    pendingFocus.current = focusCard && firstCard ? String(firstCard) : 'bundle'
    setCategory(draftCategory)
    setAppliedOptions(draftOptions)
    setFiltersOpen(false)
    setNotice('')
  }

  function applyExplicitly() {
    if (loadingTimer.current !== null) return
    setLoading(true)
    loadingTimer.current = window.setTimeout(() => {
      loadingTimer.current = null
      const nextCategory = showAdvanced ? category : draftCategory
      const nextOptions = showAdvanced ? appliedOptions : draftOptions
      const nextAdvanced = showAdvanced ? draftAdvanced : advanced
      pendingFocus.current = String(matchingPlans(nextCategory, nextOptions, nextAdvanced)[0]?.id ?? filterTrigger.current)
      setCategory(nextCategory)
      setAppliedOptions(nextOptions)
      setAdvanced(nextAdvanced)
      setFiltersOpen(false)
      setLoading(false)
    }, 320)
  }

  function resetDraft() {
    if (loading) return
    if (showAdvanced) setDraftAdvanced({})
    else { setDraftCategory(0); setDraftOptions({}) }
  }

  function cancelExplicitly() {
    window.clearTimeout(loadingTimer.current)
    loadingTimer.current = null
    setLoading(false)
    pendingFocus.current = filterTrigger.current
    setFiltersOpen(false)
  }

  function keepCardInView(event) {
    const card = event.currentTarget.parentElement
    const viewport = rail.current
    if (card.offsetLeft < viewport.scrollLeft + 110) viewport.scrollLeft = card.offsetLeft - 110
    else if (card.offsetLeft + card.offsetWidth > viewport.scrollLeft + 1810) viewport.scrollLeft = card.offsetLeft + card.offsetWidth - 1810
  }

  function handleFilterKeys(event) {
    const down = event.key === 'ArrowDown' || event.code === 'Numpad2'
    const back = ['Escape', 'Backspace', 'BrowserBack', 'GoBack'].includes(event.key)
    const focused = event.target.dataset.remote ?? ''
    if (explicitApply && filtersOpen && (back || loading)) {
      event.preventDefault()
      event.stopPropagation()
      if (back && !event.repeat) cancelExplicitly()
    } else if (!explicitApply && filtersOpen && (back || (down && focused.startsWith(bottomRow + '-')))) {
      event.preventDefault()
      event.stopPropagation()
      if (!event.repeat) applyCategory(down)
    } else if (back && event.repeat) {
      event.preventDefault()
      event.stopPropagation()
    } else if (event.key === 'Escape' && notice) {
      event.stopPropagation()
      setNotice('')
    }
  }

  return <article ref={list} className="package-list" data-filters-open={filtersOpen || undefined} data-filter-version={filterVersion}
    data-category={filtersOpen ? shownCategory : undefined} data-advanced={showAdvanced || undefined} aria-label="Package List" onKeyDown={handleFilterKeys}
    onFocus={event => setFocusedFilter(event.target.dataset.remote ?? '')}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocusedFilter('') }}>
    {!showAdvanced && <header className="package-list-header">
      {filtersOpen ? <div className="package-category-filters" role="group" aria-label="Package categories">
        {categories.map((label, index) => <button key={label} ref={!firstCard && index === shownCategory ? primaryRef : undefined}
          data-remote={'category-' + index} data-left={index > 0 ? 'category-' + (index - 1) : undefined}
          data-right={index + 1 < categories.length ? 'category-' + (index + 1) : undefined}
          data-down={index === shownCategory ? rows.length ? rows[0] + '-0' : explicitApply ? 'show' : undefined : undefined}
          aria-pressed={index === shownCategory} onFocus={() => previewCategory(index)} onClick={() => previewCategory(index)}>
          <img src={(explicitApply && shownCategory === 1 ? aisCategoryIcons[index] : undefined) ?? categoryIcon(shownCategory, index)} width="32" height="32" alt="" />{label}
        </button>)}
      </div> : explicitApply ? <div className="package-filter-launchers">
        <button className="package-bundle-filter" data-remote="bundle" data-right="filters" data-down={firstCard}
          onClick={() => openFilters('bundle')}><img src={bundleIcon} width="40" height="40" alt="" />AIS PLAY Bundle</button>
        <button className="package-bundle-filter" ref={!firstCard ? primaryRef : undefined} data-remote="filters" data-left="bundle" data-down={firstCard}
          aria-expanded={false} onClick={() => openFilters('filters')}><img src={asset(0, 'LeadingIcon.svg')} width="40" height="40" alt="" />Advanced</button>
      </div> : <>
      <button className="package-bundle-filter" ref={!firstCard ? primaryRef : undefined} data-remote="bundle"
        data-right={period} data-down={firstCard} aria-expanded={false} onClick={() => openFilters()}>
        <img src={asset(0, 'LeadingIcon.svg')} width="40" height="40" alt="" />{appliedOptions.app || appliedOptions.subgroup || (category === 0 ? 'AIS PLAY Bundle' : categories[category])}
      </button>
      <div className="package-list-filters" role="group" aria-label="Billing period">
        {periods.map((label, index) => <button key={label}
          data-remote={label} data-left={periods[index - 1] ?? 'bundle'} data-right={periods[index + 1]} data-down={firstCard}
          aria-pressed={period === label} onClick={() => {
            setPeriod(label)
            setNotice('')
            rail.current.scrollLeft = 0
          }}>{label}</button>)}
      </div>
      </>}
      {showApplyHint && <div className="package-filter-apply-hint">
        <span><kbd>↓</kbd> Apply &amp; view packages</span>
        <span><kbd>Back</kbd> Apply &amp; close</span>
      </div>}
      {explicitApply && !filtersOpen && (appliedOptions.app?.length > 0 || appliedBadges.length > 0) &&
        <div className="package-applied-summary" aria-label="Applied filters">
          <AppliedAppLogos category={category} apps={appliedOptions.app} />
          <div className="package-applied-badges" aria-label={appliedBadges.join(', ')}>
            {appliedBadges.slice(0, 3).map(label => <span key={label}>{label}</span>)}
            {appliedBadges.length > 3 && <span>+{appliedBadges.length - 3}</span>}
          </div>
        </div>}
    </header>}
    {showAdvanced && <PackageAdvancedFilters selection={draftAdvanced}
      onSelect={(row, label) => { if (!loading) setDraftAdvanced(value => ({ ...value, [row]: toggleFilter(value[row], label) })) }} />}
    {filtersOpen && !showAdvanced && <PackageCategoryPreview category={shownCategory} selection={draftOptions} actionTarget={explicitApply ? 'show' : undefined}
      multiSelect={explicitApply} onSelect={(row, label) => {
        if (loading) return
        setDraftOptions(value => ({ ...value, [row]: explicitApply ? toggleFilter(value[row], label) : label }))
        rail.current.scrollLeft = 0
      }} />}
    {explicitApply && filtersOpen && <div className="package-filter-actions">
      <button data-remote="reset" data-right="show" data-up={showAdvanced ? 'price-0' : rows.length ? 'app-0' : 'category-' + shownCategory}
        onClick={resetDraft}>Reset</button>
      <button className="package-filter-show" data-remote="show" data-left="reset" data-up={showAdvanced ? 'price-0' : rows.length ? 'app-0' : 'category-' + shownCategory}
        aria-disabled={loading} onClick={applyExplicitly}>{showAdvanced ? 'Show Package' : 'Show packages'}</button>
    </div>}
    <div className="package-list-rail" ref={rail} inert={explicitApply && filtersOpen} aria-busy={loading || undefined}>
      {loading && plans.map(plan => <div className="package-list-skeleton" key={plan.id} aria-hidden="true" data-badge={Boolean(plan.badge) || undefined}>
        <span className="skeleton-title"><i /><b /></span>
        <span className="skeleton-benefits">
          <span className="skeleton-logos">{plan.services.map((_, index) => <i key={index} />)}</span>
          <b />
          <span className="skeleton-channels">{plan.channels.map((_, index) => <i key={index} />)}</span>
        </span>
        <span className="skeleton-features"><b /><b /><b /></span>
      </div>)}
      {!loading && listed.length === 0 && <p className="package-list-empty" role="status">{period === 'Daily' ? 'No daily packages available.' : 'No packages match this category.'}</p>}
      {!loading && listed.map((plan, index) => <div className="package-list-slot" key={plan.id} data-recommended={plan.id === 1 || undefined}>
        <PackageCard plan={plan} buttonRef={index === 0 ? primaryRef : undefined}
          remote={{ 'data-remote': plan.id, 'data-left': listed[index - 1]?.id, 'data-right': listed[index + 1]?.id, 'data-up': explicitApply ? 'filters' : filtersOpen ? 'category-' + shownCategory : 'bundle' }}
          renderLogo={(index, slot) => <ListLogo card={plan.id} index={index} slot={slot} filtersOpen={filtersOpen} />}
          featureIcon={index => featureIcon(plan.id, index)} onFocus={keepCardInView}
          onSelect={() => {
            if (plan.id === 1) onChoosePackage()
            else setNotice(plan.id < 4 ? plan.name + ' selected · ' + plan.price + ' Baht' : 'Package details are unavailable in this demo.')
          }} />
      </div>)}
    </div>
    {notice && <p className="pkg-notice" role="status">{notice}</p>}
  </article>
}
