// Only the configured HTTPS deployment may count a visit. Copies of the
// hosted files can also be opened on a preview server or another origin.
(() => {
  const { site, measurementId } = document.currentScript.dataset
  const home = new URL(site)
  if (location.origin !== home.origin || document.getElementById('reso-google-tag')) return
  const path = location.pathname.replace(/\/index\.html$/, '/').replace(/\/?$/, '/')
  if (path !== home.pathname) return

  window.dataLayer = window.dataLayer || []
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments) }
  window.gtag('js', new Date())
  // One automatic page view per load. Keep route offsets out of page reports.
  window.gtag('config', measurementId, { page_title: document.title, page_location: site })

  const tag = document.createElement('script')
  tag.id = 'reso-google-tag'
  tag.async = true
  tag.referrerPolicy = 'origin'
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId)
  document.head.append(tag)
})()
