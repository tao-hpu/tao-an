/** Custom lettering on a woven label, with the last stitch trailing off the cuff. */
export default function ArtistMark() {
  return (
    <svg className="brand" viewBox="0 0 260 76" role="img" aria-label="TAO HAI" width="140" height="41">
      <g transform="translate(1 9) rotate(-2)">
        <path fill="currentColor" d="M0 0h226v60H0z" />
        <path d="M10 3v54M216 3v54" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2" strokeDasharray="4 4" />
        <g fill="#fff" fillRule="evenodd" transform="translate(1.1 0) scale(.96 1) skewX(-5)">
          <path d="M21 12h32v9H42v27H31V21H21z" />
          <path d="M44 48 58 12h13l13 36H72l-1.8-6.2H57.5L55.4 48zm16-14h8l-4-13z" />
          <path d="M101 11c11.4 0 19 7.8 19 19s-7.6 19-19 19-19-7.8-19-19 7.6-19 19-19zm0 9c-5 0-8 4-8 10s3 10 8 10 8-4 8-10-3-10-8-10z" />
          <path d="M129 12h11v13h11V12h11v36h-11V34h-11v14h-11z" />
          <path d="m163 48 13.5-36h13l13 36H191l-2-6.2h-12.5l-2 6.2zm16-14h8l-4-13z" />
          <path d="M204 12h11v36h-11z" />
        </g>
      </g>
      <path d="M222 51c21 0 34-24 21-25-14-1-20 40 15 32" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" />
    </svg>
  )
}
