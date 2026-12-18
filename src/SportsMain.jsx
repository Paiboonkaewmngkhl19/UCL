import React, { useEffect, useRef, useState } from 'react'
import { CheckoutModal, OtpEntry } from './Checkout'
import './sports-main.css'
import './league-detail.css'
import { slideBy, slideTo, useFadeOnScroll } from './smoothScroll'

const assets = import.meta.glob('./assets/sports/*', { eager: true, query: '?url&no-inline', import: 'default' })
const art = Object.fromEntries(Object.entries(assets).map(([path, url]) => [path.split('/').at(-1).split('.')[0], url]))
export const promotions = [
  { title: 'Premier League', detail: 'Watch live on AIS PLAY and MONOMAX', image: 'premier-league-campaign', offer: 'PLAY MONOMAX Standard · 199 Baht / Month or 1,999 Baht / Year' },
  { title: 'UEFA Champions League', detail: 'Explore matches, highlights and replays', image: 'trophy' },
  { title: 'NBA', detail: 'Explore live games and highlights', image: 'basketball' },
]
const sportNames = [
  'All', 'Football', 'Motorsports', 'Golf', 'Basketball', 'Tennis', 'Rugby', 'Boxing',
  'Pool 9 Ball', 'American Football', 'Thai Boxing', 'Other Sport Channel',
]
const scheduleSports = ['Football', 'Basketball', ...sportNames.filter(name =>
  !['All', 'Football', 'Basketball', 'Boxing', 'Other Sport Channel'].includes(name))]
const schedules = scheduleSports.map(name => 'Match Schedule ' + name)
const navigation = ['Search', 'Home', 'TV Guide', 'Sports', 'Movies', 'News', 'Settings']

export const leagues = [
  ['champions', 'UEFA Champions League', 'Football', 'champions'],
  ['bundesliga', 'Bundesliga', 'Football', 'bundesliga'],
  ['europa', 'UEFA Europa League', 'Football', 'europa'],
  ['conference', 'UEFA Conference League', 'Football', 'conference'],
  ['thai', 'Thai League 1', 'Football', 'thai'],
  ['nba', 'NBA', 'Basketball', 'nba'],
  ['nfl', 'NFL', 'American Football', 'nfl'],
  ['motogp', 'MotoGP', 'Motorsports', 'motogp'],
  ['rws', 'Rajadamnern', 'Thai Boxing', 'rws'],
  ['pga', 'PGA Tour', 'Golf', 'pga'],
  ['worldsbk', 'WorldSBK', 'Motorsports'],
  ['universal-bangkok-open', 'Universal Bangkok Open', 'Pool 9 Ball'],
  ['wtgl', 'WTGL', 'Golf'],
  ['thai-league-2', 'Thai League 2', 'Football'],
  ['thai-league-3', 'Thai League 3', 'Football'],
  ['chang-fa-cup', 'Chang FA Cup', 'Football'],
  ['pea-u21-youngster-league', 'PEA U21 Youngster League', 'Football'],
  ['thai-womens-league-1', "Thai Women's League 1", 'Football'],
  ['thai-womens-league-2', "Thai Women's League 2", 'Football'],
  ['muang-thai-cup', 'Muang Thai Cup', 'Football'],
  ['manchester-united-tv', 'Manchester United TV', 'Football'],
  ['real-madrid-tv', 'Real Madrid TV', 'Football'],
  ['lpga-tour', 'LPGA Tour', 'Golf'],
  ['dp-world-tour', 'DP World Tour', 'Golf'],
  ['atp-tour', 'ATP Tour', 'Tennis'],
  ['wnba', 'WNBA', 'Basketball'],
  ['eurosport', 'Eurosport', 'Other Sport Channel'],
  ['premier-sports', 'Premier Sports', 'Other Sport Channel'],
  ['w-sport', 'W-Sport', 'Other Sport Channel'],
].map(([id, title, sport, image]) => ({ id, title, sport, image, type: 'league' }))

export const liveLeagueIds = ['champions', 'bundesliga', 'nba']

export function getSportsLeague(id) {
  if (id === 'premier-league') return { id, title: 'Premier League', sport: 'Football', type: 'league' }
  return leagues.find(league => league.id === id) ?? leagues[0]
}

const fixtures = [
  ['Dortmund vs Bayern', 'Football', 'Bundesliga', 'football', 'Live now'],
  ['Boston vs Los Angeles', 'Basketball', 'NBA', 'basketball', 'Live now'],
  ['Madrid vs Manchester', 'Football', 'UEFA Champions League', 'football', 'Starting soon'],
  ['Buriram vs Bangkok', 'Football', 'Thai League 1', 'trophy', '21:00'],
  ['Grand Prix qualifying', 'Motorsports', 'MotoGP', 'motogp', '21:30'],
  ['Final round', 'Golf', 'PGA Tour', 'pga', '23:30'],
  ['Singles semifinal', 'Tennis', 'ATP Tour', null, '02:00'],
  ['International test match', 'Rugby', 'Rugby', 'football', '20:00'],
  ['Fight Night', 'Thai Boxing', 'Rajadamnern', 'rws', '22:00'],
  ['Chicago vs New York', 'Basketball', 'NBA', 'basketball', '23:00'],
  ['European matchday', 'Football', 'UEFA Europa League', 'trophy', '00:30'],
].map(([title, sport, league, image, time], id) => ({ title, sport, league, image, time, id, type: 'fixture' }))

export const packages = [
  ['PLAY ULTIMATE', '999 Baht / Month'], ['PLAY PREMIUM PLUS', '299 Baht / Month'],
  ['PLAY INTER', '279 Baht / Month'], ['PLAY ALL', '299 Baht / Month'],
  ['MONOMAX Sports Standard', '399 Baht / Month'], ['MONOMAX Sports Basic', '199 Baht / Month'],
  ['PLAY PREMIUM', '199 Baht / Month'],
].map(([title, price]) => ({ title, price, type: 'package' }))
packages.unshift({ title: 'PLAY Premium', price: 'Free for 3 months', offer: 'Offer for you', type: 'package' })
export const seeAllPackages = { title: 'See All', type: 'package-list' }

export function hotDealsItems(offerClaimed) {
  return [...(offerClaimed ? packages.slice(1) : packages), seeAllPackages]
}

const clubs = ['Dortmund', 'Bayern', 'Real Madrid', 'Manchester City', 'Liverpool', 'Barcelona', 'Inter', 'Arsenal', 'Buriram United', 'Bangkok United']
const nbaTeams = ['Boston', 'Los Angeles', 'Chicago', 'New York', 'Golden State', 'Miami', 'Dallas', 'Denver', 'Milwaukee', 'Phoenix']
function fillFixtureRail(items) {
  if (!items.length || items.length >= 8) return items
  return [...items, ...Array.from({ length: 8 - items.length }, (_, index) => {
    const item = items[index % items.length]
    return { ...item, id: 'sample-' + index, title: item.title + ' · Matchday ' + (index + 2) }
  })]
}

const leagueRails = [
  ['bundesliga', 'Bundesliga', 'Football', 'football', ['Leipzig vs Leverkusen', 'Frankfurt vs Stuttgart']],
  ['nba', 'NBA', 'Basketball', 'basketball', ['Denver vs Phoenix', 'Milwaukee vs Miami']],
  ['thai', 'Thai League 1', 'Football', 'football', ['Port vs BG Pathum', 'Muangthong vs Ratchaburi']],
].flatMap(([id, league, sport, image, matches]) => [
  { id: id + 'Highlight', title: league + ' Highlights', sport, mode: 'highlights',
    items: fillFixtureRail([...fixtures.filter(item => item.league === league), { id, title: matches[0], league, sport, image, type: 'fixture' }]) },
  { id: id + 'Upcoming', title: league + ' Upcoming', sport, mode: 'live',
    items: fillFixtureRail(matches.map((title, index) => ({ id: index, title, league, sport, image, time: ['21:00', '23:00'][index], type: 'fixture' }))) },
])

const rows = ['live', 'sports', 'champions', 'leagues', 'epg', 'highlights', 'reruns',
  ...leagueRails.map(rail => rail.id), 'schedule', 'packages', 'clubs', 'nba', 'related', 'top']

function sportsRows(version) {
  const order = version === 'A' || version === 'C' ? ['sports', 'live', ...rows.slice(2)] : rows
  return order.flatMap(row => row === 'bundesligaHighlight' ? ['bundesligaLive', row] : [row])
}

export function SportsImage({ name, className, ...props }) {
  return art[name] ? <img src={art[name]} alt="" className={className} {...props} /> : null
}

function PackageBackdrop() {
  return <div className="sports-package-backdrop" aria-hidden="true">
    {['pack-shine-a', 'pack-shine-b', 'pack-shine-c', 'pack-shadow-a', 'pack-shadow-b'].map(name =>
      <SportsImage name={name} key={name} className={'sports-decor ' + name} />)}
  </div>
}

export function Pagination({ items, selected, onSelect, navigationFor }) {
  return <div className="sports-pagination" role="group" aria-label="Featured items">
    {items.map((item, index) => <button key={item.title} type="button"
      aria-label={item.title} aria-pressed={index === selected} {...navigationFor(index)}
      onFocus={() => onSelect(index)} onClick={() => onSelect(index)}>
      <span />
    </button>)}
  </div>
}

const previewStartedAt = Date.now()

export function UpcomingCountdown({ startingSoon }) {
  const duration = startingSoon ? 16 * 60 + 12 : 23 * 3600 + 59 * 60 + 59
  const [remaining, setRemaining] = useState(duration)

  useEffect(() => {
    function update() {
      setRemaining(Math.max(0, duration - Math.floor((Date.now() - previewStartedAt) / 1000)))
    }
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [duration])

  const parts = [Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60]
  return <span className="sports-preview-countdown">
    เริ่มใน <span className="sports-preview-time">
      <b>{String(parts[0]).padStart(2, '0')}</b>:<b>{String(parts[1]).padStart(2, '0')}</b>:<b>{String(parts[2]).padStart(2, '0')}</b>
    </span>
  </span>
}

export function FixturePreview({ item }) {
  const live = item.time === 'Live now'
  const startingSoon = item.time === 'Starting soon'
  const kickoff = live || startingSoon ? '22:00' : item.time
  return <>
    <p className="sports-preview-channel">ช่อง 501: Monomax1</p>
    <div className="sports-preview-badges">
      {live ? <span className="sports-preview-live">LIVE</span> : <UpcomingCountdown key={item.id} startingSoon={startingSoon} />}
      <span aria-hidden="true">•</span>
      <SportsImage name="premium" className="sports-preview-premium" />
      <span className="sports-preview-tag">{item.league}</span>
      <span className="sports-preview-tag">4K</span>
      <span className="sports-preview-tag">ทีวี</span>
    </div>
    <p>{item.title} 7 ก.พ. 69 | {kickoff} น.</p>
  </>
}

function ReplayPreview({ item, rerun }) {
  return <>
    <div className="sports-preview-badges sports-replay-badges">
      <SportsImage name="premium" className="sports-preview-premium" />
      <span className="sports-preview-tag">{item.sport}</span>
      <span className="sports-preview-tag">{item.league}</span>
      <span className="sports-preview-tag">{rerun ? '90 min' : '6 min'}</span>
      <span className="sports-preview-tag">{rerun ? 'Rerun' : 'Highlight'}</span>
    </div>
    <p className="sports-replay-description">A closer look at the key plays and standout moments from the match.</p>
  </>
}

export function FixtureCard({ item, mode, navigationProps, onChoose }) {
  return <button className={mode === 'highlights' ? 'sports-fixture sports-fixture-portrait' : 'sports-fixture'}
    type="button" aria-label={mode === 'highlights' ? 'Highlight · ' + item.title : undefined} {...navigationProps} onClick={() => onChoose(item)}>
    <span className="sports-fixture-media">
      <SportsImage name="placeholder" className="sports-checker" />
      <SportsImage name="premium" className="sports-premium" />
      <SportsImage name="placeholder" className="sports-channel-placeholder" />
      {mode === 'live' && (item.time === 'Live now'
        ? <SportsImage name="live" className="sports-live-icon" />
        : item.time === 'Starting soon'
          ? <span className="sports-time">Starting in <b>00</b> : <b>16</b> : <b>12</b></span>
          : <span className="sports-time">Today · {item.time}</span>)}
    </span>
    {mode !== 'highlights' && <>
      <span className="sports-fixture-title">{mode === 'reruns' ? 'Rerun' : item.title}</span>
      <span className="sports-fixture-meta">{mode === 'live' ? item.league : item.title}{mode === 'live' && item.time === 'Starting soon' && <span>Coming Soon</span>}</span>
    </>}
  </button>
}

export function LogoCard({ item, navigationProps, onChoose, live }) {
  return <button className={item.type === 'league' ? "sports-logo-card sports-league-card" : "sports-logo-card"} type="button"
    aria-label={live ? item.title + ' · LIVE' : item.title}
    {...navigationProps}
    onMouseDown={event => {
      // Focus scrolls the rail, so keep the target in place until the click completes.
      if (event.button === 0) event.preventDefault()
    }}
    onClick={event => {
      event.currentTarget.focus({ preventScroll: true })
      onChoose(item)
    }}>
    <SportsImage name={item.image ?? 'placeholder'} />
    {live && <small className="sports-league-live">LIVE</small>}
  </button>
}

export function ProjectedRail({ title, children, className = '' }) {
  return <section className={'sports-rail ' + className} aria-label={title}>
    {title && <h2>{title}</h2>}<div className="sports-track">{children}</div>
  </section>
}

export function ChampionsRail({ items, focused, navigationFor, onChoose, className = '' }) {
  return <section className={'sports-feature sports-champions ' + className} data-focused={focused} aria-label="UEFA Champions League"
    onClick={event => {
      if (!focused) event.currentTarget.querySelector('button')?.focus({ preventScroll: true })
    }}>
    <div className="sports-champions-banner" aria-hidden="true"><SportsImage name="trophy" /></div>
    <ProjectedRail title="UEFA Champions League · LIVE & Upcoming">
      {items.map((item, index) => <FixtureCard key={item.id} item={item} mode="live"
        navigationProps={navigationFor(index)} onChoose={onChoose} />)}
    </ProjectedRail>
  </section>
}

export function TvGuideRail({ navigationFor, onChoose, className = '' }) {
  return <ProjectedRail title="TV Guide" className={'sports-epg ' + className}>
    <button className="sports-epg-all" type="button" {...navigationFor(0)} onClick={() => onChoose(tvGuide)}>
      <strong>TV Guide</strong><span>View all</span>
    </button>
    {tvGuidePrograms.map((program, index) => <button className="sports-epg-card" type="button"
      key={program.id} {...navigationFor(index + 1)} onClick={() => onChoose(program)}>
      <span className="sports-epg-now">
        <strong className="sports-epg-channel">{program.channel}</strong>
        <strong className="sports-epg-title">{program.title}</strong>
        <span>Started at {program.started}</span>
        <span className="sports-epg-progress" aria-hidden="true" />
      </span>
      <span className="sports-epg-next">
        <strong className="sports-epg-title">{program.next.title}</strong>
        <span>Starts at {program.next.time}</span>
      </span>
    </button>)}
  </ProjectedRail>
}

export function HotDealsRail({ items, focused, navigationFor, onChoose, className = '', showBackdrop = true }) {
  return <section className={'sports-feature sports-packages ' + className} data-focused={focused} aria-label="Hot Deals">
    {showBackdrop && !focused && <PackageBackdrop />}
    <ProjectedRail title="Hot Deals">{items.map((item, index) => <button type="button" key={item.offer ?? item.title} className="sports-package"
      {...navigationFor(index)} onClick={() => onChoose(item)}>
      <span className="sports-package-art"><SportsImage name="placeholder" />{item.type === 'package-list' ? <span className="sports-package-see-all">See All →</span> : item.offer ? <span className="sports-package-offer">{item.offer}</span> :
        <SportsImage className="sports-package-mark" name="image-mark" />}</span>
      {item.type !== 'package-list' && <><span>{item.price}</span><small>{item.title}</small></>}
    </button>)}</ProjectedRail>
  </section>
}

export function SportsCampaignPrices() {
  return <div className="sports-campaign-prices">
        <p>AIS PLAY <span>×</span> MONOMAX</p>
        <div><span><strong>199</strong> บาท/เดือน</span><span><strong>1,999</strong> บาท/ปี</span></div>
      </div>
}

export function PackageOfferFlow({ active, screen, onClose, directOtp = false, paid = false, mobile = false }) {
  const firstStep = directOtp ? 'otp' : 'confirm'
  const [offerStep, setOfferStep] = useState(firstStep)
  const packageTitle = paid ? 'UCL Pass' : packages[0].title
  const [offerToast, setOfferToast] = useState('')
  const closeButton = useRef(null)
  const loadingStatus = useRef(null)
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    if (!active) return
    if (offerStep !== 'loading') {
      closeButton.current?.focus({ preventScroll: true })
      return
    }
    loadingStatus.current?.focus({ preventScroll: true })
    const timer = window.setTimeout(() => {
      setOfferToast(paid ? 'Enjoy watching with ' + packageTitle + '.' : 'Enjoy ' + packageTitle + ' free for 3 months.')
      setOfferStep(firstStep)
      close.current(true)
    }, 1800)
    return () => window.clearTimeout(timer)
  }, [active, firstStep, offerStep, packageTitle, paid])

  useEffect(() => {
    if (!offerToast) return
    const timer = window.setTimeout(() => setOfferToast(''), 4000)
    return () => window.clearTimeout(timer)
  }, [offerToast])

  if (!active) return <>{screen}
    {offerToast && <div className="sports-offer-toast" role="status">
      <strong><span aria-hidden="true">✓✓</span> Package activated successfully</strong>
      <span>{offerToast}</span>
    </div>}
  </>
  if (offerStep === 'otp') return <OtpEntry
    primaryRef={closeButton} backdropPanel={screen}
    mobileOffer={mobile ? { price: paid ? 'THB 199/month' : 'Free for 3 months', detail: paid ? 'Renews monthly until you cancel.' : 'Then THB 99/month until you cancel.' } : undefined}
    offer={{ title: packageTitle, phone: '092-XXX-6953' }}
    description={<>{paid ? '199.-/month until you cancel.' : 'Free for 3 months, then 99.-/month unless you cancel.'}<br /><br />
      Mobile number: <strong>092-XXX-6953</strong></>}
    onBack={() => directOtp ? onClose() : setOfferStep('confirm')} onNext={() => setOfferStep('loading')} />
  if (offerStep === 'loading') return <CheckoutModal kind="confirm" title={packageTitle}
    className="sports-details-modal sports-offer-loading" backdrop={screen} onKeyDown={event => {
      event.preventDefault()
      event.stopPropagation()
    }}>
    <span className="sports-offer-spinner" aria-hidden="true" />
    <p ref={loadingStatus} tabIndex={-1} role="status">Your package activation is in progress…</p>
    <p>Please do not click on any keys on your remote.</p>
  </CheckoutModal>
  return <CheckoutModal kind="confirm" title={packages[0].title + " free 3 months"}
    className="sports-details-modal sports-offer-modal" backdrop={screen}
    onKeyDown={event => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      onClose()
    }}>
    <div className="sports-offer-summary">
      <div className="sports-offer-art"><SportsImage name="placeholder" /><SportsImage name="image-mark" /></div>
      <ul>
        <li>For AIS Postpaid customers</li>
        <li>1 claim per account</li>
        <li>Free for 3 months, then 99.-/month unless you cancel</li>
        <li>Valid until 31 Jan 2027</li>
      </ul>
    </div>
    <div className="sports-offer-account"><span>Number</span><strong>092-XXX-6953</strong></div>
    <p className="sports-offer-hint">Press the Menu button on your remote to access Terms and Conditions</p>
    <div className="checkout-actions">
      <button className="checkout-cancel" type="button" data-remote="offer-cancel" data-right="offer-otp" onClick={onClose}>Cancel</button>
      <button className="checkout-primary" type="button" ref={closeButton} data-remote="offer-otp" data-left="offer-cancel"
        onClick={() => setOfferStep('otp')}><span>Redeem</span></button>
    </div>
  </CheckoutModal>
}

export default function SportsMain({ primaryRef, onBack, returnPosition, onOpenLeague, onOpenTeam, onOpenHome, onOpenMatch, offerClaimed, onClaimOffer, onOpenDealsList, showMatchSchedule, showLeagueLive, onOpenMatchSchedule, sportsVersion }) {
  const [heroIndex, setHeroIndex] = useState(0)
  const [adAfter] = useState(() => returnPosition?.adAfter ?? 1 + Math.floor(Math.random() * 3))
  const [adSeen, setAdSeen] = useState(returnPosition?.adSeen ?? false)
  const [sport, setSport] = useState(returnPosition?.sport ?? 'All')
  const entryId = sportsVersion === 'B' ? 'live-0' : sportsVersion === 'C' ? 'sports-0' : 'hero'
  const [focusedId, setFocusedId] = useState(entryId)
  const [dialog, setDialog] = useState(null)
  const [watching, setWatching] = useState(false)
  const view = useRef(null)
  useFadeOnScroll(view, '.sports-rows > *')
  const page = useRef(null)
  const closeButton = useRef(null)
  const opener = useRef(null)
  const category = sport === 'Boxing' ? 'Thai Boxing' : sport
  const shownFixtures = sport === 'All' ? fixtures : fixtures.filter(item => item.sport === category)
  const categoriesFirst = sportsVersion === 'A' || sportsVersion === 'C'
  const liveFixtures = categoriesFirst ? shownFixtures : fixtures
  const replays = fillFixtureRail(shownFixtures)
  const shownLeagues = sport === 'All' ? leagues : leagues.filter(item => item.sport === category)
  const featured = sport === 'All' || sport === 'Football' ? leagueFixtures(getSportsLeague('champions')) : []
  const guidePrograms = featured.length ? tvGuidePrograms : []
  const teamRows = [
    ['clubs', 'Football Club', clubs, 'Football'],
    ['nba', 'NBA Team', nbaTeams, 'Basketball'],
  ].filter(([, , , teamSport]) => sport === 'All' || sport === teamSport)
  const shownLeagueRails = leagueRails.filter(rail => sport === 'All' || rail.sport === category)
    .flatMap(rail => rail.id === 'bundesligaHighlight' ? [{
      id: 'bundesligaLive', title: 'Bundesliga LIVE & Upcoming', mode: 'live',
      items: leagueFixtures(getSportsLeague('bundesliga')),
    }, rail] : [rail])
  const related = (shownFixtures.length ? shownFixtures : fixtures).slice(0, 8)
  const deals = hotDealsItems(offerClaimed)
  const itemCounts = {
    ...Object.fromEntries(shownLeagueRails.map(rail => [rail.id, rail.items.length])),
    live: liveFixtures.length, sports: sportNames.length, leagues: shownLeagues.length,
    highlights: replays.length, reruns: replays.length, champions: featured.length, epg: featured.length ? guidePrograms.length + 1 : 0,
    schedule: showMatchSchedule ? schedules.length : 0, packages: deals.length, related: related.length, top: 1,
    ...Object.fromEntries(teamRows.map(([id, , names]) => [id, names.length])),
  }
  const visibleRows = sportsRows(sportsVersion).filter(row => itemCounts[row])
  const [row, position] = focusedId.split('-')
  const tile = Number(position)
  const guideProgram = guidePrograms[tile - 1]
  const promotion = promotions[heroIndex]
  const adFocused = row === 'ad'
  const marketing = row === 'hero' || adFocused
  const premierLeagueAd = marketing && heroIndex === 0
  const championsFocused = row === 'champions'
  const packagesFocused = row === 'packages'
  const teamFocused = row === 'clubs' || row === 'nba'
  const leagueRail = shownLeagueRails.find(rail => rail.id === row)
  const fixtureFocused = row === 'live' || championsFocused || leagueRail?.mode === 'live'
  const replayFocused = row === 'highlights' || row === 'reruns' || leagueRail?.mode === 'highlights'
  const sectionBackground = row === 'epg' ? 'champions' : championsFocused || packagesFocused ? row : null
  const preview = marketing ? promotion : leagueRail?.items[tile] ?? ({
    live: liveFixtures[tile],
    sports: {
      title: tile === 0 ? 'All Sport' : sportNames[tile],
      context: 'Browse matches and tournaments',
      image: sport === 'All' ? undefined : shownFixtures[0]?.image,
    },
    leagues: shownLeagues[tile],
    highlights: replays[tile],
    reruns: replays[tile],
    champions: featured[tile],
    epg: guideProgram ? { title: guideProgram.title, detail: guideProgram.channel } :
      { ...tvGuide, context: 'Now and next on UEFA channels' },
    schedule: { title: schedules[tile], image: 'placeholder' },
    packages: deals[tile],
    related: related[tile],
    top: { title: 'Back to Top' },
    clubs: { title: clubs[tile], context: 'Football Club' },
    nba: { title: nbaTeams[tile], context: 'NBA Team' },
  })[row] ?? fixtures[0]
  useEffect(() => {
    if (dialog) closeButton.current?.focus({ preventScroll: true })
  }, [dialog, watching])

  function focusItem(id) {
    page.current?.querySelector('[data-remote="' + id + '"]')?.focus({ preventScroll: true })
  }

  function scrollToItem(event) {
    const item = event.target.closest('button[data-remote]')
    if (!item || item.dataset.remote.startsWith('nav-')) return
    setFocusedId(item.dataset.remote)
    if (item.dataset.remote === 'ad') setAdSeen(true)
    if (!view.current.contains(item)) {
      if (item.dataset.remote !== 'ad') slideTo(view.current, 'top', 0)
      return
    }
    const track = item.closest('.sports-track')
    if (track) {
      const { left, right } = item.getBoundingClientRect()
      const bounds = track.getBoundingClientRect()
      const scale = view.current.getBoundingClientRect().width / view.current.offsetWidth
      if (left < bounds.left + 6) slideBy(track, 'left', -(bounds.left + 6 - left) / scale)
      if (right > bounds.right - 12) slideBy(track, 'left', (right - bounds.right + 12) / scale)
    }
    const section = item.closest('.sports-rows > *')
    if (section) {
      const enteringUcl = section.classList.contains('sports-champions')
      if (enteringUcl && championsFocused) return
      const align = () => {
        if (document.activeElement !== item || !view.current) return
        const bounds = view.current.getBoundingClientRect()
        const scale = bounds.height / view.current.offsetHeight
        slideBy(view.current, 'top', (section.getBoundingClientRect().top - bounds.top) / scale - 14)
      }
      // Leaving UCL collapses its banner, so measure the next rail after that layout change.
      if (championsFocused) requestAnimationFrame(align)
      else align()
    }
  }

  function rowNavigation(row, index) {
    const position = visibleRows.indexOf(row)
    const up = visibleRows[position - 1]
    const down = visibleRows[position + 1]
    const categoryIndex = sportNames.indexOf(sport)
    const insertAd = sportsVersion === 'B' && row === 'live' && !adSeen
    return {
      ref: row + '-' + index === entryId ? primaryRef : undefined,
      'data-remote': row + '-' + index,
      'data-left': index > 0 ? row + '-' + (index - 1) : 'nav-3',
      'data-right': insertAd && index === adAfter ? 'ad' : index + 1 < itemCounts[row] ? row + '-' + (index + 1) : undefined,
      'data-up': up ? up + '-' + (up === 'sports' ? categoryIndex : Math.min(index, itemCounts[up] - 1)) : sportsVersion === 'B' ? undefined : 'hero',
      'data-down': down ? down + '-' + (down === 'sports' ? categoryIndex : 0) : undefined,
    }
  }

  function showDetails(item) {
    opener.current = adFocused ? 'live-' + (adAfter + 1) : document.activeElement?.dataset.remote
    setWatching(false)
    setDialog(item)
  }

  function closeDetails() {
    setDialog(null)
    window.requestAnimationFrame(() => focusItem(opener.current ?? entryId))
  }

  function chooseNavigation(index) {
    if (index === 1) onOpenHome()
    else if (index === 4) onBack()
    else if (index === 2) focusItem(featured.length ? 'epg-0' : liveFixtures.length ? 'live-0' : entryId)
    else if (index === 3) focusItem(entryId)
    else if (index === 5) focusItem(shownFixtures.length ? 'highlights-0' : liveFixtures.length ? 'live-0' : entryId)
    else showDetails({ title: navigation[index], type: index === 0 ? 'search' : 'settings' })
  }

  function fixtureRail(row, items, title, mode) {
    return <ProjectedRail title={title}>{items.map((item, index) =>
      <FixtureCard key={item.id} item={item} mode={mode} navigationProps={rowNavigation(row, index)} onChoose={mode === 'live' ? item => onOpenMatch(row === 'live' && item === fixtures[1] ? { ...item, sponsoredPreview: true } : item) : item => {
        if (mode === 'highlights' || mode === 'reruns') onOpenMatch({ ...item, format: mode })
        else showDetails(item)
      }} />)}</ProjectedRail>
  }

  const heroNext = categoriesFirst ? 'sports-' + sportNames.indexOf(sport) : 'live-0'
  const liveRail = liveFixtures.length > 0 && fixtureRail('live', liveFixtures, 'LIVE & Upcoming', 'live')
  const screen = <article ref={page} className="sports-main" aria-label="Sports Main" data-ad-after={adAfter} data-ad-seen={adSeen} onFocus={scrollToItem}>
    <div className={'sports-hero' + (marketing ? ' sports-hero-marketing' : '') + (sectionBackground === 'champions' ? ' sports-hero-uefa' : '') + (packagesFocused ? ' sports-hero-packages' : '') + (teamFocused ? ' sports-hero-team' : '')} aria-hidden="true">
      <div key={sectionBackground ?? (marketing ? promotion.image : focusedId)}
        className={'sports-focus-background sports-layout-' + ((tile || 0) % 3)}>
        {packagesFocused ? <PackageBackdrop /> : <SportsImage name={sectionBackground === 'champions' ? 'trophy' : preview.image}
          className={premierLeagueAd ? 'sports-campaign-art' : undefined} />}
      </div>
      {!sectionBackground && !preview.image && <SportsImage name="hero-mark" className="sports-hero-mark" />}
    </div>
    <nav className="sports-sidebar" aria-label="TV navigation">
      {navigation.map((name, index) => <button key={name} type="button" aria-label={name} aria-current={index === 3 ? 'page' : undefined}
        data-remote={'nav-' + index} data-up={index > 0 ? 'nav-' + (index - 1) : undefined}
        data-down={index + 1 < navigation.length ? 'nav-' + (index + 1) : undefined}
        data-right={focusedId} onClick={() => chooseNavigation(index)}>
        <SportsImage name={name.toLowerCase().replace(' ', '-')} />
      </button>)}
    </nav>
    <section className="sports-banner" data-marketing={marketing} aria-label={marketing ? 'Sports promotions' : 'Focused sports content'}>
      {premierLeagueAd && <SportsCampaignPrices />}
      <div className={'sports-focus-summary' + (fixtureFocused || replayFocused ? ' sports-fixture-preview' : '')}>
        {fixtureFocused && preview.league === 'UEFA Champions League' && <span className="sports-uefa-label">{preview.league}</span>}
        {adFocused && <span>Sponsored</span>}
        <h2>{preview.title}</h2>
        {fixtureFocused && <FixturePreview item={preview} />}
        {replayFocused && <ReplayPreview item={preview} rerun={row === 'reruns'} />}
        {!fixtureFocused && !replayFocused &&
          <p>{[preview.detail || preview.league || preview.context || preview.price || preview.sport, preview.time].filter(Boolean).join(' · ')}</p>}
      </div>
      {sportsVersion === 'B' && <div className="sports-promo-controls" aria-hidden={!adFocused}>
        <div className="sports-promo-actions">
          <button type="button" className="sports-promo-subscribe" tabIndex={adFocused ? 0 : -1}
            data-remote="ad" data-left={'live-' + adAfter} data-right={'live-' + (adAfter + 1)}
            data-down={'sports-' + sportNames.indexOf(sport)}
            onClick={() => showDetails({ title: promotion.title, type: 'promotion', price: promotion.offer })}>
            Subscribe
          </button>
        </div>
      </div>}
      {sportsVersion !== 'B' && <div className="sports-promo-controls" aria-hidden={!marketing}>
        <div className="sports-promo-actions">
          <button type="button" className="sports-promo-subscribe" ref={entryId === 'hero' ? primaryRef : undefined}
            tabIndex={marketing ? 0 : -1} data-remote="hero" data-left="nav-3" data-right="hero-explore" data-down={heroNext}
            onClick={() => showDetails({ title: promotion.title, type: 'promotion', price: promotion.offer })}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 8h18v13H3zM6 4h12m-7 8 5 3-5 3z" /></svg>
            Subscribe
          </button>
          <button type="button" className="sports-promo-explore" tabIndex={marketing ? 0 : -1}
            data-remote="hero-explore" data-left="hero" data-right={'hero-slide-' + heroIndex} data-down={heroNext}
            onClick={() => focusItem(heroNext)}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></svg>
            Explore
          </button>
        </div>
        <Pagination items={promotions} selected={heroIndex} onSelect={setHeroIndex} navigationFor={index => ({
          tabIndex: marketing ? 0 : -1,
          'data-remote': 'hero-slide-' + index,
          'data-left': index > 0 ? 'hero-slide-' + (index - 1) : 'hero-explore',
          'data-right': index + 1 < promotions.length ? 'hero-slide-' + (index + 1) : undefined,
          'data-up': 'hero-explore',
          'data-down': heroNext,
        })} />
      </div>}
    </section>
    <div className="sports-scroll" ref={view}>
      <div className="sports-rows">
        {!categoriesFirst && liveRail}
        <ProjectedRail className="sports-chip-row">{sportNames.map((name, index) => <button type="button" className="sports-category" key={name}
          {...rowNavigation('sports', index)} data-sport={name} aria-pressed={sport === name} onFocus={() => setSport(name)} onClick={event => event.currentTarget.focus()}>
          {index > 0 && <SportsImage name="category" />}{name === 'All' ? 'All Sport' : name}
        </button>)}</ProjectedRail>
        {categoriesFirst && liveRail}
        {featured.length > 0 && <ChampionsRail items={featured} focused={championsFocused}
          navigationFor={index => rowNavigation('champions', index)} onChoose={onOpenMatch} />}
        {shownLeagues.length > 0 && <ProjectedRail title="League & Tournament">{shownLeagues.map((item, index) =>
          <LogoCard key={item.id} item={item} navigationProps={rowNavigation('leagues', index)}
            live={showLeagueLive && liveLeagueIds.includes(item.id)}
            onChoose={league => onOpenLeague(league.id)} />)}</ProjectedRail>}
        {guidePrograms.length > 0 && <TvGuideRail navigationFor={index => rowNavigation('epg', index)} onChoose={showDetails} />}
        {shownFixtures.length > 0 && fixtureRail('highlights', replays, 'Highlight', 'highlights')}
        {shownFixtures.length > 0 && fixtureRail('reruns', replays, 'Rerun', 'reruns')}
        {shownLeagueRails.map(rail => <React.Fragment key={rail.id}>
          {fixtureRail(rail.id, rail.items, rail.title, rail.mode)}
        </React.Fragment>)}
        {showMatchSchedule && <ProjectedRail title="Match Schedule">
          {schedules.map((title, index) => <button key={title} type="button" className="sports-schedule-card"
            {...rowNavigation('schedule', index)} onClick={event => onOpenMatchSchedule(event.currentTarget)}>
            <SportsImage name="placeholder" className="sports-schedule-art" />
            <SportsImage name="image-mark" className="sports-schedule-mark" />
            <span>{title}</span>
          </button>)}
        </ProjectedRail>}
        <HotDealsRail items={deals} focused={packagesFocused} navigationFor={index => rowNavigation('packages', index)}
          onChoose={item => item.type === 'package-list' ? onOpenDealsList() : showDetails(item)} />
        {teamRows.map(([row, title, names]) =>
          <ProjectedRail key={row} title={title}>{names.map((name, index) =>
            <LogoCard key={name} item={{ title: name }} navigationProps={rowNavigation(row, index)}
              onChoose={item => onOpenTeam(item.title, row === 'nba' ? 'nba' : 'champions')} />)}</ProjectedRail>)}
        <ProjectedRail title="Related Content">
          {related.map((item, index) => <button className="sports-related-card" key={item.id}
            type="button" aria-label={item.title} {...rowNavigation('related', index)} onClick={() => onOpenMatch({ ...item, format: 'highlights' })}>
            <SportsImage name="placeholder" />
          </button>)}
        </ProjectedRail>
        <div>
          <button className="sports-back-to-top" type="button" {...rowNavigation('top', 0)} onClick={() => {
            slideTo(view.current, 'top', 0)
            focusItem(entryId)
          }}>Back to Top</button>
        </div>
      </div>
    </div>
  </article>

  if (!dialog || dialog.offer) return <PackageOfferFlow active={Boolean(dialog?.offer)} screen={screen} onClose={claimed => {
    if (claimed === true) onClaimOffer()
    closeDetails()
  }} />
  return <CheckoutModal kind="confirm" title={watching ? 'Playback preview' : dialog.title} className="sports-details-modal" backdrop={screen}
    onKeyDown={event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        closeDetails()
      }
    }}>
    {dialog.image && <SportsImage name={dialog.image} className="sports-detail-art" />}
    {dialog.type === 'guide' ? <ul className="sports-epg-list">{guidePrograms.map(program =>
      <li key={program.id}><strong>{program.channel}</strong> · {program.title}<br />
        {program.next.time} · {program.next.title}</li>)}</ul> :
    <p className="checkout-instructions">{watching ? dialog.title :
      dialog.type === 'settings' ? 'The preview follows the focused card.' :
      dialog.type === 'search' ? 'Browse the sport categories to find matches and leagues.' :
      dialog.type === 'promotion' ? [dialog.price, 'Sample offer for this prototype.'].filter(Boolean).join(' · ') :
      dialog.type === 'package' ? dialog.price : [dialog.league, dialog.time].filter(Boolean).join(' · ') || 'Explore more in the Sports hub.'}</p>}
    <div className="checkout-actions">
      <button className="checkout-cancel" type="button" ref={closeButton} onClick={closeDetails}>Back</button>
      {dialog.type === 'fixture' && !watching && <button className="checkout-primary" type="button" onClick={() => setWatching(true)}>Preview match</button>}
    </div>
  </CheckoutModal>
}

const championsMatches = [
  ['Bayern München vs Arsenal', 'Live now'],
  ['Real Madrid vs RB Leipzig', 'Live now'],
  ['Barcelona vs Inter', 'Starting soon', 'Bayern München vs Arsenal'],
  ['Liverpool vs Paris Saint-Germain', '21:00'],
  ['Dortmund vs Atlético Madrid', '21:30'],
  ['Benfica vs Monaco', '22:00'],
  ['Juventus vs PSV', '22:30'],
  ['Sporting CP vs Club Brugge', '23:00'],
]

export const tvGuidePrograms = championsMatches.slice(0, 4).map((_, index) => ({
  id: index,
  type: 'fixture',
  league: 'UEFA Champions League',
  title: [championsMatches[0][0], championsMatches[1][0], 'UEFA Highlights', 'UEFA Matchday Preview'][index],
  time: 'Live now',
  channel: 'Channel ' + (501 + index),
  started: ['18:30', '19:00', '19:30', '20:00'][index],
  next: { title: championsMatches[index + 4][0], time: championsMatches[index + 4][1] },
}))
export const tvGuide = { title: 'TV Guide', type: 'guide' }

const bundesligaUpcoming = [
  'Leipzig vs Leverkusen', 'Frankfurt vs Stuttgart', 'Freiburg vs Mainz',
  'Wolfsburg vs Augsburg', 'Werder Bremen vs Union Berlin',
  'Borussia Mönchengladbach vs Hoffenheim', 'St. Pauli vs Hamburg',
]

export function leagueFixtures(league) {
  const samples = league.id === 'champions' ? championsMatches :
    fixtures.filter(item => item.league === league.title).map(item => [item.title, item.time])
  const upcoming = league.id === 'bundesliga' ? bundesligaUpcoming :
    (leagueRails.find(rail => rail.title === league.title + ' Upcoming')?.items ?? [])
      .filter(item => typeof item.id === 'number').map(item => item.title)
  const content = [...samples, ...upcoming.map((title, index) => [title, index === 0 ? 'Starting soon' : '21:00'])]
  while (content.length < 8) {
    const time = ['20:00', '21:00', '22:00', '23:00'][content.length % 4]
    content.push([league.title + ' · Event ' + (content.length + 1), time])
  }
  return content.map(([title, time, watchNow], id) => ({ title, time, watchNow, id, league: league.title, type: 'fixture' }))
}

const teamSlug = name => name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')

export function getSportsTeam(id) {
  const names = [...clubs, ...nbaTeams, ...leagues.flatMap(league =>
    leagueFixtures(league).filter(match => match.title.includes(' vs ')).flatMap(match => match.title.split(' vs ')))]
  const title = names.find(name => teamSlug(name) === id || name === id) ?? 'Real Madrid'
  return { title, id: teamSlug(title) }
}

function teamFixtures(team, league) {
  const existing = leagueFixtures(league).filter(match => match.title.split(' vs ').includes(team))
  const opponents = league.sport === 'Basketball' ? nbaTeams : clubs
  const mock = opponents.filter(name => name !== team && !existing.some(match => match.title.split(' vs ').includes(name)))
    .slice(0, 5 - existing.length).map((opponent, index) => ({
      title: team + ' vs ' + opponent,
      league: league.title,
      time: ['Live now', 'Starting soon', '21:00', '21:30', '23:00'][index],
    }))
  const schedule = [...existing, ...mock]
  const firstLive = schedule.findIndex(item => item.time === 'Live now')
  if (firstLive < 0) return schedule
  return [schedule[firstLive], ...schedule.filter((_, index) => index !== firstLive)
    .map(item => item.time === 'Live now' ? { ...item, time: '22:00' } : item)]
}

export function LeagueDetail(props) {
  return <SportsDetail {...props} />
}

export function TeamDetail(props) {
  return <SportsDetail {...props} teamPage />
}

function detailSections(league, matches, teamPage) {
  const replays = fillFixtureRail(matches)
  const fixtureTeams = [...new Set(matches.flatMap(item => item.title.includes(' vs ') ? item.title.split(' vs ') : []))]
  const teamNames = league.sport === 'Basketball' ? nbaTeams : fixtureTeams
  const otherLeagues = leagues.filter(item => item !== league)
  const featuredTeams = league.id === 'champions'
    ? ['Bayern München', 'Real Madrid', 'Barcelona'] : fixtureTeams.slice(0, 2)
  const clubReplays = teamPage ? [] : featuredTeams.flatMap((name, index) => {
    const id = 'club' + index
    const items = fillFixtureRail(matches.filter(item => item.title.split(' vs ').includes(name)))
    return [
      { id: id + 'Highlights', title: name + ' Highlights', items, mode: 'highlights' },
      { id: id + 'Reruns', title: name + ' Reruns', items, mode: 'reruns' },
    ]
  })
  return [
    { id: 'matches', title: 'LIVE & Upcoming', items: matches, mode: 'live' },
    { id: 'highlights', title: 'Highlight', items: replays, mode: 'highlights' },
    { id: 'reruns', title: 'Rerun', items: replays, mode: 'reruns' },
    ...(teamPage ? [] : [{ id: 'teams', title: 'Team', items: teamNames.map(title => ({ title })) }]),
    ...clubReplays,
    ...(teamPage ? [] : [{ id: 'moments', title: 'Moments of the Week', items: replays, mode: 'moments' }]),
    { id: 'related', title: 'Related Content', items: replays },
    ...(teamPage ? [] : [{ id: 'leagues', title: 'League & Tournament', items: otherLeagues }]),
  ].filter(section => section.items.length)
}

export function mobileDetailRails(league, team) {
  const kinds = { live: 'live', highlights: 'highlight', reruns: 'landscape', moments: 'landscape' }
  const matches = team ? teamFixtures(team, league) : leagueFixtures(league)
  return detailSections(league, matches, Boolean(team)).map(row => ({
    ...row,
    kind: kinds[row.mode] ?? (row.id === 'teams' ? 'team' : row.id === 'leagues' ? 'leagues' : 'poster'),
  }))
}

const sportsRailTitles = {
    live: 'LIVE & Upcoming', sports: 'Sport Categories', leagues: 'League & Tournament',
    bundesligaLive: 'Bundesliga LIVE & Upcoming',
    highlights: 'Highlight', reruns: 'Rerun', champions: 'UEFA Champions League · LIVE & Upcoming',
    epg: 'TV Guide', schedule: 'Match Schedule', packages: 'Hot Deals', clubs: 'Football Club', nba: 'NBA Team', related: 'Related Content',
    ...Object.fromEntries(leagueRails.map(({ id, title }) => [id, title])),
  }

export function mobileSportsRails(sport, showMatchSchedule, duo) {
  const category = sport === 'Boxing' ? 'Thai Boxing' : sport
  const all = sport === 'All'
  const shown = all ? fixtures : fixtures.filter(item => item.sport === category)
  const ucl = all || sport === 'Football'
  const replays = fillFixtureRail(shown)
  const content = {
    live: ['live', shown],
    sports: ['sports', sportNames],
    leagues: ['leagues', all ? leagues : leagues.filter(item => item.sport === category)],
    highlights: ['highlight', replays],
    reruns: ['landscape', replays],
    champions: ['ucl', ucl ? leagueFixtures(getSportsLeague('champions')) : []],
    epg: ['guide', ucl ? tvGuidePrograms : []],
    schedule: ['landscape', showMatchSchedule ? schedules : []],
    bundesligaLive: ['live', ucl ? leagueFixtures(getSportsLeague('bundesliga')) : []],
    packages: ['deals', [...packages, seeAllPackages]],
    clubs: ['team', all || sport === 'Football' ? clubs : []],
    nba: ['team', all || sport === 'Basketball' ? nbaTeams : []],
    related: ['poster', (shown.length ? shown : fixtures).slice(0, 8)],
    ...Object.fromEntries(leagueRails.filter(rail => all || rail.sport === category)
      .map(rail => [rail.id, [rail.mode === 'live' ? 'match' : 'highlight', rail.items]])),
  }
  const order = duo ? ['live', 'sports', 'leagues', 'champions', 'highlights', 'reruns', 'schedule', 'packages'] : sportsRows('A')
  return order.filter(id => content[id]?.[1].length).map(id => ({
    id, title: duo && id === 'sports' ? 'Browse by Sport' : sportsRailTitles[id], kind: content[id][0], items: content[id][1],
    mode: id === 'highlights' || id === 'reruns' ? id : leagueRails.find(rail => rail.id === id)?.mode,
  }))
}

function moveRail(order, from, to) {
  const reordered = [...order]
  const [card] = reordered.splice(from, 1)
  reordered.splice(to, 0, card)
  return reordered
}

export function SportsRailComparison({ league: leagueId, team: teamId, homeRailTitles, showMatchSchedule, mobile, sportsVersion, duo }) {
  const [orders, setOrders] = useState({})
  const [dropTarget, setDropTarget] = useState(null)
  const dragged = useRef(null)
  const league = getSportsLeague(leagueId)
  const team = getSportsTeam(teamId).title
  const columns = [
    ['Home', 'TV Home', homeRailTitles],
    ['Sports Main', 'All Sport', mobile ? mobileSportsRails('All', showMatchSchedule, duo).map(row => row.title) : sportsRows(sportsVersion).filter(id => sportsRailTitles[id] && (id !== 'schedule' || showMatchSchedule)).map(id => sportsRailTitles[id])],
    ['League Detail', league.title, detailSections(league, leagueFixtures(league), false).map(section => section.title)],
    ['Team Detail', team, detailSections(league, teamFixtures(team, league), true).map(section => section.title)],
  ]
  return <section className="sports-ia" id="sports-ia" aria-label="Sports rail comparison">
    {columns.map(([screen, context, defaults]) => {
      const column = screen + ':' + context + (screen === 'Home' ? ':' + defaults.length :
        screen === 'Sports Main' ? ':' + defaults.length : '')
      const defaultOrder = defaults.map((_, index) => index)
      const order = orders[column] ?? defaultOrder
      const reorder = (from, to) => setOrders(current => ({
        ...current, [column]: moveRail(current[column] ?? defaultOrder, from, to),
      }))
      return <div key={column}>
        <div className="sports-ia-column-heading">
          <h3>{screen}</h3>
          <button type="button" className="outline" aria-label={'Reset order for ' + screen}
            disabled={!orders[column]} onClick={() => setOrders(current => {
              const next = { ...current }
              delete next[column]
              return next
            })}>Reset order</button>
        </div>
        <p>{context}</p>
        <ol>{order.map((card, index) => {
          const title = defaults[card]
          const kind = /upcoming/i.test(title) ? 'live' :
            /highlight|moments/i.test(title) ? 'highlight' :
            /rerun/i.test(title) ? 'rerun' :
            /team|club|league/i.test(title) ? 'group' : 'other'
          return <li key={card} draggable
            data-drop-target={dropTarget?.column === column && dropTarget.index === index}
            onDragStart={event => {
              dragged.current = { column, index }
              event.dataTransfer.effectAllowed = 'move'
              event.dataTransfer.setData('text/plain', title)
            }}
            onDragOver={event => {
              if (dragged.current?.column !== column) return
              event.preventDefault()
              event.dataTransfer.dropEffect = 'move'
              setDropTarget(current => current?.column === column && current.index === index ? current : { column, index })
            }}
            onDragLeave={() => setDropTarget(current => current?.column === column && current.index === index ? null : current)}
            onDrop={event => {
              if (dragged.current?.column !== column) return
              event.preventDefault()
              reorder(dragged.current.index, index)
              dragged.current = null
              setDropTarget(null)
            }}
            onDragEnd={() => { dragged.current = null; setDropTarget(null) }}>
            <span className="sports-ia-dot" data-kind={kind} aria-hidden="true" />
            <span>{title}</span>
            <div className="sports-ia-move">
              <button type="button" aria-label={'Move ' + title + ' up'} disabled={index === 0} onClick={() => reorder(index, index - 1)}>↑</button>
              <button type="button" aria-label={'Move ' + title + ' down'} disabled={index === order.length - 1} onClick={() => reorder(index, index + 1)}>↓</button>
            </div>
          </li>
        })}</ol>
      </div>
    })}
  </section>
}

function SportsDetail({ league: leagueId, team: teamId, teamPage, primaryRef, onBack, onOpenLeague, onOpenTeam, onOpenMatch }) {
  const league = getSportsLeague(leagueId)
  const team = teamPage ? getSportsTeam(teamId).title : null
  const title = team ?? league.title
  const matches = team ? teamFixtures(team, league) : leagueFixtures(league)
  const introFocus = 'league-explore'
  const exploreTitle = !teamPage && league.id === 'champions' ? 'UEFA' : title
  const [focusedCard, setFocusedCard] = useState(introFocus)
  const view = useRef(null)
  useFadeOnScroll(view, '.sports-rail')
  const sections = detailSections(league, matches, teamPage)
  const [focusedRow, focusedIndex] = focusedCard.split('-')
  const tile = Number(focusedIndex) || 0
  const showingIntro = focusedCard === 'league-back' || focusedCard === 'league-explore'
  const sectionIndex = sections.findIndex(section => section.id === focusedRow)
  const focusedSection = sections[sectionIndex]
  const selected = focusedSection?.items[tile]
  const replayFocused = ['highlights', 'reruns', 'moments'].includes(focusedSection?.mode) || focusedRow === 'related'
  const backgroundIndex = Math.max(0, sectionIndex) + tile
  const description = team
    ? 'Follow ' + team + ' for live matches, upcoming fixtures, highlights and full replays.'
    : league.id === 'champions'
    ? 'Follow Europe’s top clubs through live matches, upcoming fixtures, highlights and full replays.'
    : 'Explore live matches, upcoming fixtures, highlights and replays from ' + league.title + '.'
  const backgrounds = league.sport === 'Basketball' ? ['basketball'] : league.sport === 'Football' ? ['football', 'trophy'] : ['placeholder', league.image ?? 'placeholder']
  const focusedLeague = focusedRow === 'leagues' ? selected : null
  const artwork = showingIntro
    ? (teamPage ? 'placeholder' : league.id === 'champions' ? 'trophy' : league.image ?? 'placeholder')
    : focusedLeague?.image ?? backgrounds[backgroundIndex % backgrounds.length]
  const hasPhoto = artwork === 'football' || artwork === 'basketball' || artwork === 'trophy'

  function navigationFor(row, index) {
    const current = sections[row]
    const previous = sections[row - 1]
    const next = sections[row + 1]
    return {
      'data-remote': current.id + '-' + index,
      'data-left': index ? current.id + '-' + (index - 1) : undefined,
      'data-right': index + 1 < current.items.length ? current.id + '-' + (index + 1) : undefined,
      'data-up': previous ? previous.id + '-' + Math.min(index, previous.items.length - 1) : introFocus,
      'data-down': next ? next.id + '-0' : undefined,
    }
  }

  function followFocus(event) {
    const item = event.target.closest('[data-remote]')
    const viewport = view.current
    if (!item || !viewport) return
    if (item.dataset.remote === 'league-back' || item.dataset.remote === 'league-explore') {
      setFocusedCard(item.dataset.remote)
      slideTo(viewport, 'top', 0)
      return
    }
    const bounds = viewport.getBoundingClientRect()
    const rect = item.getBoundingClientRect()
    const scale = bounds.height / viewport.clientHeight
    setFocusedCard(item.dataset.remote)
    const track = item.closest('.sports-track')
    if (track) {
      const trackBounds = track.getBoundingClientRect()
      if (rect.left < trackBounds.left + 6 * scale) slideBy(track, 'left', (rect.left - trackBounds.left) / scale - 12)
      if (rect.right > trackBounds.right - 8 * scale) slideBy(track, 'left', (rect.right - trackBounds.right) / scale + 16)
    }
    const rail = item.closest('.sports-rail')
    if (rail) slideBy(viewport, 'top', (rail.getBoundingClientRect().top - bounds.top) / scale - 14)
  }

  function focusCard(id) {
    view.current?.parentElement.querySelector('[data-remote="' + id + '"]')?.focus({ preventScroll: true })
  }

  const page = <article className="sports-main league-detail" data-intro-peek={showingIntro}
    aria-label={title} onFocus={followFocus}>
    <div className="league-backdrop" aria-hidden="true">
      <SportsImage name="placeholder" className="league-hero-art" />
      {artwork !== 'placeholder' && <div key={focusedCard} className={'league-art-swap sports-layout-' + (backgroundIndex % 3)}>
        <SportsImage name={artwork} className={hasPhoto ? 'league-action-photo' : 'league-backdrop-logo'} />
      </div>}
    </div>
    <header className="league-header">
      <button type="button" aria-label={teamPage ? "Back from Team Detail" : "Back to Sports"} data-remote="league-back" data-down={introFocus} onClick={onBack}>
        <SportsImage name="league-back-button" /><SportsImage name="league-back-icon" />
      </button>
      <h1>{title}</h1>
    </header>
    <section className="league-hero" aria-label={showingIntro ? (teamPage ? 'Team information' : 'League information') : 'Featured fixture'}>
      {showingIntro ? <div className="league-intro">
        <h2>{title}</h2>
        <p>{description}</p>
      </div> : selected && <div className="sports-focus-summary sports-fixture-preview league-fixture-preview">
        <h2>{selected.title}</h2>
        {focusedRow === 'matches' ? <FixturePreview item={selected} /> :
          replayFocused ? <ReplayPreview item={{ ...selected, sport: league.sport }} rerun={focusedSection.mode === 'reruns'} /> :
            <p>{selected.sport ?? league.title}</p>}
      </div>}
      <button type="button" className="league-explore sports-promo-subscribe" ref={primaryRef}
        data-remote="league-explore" data-up="league-back" data-down="matches-0"
        tabIndex={showingIntro ? 0 : -1} data-visible={showingIntro}
        onClick={() => focusCard('matches-0')}>Explore {exploreTitle}</button>
    </section>
    <div className="league-scroll" ref={view}>
      <div className="league-rows">
        {sections.map(({ id, items, mode, title }, row) => <ProjectedRail key={id} title={title}>
          {items.map((item, index) => mode
            ? <FixtureCard key={index} item={item} mode={mode} navigationProps={navigationFor(row, index)}
              onChoose={id === 'matches' ? onOpenMatch : item => {
                onOpenMatch({ ...item, format: mode === 'moments' ? 'highlights' : mode })
              }} />
            : id === 'related'
              ? <button className="sports-related-card" key={index} type="button" aria-label={item.title} {...navigationFor(row, index)} onClick={() => onOpenMatch({ ...item, format: 'highlights' })}>
                <SportsImage name="placeholder" />
              </button>
              : <LogoCard key={item.title} item={item} navigationProps={navigationFor(row, index)}
                onChoose={id === 'leagues' ? next => onOpenLeague(next.id) : next => onOpenTeam(next.title, league.id)} />)}
        </ProjectedRail>)}
      </div>
    </div>
  </article>

  return page
}


export function MatchSchedule({ primaryRef, onBack, isTV }) {
  if (!isTV) return <article className="mobile-home" aria-label="Match Schedule">
    <header className="mobile-league-header">
      <button type="button" className="mobile-league-back" aria-label="Back to Sports" onClick={onBack}>
        <SportsImage name="league-back-icon" />
      </button>
      <h1>Match Schedule</h1>
    </header>
  </article>

  return <article className="sports-main sports-schedule-page">
    <button type="button" ref={primaryRef} data-remote="schedule-back" aria-label="Back to Sports" onClick={onBack}>
      <SportsImage name="league-back-icon" />
    </button>
    <h1>Match Schedule</h1>
  </article>
}
