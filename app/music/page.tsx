import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'
import ArtistLinks from './ArtistLinks'
import { FilmShelf } from './Films'
import ArtistMark from './ArtistMark'
import MusicEntry from './MusicEntry'
import RecordStage from './RecordStage'
import { album } from './perfectly-innocent/record'

const albums = [album]
const title = 'Albums & Films · TAO HAI'
const description = 'Listen to TAO HAI’s albums, read the lyrics and watch the music videos for MOTEL 419.'
const images = [album.cover]

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/music' },
  openGraph: { title, description, images, url: SITE_URL + '/music', type: 'website' },
  twitter: { card: 'summary_large_image', title, description, images },
}

export default function MusicIndex() {
  return (
    <MusicEntry album={album}><div className="catalog wrap">
      <header className="flex">
        <ArtistMark />
        <a className="home-return" href="/#after-hours">← Tao An</a>
      </header>
      <main id="main">
        <div className="shelf-heading flex">
          <h1>Albums</h1>
          <ArtistLinks />
        </div>
        <ul className="shelf">
          {albums.map(record => (
            <li key={record.slug}>
              <a href={'/music/' + record.slug} className="album-link">
                <RecordStage className="jacket">
                  <div className="platter" aria-hidden="true" />
                  <div className="sleeve">
                    <img src={record.cover} alt={record.alt} width={1280} height={1280} fetchPriority="high" />
                  </div>
                </RecordStage>
                <div className="jacket-info">
                  <h2>{record.title}</h2>
                  <p className="tagline">{record.tagline}</p>
                  <div className="open-record">
                    <span>Open album</span>
                    <svg width="26" height="20" viewBox="0 0 26 20" fill="none" aria-hidden="true">
                      <path d="M1 10h23m-8-8 8 8-8 8" stroke="currentColor" strokeWidth="1.8" />
                    </svg>
                    <small>{record.tracks.length} tracks</small>
                  </div>
                </div>
              </a>
            </li>
          ))}
        </ul>
        <FilmShelf album={album} />
      </main>
    </div></MusicEntry>
  )
}
