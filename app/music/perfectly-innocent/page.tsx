import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'
import Player from '../Player'
import { album } from './record'

const title = album.title + ' · TAO HAI'
const description = 'Good manners. Dirty mind. Listen to RADIO EDIT, SHE DID THE REST and A LITTLE LOUDER by TAO HAI.'
const images = [album.cover]
const path = '/music/' + album.slug

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  openGraph: { title, description, images, url: SITE_URL + path, type: 'website' },
  twitter: { card: 'summary_large_image', title, description, images },
}

export default function PerfectlyInnocent() {
  return <Player album={album} />
}
