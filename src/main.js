import { animals } from './data/animals.js'
import './artwork.js'
import { prepareHeroEye, startHeroMotion } from './hero-motion.js'
// Optional preview stylesheet and its trial fonts stay outside Git.
import.meta.glob('./local-fonts.css', { eager: true })
import { tickets, venue } from './config.js'

const select = selector => document.querySelector(selector)
const title = select('#title')
async function revealHero() {
  const splash = select('.splash')
  if (!splash) return
  const urls = new Set()
  const pending = [
    document.fonts.load('400 64px Bebas', title.textContent),
    document.fonts.load('800 29px Manrope', 'Живые тропики'),
    document.fonts.load('600 22px Screen', 'Купить билет'),
  ]
  // Decode the two actual crossfade layers once. Leave the many decorative
  // SVG filters to the renderer rather than decoding them again as Images.
  for (const img of document.querySelectorAll('.scene img, img.vine')) {
    pending.push(img.decode())
  }
  const desktop = matchMedia('(min-width: 901px)').matches
  for (const node of document.querySelectorAll('.sky, .skin, .down i')) {
    const style = getComputedStyle(node, desktop && node.matches('.sky') ? '::before' : null)
    for (const value of [style.backgroundImage, style.maskImage || style.webkitMaskImage]) {
      for (const match of (value || '').matchAll(/url\(["']?([^"')]+)["']?\)/g)) urls.add(match[1])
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

  // Allow the compositor to prepare the first frame behind the cover.
  const eye = prepareHeroEye()
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  splash.classList.add('ready')
  await Promise.allSettled(splash.getAnimations().map(animation => animation.finished))
  splash.remove()
  return eye
}
revealHero().catch(() => select('.splash')?.remove()).then(eye => {
  startHeroMotion(eye)
  for (const img of document.querySelectorAll('img[data-deferred]')) {
    img.src = img.dataset.deferred
    img.removeAttribute('data-deferred')
  }
})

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

if (tickets.sale === 'venue') {
  sales.querySelector('p').textContent = 'Билеты продаются на кассе выставки.'
} else if (!incomplete) {
  sales.querySelector('p').textContent = 'Способ покупки уточняется.'
}
sales.querySelector('a').onclick = () => sales.close()

for (const purchase of document.querySelectorAll('.purchase')) {
  if (!incomplete && tickets.sale === 'online' && URL.canParse(tickets.paymentUrl) &&
      new URL(tickets.paymentUrl).protocol === 'https:') {
    const checkout = document.createElement('a')
    checkout.className = purchase.className
    checkout.href = tickets.paymentUrl
    checkout.textContent = purchase.textContent
    purchase.replaceWith(checkout)
  } else {
    purchase.onclick = () => sales.showModal()
  }
}

// Only anonymised material from frame 45:2. Keep the text readable at any zoom.
const reader = select('#reader')
const reviews = [...document.querySelectorAll('.review')]
function readReviews(index) {
  const list = reader.querySelector('div')
  list.replaceChildren(...reviews.map(item => item.querySelector('.review-text').cloneNode(true)))
  reader.showModal()
  list.scrollTop = list.children[index].offsetTop
}
reviews.forEach((item, index) => { item.onclick = () => readReviews(index) })
select('.read-more').onclick = () => readReviews(matchMedia('(max-width: 900px)').matches ? 2 : 0)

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
const track = select('#catalog')
for (const { name, description, photo, category } of animals) {
  const item = document.createElement('article')
  item.setAttribute('aria-label', category + ' — ' + name)
  const frame = document.createElement(photo ? 'button' : 'div')
  frame.className = 'photo'
  if (photo) {
    frame.setAttribute('aria-label', 'Открыть фото — ' + name)
    frame.setAttribute('aria-haspopup', 'dialog')
    const image = new Image()
    image.loading = 'lazy'
    image.draggable = false
    image.alt = name
    image.dataset.deferred = import.meta.env.BASE_URL + photo
    frame.append(image)
  }
  const heading = document.createElement('h3')
  heading.textContent = name
  const caption = document.createElement('p')
  caption.textContent = description
  item.append(frame, heading, caption)
  track.append(item)
}

// The trial Screen face maps й and и to the same glyph. Preserve real text
// and add only the missing breve when that face is available.
async function restoreBreves() {
  const faces = await document.fonts.load('700 24px Screen', 'й').catch(() => [])
  if (!faces.length) return
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const nodes = []
  while (walker.nextNode()) {
    const node = walker.currentNode
    if (/[Йй]/.test(node.data) && getComputedStyle(node.parentElement).fontFamily.includes('Screen')) nodes.push(node)
  }
  for (const node of nodes) {
    node.replaceWith(...node.data.split(/([Йй])/).map(part => {
      if (!/^[Йй]$/.test(part)) return part
      const letter = document.createElement('span')
      letter.className = part === 'Й' ? 'breve capital' : 'breve'
      letter.textContent = part
      return letter
    }))
  }
}
restoreBreves()

const [back, forward] = document.querySelectorAll('.catalog-controls button')
const position = select('.catalog-controls output')
const slides = [...track.children]
const step = () => slides[1].getBoundingClientRect().left - slides[0].getBoundingClientRect().left
const last = () => Math.round((track.scrollWidth - track.clientWidth) / step())
function updatePosition() {
  const start = Math.max(0, Math.min(last(), Math.round(track.scrollLeft / step())))
  const end = Math.min(slides.length, start + slides.length - last())
  const label = (end === start + 1 ? end : (start + 1) + '–' + end) + ' / ' + slides.length
  if (position.value !== label) position.value = label
  back.disabled = start === 0
  forward.disabled = start === last()
}
function moveTo(index) {
  track.scrollTo({ left: Math.max(0, Math.min(last(), index)) * step(),
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}
back.onclick = () => moveTo(Math.round(track.scrollLeft / step()) - 1)
forward.onclick = () => moveTo(Math.round(track.scrollLeft / step()) + 1)
track.onkeydown = event => {
  const actions = { ArrowRight: forward.onclick, ArrowLeft: back.onclick, Home: () => moveTo(0), End: () => moveTo(last()) }
  if (!Object.hasOwn(actions, event.key)) return
  event.preventDefault()
  track.focus({ preventScroll: true })
  actions[event.key]()
}
track.onscroll = updatePosition
// Touch and trackpad gestures use the browser's native scrolling and snap.
let drag
let dragged = false
track.addEventListener('pointerdown', event => {
  dragged = false
  if (event.pointerType !== 'mouse' || event.button !== 0) return
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: track.scrollLeft }
})
track.addEventListener('pointermove', event => {
  if (event.pointerId !== drag?.id) return
  const dx = drag.x - event.clientX
  if (!dragged) {
    if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(drag.y - event.clientY)) return
    dragged = true
    track.setPointerCapture(event.pointerId)
    track.classList.add('dragging')
  }
  track.scrollLeft = drag.left + dx
})
function finishDrag(event) {
  if (event.pointerId !== drag?.id) return
  const origin = drag.left
  drag = null
  if (!dragged) return
  const delta = track.scrollLeft - origin
  const count = Math.abs(delta) > Math.min(60, step() / 4)
    ? Math.sign(delta) * Math.max(1, Math.round(Math.abs(delta) / step())) : 0
  track.classList.remove('dragging')
  moveTo(Math.round(origin / step()) + count)
}
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) track.addEventListener(type, finishDrag)
track.addEventListener('pointerleave', () => { if (!dragged) drag = null })
track.addEventListener('click', event => {
  if (dragged && event.detail) event.stopPropagation()
}, true)
new ResizeObserver(updatePosition).observe(track)
updatePosition()

const photos = animals.flatMap(({ name, photo, extraPhoto }) =>
  [photo, extraPhoto].filter(Boolean).map(path => ({ name, path })))
let current = 0
function show(index) {
  current = (index + photos.length) % photos.length
  const { name, path } = photos[current]
  photo.src = import.meta.env.BASE_URL + path
  photo.alt = name
  viewer.querySelector('figcaption').textContent = name + ' · ' + (current + 1) + ' / ' + photos.length
  if (!viewer.open) viewer.showModal()
}
slides.forEach((slide, i) => {
  const button = slide.querySelector('button')
  if (button) button.onclick = () => show(photos.findIndex(item => item.path === animals[i].photo))
})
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
