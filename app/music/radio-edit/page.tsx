import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'
import Player from '../Player'
import { album } from '../perfectly-innocent/record'

const title = 'RADIO EDIT · TAO HAI'
const description = 'He brushed past me. I had a three-minute thought. “Nice shirt” was the radio edit.'
const images = ['/music-art/radio-edit.webp']

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/music/radio-edit' },
  openGraph: { title, description, images, url: SITE_URL + '/music/radio-edit', type: 'website' },
  twitter: { card: 'summary_large_image', title, description, images },
}

export default function RadioEdit() {
  return <Player album={album} initialTrack="radio-edit" />
}
