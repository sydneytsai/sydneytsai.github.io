const $ = (s, c = document) => c.querySelector(s)
const $$ = (s, c = document) => [...c.querySelectorAll(s)]
const body = document.body
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

/* theme */
const btnTheme = $('#btn-theme')
const store = {
  get: k => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k, v) => { try { localStorage.setItem(k, v) } catch {} }
}
const applyTheme = t => {
  body.classList.remove('light', 'dark')
  body.classList.add(t)
  if (btnTheme) btnTheme.className = t === 'dark' ? 'fas fa-sun' : 'fas fa-moon'
  store.set('portfolio-theme', t)
}
applyTheme(store.get('portfolio-theme') === 'dark' ? 'dark' : 'light')
btnTheme?.addEventListener('click', () => applyTheme(body.classList.contains('dark') ? 'light' : 'dark'))

/* mobile nav */
const burger = $('.fa-bars')
burger?.parentElement.addEventListener('click', () => {
  burger.classList.toggle('fa-bars'); burger.classList.toggle('fa-times')
  $('.nav__list').classList.toggle('display-nav-list')
})

/* scroll: progress bar, scroll-top, nav highlight */
const bar = $('.progress'), toTop = $('.scroll-top')
const onScroll = () => {
  const el = document.documentElement
  const max = el.scrollHeight - innerHeight
  if (bar) bar.style.transform = `scaleX(${max > 0 ? el.scrollTop / max : 0})`
  if (toTop) toTop.style.display = el.scrollTop > 500 ? 'block' : 'none'
  const tl = $('.tl')
  if (tl) {
    $$('.tl').forEach(t => { const b = t.getBoundingClientRect(); t.style.setProperty('--tlh', Math.min(100, Math.max(0, (innerHeight * 0.6 - b.top) / b.height * 100)) + '%') })
  }
}
addEventListener('scroll', onScroll, { passive: true }); onScroll()

const navLinks = $$('.link--nav, .rv-nav a')
if (navLinks.length) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(l => l.classList.toggle('active', l.hash === '#' + e.target.id))
  }), { rootMargin: '-45% 0px -50% 0px' })
  navLinks.forEach(l => { const s = l.hash && $(l.hash); if (s) io.observe(s) })
}

/* hero flight path: plane flies the route on a loop */
const route = $('#route'), plane = $('#plane')
if (route && plane) {
  const len = route.getTotalLength()
  const place = t => {
    const d = t * len, p = route.getPointAtLength(d), q = route.getPointAtLength(Math.min(len, d + 2))
    plane.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI * 0.3})`)
  }
  if (reduce) place(0.55)
  else {
    const t0 = performance.now()
    const tick = now => { place(((now - t0) / 14000) % 1); requestAnimationFrame(tick) }
    requestAnimationFrame(tick)
  }
}

const TAGS = [['Gu Research', ['MATLAB', 'Graph neural networks', 'Physics-informed ML']], ['Epirus', ['Test automation', 'Device drivers']], ['Student Technology', ['Google Drive API']], ['Associated Students', ['Swift', 'Selenium', 'Beautiful Soup']], ['Codify', ['React Native']], ['Thaddeus', ['React Native']]]
/* resume: build timeline from existing markup */
$$('.category').forEach(sec => {
  const heads = $$('.experience__title', sec)
  if (!heads.length) return
  const tl = document.createElement('div'); tl.className = 'tl'
  heads[0].before(tl)
  heads.forEach(h => {
    const role = h.nextElementSibling, list = role?.nextElementSibling
    const item = document.createElement('article'); item.className = 'tl-item'
    const [org, ...rest] = h.textContent.split('|')
    const head = document.createElement('div'); head.className = 'tl-head'
    h.textContent = org.trim()
    const time = document.createElement('time'); time.textContent = rest.join('|').trim()
    head.append(h, time)
    item.append(head); if (role) item.append(role); if (list) item.append(list)
    const tags = TAGS.find(([k]) => org.trim().startsWith(k))
    if (tags) { const u = document.createElement('ul'); u.className = 'tl-tags'; tags[1].forEach(t => { const li = document.createElement('li'); li.textContent = t; u.append(li) }); head.after(u); head.after(role || u); if (role) role.after(u) }
    if (list) {
      const lis = $$('li', list)
      if (lis.length > 2) {
        lis.slice(2).forEach(l => l.hidden = true)
        const b = document.createElement('button'); b.type = 'button'; b.className = 'tl-more'
        b.textContent = `Show ${lis.length - 2} more`
        b.addEventListener('click', () => { const open = lis[2].hidden; lis.slice(2).forEach(l => l.hidden = !open); b.textContent = open ? 'Show less' : `Show ${lis.length - 2} more` })
        list.after(b)
      }
    }
    tl.append(item)
  })
})
const revealer = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); revealer.unobserve(e.target) }
}), { threshold: 0.15 })
$$('.tl-item').forEach(el => revealer.observe(el))

/* cards: cursor spotlight + gentle tilt */
$$('.project, .resume').forEach(c => {
  c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
    c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%')
    if (!reduce) { c.style.setProperty('--ry', (x - .5) * 6 + 'deg'); c.style.setProperty('--rx', (.5 - y) * 6 + 'deg') }
  })
  c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg') })
})
