import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const LOCALES = ['en', 'ku']
// Search engines know "ku" for Kurdish, not "ckb"; Facebook writes Sorani as cb_IQ.
const LANG = { en: 'en', ku: 'ckb' }
const HREFLANG = { en: 'en', ku: 'ku' }
const OG_LOCALE = { en: 'en_US', ku: 'cb_IQ' }

// Loaded during the build, not imported at the top, so editing the data does not restart the dev server.
const load = (file) => import(pathToFileURL(join(ROOT, file)).href)

const escapeHtml = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const git = (...args) => {
  try {
    return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    return ''
  }
}

// The day of the last commit that touched the files. A shallow clone does not know it.
function lastChange(...paths) {
  return git('rev-parse', '--is-shallow-repository') === 'false' ? git('log', '-1', '--format=%cs', '--', ...paths) : ''
}

const script = (graph) =>
  `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`

function setContent(html, attribute, name, value) {
  const pattern = new RegExp(`(<meta ${attribute}="${name}" content=")[^"]*`)
  if (!pattern.test(html)) throw new Error(`index.html has no <meta ${attribute}="${name}">`)
  return html.replace(pattern, (match, start) => start + escapeHtml(value))
}

export async function readSite() {
  const [{ PROFILE, SERVICES, STATIC_PROJECTS }, { CASE_STUDIES }, { BRAND, PAGE_META, SITE_URL, withBrand }, { pathFor }, { localized }, { TRANSLATIONS }] =
    await Promise.all([
      load('src/data/profile.js'),
      load('src/data/caseStudies.js'),
      load('src/data/seo.js'),
      load('src/i18n/paths.js'),
      load('src/i18n/localize.js'),
      load('src/i18n/translations.js'),
    ])

  const address = (locale, path) => SITE_URL + pathFor(locale, path)
  const projectOf = (study) => STATIC_PROJECTS.find((item) => item.id === study.projectId)
  const studyPath = (study) => `/projects/${study.slug}/`
  const text = (tag, value) => (value ? `<${tag}>${escapeHtml(value)}</${tag}>` : '')
  const list = (items) => `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
  const link = (href, label) => `<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`

  const organization = {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#biodev`,
    name: BRAND,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/icon-512.png`,
    email: PROFILE.email,
    telephone: PROFILE.phoneDisplay.replace(/\s/g, ''),
    founder: { '@id': `${SITE_URL}/#person` },
    address: { '@type': 'PostalAddress', addressLocality: 'Ranya', addressRegion: 'Kurdistan Region', addressCountry: 'IQ' },
  }
  const person = (locale) => ({
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: 'Mahmood Faqe',
    alternateName: ['Mahmood Khdir Faqe Rasul', 'Mahmood Khdir', 'مەحموود فەقێ', 'مەحموود خدر فەقێ ڕەسوڵ'],
    url: address(locale, '/'),
    image: `${SITE_URL}/photo.jpg`,
    jobTitle: localized(PROFILE, 'role', locale),
    affiliation: { '@type': 'CollegeOrUniversity', name: 'University of Raparin', url: 'https://uor.edu.krd' },
    knowsLanguage: ['ckb', 'ar', 'en'],
    sameAs: [PROFILE.github, PROFILE.orcid, PROFILE.facebook].filter(Boolean),
  })

  // What the page says, for readers and search engines without JavaScript.
  const footer = (locale, path) => {
    const other = locale === 'en' ? 'ku' : 'en'
    return [
      text('h2', TRANSLATIONS[locale].contact.title),
      `<p>${link(`tel:${organization.telephone}`, PROFILE.phoneDisplay)}, ${link(`mailto:${PROFILE.email}`, PROFILE.email)}</p>`,
      `<p>${link(pathFor(locale, '/'), BRAND)}, ${link(pathFor(locale, '/cv/'), TRANSLATIONS[locale].nav.cv)}, ${link(pathFor(other, path), other === 'ku' ? 'کوردی' : 'English')}</p>`,
    ].join('')
  }
  const homeBody = (locale) => [
    text('h1', `${BRAND}: ${locale === 'ku' ? 'مەحموود فەقێ' : 'Mahmood Faqe'}`),
    text('p', localized(PROFILE, 'role', locale)),
    text('p', localized(PROFILE, 'about', locale)),
    text('h2', TRANSLATIONS[locale].services.title),
    ...SERVICES.map((item) => text('h3', localized(item, 'title', locale)) + text('p', localized(item, 'description', locale))),
    text('h2', TRANSLATIONS[locale].project.title),
    ...STATIC_PROJECTS.map((item) => {
      const study = CASE_STUDIES.find((entry) => entry.projectId === item.id)
      const name = localized(item, 'nama', locale)
      const href = study ? pathFor(locale, studyPath(study)) : item.preview_url
      return `<h3>${href ? link(href, name) : escapeHtml(name)}</h3>${text('p', localized(item, 'deskripsi', locale))}`
    }),
    footer(locale, '/'),
  ].join('')
  const cvBody = (locale) => [
    text('h1', PROFILE.fullName),
    text('p', localized(PROFILE, 'role', locale)),
    text('p', localized(PROFILE, 'affiliation', locale)),
    text('p', localized(PROFILE, 'about', locale)),
    footer(locale, '/cv/'),
  ].join('')
  const studyBody = (study, locale) => {
    const words = TRANSLATIONS[locale].caseStudy
    return [
      text('h1', localized(projectOf(study), 'nama', locale)),
      text('p', localized(study, 'summary', locale)),
      text('h2', words.brief),
      text('p', localized(study, 'brief', locale)),
      text('h2', words.built),
      ...study.built.map((group) => text('h3', localized(group, 'title', locale)) + list(localized(group, 'items', locale))),
      text('h2', words.approach),
      list(localized(study, 'approach', locale)),
      text('h2', words.outcome),
      text('p', localized(study, 'outcome', locale)),
      footer(locale, studyPath(study)),
    ].join('')
  }

  const codeOfPages = ['src/data', 'src/i18n', 'src/components', 'src/pages']
  const covers = STATIC_PROJECTS.map((item) => item.file).filter((file) => file?.startsWith('/projects/'))
  const pages = [
    {
      path: '/',
      meta: (locale) => PAGE_META.home[locale],
      image: '/og-cover.jpg',
      images: ['/og-cover.jpg', '/photo.jpg', ...covers],
      changed: lastChange(...codeOfPages, 'public/projects'),
      body: homeBody,
      graph: (locale) => [
        {
          '@type': 'WebSite',
          '@id': `${SITE_URL}/#website`,
          name: BRAND,
          alternateName: ['BioDev - Mahmood Faqe', 'Mahmood Faqe', 'biio.dev'],
          url: `${SITE_URL}/`,
          inLanguage: ['en', 'ckb'],
          publisher: { '@id': organization['@id'] },
        },
        organization,
        person(locale),
      ],
    },
    {
      path: '/cv/',
      meta: (locale) => PAGE_META.cv[locale],
      image: '/og-cover.jpg',
      images: [],
      changed: lastChange('src/data/profile.js', 'src/pages/CvPage.jsx'),
      body: cvBody,
      graph: (locale) => [{ '@type': 'ProfilePage', url: address(locale, '/cv/'), inLanguage: LANG[locale], mainEntity: person(locale) }],
    },
    ...CASE_STUDIES.map((study) => {
      const folder = `/projects/${study.slug}`
      const pictures = [study.hero, ...study.gallery].map((image) => `${folder}/${image.name}${image.kind === 'phone' ? '' : '-1600'}.webp`)
      return {
        path: studyPath(study),
        meta: (locale) => ({ title: withBrand(localized(projectOf(study), 'nama', locale)), description: localized(study, 'summary', locale) }),
        image: `${folder}/og.jpg`,
        images: pictures.filter((file) => existsSync(join(ROOT, 'public', file))),
        changed: lastChange('src/data/caseStudies.js', `public${folder}`),
        body: (locale) => studyBody(study, locale),
        graph: (locale) => {
          const name = localized(projectOf(study), 'nama', locale)
          const url = address(locale, studyPath(study))
          return [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: BRAND, item: address(locale, '/') },
                { '@type': 'ListItem', position: 2, name, item: url },
              ],
            },
            {
              '@type': 'CreativeWork',
              name,
              url,
              description: localized(study, 'summary', locale),
              image: `${SITE_URL}${folder}/og.jpg`,
              inLanguage: LANG[locale],
              creator: { '@type': 'Person', name: 'Mahmood Faqe', url: `${SITE_URL}/` },
              publisher: { '@type': 'Organization', name: BRAND, url: `${SITE_URL}/` },
            },
          ]
        },
      }
    }),
  ]

  return { SITE_URL, address, pages }
}

const alternates = (address, path) => [
  ...LOCALES.map((locale) => [HREFLANG[locale], address(locale, path)]),
  ['x-default', address('en', path)],
]

function render(template, { address }, page, locale) {
  const { title, description } = page.meta(locale)
  const url = address(locale, page.path)
  const image = address('en', page.image)

  let html = template.replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(title)}</title>`)
  html = html.replace(/<html[^>]*>/, `<html lang="${LANG[locale]}"${locale === 'ku' ? ' dir="rtl"' : ''}>`)
  html = html.replace(/<link rel="canonical"[^>]*>/, () =>
    [
      `<link rel="canonical" href="${url}">`,
      ...alternates(address, page.path).map(([code, href]) => `<link rel="alternate" hreflang="${code}" href="${href}">`),
    ].join('\n    '),
  )
  for (const [attribute, name, value] of [
    ['name', 'description', description],
    ['property', 'og:url', url],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:locale', OG_LOCALE[locale]],
    ['property', 'og:image', image],
    ['property', 'og:image:alt', title],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    ['name', 'twitter:image', image],
  ]) {
    html = setContent(html, attribute, name, value)
  }
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => script(page.graph(locale)))
  return html.replace(/<noscript>[\s\S]*?<\/noscript>/, () => `<noscript><div style="max-width:50rem;margin:auto;padding:24px">${page.body(locale)}</div></noscript>`)
}

function sitemap({ SITE_URL, address, pages }) {
  const entries = pages.flatMap((page) =>
    LOCALES.map((locale) =>
      [
        '  <url>',
        `    <loc>${address(locale, page.path)}</loc>`,
        ...(page.changed ? [`    <lastmod>${page.changed}</lastmod>`] : []),
        ...alternates(address, page.path).map(([code, href]) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${href}"/>`),
        ...page.images.map((file) => `    <image:image><image:loc>${SITE_URL}${file}</image:loc></image:image>`),
        '  </url>',
      ].join('\n'),
    ),
  )
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n')
}

// GitHub Pages has no rewrites: unknown addresses get 404.html, a copy of the app, and every
// real page gets a file of its own in both languages, so it answers 200 with its own title.
export function pages() {
  return {
    name: 'pages',
    apply: 'build',
    async writeBundle({ dir }) {
      const template = readFileSync(join(dir, 'index.html'), 'utf8')
      const site = await readSite()

      writeFileSync(join(dir, '404.html'), template.replace('<meta name="robots" content="max-image-preview:large">', '<meta name="robots" content="noindex">'))
      for (const page of site.pages) {
        for (const locale of LOCALES) {
          const folder = join(dir, new URL(site.address(locale, page.path)).pathname)
          mkdirSync(folder, { recursive: true })
          writeFileSync(join(folder, 'index.html'), render(template, site, page, locale))
        }
      }
      writeFileSync(join(dir, 'sitemap.xml'), sitemap(site))
    },
  }
}
