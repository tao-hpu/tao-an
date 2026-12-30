import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'
import Player from '../Player'
import { album } from '../perfectly-innocent/record'

const title = 'WHERE’S YOUR FRIEND? · TAO HAI'
const description = 'Two words in, I’d already planned our summer. Then he asked about my friend.'
const images = ['/music-art/wheres-your-friend.webp']

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/music/wheres-your-friend' },
  openGraph: { title, description, images, url: SITE_URL + '/music/wheres-your-friend', type: 'website' },
  twitter: { card: 'summary_large_image', title, description, images },
}

export default function WheresYourFriend() {
  return <Player album={album} initialTrack="wheres-your-friend" />
}
