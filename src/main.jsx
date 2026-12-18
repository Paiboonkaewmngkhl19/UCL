import React, { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'
import TvHome, { homeRows } from './TvHome'
import MobileHome, { MobileLeagueDetail, MobileMatchDetail, MobileSports, MobileTeamDetail, mobileRows } from './MobileHome'
import SportsMain, { LeagueDetail, TeamDetail, MatchSchedule, SportsRailComparison, getSportsLeague, getSportsTeam } from './SportsMain'
import MatchDetail from './MatchDetail'
import HotDealsList from './HotDealsList'
import { LivePlayerScreen, MiniEpgScreen } from './PlayerFlow'

const icons = {
  play: 'M8 5l12 7-12 7z', tv: 'M3 4h18v13H3z M8 21h8 M12 17v4',
  phone: 'M7 2h10v20H7z M11 18h2',
  reset: 'M4 10a8 8 0 1 1 1 7 M4 4v6h6', expand: 'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
  keyboard: 'M2 5h20v14H2z M5 9h2m2 0h2m2 0h2m2 0h2M5 13h2m2 2h6m2-2h2',
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0z M8 6H5a3 3 0 0 0 3 4 M16 6h3a3 3 0 0 1-3 4 M12 13v4 M10 17h4v4h-4z M7 21h10',
  layers: 'm12 3 9 5-9 5-9-5z m-9 9 9 5 9-5m-18 4 9 5 9-5',
}
function Icon({ name, size = 18 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>
}

const devices = {
  TV: { width: 1920, height: 1080, icon: 'tv' },
  Mobile: { width: 375, height: 812, icon: 'phone' },
}

// Every board screen by link id, with the component for each device.
const screens = {
  home: { title: 'Home', TV: TvHome, Mobile: MobileHome },
  'sports-main': { title: 'Sports Main', TV: SportsMain, Mobile: MobileSports },
  'league-detail': { title: 'League Detail', TV: LeagueDetail, Mobile: MobileLeagueDetail },
  'team-detail': { title: 'Team Detail', TV: TeamDetail, Mobile: MobileTeamDetail },
  'match-detail': { title: 'Match Detail', TV: MatchDetail, Mobile: MobileMatchDetail },
  'match-schedule': { title: 'Match Schedule', TV: MatchSchedule, Mobile: MatchSchedule },
  'hot-deals': { title: 'Hot Deals', TV: HotDealsList, Mobile: HotDealsList },
  player: { title: 'Player', TV: LivePlayerScreen },
  'mini-epg': { title: 'Mini-EPG', TV: MiniEpgScreen },
}

// A flow without steps for a device is hidden on that device.
const flows = {
  home: { name: 'Home', icon: 'tv', TV: ['home', 'hot-deals'], Mobile: ['home', 'hot-deals'] },
  sports: {
    name: 'Sports', icon: 'trophy',
    TV: ['sports-main', 'league-detail', 'team-detail', 'match-detail', 'match-schedule', 'hot-deals'],
    Mobile: ['sports-main', 'league-detail', 'team-detail', 'match-detail', 'hot-deals', 'match-schedule'],
  },
  player: { name: 'Player', icon: 'play', TV: ['player', 'mini-epg'] },
}

function readLink() {
  const params = new URLSearchParams(window.location.search)
  const device = params.get('device') === 'mobile' ? 'Mobile' : 'TV'
  const requestedFlow = params.get('flow')
  const flow = Object.hasOwn(flows, requestedFlow) && flows[requestedFlow][device] ? requestedFlow : 'home'
  const steps = flows[flow][device]
  const screen = steps.includes(params.get('screen')) ? params.get('screen') : steps[0]
  return { device, flow, screen, league: getSportsLeague(params.get('league')).id, team: getSportsTeam(params.get('team')).id }
}

function previewLink({ device, flow, screen, league, team }) {
  const url = new URL(window.location.href)
  url.search = ''
  url.searchParams.set('view', 'wireframe')
  url.searchParams.set('device', device.toLowerCase())
  url.searchParams.set('flow', flow)
  if (screen) url.searchParams.set('screen', screen)
  if (['league-detail', 'team-detail'].includes(screen)) url.searchParams.set('league', league)
  if (screen === 'team-detail') url.searchParams.set('team', team)
  return url
}

function Prototype({ Screen, screen, device, onBack, purchase }) {
  const primary = useRef(null)
  const canvas = useRef(null)
  const deviceRef = useRef(null)
  const [scale, setScale] = useState(1)
  const [landscape, setLandscape] = useState(false)
  const { width, height } = landscape && device === 'Mobile' ? { width: 812, height: 375 } : devices[device]
  const isTV = device === 'TV'

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / width))
    observer.observe(canvas.current)
    return () => observer.disconnect()
  }, [width])

  useLayoutEffect(() => {
    if (isTV) {
      const position = purchase.returnPosition
      const preferred = [...deviceRef.current.querySelectorAll('[data-remote], [data-return-focus]')].find(button =>
        (button.dataset.returnFocus ?? button.dataset.remote) === position?.id)
      const track = preferred?.closest('.sports-track')
      if (track && position?.trackLeft != null) track.scrollLeft = position.trackLeft
      const target = preferred ?? primary.current
      target?.focus({ preventScroll: true })
    }
  }, [screen, isTV, purchase.returnPosition])

  const handleRemote = useEffectEvent(event => {
    if (!isTV || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const active = document.activeElement
    if (active.matches('input, select, textarea, [contenteditable=true]') || active.closest('#sports-settings')) return
    const inPreview = deviceRef.current.contains(active)
    const key = ({ Numpad2: 'ArrowDown', Numpad4: 'ArrowLeft', Numpad6: 'ArrowRight', Numpad8: 'ArrowUp', Numpad5: 'Select', NumpadEnter: 'Select' })[event.code] ?? event.key
    if (key === 'Select' || (key === 'Enter' && active === document.body)) {
      event.preventDefault()
      const button = inPreview ? active : primary.current
      button?.focus({ preventScroll: true })
      button?.click()
      return
    }
    if (key === 'Escape') {
      if (document.fullscreenElement) return
      event.preventDefault()
      onBack()
      return
    }
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key)) return
    event.preventDefault()
    const buttons = [...deviceRef.current.querySelectorAll('button:not(:disabled)')].filter(button => !button.closest('[inert]'))
    const current = buttons.indexOf(document.activeElement)
    if (active.dataset.remote) {
      const destination = active.dataset[key.slice(5).toLowerCase()]
      buttons.find(button => button.dataset.remote === destination && destination)?.focus({ preventScroll: true })
      return
    }
    const direction = ['ArrowLeft', 'ArrowUp'].includes(key) ? -1 : 1
    const next = current < 0 ? primary.current ?? buttons[0] : buttons[(current + direction + buttons.length) % buttons.length]
    next?.focus({ preventScroll: true })
  })

  useEffect(() => {
    function onKeyDown(event) { handleRemote(event) }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return <div className={'device ' + (isTV ? 'television' : landscape ? 'phone phone-landscape' : 'phone')} ref={deviceRef}>
    <div className="device-window" ref={canvas} style={{ aspectRatio: width + ' / ' + height }}>
      <div className={'prototype ' + (isTV ? 'prototype-tv' : 'prototype-mobile')} style={{ width, height, transform: 'scale(' + scale + ')' }}>
        <Screen key={screen} isTV={isTV} primaryRef={primary} onBack={onBack} onLandscapeChange={setLandscape} {...purchase} />
      </div>
    </div>
  </div>
}

function App() {
  const [initial] = useState(readLink)
  const [device, setDevice] = useState(initial.device)
  const [flow, setFlow] = useState(initial.flow)
  const [screen, setScreen] = useState(initial.screen)
  const [league, setLeague] = useState(initial.league)
  const [team, setTeam] = useState(initial.team)
  const [match, setMatch] = useState(null)
  const [offerClaimed, setOfferClaimed] = useState(false)
  const [returnPosition, setReturnPosition] = useState(null)
  const railHistory = useRef([])
  const [share, setShare] = useState(null)
  const [showSportsIA, setShowSportsIA] = useState(false)
  const [sportsVersion, setSportsVersion] = useState('A')
  const [showLeagueLive, setShowLeagueLive] = useState(false)
  const [showMatchSchedule, setShowMatchSchedule] = useState(false)
  const [copyStatus, setCopyStatus] = useState('')
  const [revision, setRevision] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const stage = useRef(null)
  const mobile = device === 'Mobile'
  const steps = flows[flow][device]
  const spec = devices[device]
  const hasIA = flow !== 'player'
  const shareLink = previewLink({ device, flow, screen: share === 'screen' ? screen : undefined, league, team }).href

  useEffect(() => {
    window.history.replaceState(window.history.state, '', previewLink({ device, flow, screen, league, team }))
    setCopyStatus('')
  }, [device, flow, screen, league, team])

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareLink)
      setCopyStatus('Link copied')
    } catch {
      setCopyStatus('Select the link to copy it manually')
    }
  }

  useEffect(() => {
    function onFullscreenChange() { setFullscreen(document.fullscreenElement === stage.current) }
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])

  function selectScreen(next) {
    railHistory.current = []
    setReturnPosition(null)
    setScreen(next)
    setRevision(value => value + 1)
  }

  function reset(nextFlow = flow, nextDevice = device) {
    setFlow(nextFlow)
    setMatch(null)
    setLeague(getSportsLeague().id)
    setTeam(getSportsTeam().id)
    selectScreen(flows[nextFlow][nextDevice][0])
  }

  function switchDevice(nextDevice) {
    if (nextDevice === device) return
    setDevice(nextDevice)
    reset(flows[flow][nextDevice] ? flow : 'home', nextDevice)
  }

  function openFromRail(destination, nextFlow = flow, active = document.activeElement) {
    const sportsPage = active?.closest('[data-ad-after]')
    const mobileTrack = active?.closest('.mobile-home-track')
    railHistory.current.push({
      destination, source: screen, flow, league, team, match,
      id: active?.dataset.remote,
      adSeen: sportsPage?.dataset.adSeen === 'true',
      adAfter: sportsPage ? Number(sportsPage.dataset.adAfter) : undefined,
      trackLeft: active?.closest('.sports-track, .mobile-home-track')?.scrollLeft,
      feedTop: active?.closest('.mobile-home-feed')?.scrollTop,
      mobileRail: active?.closest('[data-mobile-rail]')?.dataset.mobileRail,
      mobileCard: mobileTrack ? Array.from(mobileTrack.children).indexOf(active) : undefined,
      sport: stage.current?.querySelector('[data-sport][aria-pressed="true"]')?.dataset.sport,
    })
    setReturnPosition(null)
    setFlow(nextFlow)
    setScreen(destination)
    if (destination === screen) setRevision(value => value + 1)
  }

  // The Player flow has no deals screen of its own, so it borrows the one in Sports; Back returns to the player.
  const openDeals = button => openFromRail('hot-deals', flow === 'player' ? 'sports' : flow, button)

  function previousStep() {
    const origin = railHistory.current.at(-1)
    if (origin?.destination === screen) {
      railHistory.current.pop()
      setReturnPosition(origin)
      setLeague(origin.league)
      setTeam(origin.team)
      setMatch(origin.match)
      setFlow(origin.flow)
      setScreen(origin.source)
      if (origin.source === screen) setRevision(value => value + 1)
      return
    }
    if (screen === 'sports-main') reset('home')
    else if (screen === 'team-detail') selectScreen('league-detail')
    else if (screen !== steps[0]) selectScreen(steps[0])
  }

  return <>
    <header className="topbar"><div className="brand"><span><Icon name="play" size={19} /></span> PLAY Studio</div><div className="top-divider" /><span className="top-label">Prototype workspace</span><span className="mock"><i /> Mock mode</span></header>
    <main>
      <div className="intro"><div><h1>TV &amp; Mobile Wireframes</h1><p>Explore the Home, Sports and Player wireframes.</p></div>
        <div className="device-switch" role="group" aria-label="Device preview">{Object.entries(devices).map(([name, data]) => <button key={name} aria-pressed={device === name} onClick={() => switchDevice(name)}><Icon name={data.icon} />{name}</button>)}</div>
      </div>
      <div className="workspace">
        <aside className="sidebar" aria-label="Flow browser">
          <h2><Icon name="layers" /> Flows</h2>
          <div className="flow-list">{Object.entries(flows).filter(([, item]) => item[device]).map(([id, item]) => <button key={id} className="flow" aria-pressed={flow === id} onClick={() => reset(id)}><span className="flow-icon"><Icon name={item.icon} /></span><span><strong>{item.name}</strong><small>{item[device].length} screens</small></span></button>)}</div>
          <div className="screen-list"><h3>Screens</h3>{steps.map((id, index) => <button key={id} aria-current={screen === id ? 'step' : undefined} onClick={() => selectScreen(id)}><span>{String(index + 1).padStart(2, '0')}</span>{screens[id].title}</button>)}</div>
        </aside>
        <section className="preview" aria-label="Live prototype">
          <div className="preview-header"><div><h2>{screens[screen].title}</h2><p>{flows[flow].name} <span> / </span> Step {steps.indexOf(screen) + 1} of {steps.length}</p></div><div className="preview-actions">{hasIA && <button type="button" className="outline" aria-expanded={showSportsIA}
            aria-controls="sports-ia" onClick={() => setShowSportsIA(open => !open)}>IA</button>}{!mobile && screen === 'sports-main' &&
            <select className="outline" aria-label="Sports Main version" value={sportsVersion} onChange={event => {
              setSportsVersion(event.target.value)
              setReturnPosition(null)
              setRevision(value => value + 1)
            }}>
              <option value="A">A · Banner first</option>
              <option value="B">B · Live first</option>
              <option value="C">C · Category first</option>
            </select>}{screen === 'sports-main' && <>
            <button type="button" className="outline sports-settings-trigger" popoverTarget="sports-settings">Settings</button>
            <div id="sports-settings" popover="auto" role="group" aria-label="Sports settings">
            <button type="button" className="outline schedule-toggle" role="switch" aria-checked={showMatchSchedule} autoFocus
              onClick={() => setShowMatchSchedule(value => !value)}>
              Match Schedule <span className="schedule-toggle-track" aria-hidden="true" />
              <span className="schedule-toggle-status" aria-hidden="true">{showMatchSchedule ? 'On' : 'Off'}</span>
            </button>
            <button type="button" className="outline schedule-toggle" role="switch" aria-checked={showLeagueLive}
              onClick={() => setShowLeagueLive(value => !value)}>
              League LIVE <span className="schedule-toggle-track" aria-hidden="true" />
              <span className="schedule-toggle-status" aria-hidden="true">{showLeagueLive ? 'On' : 'Off'}</span>
            </button></div></>}<button className="outline" aria-expanded={share !== null} aria-controls="share-panel" onClick={() => { setShare(share === null ? 'screen' : null); setCopyStatus('') }}>Share</button><button className="outline" onClick={() => { setOfferClaimed(false); reset() }}><Icon name="reset" size={16} /> Reset flow</button></div></div>
          {share !== null && <div className="share-panel" id="share-panel">
            <label>Link to <select value={share} onChange={event => { setShare(event.target.value); setCopyStatus('') }}><option value="screen">Current screen</option><option value="flow">Start of flow</option></select></label>
            <input aria-label="Preview link" readOnly value={shareLink} onFocus={event => event.target.select()} />
            <button className="outline" onClick={copyLink}>Copy link</button>
            <span role="status">{copyStatus}</span>
          </div>}
          {hasIA && showSportsIA && <SportsRailComparison sportsVersion={sportsVersion} key={sportsVersion} league={league} team={team} mobile={mobile} showMatchSchedule={showMatchSchedule} homeRailTitles={(mobile ? mobileRows : homeRows).map(row => row.title)} />}
          <div className="stage" ref={stage}>
            <div className="stage-toolbar"><span><i /> Live preview</span><button className="fullscreen" aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} title={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} onClick={() => fullscreen ? document.exitFullscreen() : stage.current.requestFullscreen()}><Icon name="expand" size={16} /></button></div>
            <Prototype key={revision} Screen={screens[screen][device]} screen={screen} device={device} onBack={previousStep}
              purchase={{
                league,
                team,
                match,
                sportsVersion,
                showMatchSchedule,
                showLeagueLive,
                offerClaimed,
                returnPosition: returnPosition?.source === screen ? returnPosition : null,
                onClaimOffer: () => setOfferClaimed(true),
                onOpenHome: () => mobile ? reset('home') : openFromRail('home', 'home'),
                onOpenSports: () => mobile ? reset('sports') : openFromRail('sports-main', 'sports'),
                onOpenDealsList: () => openDeals(),
                onOpenMobilePlayerPackages: button => openFromRail('hot-deals', 'sports', button),
                onOpenMobileDeals: button => openDeals(button),
                onOpenMobilePackages: event => openDeals(event.currentTarget),
                onOpenMatchSchedule: button => openFromRail('match-schedule', 'sports', button),
                onOpenLeague: (nextLeague, button) => {
                  openFromRail('league-detail', 'sports', button)
                  setLeague(nextLeague)
                },
                onOpenTeam: (title, nextLeague, button) => {
                  openFromRail('team-detail', 'sports', button)
                  setLeague(nextLeague)
                  setTeam(getSportsTeam(title).id)
                },
                onOpenMatch: (item, button) => {
                  if (screen === 'match-detail' && match?.title === item.title && match?.league === item.league &&
                      match?.format === item.format && match?.time === item.time && item.time !== 'Live now') return
                  openFromRail('match-detail', 'sports', button)
                  setMatch({ ...item, openLive: !item.format && item.time === 'Live now' })
                },
              }} />
          </div>
          <div className="preview-footer"><span><Icon name={spec.icon} size={16} /> {device} <b>·</b> {spec.width} × {spec.height}</span>{device === 'TV' ? <span className="keyboard"><Icon name="keyboard" size={17} /> <kbd>↑ ↓ ← →</kbd> or <kbd>8 2 4 6</kbd> Move <kbd>Enter / 5</kbd> Select <kbd>Esc</kbd> Back</span> : <span>Tap or click to interact</span>}</div>
        </section>
      </div>
    </main>
  </>
}

createRoot(document.getElementById('root')).render(<App />)
