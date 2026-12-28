'use client'

import { usePathname } from 'next/navigation'

/** The listening pages have their own header, navigation and footer. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const path = usePathname()?.replace(/\.html$/, '')
  return path === '/music' || path?.startsWith('/music/') ? null : children
}
