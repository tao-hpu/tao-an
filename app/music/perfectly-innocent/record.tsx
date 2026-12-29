import radioEdit from '../radio-edit/recording.json'
import sheDidTheRest from '../she-did-the-rest/recording.json'
import aLittleLouder from '../a-little-louder/recording.json'
import type { Album } from '../Player'

export const album = {
  slug: 'perfectly-innocent',
  title: 'PERFECTLY INNOCENT',
  tagline: 'Good manners. Dirty mind.',
  cover: '/music-art/perfectly-innocent.webp',
  alt: 'TAO HAI at dusk, looking over his glass at a white sleeve.',
  tracks: [
    {
      slug: 'radio-edit', title: 'RADIO EDIT', length: 294,
      tagline: 'I said two words. The rest is on this record.',
      cover: '/music-art/radio-edit.webp',
      alt: 'A red label embroidered with RADIO EDIT and TAO HAI on a white shirt cuff.',
      audio: '/music-art/preview.mp3', recording: radioEdit, radioEditVideo: true,
      chapters: [
        { at: 0, name: 'Good manners' },
        { at: 37.91, name: 'Nice shirt' },
        { at: 137.0065 - radioEdit.previewStart, name: 'What I cut' },
        { at: 75.18, name: 'Half off' },
      ],
      notes: <>
        <p>There’d been nothing but ice in my glass for ten minutes. I took another sip.</p>
        <p>White cotton, sleeves rolled twice. He put a hand on the small of my back to squeeze past. By the time I opened my mouth, I’d cut a three-minute thought down to two words.</p>
        <blockquote className="quote">“Nice shirt.”</blockquote>
        <p>I let the bassline do the rest of the talking. Then he told me he got the shirt half off.</p>
      </>,
    },
    {
      slug: 'she-did-the-rest', title: 'SHE DID THE REST', length: 182.76,
      tagline: 'I asked for his number. She sent me 419.',
      cover: '/music-art/she-did-the-rest.webp',
      alt: 'A brass key with a red TAO HAI tag for room 419 on rumpled white sheets.',
      audio: '/music-art/she-did-the-rest.mp3', recording: sheDidTheRest,
      chapters: [
        { at: 0, name: 'The beat' },
        { at: 8.198, name: 'Chorus' },
        { at: 35.821, name: 'Bridge' },
        { at: 75.184, name: 'For three?' },
      ],
      notes: <>
        <p>He looks at her the way I look at him. I send my best friend over to get his number. She sends me a room number instead.</p>
        <blockquote className="quote">Room 419.</blockquote>
        <p>Then she calls. I hear him. I hang up. She calls right back.</p>
        <p>The worst part? I almost call my best friend to tell her what my best friend did.</p>
      </>,
    },
    {
      slug: 'a-little-louder', title: 'A LITTLE LOUDER', length: 275,
      tagline: 'One hand to my ear. One on the dial.',
      cover: '/music-art/a-little-louder.webp',
      alt: 'Water drops on a red volume dial marked A LITTLE LOUDER on a poolside radio.',
      audio: '/music-art/a-little-louder.mp3', recording: aLittleLouder,
      chapters: [
        { at: 0, name: 'Bridge' },
        { at: 34.32, name: 'Again.' },
        { at: 36.695, name: 'Chorus' },
        { at: 73.649, name: 'Outro' },
      ],
      notes: <>
        <p>He leaned in, hair still wet from the pool, and asked me a question. I heard every word.</p>
        <blockquote className="quote">“Sorry?”</blockquote>
        <p>There was this little breath he took just before he spoke. I wanted to hear it again.</p>
        <p>So I cupped one hand to my ear. With the other, I turned the music up.</p>
      </>,
    },
  ],
} satisfies Album
