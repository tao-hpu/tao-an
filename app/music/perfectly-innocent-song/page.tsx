import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'
import Player from '../Player'
import { album } from '../perfectly-innocent/record'

const song = album.tracks.find(track => track.slug === 'perfectly-innocent-song')!
const title = song.title + ' · TAO HAI'
const description = song.tagline
const images = [song.cover]
const path = '/music/' + song.slug

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  openGraph: { title, description, images, url: SITE_URL + path, type: 'website' },
  twitter: { card: 'summary_large_image', title, description, images },
}

export default function PerfectlyInnocent() {
  return <Player album={album} initialTrack={song.slug} />
}
