import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'
import Player from '../Player'
import { album } from '../perfectly-innocent/record'

const title = 'OFF THE RECORD · TAO HAI'
const description = 'A whistle cuts across the motel pool. I hand her my drink. Two looks could be an accident. The third one’s on me.'
const images = ['/music-art/off-the-record.webp']

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/music/off-the-record' },
  openGraph: { title, description, images, url: SITE_URL + '/music/off-the-record', type: 'website' },
  twitter: { card: 'summary_large_image', title, description, images },
}

export default function OffTheRecord() {
  return <Player album={album} initialTrack="off-the-record" />
}
