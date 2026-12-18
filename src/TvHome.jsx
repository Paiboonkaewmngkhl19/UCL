import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CheckoutModal } from './Checkout'
import { ChampionsRail, FixturePreview, hotDealsItems, HotDealsRail, PackageOfferFlow, packages, TvGuideRail, tvGuide, tvGuidePrograms, getSportsLeague, leagueFixtures, leagues, LogoCard, Pagination, ProjectedRail, SportsImage } from './SportsMain'
import homeIcon from './assets/home/home.svg'
import guideIcon from './assets/home/guide.svg'
import sportsIcon from './assets/home/sports.svg'
import settingsIcon from './assets/home/settings.svg'
import playIcon from './assets/home/play.svg'
import './tv-home.css'
import { slideBy, slideTo, useFadeOnScroll } from './smoothScroll'

const navigation = [
  ['Search'], ['Home', homeIcon], ['TV Guide', guideIcon], ['Sports', sportsIcon],
  ['Movies'], ['News'], ['Settings', settingsIcon],
]
const matches = ['Chelsea vs Tottenham Hotspur', 'Songkhla FC vs Pattani FC', 'Italy vs Germany', 'Liverpool vs Arsenal', 'Liverpool vs Burnley']
const uefaMatches = leagueFixtures(getSportsLeague('champions'))
const demoReminders = ['เช้านี้...ที่หมอชิต', 'EPL 2025/26 Season', 'Born Pink World Tour: Singapore', 'Even if this love disappears tonight', 'Champagne Problem']
const homeSlides = [
  { title: packages[0].title + ' free 3 months', offer: true },
  { title: 'GODZILLAxKONG : The New Empire' },
  ...[...matches, ...demoReminders.slice(0, 4)].map(title => ({ title })),
]
const placeholders = (label, count = 8) => Array.from({ length: count }, (_, index) => label + ' ' + (index + 1))

export const homeRows = [
  { title: 'หมวดหมู่', kind: 'category', items: ['ช่องทีวี', 'กีฬา', 'หนัง & ซีรีส์', 'ข่าว'] },
  { title: 'แอป', kind: 'apps', items: ['Netflix', 'HBO Max', 'Disney+HS', 'Monomax', 'Prime', 'Viu', 'iQiyi'] },
  { title: 'รายการทีวีล่าสุด', kind: 'channel', items: placeholders('ช่อง', 7) },
  { title: 'TV Guide', kind: 'guide', items: [tvGuide, ...tvGuidePrograms] },
  { title: 'เตรียมตัวให้พร้อม แมตซ์เหล่านี้กำลังจะเริ่ม', kind: 'match', items: matches },
  { title: 'Reminder List', kind: 'match', items: demoReminders },
  { title: 'UEFA Champions League · LIVE & Upcoming', kind: 'uefa', items: uefaMatches },
  { title: 'League & Tournament', kind: 'leagues', items: leagues },
  { title: 'ไฮไลท์วันนี้', kind: 'poster', items: placeholders('ไฮไลท์') },
  { title: 'Short Drama', kind: 'poster', items: placeholders('Short Drama') },
  { title: 'ช่องยอดนิยม', kind: 'popular', items: placeholders('ช่อง', 10) },
  { title: 'Asanee-Wassan farewell concert', kind: 'landscape', items: placeholders('Concert', 5) },
  { title: 'Hot Deals', kind: 'deals', items: packages },
  { title: 'Thai league', kind: 'landscape', items: placeholders('Thai League', 5) },
  { title: 'Thai league', kind: 'landscape', items: placeholders('Thai League Highlights', 5) },
  { title: 'Banner', kind: 'banner', items: ['Banner'] },
  { title: 'แนะนำโดย MONOMAX', kind: 'poster', items: placeholders('MONOMAX') },
  { title: 'ซีรีส์', kind: 'series', items: [...placeholders('ซีรีส์', 6), 'ดูเพิ่มเติม'] },
  { title: 'ซีรีส์', kind: 'series', items: [...placeholders('ซีรีส์', 6), 'ดูเพิ่มเติม'] },
  { title: 'Grab The Mic', kind: 'grab', items: placeholders('Content Title', 7) },
]

export default function TvHome({ primaryRef, onOpenSports, onOpenMovies, onOpenLeague, onOpenMatch, offerClaimed, onClaimOffer, onOpenDealsList }) {
  const [slide, setSlide] = useState(0)
  const [saved, setSaved] = useState([])
  const [detail, setDetail] = useState(null)
  const [offer, setOffer] = useState(null)
  const [lastContent, setLastContent] = useState('home-play')
  const viewport = useRef(null)
  useFadeOnScroll(viewport, '.tv-home-row')
  const opener = useRef(null)
  const closeButton = useRef(null)
  const slides = offerClaimed ? homeSlides.slice(1) : homeSlides
  const current = slides[slide]
  const reminders = [...saved, ...demoReminders.filter(title => !saved.includes(title))]
  const rows = homeRows.map(row => row.items === demoReminders ? { ...row, items: reminders } :
    row.kind === 'deals' ? { ...row, items: hotDealsItems(offerClaimed) } : row)

  const [, , rowIndex, cardIndex] = lastContent.split('-')
  const focusedRow = rows[rowIndex]
  const previewItem = focusedRow?.items[cardIndex]
  const previewTitle = previewItem?.title ?? previewItem
  const uefaFocused = focusedRow?.kind === 'uefa'
  const offerBanner = !previewTitle && current.offer
  const previewPosition = Number(rowIndex) * 11 + Number(cardIndex) * 7

  useEffect(() => { if (detail) closeButton.current?.focus() }, [detail])

  function focusContent(id) {
    viewport.current?.parentElement.querySelector('[data-remote="' + id + '"]')?.focus({ preventScroll: true })
  }

  function showDetail(title, description = 'Mock content preview') {
    opener.current = document.activeElement.dataset.remote
    setDetail({ title, description })
  }

  function showOffer(source) {
    opener.current = document.activeElement.dataset.remote
    setOffer(source)
  }

  function closeDetail() {
    setOffer(null)
    setDetail(null)
    requestAnimationFrame(() => {
      focusContent(opener.current ?? 'home-play')
    })
  }

  function openCategory(title) {
    if (title === 'กีฬา' || title === 'Sports') onOpenSports()
    else if (onOpenMovies && (title === 'หนัง & ซีรีส์' || title === 'Movies')) onOpenMovies()
    else if (title === 'ช่องทีวี' || title === 'TV Guide') {
      const kind = title === 'TV Guide' ? 'guide' : 'channel'
      focusContent('home-row-' + rows.findIndex(row => row.kind === kind) + '-0')
    }
    else if (title === 'Home') focusContent('home-play')
    else showDetail(title)
  }

  function followFocus(event) {
    const id = event.target.closest('button[data-remote]')?.dataset.remote
    if (id && !id.startsWith('home-nav-')) setLastContent(id)
  }

  useLayoutEffect(() => {
    const view = viewport.current
    if (!previewTitle) {
      slideTo(view, 'top', 0)
      return
    }
    const button = view.querySelector('[data-remote="' + lastContent + '"]')
    if (!button) return
    const rect = button.getBoundingClientRect()
    const bounds = view.getBoundingClientRect()
    const scale = bounds.height / view.clientHeight
    const track = button.closest('.sports-track')
    const trackBounds = track.getBoundingClientRect()
    if (rect.left < trackBounds.left + 8 * scale) slideBy(track, 'left', (rect.left - trackBounds.left) / scale - 12)
    if (rect.right > trackBounds.right - 8 * scale) slideBy(track, 'left', (rect.right - trackBounds.right) / scale + 12)
    const rail = button.closest('.tv-home-row')
    slideBy(view, 'top', (rail.getBoundingClientRect().top - bounds.top) / scale - 14)
  }, [lastContent, previewTitle, detail])

  const screen = <article className="sports-main tv-home" data-card-preview={Boolean(previewTitle)}
    data-uefa-focused={uefaFocused} data-offer-banner={Boolean(offerBanner)} aria-label="TV Home" onFocus={followFocus}>
    {uefaFocused && <div className="sports-hero sports-hero-uefa" aria-hidden="true">
      <div className="sports-focus-background"><SportsImage name="trophy" /></div>
    </div>}
    <nav className="sports-sidebar" aria-label="TV navigation">
      {navigation.map(([title, icon], index) => <button type="button" key={title}
        aria-label={title} aria-current={title === 'Home' ? 'page' : undefined} data-remote={'home-nav-' + index}
        data-up={index > 0 ? 'home-nav-' + (index - 1) : undefined}
        data-down={index + 1 < navigation.length ? 'home-nav-' + (index + 1) : undefined}
        data-right={lastContent} onClick={() => openCategory(title)}>
        {icon ? <img src={icon} alt="" /> : <SportsImage name={title.toLowerCase()} />}
      </button>)}
    </nav>
    <section className="tv-home-hero" aria-label={previewTitle ? 'Focused content' : 'Featured content'}>
      {offerBanner && <SportsImage name="placeholder" className="tv-home-offer-art" />}
      {!previewTitle && !offerBanner && <img className="tv-home-hero-mark" src={playIcon} alt="" />}
      {previewTitle && !uefaFocused && <div key={lastContent} className={'sports-focus-background sports-layout-' + (previewPosition % 3)}
        style={{ '--tv-preview-crop': (previewPosition % 100) + '%' }} aria-hidden="true">
        <SportsImage name={previewItem?.image ?? 'placeholder'} />
      </div>}
      {uefaFocused ? <div className="sports-focus-summary sports-fixture-preview">
        <span className="sports-uefa-label">{previewItem.league}</span>
        <h2>{previewItem.title}</h2>
        <FixturePreview item={previewItem} />
      </div> : offerBanner ? <div className="sports-focus-summary tv-home-offer-summary">
        <h2>{current.title}</h2>
        <p>Offer for you</p>
      </div> : <h2>{previewTitle ?? current.title}</h2>}
      <div className="tv-home-controls" data-offer-banner={Boolean(offerBanner)} aria-hidden={Boolean(previewTitle)}>
        <div className={offerBanner ? "sports-promo-actions" : "tv-home-actions"}>
          <button type="button" className={offerBanner ? "sports-promo-subscribe" : "tv-home-primary"} ref={primaryRef} tabIndex={previewTitle ? -1 : 0} data-remote="home-play"
            data-left="home-nav-1" data-right={current.offer ? 'home-slide-' + slide : 'home-remind'} data-down="home-row-0-0"
            onClick={() => current.offer ? showOffer('banner') : showDetail(current.title, 'Playback preview')}>{current.offer ? 'Redeem' : 'Play'}</button>
          {!current.offer && <button type="button" tabIndex={previewTitle ? -1 : 0} data-remote="home-remind" data-left="home-play"
            data-right={'home-slide-' + slide} data-down="home-row-0-0" aria-pressed={saved.includes(current.title)}
            onClick={() => setSaved(items => items.includes(current.title)
              ? items.filter(title => title !== current.title) : [current.title, ...items])}>
            {saved.includes(current.title) ? 'Reminder Set' : 'Set Reminder'}
          </button>}
        </div>
        <Pagination items={slides} selected={slide} onSelect={setSlide} navigationFor={index => ({
          tabIndex: previewTitle ? -1 : 0,
          'data-remote': 'home-slide-' + index,
          'data-left': index === 0 ? (current.offer ? 'home-play' : 'home-remind') : 'home-slide-' + (index - 1),
          'data-right': index + 1 < slides.length ? 'home-slide-' + (index + 1) : undefined,
          'data-up': 'home-play', 'data-down': 'home-row-0-0',
        })} />
      </div>
    </section>
    <div className="tv-home-scroll" ref={viewport}>
      <div className="tv-home-rows">
        {rows.map(({ title, kind, items }, row) => {
          const textCard = kind === 'category' || kind === 'apps'
          const iconCard = ['channel', 'popular'].includes(kind)
          const withCaption = ['match', 'grab'].includes(kind)
          const heading = textCard || kind === 'banner' ? undefined : title
          const navigationFor = index => ({
            'data-remote': 'home-row-' + row + '-' + index,
            'data-left': index > 0 ? 'home-row-' + row + '-' + (index - 1) : 'home-nav-1',
            'data-right': index + 1 < items.length ? 'home-row-' + row + '-' + (index + 1) : undefined,
            'data-up': row === 0 ? 'home-play' : 'home-row-' + (row - 1) + '-' + Math.min(index, rows[row - 1].items.length - 1),
            'data-down': row + 1 < rows.length ? 'home-row-' + (row + 1) + '-0' : undefined,
          })
          if (kind === 'uefa') return <ChampionsRail key={kind} className="tv-home-row" items={items} focused={uefaFocused}
            navigationFor={navigationFor} onChoose={onOpenMatch} />
          if (kind === 'deals') return <HotDealsRail key={kind} className="tv-home-row tv-home-deals" items={items}
            showBackdrop={false} navigationFor={navigationFor}
            onChoose={item => item.type === 'package-list' ? onOpenDealsList() : item.offer ? showOffer('deals') : showDetail(item.title, item.price)} />
          if (kind === 'guide') return <TvGuideRail key={kind} className="tv-home-row tv-home-guide" navigationFor={navigationFor}
            onChoose={item => showDetail(item.title, item.next ? item.channel + ' · Next: ' + item.next.title :
              tvGuidePrograms.map(program => program.channel + ' · ' + program.title).join(' / '))} />
          if (kind === 'leagues') return <ProjectedRail key={kind} title={title} className="tv-home-row">
            {items.map((item, index) => <LogoCard key={item.id} item={item} navigationProps={navigationFor(index)}
              onChoose={league => onOpenLeague(league.id)} />)}
          </ProjectedRail>
          return <ProjectedRail key={row} title={heading} className={'tv-home-row tv-home-' + kind}>
            {items.map((item, index) => <button type="button" key={item} aria-label={item} {...navigationFor(index)}
              onClick={() => kind === 'category' ? openCategory(item) : showDetail(item)}>
              {textCard ? item : iconCard ? <span className="tv-home-icon-placeholder" /> :
                <span className="tv-home-media">
                  <SportsImage name="placeholder" />
                  <span>{kind === 'banner' || item === 'ดูเพิ่มเติม' ? item : ['poster', 'series', 'grab'].includes(kind) ? '2:3' : '16:9'}</span>
                </span>}
              {withCaption && <><strong>{item}</strong><small>Date / Time</small></>}
            </button>)}
          </ProjectedRail>
        })}
      </div>
    </div>
  </article>

  if (!detail) return <PackageOfferFlow active={Boolean(offer)} screen={screen} onClose={claimed => {
    if (claimed === true) {
      setSlide(0)
      onClaimOffer()
    }
    closeDetail()
  }} />
  return <CheckoutModal kind="confirm" title={detail.title} className="sports-details-modal" backdrop={screen}
    onKeyDown={event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        closeDetail()
      }
    }}>
    <p className="checkout-instructions">{detail.description}</p>
    <div className="checkout-actions"><button type="button" className="checkout-cancel" ref={closeButton} onClick={closeDetail}>Back</button></div>
  </CheckoutModal>
}
