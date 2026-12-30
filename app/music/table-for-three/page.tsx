import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'
import Player from '../Player'
import { album } from '../perfectly-innocent/record'

const title = 'TABLE FOR THREE · TAO HAI'
const description = 'A table for three by the pool. He’s thirsty. So are we. We both reach for the pitcher.'
const images = ['/music-art/table-for-three.webp']

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/music/table-for-three' },
  openGraph: { title, description, images, url: SITE_URL + '/music/table-for-three', type: 'website' },
  twitter: { card: 'summary_large_image', title, description, images },
}

export default function TableForThree() {
  return <Player album={album} initialTrack="table-for-three" />
}
