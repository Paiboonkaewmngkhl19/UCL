import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { getSportsLeague, getSportsTeam, leagueFixtures, liveLeagueIds, mobileDetailRails, mobileSportsRails, packages, promotions, seeAllPackages, SportsCampaignPrices, SportsImage } from './SportsMain'
import { relatedMatchFixtures, sampleMatch } from './MatchDetail'
import LivePreviewPlayer from './LivePreviewPlayer'
import './mobile-home.css'
import { scrollBehavior } from './smoothScroll'

const offer = packages[0]
const offerTitle = offer.title + ' · ' + offer.price
const sportsSlides = promotions.map(promotion => promotion.title)
const heroSlides = [offerTitle, 'Godzilla vs Kong', 'UEFA Champions League', 'Short Drama']
const uclMatches = leagueFixtures(getSportsLeague('champions'))
const placeholders = (label, count = 6) => Array.from({ length: count }, (_, index) => label + ' ' + (index + 1))
const liveMatches = [
  ['Liverpool vs Bournemouth', 'Premier League'],
  ['Chelsea vs Djurgården', 'UEFA Conference League'],
  ['Barcelona vs Inter', 'UEFA Champions League'],
].map(([title, league]) => ({ title, league, time: 'Live now', date: '16 Aug 2025' }))
const upcomingMatches = [
  { title: 'Chelsea vs Tottenham Hotspur', league: 'Premier League', time: 'Starting soon', date: 'Today 16:00' },
  { title: 'Songkhla FC vs Pattani FC', league: 'Thai League 3', time: '21:00' },
  { title: 'Liverpool vs Arsenal', league: 'Premier League', time: '22:00' },
]
const reminders = [
  { title: 'เช้านี้...ที่หมอชิต', time: 'Starting soon', date: 'Today 16:00' },
  { title: 'เปิดบ้าน', time: '18:00' },
  { title: 'EPL 2025/26 Season', time: '21:00' },
]
const channels = ['ช่อง 3 HD', 'ช่อง 7 HD', 'ไทยรัฐ TV 32', 'MONO29']
const premiumChannels = ['HBO', 'MONO29 Music Station', 'Cartoon Network', 'AXN']

export const mobileRows = [
  { title: 'ที่เพิ่งรับชมล่าสุด', kind: 'channel', items: premiumChannels },
  { title: 'ฟุตบอลถ่ายทอดสด', kind: 'live', items: liveMatches },
  { title: 'League & Tournament', kind: 'leagues', items: ['premier-league', 'thai', 'chang-fa-cup', 'champions'].map(getSportsLeague) },
  { title: 'ดูบอลสดฟรี', kind: 'channel', items: channels },
  { title: 'เตรียมตัวให้พร้อม แมตช์เหล่านี้กำลังจะเริ่ม', kind: 'match', items: upcomingMatches },
  { title: 'Reminder List', kind: 'reminder', items: reminders },
  { title: 'UEFA Champions League · LIVE & Upcoming', kind: 'ucl', items: uclMatches },
  { title: 'ละครแนะนำของ Free flow', kind: 'poster', items: placeholders('Free flow') },
  { title: 'ฮอทดีล', kind: 'landscape', items: [offer, ...placeholders('Hot Deal'), seeAllPackages] },
  { title: 'พรีเมียมทีวี', kind: 'channel', items: premiumChannels },
  { title: 'เรื่องจากคุณหมอ ดราม่า โรแมนติก', kind: 'poster', items: placeholders('เรื่องแนะนำ') },
  { title: 'รับชมซีรีส์แสนสนุกบน MONOMAX', kind: 'poster', items: placeholders('MONOMAX') },
  { title: 'ฟินกับหนังและซีรีส์บน HBO MAX', kind: 'poster', items: placeholders('HBO Max') },
  { title: 'การ์ตูน', kind: 'poster', items: placeholders('การ์ตูน') },
  { title: 'Action', kind: 'poster', items: placeholders('Action') },
]
const categories = [['All Channels', 'channel'], ['Sports', 'live'], ['Movies', 'poster'], ['More', 'leagues']]

function MobileFixtureCard({ item, reminder, onChoose }) {
  const live = item.time === 'Live now'
  const date = item.date ?? (live ? 'Today' : 'Today ' + (item.time === 'Starting soon' ? '22:00' : item.time))
  return <button type="button" className="mobile-fixture-card" onClick={event => onChoose(item, event.currentTarget)}>
    <span className="mobile-fixture-media">
      <SportsImage name="placeholder" className="mobile-fixture-art" />
      <SportsImage name="premium" className="mobile-fixture-premium" />
      <SportsImage name="placeholder" className="mobile-fixture-channel" />
      {live ? <span className="mobile-fixture-live" aria-label="LIVE"><SportsImage name="live" /></span>
        : <span className="mobile-fixture-time">{item.time === 'Starting soon'
          ? <>เริ่มใน <b>04</b> : <b>59</b> : <b>59</b></> : date}</span>}
    </span>
    <strong>{item.title}</strong>
    <span className="mobile-fixture-date">{date}{reminder && <span aria-label="ตั้งเตือนแล้ว">🔔</span>}</span>
  </button>
}

export function MobileSports(props) {
  return <MobileHome {...props} sports />
}

export function MobileLeagueDetail(props) {
  return <MobileHome {...props} sports leagueDetail={getSportsLeague(props.league)} />
}

export function MobileTeamDetail(props) {
  return <MobileHome {...props} sports leagueDetail={getSportsLeague(props.league)} teamDetail={getSportsTeam(props.team)} />
}

export function MobileMatchDetail(props) {
  return <MobileHome {...props} sports matchDetail={props.match ?? sampleMatch} />
}

export default function MobileHome({ offerClaimed, onClaimOffer, sports = false, duo = false, leagueDetail, teamDetail, matchDetail, onBack, onOpenLeague, onOpenTeam, onOpenMatch, onOpenSports, onOpenHome, onOpenMobilePackages, onOpenMobilePlayerPackages, onOpenMobileDeals, onOpenMatchSchedule, onLandscapeChange, showMatchSchedule, showLeagueLive, returnPosition }) {
  const [player, setPlayer] = useState(returnPosition?.id === 'preview-more' ? 'offers' : matchDetail?.openLive ? 'preview' : null)
  const [selection, setSelection] = useState(null)
  const [slide, setSlide] = useState(0)
  const [saved, setSaved] = useState([])
  const [claimStep, setClaimStep] = useState(null)
  const [code, setCode] = useState('')
  const [toast, setToast] = useState(false)
  const [sport, setSport] = useState(returnPosition?.sport ?? 'All')
  const [menu, setMenu] = useState(sports ? 'Sports' : 'All Channels')
  const slides = sports ? sportsSlides : offerClaimed ? heroSlides.slice(1) : heroSlides
  const [reminded, setReminded] = useState(false)
  const replayLabel = matchDetail?.format === 'highlights' ? 'Highlight' : matchDetail?.format === 'reruns' ? 'Rerun' : null
  const matchLive = !replayLabel && matchDetail?.time === 'Live now'
  const watchNow = replayLabel ? null : matchDetail?.watchNow
  const replayKey = matchDetail?.title + ':' + matchDetail?.format
  const rails = matchDetail ? [
    { id: 'matches', title: 'LIVE & Upcoming Match', kind: 'live', items: relatedMatchFixtures(matchDetail) },
    { id: 'highlights', title: 'Highlight', kind: 'highlight', mode: 'highlights', items: [matchDetail] },
    { id: 'reruns', title: 'Rerun', kind: 'landscape', mode: 'reruns', items: [matchDetail] },
  ] : leagueDetail ? mobileDetailRails(leagueDetail, teamDetail?.title) : sports ? mobileSportsRails(sport, showMatchSchedule, duo) : mobileRows
  const detailTitle = matchDetail?.title ?? teamDetail?.title ?? leagueDetail?.title
  const duoLanding = duo && sports && !detailTitle
  const featured = slides[slide]
  const isSaved = saved.includes(featured)
  const promotion = sports && !detailTitle ? promotions[slide] : null
  const feed = useRef(null)
  const confirm = useRef(null)
  const claimSource = useRef(null)

  useLayoutEffect(() => {
    if (!feed.current || returnPosition?.feedTop == null) return
    const rail = [...feed.current.querySelectorAll('[data-mobile-rail]')].find(
      element => element.dataset.mobileRail === returnPosition.mobileRail,
    )
    const track = rail?.querySelector('.mobile-home-track')
    if (track) track.scrollLeft = returnPosition.trackLeft ?? 0
    feed.current.scrollTop = returnPosition.feedTop
    track?.children[returnPosition.mobileCard]?.focus({ preventScroll: true })
  }, [returnPosition, player])

  useEffect(() => {
    if (code.length === 4) confirm.current?.focus({ preventScroll: true })
  }, [code.length])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(false), 4000)
    return () => window.clearTimeout(timer)
  }, [toast])

  function openClaim(event) {
    claimSource.current = event.currentTarget
    setCode('')
    setClaimStep('otp')
  }

  function confirmClaim(event) {
    event.preventDefault()
    if (code.length !== 4) return
    onClaimOffer()
    setSlide(0)
    setClaimStep(null)
    setToast(true)
  }

  function cancelClaim() {
    setClaimStep(null)
    requestAnimationFrame(() => claimSource.current?.focus({ preventScroll: true }))
  }

  if (player && matchDetail) return <LivePreviewPlayer mobile onLandscapeChange={onLandscapeChange} title={watchNow ?? matchDetail.title}
    playbackLabel={replayLabel ?? (matchLive || watchNow ? 'LIVE' : matchDetail.league)}
    sponsored={matchLive && matchDetail.sponsoredPreview} skipPreview={player === 'access'} initialOffers={player === 'offers'}
    onBack={matchDetail.openLive ? onBack : () => setPlayer(null)} offerClaimed={offerClaimed} onClaimOffer={onClaimOffer}
    onOpenDealsList={event => onOpenMobilePlayerPackages(event.currentTarget)} />

  return <article className={'mobile-home' + (duoLanding ? ' duo-sports' : '')} aria-label={matchDetail ? "Mobile Match Detail" : teamDetail ? "Mobile Team Detail" : leagueDetail ? "Mobile League Detail" : sports ? "Mobile Sports" : "Mobile Home"}>
    <div className="mobile-home-feed" ref={feed} inert={Boolean(claimStep)}>
      {detailTitle ? <header className="mobile-league-header">
        <button type="button" className="mobile-league-back" aria-label="Back" onClick={onBack}>
          <SportsImage name="league-back-icon" />
        </button>
        <strong>{detailTitle}</strong>
      </header> : <header className="mobile-home-header">
        <div className="mobile-home-top">
          <strong>AIS PLAY</strong>
          <div className="mobile-home-tools">
            {[['Cast', '▱'], ['Messages', '✉'], ['Search', '⌕']].map(([label, icon]) =>
              <button type="button" key={label} aria-label={label} onClick={() => setSelection(label)}>
                <span aria-hidden="true">{icon}</span>
              </button>)}
          </div>
        </div>
        <nav aria-label="Browse Home">
          {(duoLanding ? [['All Channels', 'channel'], ['Sports', 'live'], ['News', 'channel'], ['Movies', 'poster']] : categories).map(([label, kind]) => <button type="button" key={label} aria-current={menu === label ? 'page' : undefined}
            onClick={() => {
              setMenu(label)
              if (label === 'Sports' && !sports) onOpenSports()
              else if (label === 'All Channels' && sports) onOpenHome()
              else feed.current.querySelector('[data-kind="' + kind + '"]')?.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() })
            }}>{label}</button>)}
        </nav>
      </header>}
      {matchDetail ? <section className="mobile-match-hero" aria-label="Match information">
        <SportsImage name="placeholder" className="mobile-match-art" />
        <div className="mobile-match-info">
          <h1>{matchDetail.title}</h1>
          <p>{matchDetail.league} · ช่อง 501: Monomax1</p>
          <strong>{replayLabel ?? (matchLive ? 'LIVE' : matchDetail.time === 'Starting soon' ? 'Upcoming · Starting soon' + (matchDetail.date ? ' · ' + matchDetail.date : '') : 'Upcoming · ' + (matchDetail.date ?? 'Today ' + matchDetail.time))}</strong>
          {watchNow && <p>Now on this channel: {watchNow}</p>}
          <div className="mobile-match-actions">
            <button type="button" onClick={() => setPlayer(matchLive || watchNow ? 'preview' : 'access')}>
              {matchLive ? 'Watch Live' : watchNow ? 'Watch' : 'Get Access'}
            </button>
            {replayLabel && <button type="button" aria-pressed={saved.includes(replayKey)}
              onClick={() => setSaved(items => items.includes(replayKey) ? items.filter(item => item !== replayKey) : [...items, replayKey])}>
              {saved.includes(replayKey) ? 'Added to My List' : 'Add to My List'}
            </button>}
            {!matchLive && !replayLabel && <button type="button" aria-pressed={reminded}
              onClick={() => setReminded(value => !value)}>{reminded ? 'Reminder Set' : 'Set Reminder'}</button>}
          </div>
        </div>
      </section> : leagueDetail ? <section className="mobile-league-hero" aria-label={teamDetail ? "Team information" : "League information"}>
        {(teamDetail || leagueDetail.id === 'champions') &&
          <SportsImage name={teamDetail ? "placeholder" : "trophy"} className="mobile-ucl-art" />}
        <div className="mobile-league-intro">
          <h1>{detailTitle}</h1>
          <p>{teamDetail ? 'Follow ' + detailTitle + ' for live matches, upcoming fixtures, highlights and replays.'
            : 'Live matches, upcoming fixtures, highlights and replays'}</p>
        </div>
      </section> : <section className="mobile-home-hero" aria-label="Featured content" data-sales={Boolean(promotion?.offer && !duoLanding)}>
        {duoLanding ? <div className="duo-feature-art" aria-hidden="true" /> : promotion && <SportsImage name={promotion.image} className="mobile-sports-promotion" />}
        {promotion?.offer && !duoLanding && <SportsCampaignPrices />}
        <div className="mobile-home-feature">
          {duoLanding && <small>FEATURED</small>}
          <h1>{featured}</h1>
          {promotion && <p>{promotion.detail}</p>}
          {promotion ? <div>
            {promotion.offer && !duoLanding && <button type="button" onClick={onOpenMobilePackages}>Subscribe</button>}
            <button type="button" onClick={() => feed.current.querySelector('[data-kind="live"]')?.scrollIntoView({ block: 'start', behavior: scrollBehavior() })}>Explore</button>
            {promotion.offer && duoLanding && <button type="button" onClick={onOpenMobilePackages}>Subscribe</button>}
          </div> : featured === offerTitle ? <div>
            <button type="button" onClick={openClaim}>Redeem</button>
          </div> : <div>
            <button type="button" onClick={() => setSelection(featured)}><span aria-hidden="true">▶</span><span>เล่น</span></button>
            <button type="button" aria-pressed={isSaved} onClick={() => setSaved(items => isSaved
              ? items.filter(title => title !== featured) : [...items, featured])}>
              <span aria-hidden="true">{isSaved ? '✓' : '+'}</span><span>{isSaved ? 'บันทึกแล้ว' : 'รายการของฉัน'}</span>
            </button>
          </div>}
        </div>
        <div className="mobile-home-pagination" aria-label="Featured items">
          {slides.map((title, index) => <button type="button" key={title} aria-label={title}
            aria-pressed={slide === index} onClick={() => setSlide(index)}><span aria-hidden="true" /></button>)}
        </div>
      </section>}
      {rails.map(({ id, title, kind, mode, items }, row) => <section className="mobile-home-rail"
        data-kind={kind} data-mobile-rail={id ?? row} key={id ?? row} aria-label={title}>
        {kind === 'ucl' && <SportsImage name="trophy" className="mobile-ucl-art" />}
        {(sports || kind !== 'leagues') && <h2>{title}</h2>}
        <div className="mobile-home-track">
          {items.filter(item => !offerClaimed || item !== offer).map(item => {
            if (['live', 'match', 'reminder', 'ucl'].includes(kind)) return <MobileFixtureCard key={item.title} item={item}
              reminder={kind === 'reminder'} onChoose={(fixture, button) => {
                if (kind !== 'reminder') {
                  const sponsoredPreview = id === 'live' && items[1] === fixture && fixture.time === 'Live now'
                  onOpenMatch(sponsoredPreview ? { ...fixture, sponsoredPreview } : fixture, button)
                }
                else setSelection(fixture.title)
              }} />
            const label = item === 'All' ? 'All Sport' : typeof item === 'string' ? item : item.title
            const textTile = kind === 'channel' || kind === 'sports'
            const imageOnly = ['highlight', 'team', 'leagues'].includes(kind)
            const liveLeague = sports && showLeagueLive && kind === 'leagues' && liveLeagueIds.includes(item.id)
            return <button type="button" key={item.id ?? label} aria-label={liveLeague ? label + ' · LIVE' : imageOnly ? label : undefined} aria-pressed={kind === 'sports' ? item === sport : undefined}
              data-sport={kind === 'sports' ? item : undefined}
              onClick={event => {
                if (item === seeAllPackages) onOpenMobileDeals(event.currentTarget)
                else if (item === offer) openClaim(event)
                else if (id === 'schedule') onOpenMatchSchedule(event.currentTarget)
                else if (kind === 'sports') setSport(item)
                else if (mode === 'highlights' || mode === 'reruns') onOpenMatch({ ...item, format: mode }, event.currentTarget)
                else if (kind === 'leagues') onOpenLeague(item.id, event.currentTarget)
                else if (leagueDetail && kind === 'team') onOpenTeam(label, leagueDetail.id, event.currentTarget)
                else setSelection(label)
              }}>
              <span className="mobile-home-tile" aria-hidden={item !== offer}>
                {kind === 'guide' ? item.channel : kind === 'leagues' && item.image ? <SportsImage name={item.image} /> : textTile || item === seeAllPackages ? label : '▧'}
                {liveLeague && <small className="sports-league-live">LIVE</small>}
                {item === offer && <span className="mobile-home-offer-tag">{offer.offer}</span>}
              </span>
              {!imageOnly && (textTile ? <span className="mobile-home-sr">{label}</span> : <span>{label}</span>)}
              {kind === 'guide' && <small>Next: {item.next.title}</small>}
              {item.price && <small>{item.price}</small>}
            </button>
          })}
        </div>
      </section>)}
    </div>
    <nav className="mobile-home-bottom" aria-label="Mobile navigation" inert={Boolean(claimStep)}>
      {(duoLanding ? ['Home', 'TV', 'Shorts', 'My List', 'Settings'] : ['Home', 'TV', 'My List', 'Settings']).map((label, index) => <button type="button" key={label}
        aria-current={index === 0 && !sports ? 'page' : undefined} onClick={() => {
          if (index === 0 && sports) onOpenHome()
          else if (index === 0) feed.current.scrollTo({ top: 0, behavior: scrollBehavior() })
          else if (index === 1) feed.current.querySelector(sports ? '[data-kind="live"]' : '[data-kind="channel"]').scrollIntoView({ block: 'nearest', behavior: scrollBehavior() })
          else setSelection(label === 'My List' && saved.length ? saved.join(' · ') : label)
        }}><span aria-hidden="true">{({ Home: '⌂', TV: '▣', Shorts: 'ϟ', 'My List': '▤', Settings: '⚙' })[label]}</span><span>{label}</span></button>)}
    </nav>
    {selection && <div className="mobile-home-selection" role="dialog" aria-label={selection}>
      <strong>{selection}</strong>
      <button type="button" autoFocus onClick={() => setSelection(null)}>ปิด</button>
    </div>}
    {claimStep && <div className="mobile-claim" role="dialog" aria-modal="true" aria-labelledby="mobile-claim-title"
      onKeyDown={event => { if (event.key === 'Escape') cancelClaim() }}>
      <form className="mobile-claim-sheet" onSubmit={confirmClaim}>
        <button className="mobile-claim-back" type="button" onClick={cancelClaim}>‹ Back</button>
        <h2 id="mobile-claim-title">{offer.title}</h2>
        <p>ฟรี 3 เดือน หลังจากนั้น 99 บาท/เดือน จนกว่าจะยกเลิก</p>
        <label htmlFor="mobile-claim-code">กรอกรหัส OTP 4 หลัก</label>
        <input id="mobile-claim-code" autoFocus inputMode="none" autoComplete="one-time-code" value={code}
          onChange={event => setCode(event.target.value.replace(/[^0-9]/g, '').slice(0, 4))} />
        <small>เบอร์มือถือ 092-XXX-6953</small>
        <button className="mobile-claim-confirm" type="submit" ref={confirm} disabled={code.length !== 4}>ยืนยัน</button>
        <div className="mobile-claim-keys" role="group" aria-label="แป้นตัวเลข OTP">
          {'1234567890'.split('').map(digit => <button type="button" key={digit}
            onClick={() => setCode(value => (value + digit).slice(0, 4))}>{digit}</button>)}
          <button type="button" aria-label="ลบตัวเลข" onClick={() => setCode(value => value.slice(0, -1))}>⌫</button>
        </div>
      </form>
    </div>}
    {toast && <div className="mobile-claim-toast" role="status">
      <strong>✓ เปิดใช้งานแพ็กเกจสำเร็จ</strong><span>รับชม PLAY Premium ฟรี 3 เดือน</span>
    </div>}
  </article>
}
