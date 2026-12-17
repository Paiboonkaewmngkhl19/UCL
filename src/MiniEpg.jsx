import React, { useLayoutEffect, useRef, useState } from 'react'
import frame from './assets/live-player/frame.png'
import premiumIcon from './assets/mini-epg/premium.svg'
import guideIcon from './assets/mini-epg/cat-guide.svg'
import dividerIcon from './assets/mini-epg/cat-divider.svg'
import allIcon from './assets/mini-epg/cat-01.svg'
import recentIcon from './assets/mini-epg/cat-02.svg'
import favouritesIcon from './assets/mini-epg/cat-03.svg'
import uclIcon from './assets/mini-epg/cat-04-ucl.svg'
import thaiIcon from './assets/mini-epg/cat-05.svg'
import sportsIcon from './assets/mini-epg/cat-06.svg'
import moviesIcon from './assets/mini-epg/cat-07.svg'
import documentaryIcon from './assets/mini-epg/cat-08.svg'
import kidsIcon from './assets/mini-epg/cat-09.svg'
import musicIcon from './assets/mini-epg/cat-10.svg'
import moreIcon from './assets/mini-epg/cat-11.svg'
import './mini-epg.css'

// Category bar, top to bottom. Items without `filter` (TV Guide, More) are focusable but do not change the list.
const categories = [
  { id: 'guide', label: 'TV Guide', icon: guideIcon },
  { id: 'all', label: 'All Channels', icon: allIcon, filter: true },
  { id: 'recent', label: 'Recently Watched', icon: recentIcon, filter: true },
  { id: 'favourites', label: 'Favourites', icon: favouritesIcon, filter: true },
  { id: 'ucl', label: 'UCL League', icon: uclIcon, filter: true },
  { id: 'thai', label: 'Thai TV', icon: thaiIcon, filter: true },
  { id: 'sports', label: 'Sports', icon: sportsIcon, filter: true },
  { id: 'movies', label: 'Movies', icon: moviesIcon, filter: true },
  { id: 'documentary', label: 'Documentary', icon: documentaryIcon, filter: true },
  { id: 'kids', label: 'Kids', icon: kidsIcon, filter: true },
  { id: 'music', label: 'Music', icon: musicIcon, filter: true },
  { id: 'more', label: 'More', icon: moreIcon },
]

const liveUcl = ['Bayern München vs Arsenal', 'Real Madrid vs RB Leipzig']

// Mock line-up. Channel 118 carries the match the player opened with.
export function miniEpgChannels(matchTitle) {
  const otherLive = liveUcl.find(title => title !== matchTitle) ?? liveUcl[1]
  return [
    { number: 115, name: 'Workpoint TV', program: 'I Can See Your Voice Thailand', next: 'Workpoint News', categories: ['thai', 'recent'] },
    { number: 116, name: 'beIN SPORTS CONNECT', program: 'LaLiga Match', next: 'LaLiga Highlights', categories: ['sports', 'favourites'] },
    { number: 117, name: 'Channel 3', program: 'MasterChef Junior Thailand', next: 'Evening News', categories: ['thai', 'recent'] },
    { number: 118, name: 'MonoMAX', program: matchTitle, next: 'UCL Post-Match Show', categories: ['ucl', 'sports', 'recent'] },
    { number: 119, name: 'HBO Max', program: 'Euphoria', next: 'Y Journey: Stay Like A Local', categories: ['movies', 'favourites'] },
    { number: 120, name: 'Disney Channel', program: 'Wizards of Waverly Place', next: 'Bluey', categories: ['kids'] },
    { number: 121, name: 'MonoMAX 2', program: otherLive, next: 'UCL Post-Match Show', categories: ['ucl', 'sports'] },
    { number: 122, name: 'MonoMAX 3', program: 'UEFA Champions League Magazine', next: 'Barcelona vs Inter', categories: ['ucl', 'sports'] },
    { number: 123, name: 'Documentary Channel', program: 'Planet Wild', next: 'Ocean Deep', categories: ['documentary'] },
    { number: 124, name: 'Music Channel', program: 'Top Hits Live', next: 'Acoustic Session', categories: ['music'] },
  ]
}

function ChannelCell({ number, large }) {
  return <span className={'mini-epg-cell' + (large ? ' is-large' : '')}>
    <span className="mini-epg-logo" aria-hidden="true"><img src={frame} alt="" /></span>
    <span className="mini-epg-pill"><img src={premiumIcon} alt="" width="24" height="24" />{number}</span>
  </span>
}

// Mini-EPG over the live player. Up/Down moves the highlighted channel, OK plays it (the player closes the
// guide), Left moves into the category bar where OK filters the list, Back closes the guide.
export default function MiniEpg({ channels, playing, onSwitch, onClose, initialCategory = 'ucl' }) {
  const [category, setCategory] = useState(initialCategory)
  const listed = category === 'all' ? channels : channels.filter(channel => channel.categories.includes(category))
  const startRow = list => (list.find(channel => channel.number === playing) ?? list[0])?.number
  const [active, setActive] = useState(() => startRow(listed))
  // The highlighted card is the focus state of a row: it shows only while focus is in the channel list.
  const [listFocused, setListFocused] = useState(true)
  const list = useRef(null)
  const rows = useRef({})
  const title = categories.find(item => item.id === category).label
  const filters = categories.filter(item => item.filter)
  const categoryId = id => 'epg-cat-' + id

  useLayoutEffect(() => {
    const frameId = requestAnimationFrame(() => rows.current[active]?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(frameId)
    // Focus the playing channel once, when the guide opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useLayoutEffect(() => {
    const row = rows.current[active]
    if (!row || !list.current) return
    list.current.scrollTop = row.offsetTop - (list.current.clientHeight - row.offsetHeight) / 2
  }, [active, category, listFocused])

  function chooseCategory(item) {
    if (!item.filter) return
    setCategory(item.id)
    const next = item.id === 'all' ? channels : channels.filter(channel => channel.categories.includes(item.id))
    setActive(startRow(next))
  }

  return <div className="mini-epg" role="dialog" aria-label={'Mini guide · ' + title} onKeyDown={event => {
    if (event.key !== 'Escape' && event.key !== 'Backspace') return
    event.preventDefault()
    event.stopPropagation()
    onClose()
  }}>
    <nav className="mini-epg-categories" aria-label="Channel categories">
      {categories.map((item, index) => <React.Fragment key={item.id}>
        <button type="button" className="mini-epg-category" aria-label={item.label}
          aria-current={item.id === category ? 'true' : undefined}
          data-remote={categoryId(item.id)} data-up={categories[index - 1] && categoryId(categories[index - 1].id)}
          data-down={categories[index + 1] && categoryId(categories[index + 1].id)}
          data-right={active ? 'epg-ch-' + active : undefined} onFocus={() => setListFocused(false)} onClick={() => chooseCategory(item)}>
          <img src={item.icon} alt="" width="32" height="32" />
          <span className="mini-epg-category-tip" aria-hidden="true"><span className="mini-epg-category-arrow" /><span>{item.label}</span></span>
        </button>
        {index === 0 && <img className="mini-epg-divider" src={dividerIcon} alt="" width="64" height="4" />}
      </React.Fragment>)}
    </nav>

    <div className="mini-epg-content">
      <h2 className="mini-epg-title">{title}</h2>
      <div className="mini-epg-list" ref={list}>
        {listed.length === 0 && <p className="mini-epg-empty">No channels in this category</p>}
        {listed.map((channel, index) => {
          const highlighted = listFocused && channel.number === active
          return <button type="button" key={channel.number} ref={node => { rows.current[channel.number] = node }}
            className={'mini-epg-row' + (highlighted ? ' is-active' : '')} aria-current={channel.number === playing ? 'true' : undefined}
            aria-label={channel.number + ' ' + channel.name + ', ' + channel.program}
            data-remote={'epg-ch-' + channel.number}
            data-up={listed[index - 1] && 'epg-ch-' + listed[index - 1].number}
            data-down={listed[index + 1] && 'epg-ch-' + listed[index + 1].number}
            data-left={categoryId(filters.some(item => item.id === category) ? category : 'all')}
            onFocus={() => { setActive(channel.number); setListFocused(true) }} onClick={() => onSwitch(channel)}>
            {highlighted ? <span className="mini-epg-current">
              <ChannelCell number={channel.number} large />
              <span className="mini-epg-now">
                <small>{channel.name}{channel.number === playing && ' · Now playing'}</small>
                <strong>{channel.program}</strong>
                <span className="mini-epg-timebar"><span>03:30</span><span className="mini-epg-progress" /><span>04:00</span></span>
              </span>
              <span className="mini-epg-next">
                <strong>{channel.next}</strong>
                <span>04:00 - 04:30</span>
              </span>
            </span> : <>
              <ChannelCell number={channel.number} />
              <span className="mini-epg-programme">
                <small>{channel.name}{channel.number === playing && ' · Now playing'}</small>
                <strong>{channel.program}</strong>
              </span>
            </>}
          </button>
        })}
      </div>
    </div>
  </div>
}
