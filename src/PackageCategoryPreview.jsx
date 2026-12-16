import React from 'react'

const artwork = import.meta.glob('./assets/package-filter-categories/*', { eager: true, query: '?url', import: 'default' })
const artworkUrl = name => artwork['./assets/package-filter-categories/' + name]
const sharedIcons = import.meta.glob('./assets/package-filters/*.svg', { eager: true, query: '?url', import: 'default' })
const sharedIcon = name => sharedIcons['./assets/package-filters/' + name + '.svg']
const listArtwork = import.meta.glob('./assets/package-list/*.png', { eager: true, query: '?url', import: 'default' })
const listImage = name => listArtwork['./assets/package-list/' + name + '.png']

const categoryIconNames = [
  ['ThumbsUp', 'IconGeneral', 'IconGeneral1', 'IconGeneral2', 'IconGeneral3'],
  ['0-LeadingIcon', '0-IconGeneral', 'IconGeneral1', 'IconGeneral2', 'IconGeneral3'],
  ['1-ThumbsUp', '1-LeadingIcon', '2-LeadingIcon1', 'IconGeneral2', '2-LeadingIcon2'],
  ['1-ThumbsUp', '1-LeadingIcon', '3-IconGeneral', '3-IconGeneral1', '3-LeadingIcon1'],
  ['1-ThumbsUp', '1-LeadingIcon', 'IconGeneral1', 'IconGeneral2', '1-LeadingIcon1'],
]

export function categoryIcon(active, index) {
  const name = categoryIconNames[active][index]
  return artworkUrl(name + '.svg') ?? sharedIcon(name)
}

const commonApps = [
  ['Netflix', listImage('1-ImageRatio2'), 'black'],
  ['HBO Max', listImage('1-ImageRatio3'), 'black'],
  ['Disney+', listImage('1-ImageRatio4')],
  ['iQIYI', listImage('1-ImageRatio5'), 'green', [101.3, 101.3, 0, 0]],
  ['viu', listImage('1-ImageRatio6'), 'yellow', null, 'cover'],
]
const sportsApps = [
  ['premier league', artworkUrl('0-Image5.png'), 'white'],
  ['UEFA Champions League', artworkUrl('0-Image6.png'), 'white', [62.5, 62.5, 18.22, 19.51]],
  ['Bundesliga', artworkUrl('0-Image7.png'), 'white', [62.5, 62.5, 18.22, 19.51]],
  ['MotoGP', artworkUrl('0-Image8.png'), 'white', [91.74, 51.28, 3.92, 24.11]],
  ['NBA', artworkUrl('0-Image9.png'), 'white', [156.13, 87.72, -26.23, 5.82]],
  ['NFL', artworkUrl('0-Image10.png'), 'white', [60.61, 83.33, 19.48, 8.82]],
  ['LPGA', artworkUrl('0-Image11.png'), 'blue', null, 'cover'],
  ['RWS', artworkUrl('0-Image12.png'), 'white', [115.89, 110.73, -8.17, -5.49]],
]
const movieApps = [
  ...commonApps,
  ['Prime Video', artworkUrl('2-Image5.png'), 'blue', null, 'cover'],
  ['WeTV', artworkUrl('2-Image6.png'), 'white'],
  ['Monomax', artworkUrl('2-Image7.png'), 'white'],
  ['oneD', artworkUrl('2-Image8.png'), 'white', [100, 56.25, 0, 21.87]],
  ['3Plus', artworkUrl('2-Image9.png'), 'black', null, 'cover'],
  ['VIPA', artworkUrl('2-Image10.png'), 'white', [87.5, 42.95, 6.63, 28.79]],
]
const shortDramaApps = ['ReelShort', 'ShortMax', 'DramaBox'].map(label => [label, listImage('2-ImageRatio'), 'white', null, 'cover'])

const previews = {
  1: { sections: ['PLAY ULTIMATE', 'PLAY PREMIUM PLUS', 'PLAY INTER', 'PLAY Disney+', 'PLAY PREMIUM', 'PLAY ASIAN PLUS'], apps: [...commonApps, ...sportsApps] },
  2: { apps: movieApps },
  3: { apps: shortDramaApps },
  4: { sections: ['Football', 'Motorsports', 'Golf', 'Basketball', 'Tennis', 'Rugby', 'Boxing'], apps: sportsApps },
}

export function categoryRows(category) {
  return previews[category]?.sections ? ['subgroup', 'app'] : previews[category] ? ['app'] : []
}

const subgroupPackages = {
  'PLAY ULTIMATE': [1], Football: [3], Golf: [3], Basketball: [3],
}
const appPackages = {
  Netflix: [1], 'HBO Max': [1, 2], 'Disney+': [1], iQIYI: [1], viu: [1],
  Bundesliga: [3], NBA: [3], NFL: [3], LPGA: [3],
}

export function matchesCategoryOptions(id, { subgroup, app }) {
  const matches = (selection, mapping) => {
    const choices = Array.isArray(selection) ? selection : selection ? [selection] : []
    return choices.length === 0 || choices.some(label => (mapping[label] ?? []).includes(id))
  }
  return matches(subgroup, subgroupPackages) && matches(app, appPackages)
}

function AppLogo({ entry }) {
  const [, src, background, crop, fit] = entry
  return <span className="package-app-logo" data-background={background}>
    <img src={src} alt="" style={crop ? { width: crop[0] + '%', height: crop[1] + '%', left: crop[2] + '%', top: crop[3] + '%', objectFit: 'fill' } : { objectFit: fit }} />
  </span>
}

export function AppliedAppLogos({ category, apps }) {
  if (!apps?.length) return null
  const entries = previews[category]?.apps.filter(([label]) => apps.includes(label)) ?? []
  return <div className="package-applied-apps" aria-label={apps.join(', ')}>
    {entries.slice(0, 5).map(entry => <AppLogo key={entry[0]} entry={entry} />)}
    {entries.length > 5 && <span className="package-applied-more">+{entries.length - 5}</span>}
  </div>
}

export default function PackageCategoryPreview({ category, selection, onSelect, actionTarget, multiSelect }) {
  const preview = previews[category]
  if (!preview) return null
  function isSelected(row, label) {
    const value = selection[row]
    if (multiSelect) return label ? Boolean(value?.includes(label)) : !value?.length
    return (value ?? '') === label
  }
  const subgroupIndex = (preview.sections?.findIndex(label => isSelected('subgroup', label)) ?? -1) + 1
  const appIndex = preview.apps.findIndex(([label]) => isSelected('app', label)) + 1

  function navigation(row, index, count) {
    return {
      'data-remote': row + '-' + index,
      'data-left': index > 0 ? row + '-' + (index - 1) : undefined,
      'data-right': index + 1 < count ? row + '-' + (index + 1) : undefined,
      'data-up': row === 'app' && preview.sections ? 'subgroup-' + subgroupIndex : 'category-' + category,
      'data-down': row === 'subgroup' ? 'app-' + appIndex : actionTarget,
    }
  }

  function keepSubgroupVisible(event) {
    const button = event.currentTarget
    const row = button.parentElement
    if (button.offsetLeft < row.scrollLeft + 5) row.scrollLeft = button.offsetLeft - 5
    else if (button.offsetLeft + button.offsetWidth > row.scrollLeft + row.clientWidth - 5) {
      row.scrollLeft = button.offsetLeft + button.offsetWidth - row.clientWidth + 5
    }
  }

  return <section className="package-category-preview" aria-label="Category filters">
    {preview.sections && <div className="package-category-subgroups" role="group" aria-label="Subcategory">
      {['', ...preview.sections].map((label, index) => <button key={label} {...navigation('subgroup', index, preview.sections.length + 1)}
        aria-pressed={isSelected('subgroup', label)} onFocus={keepSubgroupVisible} onClick={() => onSelect('subgroup', label)}>{label || 'All'}</button>)}
    </div>}
    <div className="package-category-apps" role="group" aria-label="App">
      <button className="package-category-all" {...navigation('app', 0, preview.apps.length + 1)}
        aria-pressed={isSelected('app', '')} onClick={() => onSelect('app', '')}>All</button>
      <ul>{preview.apps.map((entry, index) => <li key={entry[0]}>
        <button className="package-app-option" {...navigation('app', index + 1, preview.apps.length + 1)}
          aria-pressed={isSelected('app', entry[0])} onClick={() => onSelect('app', entry[0])}>
        <AppLogo entry={entry} />
        <span className="package-app-label">{entry[0]}</span>
        </button>
      </li>)}</ul>
    </div>
  </section>
}
