import radioEdit from '../radio-edit/recording.json'
import sheDidTheRest from '../she-did-the-rest/recording.json'
import aLittleLouder from '../a-little-louder/recording.json'
import wheresYourFriend from '../wheres-your-friend/recording.json'
import tableForThree from '../table-for-three/recording.json'
import offTheRecord from '../off-the-record/recording.json'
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
      cover: '/music-art/radio-edit.webp', print: '/music-art/radio-edit-print.webp',
      alt: 'A red label embroidered with RADIO EDIT and TAO HAI on a white shirt cuff.',
      audio: '/music-art/preview.mp3', recording: radioEdit,
      chapters: [
        { at: 0, name: 'Good manners' },
        { at: 37.91, name: 'Nice shirt' },
        { at: 137.0065 - radioEdit.previewStart, name: 'What I cut', visual: 'film' },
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
      cover: '/music-art/she-did-the-rest.webp', print: '/music-art/she-did-the-rest-print.webp',
      alt: 'A brass key with a red TAO HAI tag for room 419 on rumpled white sheets.',
      audio: '/music-art/she-did-the-rest.mp3', recording: sheDidTheRest,
      chapters: [
        { at: 0, name: 'The beat' },
        { at: 8.198, name: 'Chorus', visual: 'tag' },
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
      label: '/music-art/a-little-louder-label.svg',
      alt: 'Water drops on a red volume dial marked A LITTLE LOUDER on a poolside radio.',
      audio: '/music-art/a-little-louder.mp3', recording: aLittleLouder,
      chapters: [
        { at: 0, name: 'Bridge' },
        { at: 34.32, name: 'Again.', visual: 'dial' },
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
    {
      slug: 'wheres-your-friend', title: 'WHERE’S YOUR FRIEND?', length: 240.68,
      tagline: 'Two words in, I’d already planned our summer.',
      cover: '/music-art/wheres-your-friend.webp', print: '/music-art/wheres-your-friend-print.webp',
      alt: 'A red violin marked WHERE’S YOUR FRIEND? lies on a white towel by the pool.',
      audio: '/music-art/wheres-your-friend.mp3', recording: wheresYourFriend,
      chapters: [
        { at: 0, name: 'The buildup' },
        { at: 1.939, name: 'Where?', visual: 'strings' },
        { at: 34.1, name: 'Violin solo' },
        { at: 66.276, name: 'Again' },
      ],
      notes: <>
        <p>He leaned in by the pool. Two words in, I’d already planned our summer.</p>
        <blockquote className="quote">“Where’s your friend?”</blockquote>
        <p>I knew exactly where she was. I pointed the wrong way so he’d have to lean in again.</p>
        <p>She waved anyway.</p>
      </>,
    },
    {
      slug: 'table-for-three', title: 'TABLE FOR THREE', length: 222.8,
      tagline: 'Two hands on the pitcher. Nobody pours.',
      cover: '/music-art/table-for-three.webp', print: '/music-art/table-for-three-print.webp',
      alt: 'Three glasses of water and a red napkin embroidered with TABLE FOR THREE on a poolside table.',
      audio: '/music-art/table-for-three.mp3', recording: tableForThree,
      chapters: [
        { at: 0, name: 'One sip' },
        { at: 21.518, name: 'After you', visual: 'napkin' },
        { at: 40.379, name: 'Say when' },
        { at: 73.757, name: 'Footsie' },
      ],
      notes: <>
        <p>He said he was thirsty. She and I reached for the pitcher at the same time.</p>
        <blockquote className="quote">“After you.”<br />“No, after you.”</blockquote>
        <p>We were both after him.</p>
        <p>Under the table, his foot found mine. My best friend took one look at me and unfolded her napkin.</p>
      </>,
    },
    {
      slug: 'off-the-record', title: 'OFF THE RECORD', length: 117.2,
      tagline: 'Two looks could be an accident. The third one’s on me.',
      cover: '/music-art/off-the-record.webp', print: '/music-art/off-the-record-print.webp',
      alt: 'A red cowboy hat embroidered with OFF THE RECORD and TAO HAI on a white sun lounger beside an iced drink.',
      audio: '/music-art/off-the-record.mp3', recording: offTheRecord,
      chapters: [
        { at: 0, name: 'I counted twice' },
        { at: 13.02, name: 'On repeat' },
        { at: 46.55, name: 'My name?' },
        { at: 74.413, name: 'Big talk, cowboy', visual: 'cowboy' },
      ],
      notes: <>
        <p>He lifted his shirt to wipe his face. I counted six. I counted again, just to be sure.</p>
        <p>I told her to keep it down. She told him I had a <em>little</em> thing for him.</p>
        <blockquote className="quote">“A little?”</blockquote>
        <p>A whistle cut across the motel pool. I handed her my drink.</p>
      </>,
    },
  ],
} satisfies Album
