# Tao An's Space

Personal site of [Tao An](https://tao.fim.ai): research, projects, open
source, and web-native research notes with interactive figures.

Built with Next.js (App Router, static export) and deployed to GitHub Pages via
GitHub Actions.

## Development

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # static export to out/
pnpm serve      # serve out/ locally
```

## Structure

- The home page introduces Tao An, features four papers (two on mobile) and
  links to a memory benchmark at `#explore`. About and News follow, with older
  news in a collapsible archive.
- After hours in About opens TAO HAI at `/music`. Desktop browsers with
  WebGL 2 and a viewport of at least 960 × 580 open Motel 419. Smaller
  screens open the album shelf, also available at `/music?view=albums`.
  The desktop check-in percentage counts completed steps. WebGL, the 3D module,
  the album cover and each label, the record, the room and a verified render
  each count once. A blank frame retries before the player falls back to Album.
  A stalled renderer in a visible tab gets five seconds after room setup.
  A 25-second startup deadline also covers stalled downloads.
  The shelf and direct album links skip check-in. Keep the 1280 px covers
  for liner notes. For a photographic label export a 512 px WebP alongside
  its cover and set the song’s print field. A separate label takes priority.
  In the room, click the record or the red switch to play, drag the stylus
  to seek, and pick a track on the motel stationery. The brass key plays
  SHE DID THE REST. Each track occupies a band on one pressing. The arm lifts,
  moves and lowers before the selected preview starts at its first sample.
  Drag the stylus across bands to cue a different track at a specific position.
  Hover a row on the printed track list to see the full title and duration.
  The pool, floating ice, bubbles, leaves and swim shorts move at rest
  unless the listener prefers reduced motion. The stems pivot in the pot
  and the swim shorts stay pinned at the rail. Keep the window end of
  the rail clear of the leaves throughout their sway. The leaves cast
  shadows but skip the desk's cached shadow map when shading the blades.
  Fixed frames both walls. The violin, bow and door hanger hang on the left.
  The navy swim shorts dry on the brass rail on the right. Use the 12-inch
  record as the scale reference for interior props, including the 59 cm
  violin and 74 cm bow. The cm helper in motelParts.ts converts to scene units.
  Explore keeps the camera between the side walls. The third cinematic shot
  cuts to the pool to show the one-storey courtyard from water level.
  The windows open onto eight furnished rooms. The furniture shares a
  static mesh with baked lamplight. One continuous roof covers the three
  wings. The ridges beyond the roof share a single terrain mesh.
  Camera opens in Fixed. Choose Explore to drag to orbit, Shift-drag to pan
  and scroll to zoom. Fixed or Escape restores the original framing.
  Cinematic is opt-in. It cycles through six level shots, about 19 seconds
  each, and holds on the sleeve during a lyric visual. Click the scene or
  press Escape to leave the sequence. Reduced motion disables Cinematic.
  In Fixed or Explore, the drink and button play RADIO EDIT. The tag flips
  with SHE DID THE REST. The swim shorts and floats play A LITTLE LOUDER.
  The violin plays WHERE’S YOUR FRIEND? and the napkin plays TABLE FOR THREE.
  The red cowboy hat above the swim shorts opens the official OFF THE RECORD
  video (MOTEL 419, chapter 06). The track list still plays its 90-second preview.
  Films opens the chapter list. The album shelf and the track page also offer
  a direct play button. Opening a video pauses the needle and preserves the
  preview position. Closing the dialog or returning to the list stops the video.
  Add each published chapter's film data to the corresponding track in
  `app/music/perfectly-innocent/record.tsx`. Use the horizontal poster, the
  film runtime and the official video IDs. The player loads only on request.
  YouTube is the default. The player remembers a switch to Bilibili
  for the current tab session. Opening the external video pauses the modal.
  YouTube keeps its position. Bilibili reloads with autoplay disabled at an
  estimated position, which may differ after buffering, seeking or pausing.
  Click the red glasses case for EXACTLY MY TYPE. At “Black frames,
  pink pool” the lenses catch a glint and the pool lining turns pale
  pink beneath the water. The room lighting stays the same.
  Click the ice bucket for OUT BACK, the cassette player for SAVE ME
  THIS DANCE or the desk bell for the title track. The bell compresses
  on press, springs back on release and follows the eight hits leading
  into “Nine songs.”
  The note under the napkin opens the same local keypad as the desk phone.
  Dial 419 and press # to play the whisper from the second preview.
  Try both sunglasses, the sunscreen cap and the reversible door sign.
  For each release register a new object by slug in `app/music/keepsakes.ts`.
  Add it with the matching track and keep earlier objects in the room.
  Check the actual hit area after any change to the camera or props.
  Select the sleeve or Album to inspect the record. TH-01 returns to the
  room without restarting playback. The turntable shares the same audio
  element, lyric cues and language selection as the album player.
  `/music/perfectly-innocent` opens the album player. Direct links to
  `/music/radio-edit`, `/music/she-did-the-rest`, `/music/a-little-louder`,
  `/music/wheres-your-friend`, `/music/table-for-three`, `/music/off-the-record`,
  `/music/exactly-my-type`, `/music/out-back`, `/music/save-me-this-dance` and
  `/music/perfectly-innocent-song` open the player with that track selected.
  Add `?view=th01` for the listening room on
  desktop. Switching tracks updates the URL in place. Playback begins
  on request and cycles through all previews in album order. The final
  song leads back to RADIO EDIT. Pause stops the cycle. Both player
  views share a single audio element across track changes.
  The shelf and player share TAO HAI’s QQ Music and Qishui Music profile
  links in `app/music/ArtistLinks.tsx`. Both open in a new tab.
  Album and track details live in `app/music/perfectly-innocent/record.tsx`.
  The record peeks out of the album sleeve until the first preview starts.
  It slides out to reveal the selected song’s label and stays out on pause.
  The player loads a Three.js model on demand. Drag to turn the sleeve or
  use Flip to see the track list. Slide out reveals the disc without playing.
  Put back pauses playback. Arrow keys turn the sleeve, Enter flips it and
  Home resets the view. The label and engraving turn under fixed lights.
  The shelf and browsers without WebGL 2 use the CSS artwork with mouse tilt.
  Reduced motion skips the animations and keeps the playback controls.
  In Tracks or on the album page, select a chapter marked Visual to play its
  sleeve insert. What I cut plays the original silent clip. The first chorus
  of SHE DID THE REST flips a 419 key tag. Again. in A LITTLE LOUDER turns
  the volume dial. WHERE’S YOUR FRIEND? lights the strings of a red violin.
  In TABLE FOR THREE, three glasses answer the chorus on a red napkin.
  In OFF THE RECORD the red hat tips at “Big talk, cowboy.” A third star
  lights up as he sings “Watch me make it three.”
  The last four prints follow the two lenses of the sunglasses, the ice
  machine countdown, the broken left speaker and the nine-song confession.
  Each print follows the track’s lyric timestamps. Pair new tracks with one
  short, song-specific visual and mark its chapter in the album record.
  Check the sleeve front and back, printed track list and stylus positions.
  Covers and 90-second previews live in `public/music-art/`. RADIO EDIT includes
  a silent video. SHE DID THE REST uses the final 90 seconds of version Z
  (01:32.760–03:02.760), the Room 419 cover and 74 timed bilingual lines.
  The excerpt includes 30 lines and the original explicit lyric.
  A LITTLE LOUDER uses the final 90 seconds of version A (03:05–04:35).
  The printed record uses a separate flat red dial in
  `public/music-art/a-little-louder-label.svg`. The cover photo is unchanged.
  Its 86 timed bilingual lines include the repeated first post-chorus.
  The preview opens with a short hum before the first of 28 playable lines.
  WHERE’S YOUR FRIEND? uses 01:51.90–03:21.90 of version E. Its 40 bilingual
  lines include 15 in the preview, with the violin solo at 00:34.
  TABLE FOR THREE uses 00:30.54–02:00.54 of version H. Its 51 bilingual lines
  include 34 in the preview. Both excerpts have short fades at the edges.
  OFF THE RECORD uses 00:11.60–01:41.60 of version M with short fades.
  Its 34 bilingual lines include 32 in the preview. The website uses
  the red cowboy hat artwork.
  EXACTLY MY TYPE uses 00:09.79–01:39.79 of I (38 of 68 lines).
  Its Mandarin lines have an English translation in the English column
  and their original words in the Chinese column. The sleeve follows the
  sung language. OUT BACK uses 00:10.01–01:40.01 of X (27 of 37 lines).
  SAVE ME THIS DANCE uses 00:37.54–02:07.54 of K (21 of 49 lines).
  PERFECTLY INNOCENT uses 01:32.86–03:02.86 of G (18 of 36 lines),
  ending with the question that leads back to RADIO EDIT.
  The player and lyrics open in English. “Show Chinese” adds translations to
  the lyrics and both players without interrupting playback.
  In album mode, scroll past the deck during playback to see the mini player.
  Both waveforms seek within the same preview by click, drag or arrow keys.
  In each `recording.json`, `lines[].at` and `previewStart` use seconds from
  the start of the full track. Full lyrics shows all track times. Preview
  subtracts `previewStart` for the player and shows only the playable lines.
  Chapter buttons use seconds from the start of the excerpt. The optional
  full-track time `lines[].until` clears a caption before an instrumental break.
  Keep full masters, private drafts and production settings outside this repo.
- `app/research/` lists publications, patents and academic service. Entries in
  `publications.ts` supply the paper links, interactive notes, BibTeX and
  additional resources.
- `app/articles/` contains one `page.mdx` per note. Register notes in
  `registry.ts` for the archive, citation metadata, BibTeX and the sitemap
  in `app/sitemap.ts`. The site has no RSS feed.
- `app/articles/selected-notes.tsx` links three figure previews to heading
  IDs generated by `rehype-slug`. Check those links when renaming headings.
  The home page, Articles preview and full benchmark explorer share the
  accuracy data in `lib/memory-accuracy.ts`. Long notes use a sidebar on
  wide screens and a collapsible outline on smaller ones.
- `app/building/` presents products, deployments and media coverage. The
  FIM One preview in `public/images/` comes from the
  [FIM One repository](https://github.com/fim-ai/fim-one/blob/main/assets/screenshot-dag-planner.png).
- `app/opensource/` groups courses, merged pull requests and tools. Both
  `#upstream-contributions` and the legacy `#contributions` point to the PR list.
- The four index pages share `components/SectionHeader.tsx`. Global styles
  and light/dark themes live under `app/styles/`, imported by
  `app/globals.css`. Articles, Building and Open Source keep page-specific
  styles in CSS modules alongside their pages.

Legacy URLs from the previous static site (`/research.html` etc.) keep working:
the export writes `research.html` style files that GitHub Pages serves at both
`/research` and `/research.html`.

## Deployment

Pushes to `main` trigger `.github/workflows/deploy.yml`, which builds the
static export and publishes it to GitHub Pages. The repository's Pages setting
must be set to "GitHub Actions" as the source.

## License

Content is licensed under
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/):
attribution required, non-commercial, share-alike. Code is provided as-is;
feel free to learn from it.
