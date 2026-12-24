import './artwork.js'
import { tickets, venue } from './config.js'

const select = selector => document.querySelector(selector)
const title = select('#title')
function fitTitle() {
  for (const line of title.children) {
    // Measure untransformed glyphs, including fallback fonts and Safari rounding.
    const ratio = Math.min(1, (title.clientWidth - 2) / line.offsetWidth)
    line.style.setProperty('--fit', String(ratio))
  }
}
const titleObserver = new ResizeObserver(fitTitle)
titleObserver.observe(title)
for (const line of title.children) titleObserver.observe(line)
fitTitle()

async function revealHero() {
  const splash = select('.splash')
  if (!splash) return
  const urls = new Set()
  const pending = [
    document.fonts.load('400 64px Bebas', title.textContent),
    document.fonts.load('800 29px Manrope', 'Живые тропики'),
  ]
  // Read only painted first-screen layers. Vite resolves their production paths.
  const critical = '.hero, .hero *, .vine, .down i, .paper, [data-art="arrows"] i'
  for (const node of document.querySelectorAll(critical)) {
    if (node instanceof HTMLImageElement) {
      pending.push(node.decode())
      continue
    }
    for (const pseudo of [null, '::before', '::after']) {
      const style = getComputedStyle(node, pseudo)
      if (pseudo && style.content === 'none') continue
      for (const value of [style.backgroundImage, style.maskImage || style.webkitMaskImage]) {
        for (const match of (value || '').matchAll(/url\(["']?([^"')]+)["']?\)/g)) urls.add(match[1])
      }
    }
  }
  for (const url of urls) {
    const image = new Image()
    image.src = url
    pending.push(image.decode())
  }
  let timeout
  await Promise.race([
    Promise.allSettled(pending),
    new Promise(resolve => { timeout = setTimeout(resolve, 7500) }),
  ])
  clearTimeout(timeout)
  fitTitle()
  splash.classList.add('ready')
  setTimeout(() => splash.remove(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 360)
}
revealHero().catch(() => select('.splash')?.remove())

const toggle = select('.toggle')
const nav = select('#navigation')

function menu(open) {
  toggle.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('open', open)
}

toggle.onclick = () => menu(!nav.classList.contains('open'))
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) menu(false)
})
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) menu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    menu(false)
    toggle.focus()
  }
})
matchMedia('(max-width: 900px)').onchange = () => menu(false)

const route = venue.routeUrl || 'https://yandex.ru/maps/?text=' + encodeURIComponent(venue.address)
for (const link of document.querySelectorAll('.directions, .map')) {
  link.href = route
  if (!venue.routeUrl) link.title = 'Найти адрес ТЦ в Яндекс Картах'
}

const sales = select('#sales')
const priceFields = document.querySelectorAll('[data-price]')
const rubles = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 })
let incomplete = false
for (const field of priceFields) {
  const value = tickets.prices[field.dataset.price]
  if (Number.isFinite(value) && value >= 0) {
    field.textContent = rubles.format(value) + ' ₽'
  } else {
    incomplete = true
    field.setAttribute('aria-label', 'Цена уточняется')
  }
}

const purchase = select('.purchase')
if (tickets.sale === 'online' && URL.canParse(tickets.paymentUrl) &&
    new URL(tickets.paymentUrl).protocol === 'https:') {
  const checkout = document.createElement('a')
  checkout.className = purchase.className
  checkout.href = tickets.paymentUrl
  checkout.textContent = purchase.textContent
  purchase.replaceWith(checkout)
} else {
  if (tickets.sale === 'venue') {
    sales.querySelector('p').textContent = 'Билеты продаются на кассе выставки.'
  } else if (!incomplete) {
    sales.querySelector('p').textContent = 'Способ покупки уточняется.'
  }
  purchase.onclick = () => sales.showModal()
  sales.querySelector('a').onclick = () => sales.close()
}

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').onclick = () => dialog.close()
  dialog.onclick = event => {
    if (event.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close()
  }
}

// Native dialogs contain focus, support Escape and return focus to the opener.
const viewer = select('#viewer')
const photo = viewer.querySelector('img')
const cards = [...document.querySelectorAll('.photo')]
let current = 0

const mobileGallery = matchMedia('(max-width: 900px)')
const track = select('.cards')
function setupSlides() {
  if (!mobileGallery.matches) {
    select('.slide-dots')?.remove()
    track.onscroll = null
    return
  }
  const dots = document.createElement('div')
  dots.className = 'slide-dots'
  const buttons = cards.map(card => {
    const slide = card.parentElement
    const dot = document.createElement('button')
    dot.setAttribute('aria-label', slide.querySelector('h3').textContent)
    dot.onclick = () => track.scrollTo({
      left: slide.offsetLeft - cards[0].parentElement.offsetLeft,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
    dots.append(dot)
    return dot
  })
  track.after(dots)
  track.onscroll = () => {
    const step = cards[1].parentElement.offsetLeft - cards[0].parentElement.offsetLeft
    const active = Math.round(track.scrollLeft / step)
    buttons.forEach((dot, i) => dot.setAttribute('aria-current', String(i === active)))
  }
  track.onscroll()
}
mobileGallery.addEventListener('change', setupSlides)
setupSlides()

function show(index) {
  current = (index + cards.length) % cards.length
  const card = cards[current]
  const source = card.querySelector('img')
  photo.src = source.src
  photo.alt = source.alt
  const name = card.parentElement.querySelector('h3').textContent
  viewer.querySelector('figcaption').textContent = name + ' · ' + (current + 1) + ' / ' + cards.length
  if (!viewer.open) viewer.showModal()
}
cards.forEach((card, i) => { card.onclick = () => show(i) })
select('.all').onclick = () => show(0)
select('.previous').onclick = () => show(current - 1)
select('.next').onclick = () => show(current + 1)
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft') show(current - 1)
  if (event.key === 'ArrowRight') show(current + 1)
}

let start
photo.ondragstart = () => false
photo.onpointerdown = event => {
  if (!event.isPrimary) return
  start = [event.clientX, event.clientY]
  photo.setPointerCapture(event.pointerId)
}
photo.onpointercancel = () => { start = null }
photo.onpointerup = event => {
  if (!start || !event.isPrimary) return
  const dx = event.clientX - start[0]
  const dy = event.clientY - start[1]
  if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.4)) show(current - Math.sign(dx))
  start = null
}
