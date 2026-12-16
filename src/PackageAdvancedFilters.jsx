import React from 'react'

export const advancedRows = [
  { key: 'billing', label: 'Billing type', options: ['One time', 'Recurring'] },
  { key: 'duration', label: 'Duration', options: ['1 Day', '3 Days', 'Month', 'Year'] },
  { key: 'price', label: 'Price', options: ['Less than 50 Baht', '51-100 Baht', '101-200 Baht', '201-300 Baht', '301-500 Baht', 'More than 500 Baht'] },
]

export function toggleFilter(values = [], option) {
  if (!option) return []
  return values.includes(option) ? values.filter(value => value !== option) : [...values, option]
}

export function matchesAdvanced(plan, selection) {
  const price = Number(plan.price.replaceAll(',', ''))
  const priceIndex = [50, 100, 200, 300, 500, Infinity].findIndex(limit => price <= limit)
  const values = [plan.annual ? 'One time' : 'Recurring', plan.annual ? 'Year' : 'Month', advancedRows[2].options[priceIndex]]
  return advancedRows.every(({ key }, index) => !selection[key]?.length || selection[key].includes(values[index]))
}

export default function PackageAdvancedFilters({ selection, onSelect }) {
  return <div className="package-advanced-rows" aria-label="Advanced filters">
    {advancedRows.map(({ key, label, options }, row) => <div key={key} className="package-advanced-row" role="group" aria-label={label}>
      {['', ...options].map((option, index) => <button key={option}
        data-remote={key + '-' + index}
        data-left={index > 0 ? key + '-' + (index - 1) : undefined}
        data-right={index < options.length ? key + '-' + (index + 1) : undefined}
        data-up={row > 0 ? advancedRows[row - 1].key + '-0' : undefined}
        data-down={row < advancedRows.length - 1 ? advancedRows[row + 1].key + '-0' : 'show'}
        aria-pressed={option ? Boolean(selection[key]?.includes(option)) : !selection[key]?.length}
        onClick={() => onSelect(key, option)}>{option || 'All'}</button>)}
    </div>)}
  </div>
}
