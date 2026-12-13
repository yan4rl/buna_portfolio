const menuBtn = document.getElementById('menu-btn')
const nav = document.getElementById('nav')
const navLinks = nav.querySelectorAll('a')

function setMenu(open) {
  nav.classList.toggle('open', open)
  menuBtn.setAttribute('aria-expanded', String(open))
  menuBtn.textContent = open ? 'Close' : 'Menu'
}

menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')))
navLinks.forEach(link => link.addEventListener('click', () => setMenu(false)))

function setActive(id) {
  navLinks.forEach(link => {
    const on = link.getAttribute('href') === '#' + id
    link.classList.toggle('on', on)
    if (on) link.setAttribute('aria-current', 'true')
    else link.removeAttribute('aria-current')
  })
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    entries => entries.forEach(entry => entry.isIntersecting && setActive(entry.target.id)),
    { rootMargin: '-40% 0px -55% 0px' }
  )
  navLinks.forEach(link => {
    const section = document.querySelector(link.getAttribute('href'))
    if (section) observer.observe(section)
  })
}

const topBtn = document.getElementById('top')

function toggleTopButton() {
  topBtn.hidden = window.scrollY <= 600
}

window.addEventListener('scroll', toggleTopButton, { passive: true })
toggleTopButton()

const copyBtn = document.getElementById('copy-btn')
const copyStatus = document.getElementById('copy-status')
const email = document.querySelector('.email').textContent.trim()
let copyTimer

async function copyEmail() {
  let ok = false
  try {
    await navigator.clipboard.writeText(email)
    ok = true
  } catch {
    const temp = document.createElement('textarea')
    temp.value = email
    temp.setAttribute('readonly', '')
    temp.style.cssText = 'position:fixed;opacity:0'
    document.body.appendChild(temp)
    temp.select()
    try {
      ok = document.execCommand('copy')
    } catch {
      ok = false
    }
    temp.remove()
  }
  copyBtn.textContent = ok ? 'Copied!' : 'Copy failed'
  copyStatus.textContent = ok ? 'Email copied to clipboard' : ''
  clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copyBtn.textContent = 'Copy email'
    copyStatus.textContent = ''
  }, 2200)
}

copyBtn.addEventListener('click', copyEmail)

const form = document.getElementById('contact-form')
const sentNote = document.getElementById('sent')
const counter = document.getElementById('count')
const fields = ['name', 'email', 'message']
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function getErrors() {
  const errors = {}
  const name = form.elements.name.value.trim()
  const emailValue = form.elements.email.value.trim()
  const message = form.elements.message.value.trim()
  if (!name) errors.name = 'Please enter your name.'
  if (!emailValue) errors.email = 'Please enter your email address.'
  else if (!EMAIL_RE.test(emailValue)) errors.email = 'Please enter a valid email address, like name@example.com.'
  if (!message) errors.message = 'Please enter a message.'
  return errors
}

function showError(field, text) {
  const input = form.elements[field]
  const note = document.getElementById('e-' + field)
  if (text) {
    note.textContent = text
    note.hidden = false
    input.setAttribute('aria-invalid', 'true')
    input.setAttribute('aria-describedby', note.id)
  } else {
    note.textContent = ''
    note.hidden = true
    input.removeAttribute('aria-invalid')
    input.removeAttribute('aria-describedby')
  }
}

function updateCounter() {
  const length = form.elements.message.value.length
  counter.textContent = length + ' / 2000'
  counter.classList.toggle('warn', length > 1900)
}

fields.forEach(field => {
  form.elements[field].addEventListener('input', () => {
    sentNote.hidden = true
    showError(field, '')
    updateCounter()
  })
})

form.addEventListener('submit', event => {
  event.preventDefault()
  sentNote.hidden = true
  const errors = getErrors()
  fields.forEach(field => showError(field, errors[field]))
  const first = fields.find(field => errors[field])
  if (first) {
    form.elements[first].focus()
    return
  }
  if (form.elements.website.value) {
    form.reset()
    updateCounter()
    return
  }
  alert('Thanks for reaching out! I’ve received your message and will get back to you soon.')
  form.reset()
  updateCounter()
  sentNote.hidden = false
})
