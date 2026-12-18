import React, { useRef, useState } from 'react'
import { FixtureCard, leagueFixtures, leagues, ProjectedRail, SportsImage, UpcomingCountdown } from './SportsMain'
import LivePreviewPlayer from './LivePreviewPlayer'
import './match-detail.css'
import { slideBy, slideTo, useFadeOnScroll } from './smoothScroll'

export const sampleMatch = { title: 'Liverpool vs Arsenal', league: 'Premier League', time: '14:00' }

export function relatedMatchFixtures(item) {
  const competition = leagues.find(league => league.title === item.league)
  return competition ? leagueFixtures(competition) : [
    ['Liverpool vs Bournemouth', 'Live now'], [item.title, item.time],
    ['Liverpool vs Newcastle', '16:00'], ['Chelsea vs Tottenham', '21:00'],
    ['Manchester City vs Brighton', '22:00'],
  ].map(([title, time], id) => ({ title, time, id, league: item.league }))
}

export default function MatchDetail({ match = null, primaryRef, onBack, onOpenMatch, offerClaimed, onClaimOffer, onOpenDealsList, returnPosition }) {
  const item = match ?? sampleMatch
  const live = !item.format && item.time === 'Live now'
  const watchNow = !live && !item.format ? item.watchNow : null
  const actions = live ? ['Watch Live', 'Add to My List'] :
    item.format ? ['Get Access', 'Add to My List'] : [watchNow ? 'Watch' : 'Get Access', 'Set Reminder', 'Add to My List']
  const related = relatedMatchFixtures(item)
  const teams = item.title.split(' vs ')
  const [reminders, setReminders] = useState({})
  const [saved, setSaved] = useState({})
  const [player, setPlayer] = useState(returnPosition?.id === 'preview-more' ? 'offers' : item.openLive ? 'preview' : null)
  const view = useRef(null)
  useFadeOnScroll(view, '.sports-rail')
  const matchKey = item.league + ':' + item.title + ':' + (item.format ?? 'match')
  const kickoff = item.time === 'Starting soon' || live ? '22:00' : item.time

  function stopPlayback() {
    if (item.openLive) { onBack(); return }
    setPlayer(null)
    requestAnimationFrame(() => primaryRef.current?.focus({ preventScroll: true }))
  }

  function followFocus(event) {
    const viewport = view.current
    const { remote } = event.target.dataset
    if (!remote) return
    const track = event.target.closest('.sports-track')
    if (track) {
      const button = event.target.getBoundingClientRect()
      const bounds = track.getBoundingClientRect()
      const scale = bounds.width / track.clientWidth
      if (button.right > bounds.right) slideBy(track, 'left', (button.right - bounds.right) / scale + 16)
      if (button.left < bounds.left) slideBy(track, 'left', (button.left - bounds.left) / scale - 16)
    }
    if (remote.startsWith('match-archive-')) {
      const rail = event.target.closest('.sports-rail')
      const bounds = viewport.getBoundingClientRect()
      slideBy(viewport, 'top', (rail.getBoundingClientRect().top - bounds.top) / (bounds.height / viewport.clientHeight))
    } else slideTo(viewport, 'top', 0)
  }

  const page = <article className="sports-main match-detail" aria-label="Match Detail" onFocus={followFocus}>
    <div ref={view} className="match-detail-scroll">
      <header className="match-detail-hero">
        <SportsImage name="placeholder" className="match-detail-art" />
        <button type="button" className="match-detail-back" aria-label="Back from Match Detail"
          data-remote="match-back" data-down="match-action-0" onClick={onBack}>‹</button>
        <div className="match-detail-info">
          <h1 className="match-detail-teams">
            {teams.map((team, index) => <React.Fragment key={team}>
              {index > 0 && <span className="match-detail-vs">VS</span>}
              <span className="match-detail-team"><span aria-hidden="true">{team.slice(0, 2).toUpperCase()}</span>{team}</span>
            </React.Fragment>)}
          </h1>
          <div className="sports-preview-badges">
            <SportsImage name="premium" className="sports-preview-premium" />
            <span className="sports-preview-tag">ช่อง 501: Monomax1</span>
            <span className="sports-preview-tag">{item.league}</span>
          </div>
          {item.format ? <p>{item.format === 'highlights' ? 'Highlight' : 'Rerun'}</p> : <>
            <p>Starting: <time>7 ก.พ. 69 · {kickoff} น.</time></p>
            {live ? <span className="sports-preview-live">LIVE</span>
              : <UpcomingCountdown key={matchKey} startingSoon={item.time === 'Starting soon'} />}
            {watchNow && <p className="match-detail-watch-now"><span className="sports-preview-live">LIVE</span> Now on this channel: <strong>{watchNow}</strong></p>}
          </>}
          <div className="match-detail-actions">
            {actions.map((label, index) => <button key={label} type="button" ref={index === 0 ? primaryRef : undefined}
              data-remote={'match-action-' + index} data-left={index ? 'match-action-' + (index - 1) : undefined}
              data-right={index < actions.length - 1 ? 'match-action-' + (index + 1) : undefined}
              data-up="match-back" data-down="match-related-0"
              aria-pressed={label === 'Set Reminder' ? !!reminders[matchKey] : label === 'Add to My List' ? !!saved[matchKey] : undefined}
              onClick={() => {
                if (label === 'Watch Live' || label === 'Watch') setPlayer('preview')
                if (label === 'Get Access') setPlayer('access')
                if (label === 'Set Reminder') setReminders(current => ({ ...current, [matchKey]: !current[matchKey] }))
                if (label === 'Add to My List') setSaved(current => ({ ...current, [matchKey]: !current[matchKey] }))
              }}>{label === 'Set Reminder' && reminders[matchKey] ? 'Reminder Set' :
                label === 'Add to My List' && saved[matchKey] ? 'Added to My List' : label}</button>)}
          </div>
        </div>
      </header>
      <ProjectedRail title="Live & Upcoming Match">
        {related.map((fixture, index) => <FixtureCard key={fixture.id} item={fixture} mode="live" onChoose={next => {
          onOpenMatch(next)
          primaryRef.current?.focus({ preventScroll: true })
        }} navigationProps={{
          'data-remote': 'match-related-' + index, 'data-up': 'match-action-0', 'data-down': 'match-archive-0',
          'data-left': index ? 'match-related-' + (index - 1) : undefined,
          'data-right': index + 1 < related.length ? 'match-related-' + (index + 1) : undefined,
        }} />)}
      </ProjectedRail>
      {['highlights', 'reruns'].map((format, index) => <ProjectedRail key={format} title={index ? 'Rerun' : 'Highlight'}>
        <FixtureCard item={item} mode={format}
          onChoose={() => {
            onOpenMatch({ ...item, format })
            primaryRef.current?.focus({ preventScroll: true })
          }} navigationProps={{
            'data-remote': 'match-archive-' + index,
            'data-up': index ? 'match-archive-0' : 'match-related-0',
            'data-down': index ? undefined : 'match-archive-1',
          }} />
      </ProjectedRail>)}
    </div>
  </article>

  return player ? <LivePreviewPlayer sponsored={live && item.sponsoredPreview} title={watchNow ?? item.title} playbackLabel={item.format === 'highlights' ? 'Highlight' : item.format === 'reruns' ? 'Rerun' : live || watchNow ? 'LIVE' : item.league} skipPreview={player === 'access'} initialOffers={player === 'offers'} onBack={stopPlayback} offerClaimed={offerClaimed}
    onClaimOffer={onClaimOffer} onOpenDealsList={onOpenDealsList} /> : page
}
