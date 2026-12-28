import { animals, media } from './data/animals.js'
import './artwork.js'
import { prepareHeroEye, startHeroMotion } from './hero-motion.js'
import { tickets, venue } from './config.js'

const select = selector => document.querySelector(selector)
const title = select('#title')
const scene = select('.scene')
const photoReady = select('.chameleon').decode().then(() => {
  scene.classList.add('photo-ready')
  return true
}, () => false)
async function revealHero() {
  const splash = select('.splash')
  if (!splash) return
  const urls = new Set()
  const pending = [
    document.fonts.load('400 64px Bebas', title.textContent),
    document.fonts.load('800 29px Manrope', 'Живые тропики'),
    document.fonts.load('600 22px Manrope', 'Купить билет'),
  ]
  let colorsReady = false
  pending.push(photoReady, select('img.vine').decode(),
    Promise.all([select('.skin-tint').decode(), select('.far-eye-tint').decode()])
      .then(() => { colorsReady = true }))
  const desktop = matchMedia('(min-width: 901px)').matches
  let skinMask
  for (const node of document.querySelectorAll('.sky, .skin, .down i')) {
    const style = getComputedStyle(node, desktop && node.matches('.sky') ? '::before' : null)
    for (const value of [style.backgroundImage, style.maskImage || style.webkitMaskImage]) {
      for (const match of (value || '').matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
        urls.add(match[1])
        if (desktop && node.matches('.skin')) skinMask = match[1]
      }
    }
  }
  let maskReady = !skinMask
  for (const url of urls) {
    const image = new Image()
    image.src = url
    pending.push(image.decode().then(() => {
      if (url === skinMask) maskReady = true
    }))
  }
  let timeout
  await Promise.race([
    Promise.allSettled(pending),
    new Promise(resolve => { timeout = setTimeout(resolve, 7500) }),
  ])
  clearTimeout(timeout)

  // Allow the compositor to prepare the first frame behind the cover.
  const eye = colorsReady && maskReady && splash.isConnected ? prepareHeroEye() : null
  if (eye) scene.classList.add('tint-ready')
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  splash.classList.add('ready')
  await Promise.allSettled(splash.getAnimations().map(animation => animation.finished))
  splash.remove()
  return eye
}
revealHero().catch(() => select('.splash')?.remove()).then(eye => {
  startHeroMotion(eye, photoReady)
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

for (const clock of document.querySelectorAll('[data-time]')) {
  clock.textContent = venue[clock.dataset.time]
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
for (const { name, description, photo, category, crop, galleryPath } of animals) {
  const item = document.createElement('article')
  item.setAttribute('aria-label', category + ' — ' + name)
  const frame = document.createElement(photo ? 'button' : 'div')
  frame.className = 'photo'
  if (crop) frame.style.setProperty('--crop', crop)
  if (photo) {
    frame.setAttribute('aria-label', (galleryPath === photo ? 'Открыть фото — ' : 'Открыть видео — ') + name)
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

const [back, forward] = document.querySelectorAll('.catalog-controls button')
const position = select('.catalog-controls output')
const slides = [...track.children]
// Each active card owns its player. Never move a decoded frame to another card.
let player
let activeFrame, hovered, playTimer
const inView = new Set()
function syncVideo() {
  // At the last snap there is no way to scroll the last card to the center.
  const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1
  const center = track.getBoundingClientRect().left + track.clientWidth * (atEnd ? 1 : .5)
  const distance = frame => Math.abs(frame.getBoundingClientRect().left + frame.offsetWidth / 2 - center)
  const next = document.hidden || viewer.open ? null : inView.has(hovered) ? hovered :
    [...inView].sort((a, b) => distance(a) - distance(b))[0]
  if (next === activeFrame) return
  activeFrame = next
  clearTimeout(playTimer)
  if (player) {
    player.pause()
    player.classList.remove('playing')
    player.removeAttribute('src')
    player.load()
    player.remove()
    player = null
  }
  const video = next && animals[slides.indexOf(next.parentElement)].video
  if (!video) return
  playTimer = setTimeout(() => {
    const clip = document.createElement('video')
    player = clip
    clip.muted = clip.defaultMuted = clip.loop = clip.playsInline = true
    clip.preload = 'none'
    clip.setAttribute('aria-hidden', 'true')
    clip.onplaying = () => clip.classList.toggle('playing', !clip.paused)
    clip.onpause = () => clip.classList.remove('playing')
    next.append(clip)
    player.src = import.meta.env.BASE_URL + video
    player.play().catch(() => {}) // Keep the photo if autoplay is restricted.
  }, 160)
}
const visibility = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.intersectionRatio >= .55) inView.add(entry.target)
    else inView.delete(entry.target)
  }
  syncVideo()
}, { threshold: .55 })
for (const slide of slides) {
  const frame = slide.querySelector('.photo')
  visibility.observe(frame)
  frame.onpointerenter = e => {
    if (e.pointerType === 'mouse') { hovered = frame; syncVideo() }
  }
  frame.onpointerleave = () => {
    if (hovered === frame) { hovered = null; syncVideo() }
  }
}
document.addEventListener('visibilitychange', syncVideo)
viewer.addEventListener('close', syncVideo)
const step = () => slides[1].getBoundingClientRect().left - slides[0].getBoundingClientRect().left
const last = () => Math.round((track.scrollWidth - track.clientWidth) / step())
function updatePosition() {
  syncVideo()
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

const movie = viewer.querySelector('video')
const figure = viewer.querySelector('figure')
function stopMovie() {
  if (!movie.hasAttribute('src')) return
  movie.pause()
  movie.style.removeProperty('background-image')
  movie.removeAttribute('src')
  movie.removeAttribute('poster')
  movie.load()
}
viewer.addEventListener('close', stopMovie)
movie.addEventListener('playing', () => {
  if (!movie.paused && movie.readyState >= 2) movie.style.removeProperty('background-image')
})
const videos = media.filter(item => item.poster)
let playlist = media
let current = 0
function show(index) {
  current = (index + playlist.length) % playlist.length
  const { name, path, poster } = playlist[current]
  stopMovie()
  photo.hidden = Boolean(poster)
  movie.hidden = !poster
  viewer.querySelector('figcaption').textContent = name + ' · ' + (current + 1) + ' / ' + playlist.length
  if (!viewer.open) viewer.showModal()
  syncVideo()
  if (poster) {
    photo.removeAttribute('src')
    movie.muted = true
    movie.setAttribute('aria-label', name)
    movie.poster = import.meta.env.BASE_URL + poster
    movie.style.backgroundImage = 'url("' + movie.poster + '")'
    movie.src = import.meta.env.BASE_URL + path
    movie.play().catch(() => {}) // Keep native controls if autoplay is blocked.
  } else {
    photo.alt = name
    photo.src = import.meta.env.BASE_URL + path
  }
}
slides.forEach((slide, i) => {
  const button = slide.querySelector('button')
  if (button) button.onclick = () => {
    playlist = media
    viewer.setAttribute('aria-label', 'Фотографии и видео')
    show(media.findIndex(item => item.path === animals[i].galleryPath))
  }
})
select('.all').onclick = () => {
  playlist = videos
  viewer.setAttribute('aria-label', 'Видео с выставки')
  show(0)
}
select('.previous').onclick = () => show(current - 1)
select('.next').onclick = () => show(current + 1)
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft') show(current - 1)
  if (event.key === 'ArrowRight') show(current + 1)
}

let start
photo.ondragstart = () => false
figure.onpointerdown = event => {
  if (!event.isPrimary) return
  if (event.target === movie && event.clientY > movie.getBoundingClientRect().bottom - 52) return
  start = [event.clientX, event.clientY]
  if (event.target === photo) photo.setPointerCapture(event.pointerId)
}
figure.onpointercancel = () => { start = null }
figure.onpointerup = event => {
  if (!start || !event.isPrimary) return
  const dx = event.clientX - start[0]
  const dy = event.clientY - start[1]
  if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.4)) show(current - Math.sign(dx))
  start = null
}
