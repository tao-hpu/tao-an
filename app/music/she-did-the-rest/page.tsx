import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'
import Player from '../Player'
import { album } from '../perfectly-innocent/record'

const title = 'SHE DID THE REST · TAO HAI'
const description = 'I sent my best friend to get his number. She sent me three digits. Room 419.'
const images = ['/music-art/she-did-the-rest.webp']

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/music/she-did-the-rest' },
  openGraph: { title, description, images, url: SITE_URL + '/music/she-did-the-rest', type: 'website' },
  twitter: { card: 'summary_large_image', title, description, images },
}

export default function SheDidTheRest() {
  return <Player album={album} initialTrack="she-did-the-rest" />
}
