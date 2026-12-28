import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'
import ArtistMark from './ArtistMark'

const title = 'TAO HAI · Perfectly Innocent'
const description = 'Good manners. Dirty mind. Listen to Radio Edit, the first single by TAO HAI.'
const images = ['/music-art/perfectly-innocent.webp']

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/music' },
  openGraph: { title, description, images, url: SITE_URL + '/music', type: 'website' },
  twitter: { card: 'summary_large_image', title, description, images },
}

export default function MusicIndex() {
  return (
    <div className="catalog wrap">
      <header className="flex">
        <a className="home-return" href="/#after-hours">← Back to Tao An</a>
        <ArtistMark />
      </header>
      <main id="main" className="collection">
        <figure>
          <img src="/music-art/perfectly-innocent.webp" alt="TAO HAI at dusk, looking over his glass at a white sleeve." width={1280} height={1280} />
        </figure>
        <div className="catalog-side">
          <h1>PERFECTLY<br /><span>INNOCENT</span></h1>
          <p className="tagline">Good manners. Dirty mind.</p>
          <ol aria-label="Tracks">
            <li>
              <a href="/music/radio-edit" className="album-track">
                <span className="mono">01</span>
                <img src="/music-art/thumb.webp" width={52} height={52} alt="" />
                <span className="track-name">Radio Edit<small>Listen to the 90-second preview</small></span>
                <time className="mono" dateTime="PT4M54S">04:54</time>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7" /></svg>
              </a>
            </li>
            <li className="next-track">
              <span className="mono">02</span>
              <span>Who’s Cheating on Who?</span>
              <small>In the studio</small>
            </li>
          </ol>
        </div>
      </main>
    </div>
  )
}
