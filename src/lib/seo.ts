const DEFAULT_SITE_URL = 'https://nexustrioconsulting.co.ke'

const configuredSiteUrl = import.meta.env.VITE_SITE_URL?.trim()
export const SITE_ORIGIN = new URL(configuredSiteUrl || DEFAULT_SITE_URL).origin

export function canonicalUrl(pathname: string) {
  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/'
  return new URL(normalizedPath, `${SITE_ORIGIN}/`).href
}

export function serializeJsonLd(value: Record<string, unknown>) {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}
