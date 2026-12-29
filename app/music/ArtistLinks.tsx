const profiles = [
  { name: 'QQ Music', href: 'https://y.qq.com/n/ryqq_v2/singer/0029RPja1tRRuQ', icon: '/music-art/qq-music.ico' },
  { name: 'Qishui Music', href: 'https://music.douyin.com/qishui/share/artist?artist_id=7724433402828654592', icon: '/music-art/qishui-music.png' },
]

export default function ArtistLinks() {
  return (
    <div className="artist-links" role="group" aria-label="TAO HAI on streaming platforms">
      {profiles.map(({ name, href, icon }) => (
        <a key={name} href={href} target="_blank" rel="noopener noreferrer"
          aria-label={name + ' · TAO HAI (opens in a new tab)'}>
          <img src={icon} width={22} height={22} alt="" />
          {name}
          <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none">
            <path d="M3 13 13 3M4 3h9v9" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </a>
      ))}
    </div>
  )
}
