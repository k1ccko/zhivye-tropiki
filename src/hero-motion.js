// Coordinates are in the original (unmirrored) 1536 × 1024 photograph.
// Sample only the convex part of the turret. Its rim, lids and all surrounding
// scales stay in the underlying photo. No painted pupil or replacement eye.
function eyeSurface(image) {
  if (!image.parentElement.classList.contains('photo-ready')) return
  try {
    return createEyeSurface(image)
  } catch {
    // Safari can refuse a canvas allocation or a readback under memory pressure.
    return
  }
}

function createEyeSurface(image) {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.className = 'eye-detail'
  canvas.ariaHidden = 'true'
  canvas.width = canvas.height = size
  // This small buffer is read and written on the CPU. Avoid waiting for
  // a GPU readback while the first frame is being prepared.
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx || image.naturalWidth !== 1536 || image.naturalHeight !== 1024) return
  const x = 953 - size / 2
  const y = 239 - size / 2
  ctx.drawImage(image, x, y, size, size, 0, 0, size, size)
  const texture = ctx.getImageData(0, 0, size, size).data
  const frame = ctx.createImageData(size, size)
  const pixels = frame.data
  const unit = 2002.5 / image.naturalWidth
  canvas.style.cssText = `left:${589 + (1536 - x - size) * unit}em;top:${153 + y * unit}em;width:${size * unit}em;height:${size * unit}em`

  // Unit sphere depth, feathered into the stationary socket at the perimeter.
  const mesh = []
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const u = (i - 63.5) / 48
      const v = (j - 63.5) / 56
      const r2 = u * u + v * v
      if (r2 >= 1) continue
      const edge = Math.min(1, (1 - r2) / .64)
      const weight = edge * edge * (3 - 2 * edge)
      const index = (j * size + i) * 4
      pixels[index + 3] = 255 * Math.min(1, edge * 3)
      mesh.push({ i, j, index, u, v, z: Math.sqrt(1 - r2), weight })
    }
  }

  let valid = false
  let failed = false
  function disable() {
    failed = true
    canvas.remove()
  }
  canvas.addEventListener('contextlost', disable)
  function draw(yaw, pitch) {
    // Inverse yaw and pitch. The source faces the opposite way on screen.
    const sx = Math.sin(yaw), cx = Math.cos(yaw)
    const sy = Math.sin(pitch), cy = Math.cos(pitch)
    for (const { i, j, index, u, v, z, weight } of mesh) {
      const tx = i + 48 * weight * (u * (cx - 1) + z * sx)
      const ty = j + 56 * weight * (v * (cy - 1) - (z * cx - u * sx) * sy)
      const a = Math.floor(tx), b = Math.floor(ty)
      const fx = tx - a, fy = ty - b
      for (let c = 0; c < 3; c++) {
        const p = (a + b * size) * 4 + c
        const q = p + size * 4
        pixels[index + c] = (texture[p] * (1 - fx) + texture[p + 4] * fx) * (1 - fy)
          + (texture[q] * (1 - fx) + texture[q + 4] * fx) * fy
      }
    }
    ctx.putImageData(frame, 0, 0)
  }
  function paint(yaw, pitch) {
    if (failed) return false
    try {
      draw(yaw, pitch)
      // Verify actual output once, off-DOM. A blank source can otherwise
      // become an opaque black disc when the mesh supplies its own alpha.
      if (!valid) {
        const iris = ctx.getImageData(32, 32, 64, 64).data
        let lit = 0
        for (let i = 0; i < iris.length; i += 4) {
          if (iris[i + 3] > 200 && iris[i] + iris[i + 1] + iris[i + 2] > 120) lit++
        }
        if (lit < 256) return false
        valid = true
      }
      canvas.style.opacity = Math.min(1, Math.hypot(yaw, pitch) / .028)
      return true
    } catch {
      disable()
      return false
    }
  }
  return { canvas, paint }
}

// Keep the full branch, leaves and tendrils in a single connected texture.
// A small anchored sway moves the entire plant, including its free tips.
function prepareIvy(image) {
  const branch = document.createElement('div')
  branch.className = 'vine vine-branch'
  branch.ariaHidden = 'true'
  image.replaceWith(branch)
  image.className = 'vine-connected'
  branch.append(image)
  return branch
}

function positionEye(eye, image, desktop, yaw, pitch) {
  if (!eye.paint(yaw, pitch)) return false
  // Desktop has a second copy of the photo below the colour grading.
  const parent = desktop ? document.querySelector('[data-art="skin"]') : image.parentElement
  if (eye.canvas.parentElement !== parent) {
    if (desktop) parent.prepend(eye.canvas)
    else image.after(eye.canvas)
  }
  return true
}

const initialYaw = -.13, initialPitch = .245

export function prepareHeroEye() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const image = document.querySelector('.chameleon')
  const eye = eyeSurface(image)
  if (eye && positionEye(eye, image, matchMedia('(min-width: 901px)').matches, initialYaw, initialPitch)) return eye
}

export function startHeroMotion(eye, photoReady) {
  const hero = document.querySelector('.hero')
  const image = hero.querySelector('.chameleon')
  const ivy = document.querySelector('img.vine')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const desktop = matchMedia('(min-width: 901px)')
  const touch = matchMedia('(hover: none), (pointer: coarse)')
  let branch, timer, raf, visible = true, running = false
  let opening = hero.querySelector('.scene').classList.contains('tint-ready') &&
    !reduced.matches && scrollY < hero.offsetHeight
  let attempted = !reduced.matches && image.parentElement.classList.contains('photo-ready')
  let lastPointer
  let yaw = 0, pitch = 0, lastTime = 0, goalX = 0, goalY = 0

  function animate(time) {
    const dt = Math.min(48, time - lastTime)
    lastTime = time
    const blend = 1 - Math.exp(-dt / 85)
    yaw += (goalX - yaw) * blend
    pitch += (goalY - pitch) * blend
    const done = Math.abs(goalX - yaw) + Math.abs(goalY - pitch) < .001
    if (!eye.paint(done ? goalX : yaw, done ? goalY : pitch)) {
      eye = null
      raf = 0
      return
    }
    raf = done ? 0 : requestAnimationFrame(animate)
  }
  function gaze(x, y) {
    if (!running || !eye) return
    goalX = x
    goalY = y
    if (!raf) {
      lastTime = performance.now()
      raf = requestAnimationFrame(animate)
    }
  }
  function glance() {
    gaze((Math.random() < .5 ? -1 : 1) * (.065 + Math.random() * .065), Math.random() * .12 - .06)
    timer = setTimeout(() => {
      gaze(0, 0)
      timer = setTimeout(glance, 5200 + Math.random() * 6100)
    }, 850 + Math.random() * 1400)
  }
  function follow(event) {
    if (!running || event.pointerType !== 'mouse') return
    lastPointer = event
    if (opening) return
    const box = eye?.canvas.getBoundingClientRect()
    if (box) {
      const dx = event.clientX - (box.left + box.width * .62)
      const dy = event.clientY - (box.top + box.height * .51)
      const distance = Math.hypot(dx, dy, box.width * 2)
      gaze(.154 * dx / distance, .11 * dy / distance)
    }
    branch?.style.setProperty('--wind', (event.clientX / innerWidth - .5).toFixed(2))
  }
  function reset() {
    lastPointer = null
    if (opening) return
    gaze(0, 0)
    branch?.style.removeProperty('--wind')
  }
  function sync() {
    clearTimeout(timer)
    cancelAnimationFrame(raf)
    raf = 0
    running = visible && !document.hidden && !reduced.matches
    if (!running) opening = false
    hero.classList.toggle('introducing', opening)
    hero.classList.toggle('introduced', !opening)
    hero.classList.toggle('live', !reduced.matches)
    hero.classList.toggle('resting', !running)
    if (reduced.matches && branch) {
      ivy.className = 'vine'
      ivy.style.removeProperty('clip-path')
      branch.replaceWith(ivy)
      branch = null
    } else if (!reduced.matches) {
      if (!branch && ivy.naturalWidth) branch = prepareIvy(ivy)
      if (!attempted && image.parentElement.classList.contains('photo-ready')) {
        attempted = true
        eye = eyeSurface(image)
      }
    }
    branch?.classList.toggle('resting', !running)
    if (!eye) return
    if (!running) return eye.canvas.remove()
    yaw = opening ? initialYaw : 0
    pitch = opening ? initialPitch : 0
    if (!opening || !eye.canvas.isConnected) {
      if (!positionEye(eye, image, desktop.matches, yaw, pitch)) {
        eye = null
        return
      }
    }
    if (!opening && touch.matches) timer = setTimeout(glance, 3000 + Math.random() * 3000)
  }
  hero.addEventListener('pointermove', follow, { passive: true })
  hero.addEventListener('pointerleave', reset)
  for (const media of [desktop, touch, reduced]) media.addEventListener('change', sync)
  if (!ivy.complete) ivy.addEventListener('load', sync, { once: true })
  if (!attempted) photoReady.then(ready => { if (ready) sync() })
  document.addEventListener('visibilitychange', sync)
  sync()
  if (opening) {
    setTimeout(() => { if (opening) gaze(-.18, -.018) }, 610)
    const finishIntro = () => {
      if (!opening) return
      opening = false
      hero.classList.replace('introducing', 'introduced')
      if (lastPointer) follow(lastPointer)
      else gaze(0, 0)
      if (touch.matches) timer = setTimeout(glance, 3500 + Math.random() * 3000)
    }
    const tint = hero.querySelector('.skin-tint')
    const fade = tint.getAnimations().find(animation => animation.animationName === 'camouflage')
    if (fade) fade.finished.then(finishIntro, finishIntro)
    else setTimeout(finishIntro, 2000)
  }
  new IntersectionObserver(([entry]) => {
    if (visible === entry.isIntersecting) return
    visible = entry.isIntersecting
    sync()
  }).observe(hero)
  scrollMotion(reduced)
}

function scrollMotion(reduced) {
  const active = new Set()
  function reveal(node, delay, zoom = false) {
    const from = zoom ? { scale: 1.055 } : { opacity: 0, translate: '0 18px' }
    const to = zoom ? { scale: 1 } : { opacity: 1, translate: '0 0' }
    const motion = node.animate([from, to], {
      delay, duration: zoom ? 940 : 620, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'backwards',
    })
    active.add(motion)
    motion.onfinish = () => active.delete(motion)
  }
  let initial = true
  const seen = new IntersectionObserver(entries => {
    let order = 0
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) {
        target.classList.add('awaiting-reveal')
        continue
      }
      seen.unobserve(target)
      target.classList.remove('awaiting-reveal')
      if (initial || reduced.matches || target.matches(':focus-within')) continue
      const delay = Math.min(order++, 3) * 75
      reveal(target, delay)
      const photo = target.querySelector('.photo img')
      if (photo) reveal(photo, delay, true)
    }
    initial = false
  })
  // Observe cards separately so horizontal swipes expose each card only once.
  const content = [
    'main h2', '.intro p', '.facts li', '.raccoon', '#catalog article',
    '#tours > p', '.schedule', '.monkey img', '.ticket dl', '.ticket p',
    '.review', '.address address', '.address p', '.map',
  ]
  document.querySelectorAll(content.join(',')).forEach(node => seen.observe(node))

  const monkey = document.querySelector('.monkey')
  const tours = document.querySelector('#tours')
  const hero = document.querySelector('.hero')
  let frame
  function updateDepth() {
    frame = 0
    const vine = document.querySelector('.vine-branch')
    const height = hero.offsetHeight
    const box = tours.getBoundingClientRect()
    if (vine) vine.style.setProperty('--draft', Math.min(1, Math.max(0, scrollY / height)).toFixed(3))
    if (box.bottom > 0 && box.top < innerHeight) {
      const offset = (box.top + box.height / 2 - innerHeight / 2) / (innerHeight + box.height)
      monkey.style.translate = '0 ' + (offset * 20).toFixed(2) + 'px'
    }
  }
  function schedule() {
    if (!frame && !reduced.matches) frame = requestAnimationFrame(updateDepth)
  }
  addEventListener('scroll', schedule, { passive: true })
  addEventListener('resize', schedule)
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return schedule()
    cancelAnimationFrame(frame)
    frame = 0
    monkey.style.removeProperty('translate')
    for (const motion of active) motion.cancel()
    active.clear()
  })
  schedule()
}
