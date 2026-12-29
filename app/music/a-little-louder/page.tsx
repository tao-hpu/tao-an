import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'
import Player from '../Player'
import { album } from '../perfectly-innocent/record'

const title = 'A LITTLE LOUDER · TAO HAI'
const description = 'I heard him the first time. I just wanted to hear that little breath he took before he spoke.'
const images = ['/music-art/a-little-louder.webp']

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/music/a-little-louder' },
  openGraph: { title, description, images, url: SITE_URL + '/music/a-little-louder', type: 'website' },
  twitter: { card: 'summary_large_image', title, description, images },
}

export default function ALittleLouder() {
  return <Player album={album} initialTrack="a-little-louder" />
}
