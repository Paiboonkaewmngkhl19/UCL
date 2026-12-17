import React from 'react'
import LivePreviewPlayer from './LivePreviewPlayer'

// Board screens for the TV "Player" flow: the live player on its own, and the same player with the Mini-EPG open.
const match = { title: 'Bayern München vs Arsenal', playbackLabel: 'LIVE' }

export function LivePlayerScreen({ onBack, offerClaimed, onClaimOffer, onOpenDealsList }) {
  return <LivePreviewPlayer {...match} onBack={onBack} offerClaimed={offerClaimed} onClaimOffer={onClaimOffer} onOpenDealsList={onOpenDealsList} />
}

export function MiniEpgScreen({ onBack, offerClaimed, onClaimOffer, onOpenDealsList }) {
  return <LivePreviewPlayer {...match} initialEpg onBack={onBack} offerClaimed={offerClaimed} onClaimOffer={onClaimOffer} onOpenDealsList={onOpenDealsList} />
}
