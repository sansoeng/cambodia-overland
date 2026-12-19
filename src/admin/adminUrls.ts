const PRODUCTION_ORIGIN = 'https://cambodiaoverlandtravel.com'
const STAGING_ORIGIN = 'https://staging.cambodiaoverlandtravel.com'

const onAdminHost = () => location.hostname.startsWith('admin.')

export const publicSiteUrl = (path = '/') => (onAdminHost() ? `${PRODUCTION_ORIGIN}${path}` : path)

export const previewSiteUrl = (path = '/', staged = false) => {
  if (!onAdminHost()) return path
  return `${staged ? STAGING_ORIGIN : PRODUCTION_ORIGIN}${path}`
}
