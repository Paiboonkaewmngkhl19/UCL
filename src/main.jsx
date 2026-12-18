import MatchDetail from './MatchDetail'
import { LivePlayerScreen, MiniEpgScreen } from './PlayerFlow'
import React, { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'
import ContentDetails, { WatchActivation } from './ContentDetails'
import PackageSelection from './PackageSelection'
import PackageList, { HotDealsList } from './PackageList'
import TvHome, { homeRows } from './TvHome'
import MobileHome, { MobileLeagueDetail, MobileMatchDetail, MobileSports, MobileTeamDetail, mobileRows } from './MobileHome'
import SportsMain, { LeagueDetail, TeamDetail, MatchSchedule, SportsRailComparison, getSportsLeague, getSportsTeam } from './SportsMain'
import PackageDetails, { ComparePlanDetails, SubscribedPackageDetails } from './PackageDetails'
import { ConfirmSubscription, OtpEntry, SubscriptionSuccess } from './Checkout'
import { BuyDetails, ConfirmBuy, BuyOtp, BuyComplete } from './BuyContent'
import { getPlan, ReviewPlanChange, PlanChangeOtp, PlanChangeScheduled, ManagePlanChange } from './PlanChange'
import { ActivationGuide, ActivationMobileNumber, ActivationVerification, ActivationMobileQr, ActivationDone, ActivationManualCheck, ActivationAisSignIn, activationMethod, isActivationPartner, defaultPartner, demoPhone, partnerUrl } from './Activation'

const MobilePurchase = React.lazy(() => import('./MobilePurchase'))

const icons = {
  play: 'M8 5l12 7-12 7z', tv: 'M3 4h18v13H3z M8 21h8 M12 17v4',
  phone: 'M7 2h10v20H7z M11 18h2', cart: 'M2 3h3l3 12h11l3-9H6 M9 20h.01 M18 20h.01',
  bolt: 'M13 2L4 14h7l-1 8 10-12h-8z', arrow: 'M4 12h15m-6-6 6 6-6 6',
  reset: 'M4 10a8 8 0 1 1 1 7 M4 4v6h6', expand: 'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
  keyboard: 'M2 5h20v14H2z M5 9h2m2 0h2m2 0h2m2 0h2M5 13h2m2 2h6m2-2h2',
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0z M8 6H5a3 3 0 0 0 3 4 M16 6h3a3 3 0 0 1-3 4 M12 13v4 M10 17h4v4h-4z M7 21h10',
  check: 'm5 12 4 4L19 6', layers: 'm12 3 9 5-9 5-9-5z m-9 9 9 5 9-5m-18 4 9 5 9-5',
}
function Icon({ name, size = 18 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>
}

const screens = [
  { title: 'Purchase', headline: 'More to watch.\nMore to love.', detail: 'Unlock premium channels and on-demand entertainment with PLAY Plus.', action: 'Confirm purchase' },
  { title: 'Payment Success', headline: 'Payment successful', detail: 'Your PLAY Plus subscription has been purchased. Activate it to start watching.', action: 'Continue to activation' },
  { title: 'Activation Hub', headline: 'Activate PLAY Plus', detail: 'Link this device to your PLAY Plus subscription. Your access starts as soon as you activate.', action: 'Activate this device' },
  { title: 'Activation Complete', headline: 'You’re ready to play', detail: 'PLAY Plus is active on this device. Your premium channels and on-demand entertainment are ready.', action: 'Back to start' },
  { title: 'Content Details', Component: ContentDetails },
  { title: 'Select Package', Component: PackageSelection },
  { title: 'Package Details', Component: PackageDetails, tvOnly: true },
  { title: 'Confirm Subscribe', Component: ConfirmSubscription, tvOnly: true, focusOnOpen: true },
  { title: 'OTP Entry', Component: OtpEntry, tvOnly: true, focusOnOpen: true },
  { title: 'Subscription Successful', Component: SubscriptionSuccess, tvOnly: true, focusOnOpen: true, backToStart: true },
  { title: 'Activate Netflix to watch', Component: WatchActivation, tvOnly: true, focusOnOpen: true, backToStart: true },
  { title: 'Package List', Component: PackageList, tvOnly: true, focusOnOpen: true, backFocus: 'all' },
  { title: 'Buy Title Details', Component: BuyDetails, tvOnly: true, focusOnOpen: true, backToStart: true, backFocus: 'buy' },
  { title: 'Confirm Buy', Component: ConfirmBuy, tvOnly: true, focusOnOpen: true },
  { title: 'Buy OTP', Component: BuyOtp, tvOnly: true, focusOnOpen: true },
  { title: 'Buy Purchase Complete', Component: BuyComplete, tvOnly: true, focusOnOpen: true, backToStart: true },
  { title: 'Package Details — Already Subscribed', Component: SubscribedPackageDetails, tvOnly: true, focusOnOpen: true },
  { title: 'Review Plan Change', Component: ReviewPlanChange, tvOnly: true, focusOnOpen: true, backFocus: 'review-plan' },
  { title: 'Plan Change OTP', Component: PlanChangeOtp, tvOnly: true, focusOnOpen: true },
  { title: 'Plan Change Scheduled', Component: PlanChangeScheduled, tvOnly: true, focusOnOpen: true },
  { title: 'Manage Package', Component: ManagePlanChange, tvOnly: true, focusOnOpen: true },
  { title: 'Compare Yearly Plans', Component: ComparePlanDetails, tvOnly: true, focusOnOpen: true },
  { title: 'Package Activation Guide', Component: ActivationGuide, tvOnly: true, focusOnOpen: true },
  { title: 'Activation Mobile Number', Component: ActivationMobileNumber, tvOnly: true, focusOnOpen: true, backFocus: 'activate' },
  { title: 'Activation OTP', Component: ActivationVerification, tvOnly: true, focusOnOpen: true },
  { title: 'Partner Activation Complete', Component: ActivationDone, tvOnly: true, focusOnOpen: true },
  { title: 'Mobile Activation QR', Component: ActivationMobileQr, tvOnly: true, focusOnOpen: true, backFocus: 'activate-mobile' },
  { title: 'AIS Partner Sign-in', Component: ActivationAisSignIn, tvOnly: true, focusOnOpen: true, backFocus: 'activate' },
  { title: 'Manual Activation Check', Component: ActivationManualCheck, tvOnly: true, focusOnOpen: true, backFocus: 'confirm-watch' },
  { title: 'Sports Main', Component: SportsMain, tvOnly: true, focusOnOpen: true },
  { title: 'League Detail', Component: LeagueDetail, tvOnly: true, focusOnOpen: true },
  { title: 'Team Detail', Component: TeamDetail, tvOnly: true, focusOnOpen: true },
  { title: 'Home', Component: TvHome, tvOnly: true, focusOnOpen: true },
  { title: 'Home', Component: MobileHome },
  { title: 'Sports Main', Component: MobileSports },
  { title: 'League Detail', Component: MobileLeagueDetail },
  { title: 'Team Detail', Component: MobileTeamDetail },
  { title: 'Match Detail', Component: MobileMatchDetail },
  { title: 'Hot Deals', Component: HotDealsList },
  { title: 'Match Detail', Component: MatchDetail, tvOnly: true, focusOnOpen: true },
  { title: 'Match Schedule', Component: MatchSchedule, focusOnOpen: true },
  { title: 'Player', Component: LivePlayerScreen, tvOnly: true },
  { title: 'Mini-EPG', Component: MiniEpgScreen, tvOnly: true },
]
const mobilePurchaseScreens = [
  { id: 'content', title: 'Content Details' },
  { id: 'packages', title: 'Select Package' },
  { id: 'list', title: 'Package List' },
  { id: 'plan', title: 'Package Details' },
  { id: 'payment', title: 'Choose How to Pay' },
  { id: 'otp', title: 'Mobile OTP' },
  { id: 'otp-filled', title: 'Mobile OTP Filled' },
  { id: 'complete', title: 'Purchase Complete' },
  { id: 'activate', title: 'Activate Netflix' },
  { id: 'play', title: 'Ready to Watch' },
]

const mobileFlowIndex = 3
const mobileListStep = mobilePurchaseScreens.findIndex(item => item.id === 'list')
const mobileScreenOffset = screens.length
screens.push(...mobilePurchaseScreens)

const flows = [
  { name: 'Purchase & activate', icon: 'cart', steps: [0, 1, 2, 3] },
  { name: 'Device activation', icon: 'bolt', steps: [2, 3], tvSteps: [22, 23, 24, 25, 26, 27, 28] },
  { name: 'Browse content', icon: 'play', steps: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21] },
  { name: 'Buy Package', icon: 'cart', steps: mobilePurchaseScreens.map((_, index) => mobileScreenOffset + index) },
  { name: 'Home', icon: 'tv', steps: [screens.findIndex(item => item.Component === TvHome)], mobileSteps: [MobileHome, HotDealsList].map(component => screens.findIndex(item => item.Component === component)) },
  { name: 'Sports', icon: 'trophy', steps: [SportsMain, LeagueDetail, TeamDetail, MatchDetail, MatchSchedule].map(component => screens.findIndex(item => item.Component === component)), mobileSteps: [MobileSports, MobileLeagueDetail, MobileTeamDetail, MobileMatchDetail, HotDealsList, MatchSchedule].map(component => screens.findIndex(item => item.Component === component)) },
  { name: 'Player', icon: 'play', steps: [LivePlayerScreen, MiniEpgScreen].map(component => screens.findIndex(item => item.Component === component)) },
]
const wireframeBoard = new URLSearchParams(window.location.search).get('view') === 'wireframe'
const wireframeFlows = flows.flatMap((item, index) => ['Home', 'Sports', 'Player'].includes(item.name) ? [index] : [])
const hotDealsScreen = screens.findIndex(item => item.Component === HotDealsList)

const devices = {
  TV: { width: 1920, height: 1080, icon: 'tv' },
  Mobile: { width: 375, height: 812, icon: 'phone' },
}

function slug(value) {
  return value.toLowerCase().replaceAll(' & ', ' and ').replaceAll(' ', '-')
}

function deviceSteps(flow, device) {
  if (wireframeBoard && device === 'TV' && flow.name !== 'Player') return [...flow.steps, hotDealsScreen]
  return (device === 'Mobile' ? flow.mobileSteps : flow.tvSteps) ?? flow.steps
}

const duoSize = { width: 669, height: 951, icon: 'phone' }

function readLink() {
  const params = new URLSearchParams(window.location.search)
  const duo = params.get('device') === 'duo'
  const device = duo || params.get('device') === 'mobile' ? 'Mobile' : 'TV'
  const requestedFlow = flows.findIndex(item => slug(item.name) === params.get('flow'))
  const flow = duo && !flows[requestedFlow]?.mobileSteps ? wireframeFlows[1] : wireframeBoard ? (wireframeFlows.includes(requestedFlow) ? requestedFlow : wireframeFlows[0]) : device === 'Mobile' ? (flows[requestedFlow]?.mobileSteps ? requestedFlow : mobileFlowIndex) : Math.max(0, requestedFlow === mobileFlowIndex ? 0 : requestedFlow)
  const requestedScreen = params.get('screen') ?? (device === 'Mobile' && params.get('mobile-ui') === 'myais' ? 'package-list' : null)
  const step = Math.max(0, deviceSteps(flows[flow], device).findIndex(id => slug(screens[id].title) === requestedScreen))
  const partner = params.get('partner') ??
    (screens[deviceSteps(flows[flow], device)[step]].Component === ActivationManualCheck ? 'viu' : null)
  return { device, duo, flow, step, league: getSportsLeague(params.get('league')).id, team: getSportsTeam(params.get('team')).id, activationDevice: params.get('activation-device') === 'mobile' ? 'mobile' : 'tv', mobileVersion: params.get('mobile-ui') === 'myais' ? 'myais' : 'play', partner: isActivationPartner(partner) ? partner : defaultPartner, filterVersion: params.get('filters') === 'original' ? 'original' : 'new' }
}

function previewLink(device, flow, screen, filterVersion, partner, mobileVersion, activationDevice, league, team, duo) {
  const url = new URL(window.location.href)
  url.searchParams.set('device', duo ? 'duo' : slug(device))
  url.searchParams.set('flow', slug(flows[flow].name))
  if (screen === undefined) url.searchParams.delete('screen')
  else url.searchParams.set('screen', slug(screens[screen].title))
  if (filterVersion === 'original' && flows[flow].steps.some(id => screens[id].Component === PackageList)) url.searchParams.set('filters', 'original')
  else url.searchParams.delete('filters')
  if (flows[flow].tvSteps?.includes(screen) && device === 'TV' && (partner !== defaultPartner || screens[screen]?.Component === ActivationManualCheck)) url.searchParams.set('partner', partner)
  else url.searchParams.delete('partner')
  if (device === 'Mobile' && mobileVersion === 'myais') url.searchParams.set('mobile-ui', 'myais')
  else url.searchParams.delete('mobile-ui')
  if (device === 'TV' && activationDevice === 'mobile' && [ActivationGuide, ActivationManualCheck].includes(screens[screen]?.Component)) {
    url.searchParams.set('activation-device', 'mobile')
  } else url.searchParams.delete('activation-device')
  if ([LeagueDetail, TeamDetail, MobileLeagueDetail, MobileTeamDetail].includes(screens[screen]?.Component)) url.searchParams.set('league', league)
  else url.searchParams.delete('league')
  if ([TeamDetail, MobileTeamDetail].includes(screens[screen]?.Component)) url.searchParams.set('team', team)
  else url.searchParams.delete('team')
  return url
}

function partnerForScreen(screen, partner) {
  if (screen === ActivationAisSignIn) return 'iqiyi'
  if (screen === ActivationManualCheck) return partnerUrl(partner) ? partner : defaultPartner
  if (screen === ActivationMobileQr) return partnerUrl(partner) && activationMethod(partner) !== 'ais' ? partner : defaultPartner
  if ([ActivationMobileNumber, ActivationVerification, ActivationDone].includes(screen)) {
    return activationMethod(partner) === 'tv' && partnerUrl(partner) ? partner : defaultPartner
  }
  return partner
}

function Prototype({ screen, device, duo, onNext, onBack, onMobileNavigate, onActivate, onOpenList, onChoosePackage, stageRef, filterVersion, mobileVersion, purchase }) {
  const [expanded, setExpanded] = useState(false)
  const primary = useRef(null)
  const canvas = useRef(null)
  const deviceRef = useRef(null)
  const restoreFocus = useRef(false)
  const [scale, setScale] = useState(1)
  const [landscape, setLandscape] = useState(false)
  const { width, height } = landscape && device === 'Mobile' ? { width: 812, height: 375 } : duo ? duoSize : devices[device]
  const isTV = device === 'TV'

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / width))
    observer.observe(canvas.current)
    return () => observer.disconnect()
  }, [width])

  useLayoutEffect(() => {
    if (isTV && (purchase.returnPosition || restoreFocus.current || screens[screen].focusOnOpen || stageRef.current?.contains(document.activeElement))) {
      const position = purchase.returnPosition
      const preferred = [...deviceRef.current.querySelectorAll('[data-remote], [data-return-focus]')].find(button =>
        (button.dataset.returnFocus ?? button.dataset.remote) === (position?.id ?? restoreFocus.current))
      const track = preferred?.closest('.sports-track')
      if (track && position?.trackLeft != null) track.scrollLeft = position.trackLeft
      const target = preferred ?? primary.current
      target?.focus({ preventScroll: true })
    }
    restoreFocus.current = false
  }, [screen, isTV, stageRef, purchase.returnPosition])

  function advance() {
    restoreFocus.current = true
    onNext()
  }

  function goBack() {
    restoreFocus.current = screens[screen].backFocus ?? true
    onBack()
  }

  function activateApps() {
    restoreFocus.current = true
    onActivate()
  }

  function watchPurchase() {
    restoreFocus.current = 'play'
    purchase.onWatchPurchase()
  }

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
      if (expanded) setExpanded(false)
      else goBack()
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

  const content = screens[screen]
  const CustomScreen = purchase.hotDealsList ? HotDealsList : content.Component
  return <div className={'device ' + (isTV ? 'television' : landscape ? 'phone phone-landscape' : duo ? 'phone phone-duo' : 'phone')} ref={deviceRef}>
    <div className="device-window" ref={canvas} style={{ aspectRatio: width + ' / ' + height }}>
      <div className={'prototype ' + (isTV ? 'prototype-tv' : 'prototype-mobile')} style={{ width, height, transform: 'scale(' + scale + ')' }}>
        {[MobileHome, MobileSports, MobileLeagueDetail, MobileTeamDetail, MobileMatchDetail, HotDealsList, MatchSchedule].includes(CustomScreen) ? <CustomScreen isTV={isTV} primaryRef={primary} onBack={goBack} onLandscapeChange={setLandscape} {...purchase} /> : !isTV ? <React.Suspense fallback={null}><MobilePurchase screen={content.id} goTo={onMobileNavigate} version={mobileVersion} onCatalogBack={purchase.mobilePlayerCatalog ? goBack : undefined} /></React.Suspense> : CustomScreen ? <CustomScreen key={CustomScreen === PackageList ? filterVersion : undefined} primaryRef={primary} onNext={advance} onBack={goBack} onActivate={activateApps} onOpenList={onOpenList} onChoosePackage={onChoosePackage} filterVersion={filterVersion} isTV={isTV} {...purchase} onWatchPurchase={watchPurchase} /> : <>
        <div className="prototype-top"><span className="product-logo"><Icon name="play" size={isTV ? 32 : 16} /> PLAY<span>+</span></span><span className="prototype-demo">DEMO</span></div>
        <div className="prototype-content">
          <div className="prototype-copy">
            <span className="prototype-label">{['PLAY PLUS MEMBERSHIP', 'ORDER CONFIRMED', 'DEVICE SETUP', 'SETUP COMPLETE'][screen]}</span>
            <h2>{content.headline}</h2>
            <p>{content.detail}</p>
            {expanded && <p className="details">Includes live channels and on-demand viewing. This is a simulated purchase.</p>}
            <div className="prototype-actions">
              <button className="primary" ref={primary} onClick={() => { setExpanded(false); onNext() }}>{content.action}<Icon name="arrow" size={isTV ? 26 : 17} /></button>
              {screen === 0 && <button className="secondary" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? 'Hide plan details' : 'View plan details'}</button>}
            </div>
          </div>
          <div className="product-card">
            {screen === 0 ? <><Icon name="play" size={isTV ? 64 : 28} /><div><strong>PLAY Plus</strong><span>$9.99 <small>/ month</small></span></div></> :
              <><Icon name={screen === 2 ? devices[device].icon : 'check'} size={isTV ? 64 : 28} /><div><strong>{['', '$9.99 paid', isTV ? 'This TV' : 'This phone', 'PLAY Plus active'][screen]}</strong><span>{['', 'Demo transaction', 'Ready to activate', 'Subscription linked'][screen]}</span></div></>}
          </div>
        </div>
        </>}
      </div>
    </div>
  </div>
}

function App() {
  const [initial] = useState(readLink)
  const [device, setDevice] = useState(initial.device)
  const [duo, setDuo] = useState(initial.duo)
  const [flow, setFlow] = useState(initial.flow)
  const [tvPreview, setTvPreview] = useState({ flow: initial.device === 'TV' ? initial.flow : 0, step: initial.device === 'TV' ? initial.step : 0 })
  const [step, setStep] = useState(initial.step)
  const [filterVersion, setFilterVersion] = useState(initial.filterVersion)
  const [mobileVersion, setMobileVersion] = useState(initial.mobileVersion)
  const [buyQuality, setBuyQuality] = useState('ultra')
  const [playbackRequested, setPlaybackRequested] = useState(false)
  const [detailsFromList, setDetailsFromList] = useState(false)
  const [hasActiveSubscription, setHasActiveSubscription] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [scheduledPlan, setScheduledPlan] = useState(null)
  const [reviewFromCompare, setReviewFromCompare] = useState(false)
  const [partner, setPartner] = useState(initial.partner)
  const [league, setLeague] = useState(initial.league)
  const [team, setTeam] = useState(initial.team)
  const [offerClaimed, setOfferClaimed] = useState(false)
  const [selectedMatch, setSelectedMatch] = useState(null)
  const [returnPosition, setReturnPosition] = useState(null)
  const railHistory = useRef([])
  const [activationDevice, setActivationDevice] = useState(initial.activationDevice)
  const [phone, setPhone] = useState(demoPhone)
  const [activatedPartners, setActivatedPartners] = useState([])
  const [confirmedPartners, setConfirmedPartners] = useState([])
  const [share, setShare] = useState(null)
  const [showSportsIA, setShowSportsIA] = useState(false)
  const [sportsVersion, setSportsVersion] = useState('A')
  const [showLeagueLive, setShowLeagueLive] = useState(false)
  const [showMatchSchedule, setShowMatchSchedule] = useState(initial.duo)
  const [copyStatus, setCopyStatus] = useState('')
  const [revision, setRevision] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const stage = useRef(null)
  const steps = deviceSteps(flows[flow], device)
  const screen = steps[step]
  const screenPartner = partnerForScreen(screens[screen].Component, partner)
  const spec = duo ? duoSize : devices[device]

  useEffect(() => {
    window.history.replaceState(window.history.state, '', previewLink(device, flow, screen, filterVersion, screenPartner, mobileVersion, activationDevice, league, team, duo))
    setCopyStatus('')
  }, [device, flow, screen, filterVersion, screenPartner, mobileVersion, activationDevice, league, team, duo])

  async function copyLink() {
    const url = previewLink(device, flow, share === 'screen' ? screen : undefined, filterVersion, screenPartner, mobileVersion, activationDevice, league, team, duo).href
    try {
      await navigator.clipboard.writeText(url)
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

  function reset(nextFlow = flow) {
    railHistory.current = []
    setReturnPosition(null)
    setSelectedMatch(null)
    setTeam(getSportsTeam().id)
    setLeague(getSportsLeague().id)
    setPartner(defaultPartner)
    setActivationDevice('tv')
    setPhone(demoPhone)
    setActivatedPartners([])
    setConfirmedPartners([])
    setHasActiveSubscription(false)
    setSelectedPlan(null)
    setScheduledPlan(null)
    setReviewFromCompare(false)
    setPlaybackRequested(false)
    setBuyQuality('ultra')
    setDetailsFromList(false)
    setFlow(nextFlow)
    setStep(nextFlow === mobileFlowIndex && mobileVersion === 'myais' ? mobileListStep : 0)
    setRevision(value => value + 1)
  }

  function switchDevice(nextDevice) {
    const nextDuo = nextDevice === 'DUO'
    if (nextDuo) nextDevice = 'Mobile'
    if (nextDevice === device && nextDuo === duo) return
    setDuo(nextDuo)
    if (nextDuo) {
      if (device === 'TV') setTvPreview({ flow, step })
      setShowMatchSchedule(true)
      reset(wireframeFlows[1])
      setDevice('Mobile')
      return
    }
    if (nextDevice === device) return
    if (nextDevice === 'Mobile') {
      setTvPreview({ flow, step })
      const nextFlow = flows[flow].mobileSteps ? flow : mobileFlowIndex
      setFlow(nextFlow)
      setStep(nextFlow === mobileFlowIndex && mobileVersion === 'myais' ? mobileListStep : 0)
    } else {
      setFlow(flows[flow].mobileSteps ? flow : tvPreview.flow)
      setStep(flows[flow].mobileSteps ? 0 : tvPreview.step)
    }
    setDevice(nextDevice)
  }

  function navigateMobile(id) {
    setStep(mobilePurchaseScreens.findIndex(item => item.id === id))
  }

  function openActivationHub() {
    setActivationDevice('tv')
    selectPartner(screens[screen].Component === WatchActivation ? 'netflix' : defaultPartner)
    setFlow(flows.findIndex(item => item.name === 'Device activation'))
    setStep(0)
  }

  function selectPartner(nextPartner) {
    if (partner !== nextPartner) {
      setPhone(demoPhone)
    }
    setPartner(nextPartner)
  }

  function openScreen(component) {
    setStep(steps.findIndex(id => screens[id].Component === component))
  }

  function openPackageDetails(fromList) {
    setDetailsFromList(fromList)
    openScreen(hasActiveSubscription ? SubscribedPackageDetails : PackageDetails)
  }

  function advanceStep() {
    if (screens[screen].Component === PackageSelection) {
      openPackageDetails(false)
      return
    }
    if (screens[screen].Component === OtpEntry) setHasActiveSubscription(true)
    if (screens[screen].Component === PlanChangeOtp) {
      setHasActiveSubscription(true)
      setScheduledPlan(getPlan(selectedPlan).id)
    }
    if (screens[screen].Component === ActivationVerification) {
      setActivatedPartners(value => value.includes(screenPartner) ? value : [...value, screenPartner])
      selectPartner(screenPartner)
      window.open(partnerUrl(screenPartner), '_blank', 'noopener,noreferrer')
    }
    if (screens[screen].Component === ActivationDone) {
      setPhone(demoPhone)
      openScreen(ActivationGuide)
      return
    }
    setStep(value => (value + 1) % steps.length)
  }

  function finishPartnerActivation(setReady) {
    setReady(value => value.includes(screenPartner) ? value : [...value, screenPartner])
    selectPartner(screenPartner)
    openScreen(ActivationGuide)
  }

  const railOrigin = railHistory.current.at(-1)
  const hotDealsList = screens[screen].Component === PackageList && railOrigin?.destination === screen &&
    [TvHome, SportsMain].includes(screens[railOrigin.source].Component)

  function openFromRail(component, flowName = flows[flow].name, sourceButton = document.activeElement) {
    const nextFlow = flows.findIndex(item => item.name === flowName)
    const nextScreen = typeof component === 'number' ? component : screens.findIndex(item => item.Component === component)
    const active = sourceButton
    const sportsPage = active?.closest('[data-ad-after]')
    const mobileTrack = active?.closest('.mobile-home-track')
    railHistory.current.push({
      destination: nextScreen, source: screen, flow, step, league, team, selectedMatch,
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
    setStep(deviceSteps(flows[nextFlow], device).indexOf(nextScreen))
    if (nextScreen === screen) setRevision(value => value + 1)
  }

  function previousStep() {
    const component = screens[screen].Component
    const origin = railHistory.current.at(-1)
    if (origin?.destination === screen) {
      railHistory.current.pop()
      setReturnPosition(origin)
      setLeague(origin.league)
      setTeam(origin.team)
      setSelectedMatch(origin.selectedMatch)
      setFlow(origin.flow)
      setStep(origin.step)
      return
    }
    setReturnPosition(null)
    if (component === HotDealsList) setStep(0)
    else if (component === MobileTeamDetail) openScreen(MobileLeagueDetail)
    else if ([MobileLeagueDetail, MobileMatchDetail].includes(component) || (device === 'Mobile' && component === MatchSchedule)) openScreen(MobileSports)
    else if ([MatchDetail, MatchSchedule, LeagueDetail].includes(component)) openScreen(SportsMain)
    else if (component === TeamDetail) openScreen(LeagueDetail)
    else if (wireframeBoard && component === SportsMain) reset(wireframeFlows[0])
    else if ([ActivationGuide, SportsMain].includes(component)) {
      setFlow(flows.findIndex(item => item.name === 'Browse content'))
      setStep(0)
    }
    else if ([ActivationDone, ActivationMobileQr, ActivationAisSignIn, ActivationManualCheck].includes(component)) {
      selectPartner(screenPartner)
      openScreen(ActivationGuide)
    }
    else if (component === PackageList) openScreen(PackageSelection)
    else if (component === PackageDetails || component === SubscribedPackageDetails) openScreen(detailsFromList ? PackageList : PackageSelection)
    else if (component === PlanChangeScheduled || component === ManagePlanChange) openScreen(SubscribedPackageDetails)
    else if (component === ComparePlanDetails) openScreen(ManagePlanChange)
    else if (component === ReviewPlanChange) openScreen(reviewFromCompare ? ComparePlanDetails : SubscribedPackageDetails)
    else setStep(value => screens[screen].backToStart ? 0 : Math.max(0, value - 1))
  }

  return <>
    <header className="topbar"><div className="brand"><span><Icon name="play" size={19} /></span> PLAY Studio</div><div className="top-divider" /><span className="top-label">Prototype workspace</span><span className="mock"><i /> Mock mode</span></header>
    <main>
      <div className="intro"><div><h1>{wireframeBoard ? 'TV & Mobile Wireframes' : 'Prototype board'}</h1><p>{wireframeBoard ? 'Explore the Home and Sports wireframes.' : 'Explore and test the PLAY Plus experience across devices.'}</p></div>
        <div className="device-switch" role="group" aria-label="Device preview">{Object.entries({ ...devices, DUO: duoSize }).map(([name, data]) => <button key={name} aria-pressed={(duo ? 'DUO' : device) === name} onClick={() => switchDevice(name)}><Icon name={data.icon} />{name}</button>)}</div>
      </div>
      <div className="workspace">
        <aside className="sidebar" aria-label="Flow browser">
          <h2><Icon name="layers" /> Flows</h2>
          <div className="flow-list">{flows.map((item, index) => (!wireframeBoard || wireframeFlows.includes(index)) && (device === 'Mobile' ? index === mobileFlowIndex || item.mobileSteps : index !== mobileFlowIndex) && <button key={item.name} className="flow" aria-pressed={flow === index} onClick={() => reset(index)}><span className="flow-icon"><Icon name={item.icon} /></span><span><strong>{item.name}</strong><small>{deviceSteps(item, device).length} screens</small></span></button>)}</div>
          <div className="screen-list"><h3>Screens</h3>{steps.map((id, index) => <button key={id} aria-current={step === index ? 'step' : undefined} onClick={() => { railHistory.current = []; setReturnPosition(null); setDetailsFromList(false); setStep(index); setRevision(value => value + 1) }}><span>{String(index + 1).padStart(2, '0')}</span>{screens[id].title}</button>)}</div>
        </aside>
        <section className="preview" aria-label="Live prototype">
          <div className="preview-header"><div><h2>{screens[screen].title}</h2><p>{flows[flow].name} <span> / </span> Step {step + 1} of {steps.length}</p></div><div className="preview-actions">{['Home', 'Sports'].includes(flows[flow].name) && <button type="button" className="outline" aria-expanded={showSportsIA}
            aria-controls="sports-ia" onClick={() => setShowSportsIA(open => !open)}>IA</button>}{device === 'TV' && screens[screen].Component === SportsMain &&
            <select className="outline" aria-label="Sports Main version" value={sportsVersion} onChange={event => {
              setSportsVersion(event.target.value)
              setReturnPosition(null)
              setRevision(value => value + 1)
            }}>
              <option value="A">A · Banner first</option>
              <option value="B">B · Live first</option>
              <option value="C">C · Category first</option>
            </select>}{[SportsMain, MobileSports].includes(screens[screen].Component) && <>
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
            <input aria-label="Preview link" readOnly value={previewLink(device, flow, share === 'screen' ? screen : undefined, filterVersion, screenPartner, mobileVersion, activationDevice, league, team, duo).href} onFocus={event => event.target.select()} />
            <button className="outline" onClick={copyLink}>Copy link</button>
            <span role="status">{copyStatus}</span>
          </div>}
          {['Home', 'Sports'].includes(flows[flow].name) && showSportsIA && <SportsRailComparison sportsVersion={sportsVersion} key={sportsVersion} league={league} team={team} mobile={device === 'Mobile'} showMatchSchedule={showMatchSchedule} duo={duo} homeRailTitles={(device === 'Mobile' ? mobileRows : homeRows).map(row => row.title)} />}
          {screens[screen].Component === PackageList && !hotDealsList && <div className="filter-comparison" role="group" aria-label="Filter version">
            <span>TV filter</span>
            {['new', 'original'].map(version => <button className="outline" key={version} aria-pressed={filterVersion === version}
              onClick={() => setFilterVersion(version)}>{version === 'new' ? 'New' : 'Original'}</button>)}
          </div>}
          {device === 'Mobile' && flow === mobileFlowIndex && <div className="filter-comparison" role="group" aria-label="Mobile content switcher">
            <span>Mobile UI</span>
            {[['play', 'Mobile PLAY'], ['myais', 'Mobile myAIS']].map(([version, label]) => <button className="outline" key={version}
              aria-pressed={mobileVersion === version} onClick={() => { setMobileVersion(version); navigateMobile('list') }}>{label}</button>)}
          </div>}
          <div className="stage" ref={stage}>
            <div className="stage-toolbar"><span><i /> Live preview</span><button className="fullscreen" aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} title={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} onClick={() => fullscreen ? document.exitFullscreen() : stage.current.requestFullscreen()}><Icon name="expand" size={16} /></button></div>
            <Prototype key={revision} screen={screen} device={device} duo={duo} stageRef={stage} onNext={advanceStep} onBack={previousStep} onMobileNavigate={navigateMobile} onActivate={openActivationHub} filterVersion={filterVersion} mobileVersion={mobileVersion}
              purchase={{
                league,
                hotDealsList,
                duo,
                sportsVersion,
                showMatchSchedule,
                showLeagueLive,
                returnPosition: returnPosition?.source === screen ? returnPosition : null,
                onOpenMatchSchedule: button => openFromRail(MatchSchedule, 'Sports', button),
                offerClaimed,
                onClaimOffer: () => setOfferClaimed(true),
                onOpenDealsList: () => wireframeBoard ? openFromRail(HotDealsList) : openFromRail(PackageList, 'Browse content'),
                match: selectedMatch,
                onOpenMatch: (item, sourceButton) => {
                  const detail = device === 'Mobile' ? MobileMatchDetail : MatchDetail
                  if (screens[screen].Component === detail && selectedMatch?.title === item.title &&
                      selectedMatch?.league === item.league && selectedMatch?.format === item.format && selectedMatch?.time === item.time && item.time !== 'Live now') return
                  openFromRail(detail, 'Sports', sourceButton)
                  setSelectedMatch({ ...item, openLive: !item.format && item.time === 'Live now' })
                },
                mobilePlayerCatalog: railOrigin?.destination === screen && railOrigin.id === 'preview-more',
                onOpenMobilePlayerPackages: button => wireframeBoard || duo ? openFromRail(HotDealsList, 'Sports', button) : openFromRail(mobileScreenOffset + mobileListStep, 'Buy Package', button),
                onOpenMobileDeals: button => openFromRail(HotDealsList, flows[flow].name, button),
                onOpenMobilePackages: event => wireframeBoard || duo ? openFromRail(HotDealsList, flows[flow].name, event.currentTarget) : reset(mobileFlowIndex),
                onOpenHome: () => device === 'Mobile' ? reset(flows.findIndex(item => item.name === 'Home')) : openFromRail(TvHome, 'Home'),
                onOpenMovies: wireframeBoard ? undefined : () => openFromRail(ContentDetails, 'Browse content'),
                onOpenSports: () => device === 'Mobile' ? reset(flows.findIndex(item => item.name === 'Sports')) : openFromRail(SportsMain, 'Sports'),
                team,
                onOpenTeam: (title, nextLeague, sourceButton) => {
                  openFromRail(device === 'Mobile' ? MobileTeamDetail : TeamDetail, 'Sports', sourceButton)
                  setLeague(nextLeague)
                  setTeam(getSportsTeam(title).id)
                },
                onOpenLeague: (nextLeague, sourceButton) => {
                  openFromRail(device === 'Mobile' ? MobileLeagueDetail : LeagueDetail, 'Sports', sourceButton)
                  setLeague(nextLeague)
                },
                activation: {
                  partner: screenPartner, device: activationDevice, setDevice: setActivationDevice, phone, setPhone, selectPartner, ready: activatedPartners, confirmed: confirmedPartners,
                  openQr: () => openScreen(ActivationMobileQr),
                  openAisDemo: () => openScreen(ActivationAisSignIn),
                  openManualCheck: () => openScreen(ActivationManualCheck),
                  confirmAis: () => finishPartnerActivation(setActivatedPartners),
                  confirmWatch: () => finishPartnerActivation(setConfirmedPartners),
                },
                buyQuality, onBuyQuality: setBuyQuality, playbackRequested,
                selectedPlan, scheduledPlan, onSelectPlan: setSelectedPlan,
                planBackdrop: reviewFromCompare ? <ComparePlanDetails selectedPlan={getPlan(selectedPlan).id} /> : <SubscribedPackageDetails selectedPlan={getPlan(selectedPlan).id} />,
                onUpgrade: () => { setReviewFromCompare(screens[screen].Component === ComparePlanDetails); openScreen(ReviewPlanChange) },
                onManagePackage: () => openScreen(ManagePlanChange),
                onComparePlans: () => openScreen(ComparePlanDetails),
                onCancelSchedule: () => { setScheduledPlan(null); setSelectedPlan(null) },
                onBuy: () => { setBuyQuality('ultra'); setPlaybackRequested(false); openScreen(BuyDetails) },
                onWatchPurchase: () => { setPlaybackRequested(true); openScreen(ContentDetails) },
              }}
              onOpenList={() => openScreen(PackageList)} onChoosePackage={() => openPackageDetails(true)} />
          </div>
          <div className="preview-footer"><span><Icon name={spec.icon} size={16} /> {duo ? 'DUO' : device} <b>·</b> {spec.width} × {spec.height}</span>{device === 'TV' ? <span className="keyboard"><Icon name="keyboard" size={17} /> <kbd>↑ ↓ ← →</kbd> or <kbd>8 2 4 6</kbd> Move <kbd>Enter / 5</kbd> Select <kbd>Esc</kbd> Back</span> : <span>Tap or click to interact</span>}</div>
        </section>
      </div>
    </main>
  </>
}

createRoot(document.getElementById('root')).render(<App />)
