import { makeTicket } from './ticket.js'

const $ = (id) => document.getElementById(id)
const car = $('lift')
const cabinet = $('cabinet')
const dialog = $('setup')
const title = 'Visitor notice'
const welcome = 'This ticket is valid in both directions.'
const target = location.origin
const modes = new Set(['title', 'playing', 'paused', 'won'])
const fields = ['height', 'peak', 'goal', 'worst', 'falls']
const limit = (n, min, max) => Math.max(min, Math.min(n, max))
let ride,
  printable,
  receipt = welcome,
  busy = false
let pulse = 0
let recordBefore = null
let waiting = true

// A parent can receive other messages on a project Pages domain. Only the
// current child window can supply figures, and it cannot give us markup.
function accepts(event) {
  if (event.origin !== target || event.source !== car.contentWindow) return false
  const d = event.data
  return (
    d?.type === 'sfp:lift' &&
    d.v === 1 &&
    modes.has(d.mode) &&
    fields.every((k) => Number.isFinite(d[k]) && d[k] >= 0 && d[k] <= 1e7) &&
    d.goal > 0 &&
    Number.isSafeInteger(d.falls) &&
    typeof d.zone === 'string' &&
    d.zone.length <= 128
  )
}

function sendFocus() {
  if (!dialog.open && document.hasFocus()) car.focus({ preventScroll: true })
}

function set(id, text) {
  const node = $(id)
  if (node.textContent !== text) node.textContent = text
}

function announce(message) {
  set('status', message)
  if (dialog.open) set('feedback', message)
}

const lines = [
  'The ground has asked to see you again.',
  'We have forwarded your luggage upstairs.',
  'The stairs have declined to comment.',
  'Please fall in the direction of the arrows.',
  'Your return trip was complimentary.',
  'A floor has been found in the lobby.',
  'You have arrived at an earlier today.',
  'Our basement is fully booked.',
  'The gift shop has seen you coming.',
  'Your shoes arrived before you did.',
  'Thank you for testing the foundation.',
  'The museum is taller on the way down.',
  'Your ticket has been extended vertically.',
  'We have moved the rope a little closer.',
  'Gravity has renewed its membership.',
  'We have informed the next of floor.',
]

function paper(label, text, animate = true) {
  set('category', label)
  set('remark', text)
  receipt = text
  const el = $('note')
  if (animate) {
    el.classList.remove('print')
    void el.offsetWidth
    el.classList.add('print')
  }
}

function resetNote() {
  recordBefore = null
  paper(title, welcome, false)
  clearTimeout(pulse)
  cabinet.querySelectorAll('.hot').forEach((node) => node.classList.remove('hot'))
}

function incident(data) {
  recordBefore = ride.worst
  const record = data.worst > recordBefore
  const number = String(data.falls).padStart(3, '0')
  const line = lines[(data.falls - 1) % lines.length]
  paper((record ? 'Record drop' : 'Incident') + ' · ' + number, line)
  announce(
    'Fall ' +
      data.falls +
      '. ' +
      (record ? 'New record drop of ' + data.worst.toFixed(1) + ' metres. ' : '') +
      line,
  )
  const a = cabinet.querySelector('.falls'),
    b = cabinet.querySelector('.drop')
  a.classList.add('hot')
  b.classList.toggle('hot', record)
  clearTimeout(pulse)
  pulse = setTimeout(() => {
    a.classList.remove('hot')
    b.classList.remove('hot')
  }, 3100)
}

function angle(x, goal) {
  return 'rotate(' + (-78 + 156 * limit(x / goal, 0, 1)).toFixed(2) + 'deg)'
}
function metres(value) {
  return value < 1000 ? value.toFixed(1) : value > 9999 ? '9999+' : String(Math.round(value))
}
function show(data) {
  waiting = false
  if (cabinet.dataset.state !== data.mode) cabinet.dataset.state = data.mode
  const menu = data.mode === 'title'
  const entered = !ride || (ride.mode === 'title' && !menu)
  const changed = ride && data.mode !== ride.mode
  const direction = !menu && data.mode === 'playing' && ride && data.height < ride.height - 0.12
  if (direction) cabinet.setAttribute('data-falling', '')
  else cabinet.removeAttribute('data-falling')
  set('height', metres(data.height))
  set('peak', metres(data.peak))
  set('worst', metres(data.worst))
  set('falls', data.falls > 9999 ? '9999+' : String(data.falls))
  $('needle').style.transform = angle(data.height, data.goal)
  $('record-tick').style.transform = angle(data.peak, data.goal)
  const label = menu
    ? 'Museum of Upstairs'
    : data.mode === 'paused'
      ? 'Service paused'
      : data.mode === 'won'
        ? 'Second floor'
        : data.zone || 'In transit'
  set('exhibit', label)
  $('exhibit').title = label

  if (data.mode === 'won' && (!ride || changed)) {
    paper('Ticket approved', 'Second floor. Mind the enormous gap.')
    announce('Second floor reached. Ticket approved.')
  } else if (menu) {
    if (changed || !ride) resetNote()
  } else if (
    entered ||
    data.falls < ride.falls ||
    (data.mode === 'playing' && ride.mode === 'won')
  ) {
    resetNote()
    if (data.falls > 0) paper('Welcome back', 'The ground remembers you.', false)
  } else if (data.falls > ride.falls) incident(data)
  else if (recordBefore !== null && data.worst > recordBefore && data.mode === 'playing') {
    // A long free fall can break a previous record after it is first counted.
    set('category', 'Record drop · ' + String(data.falls).padStart(3, '0'))
    recordBefore = null
  }
  if (!menu) {
    printable = { ...data, receipt }
    enableSave()
  }
  ride = data
}

function enableSave() {
  const disabled = busy || !printable
  for (const btn of [$('ticket'), $('download')])
    if (btn.disabled !== disabled) btn.disabled = disabled
}
window.addEventListener('message', (event) => {
  if (accepts(event)) show(event.data)
})

function marks(id, count, r1, r2, start, stop) {
  const g = $(id)
  for (let i = 0; i <= count; i++) {
    const heavy = i % 5 === 0
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    const y = 184 - r1
    path.setAttribute(
      'd',
      id === 'ticks'
        ? 'M190 ' + y + ' V' + (184 - r2 + (heavy ? 6 : 0))
        : 'M190 ' + y + ' l' + (heavy ? 4 : 1.5) + ' ' + (r1 - r2) + ' h' + (heavy ? -8 : -3) + 'Z',
    )
    path.setAttribute('stroke-width', heavy ? '3' : '1.5')
    path.setAttribute('transform', 'rotate(' + (start + ((stop - start) * i) / count) + ' 190 184)')
    g.append(path)
  }
}
marks('ticks', 40, 154, 147, -78, 78)
marks('leaves', 24, 88, 53, -85, 85)

function save() {
  if (!printable || busy) return
  const snapshot = printable
  busy = true
  enableSave()
  makeTicket(snapshot, $('qr'))
    .then((file) => {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(file)
      a.download = 'second-floor-please-' + snapshot.falls + '-falls.png'
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(a.href), 60000)
      announce('Your ticket is ready. Check your browser’s downloads.')
    })
    .catch(() => {
      if (!dialog.open) openSetup()
      announce('The ticket jammed. Please try saving it again.')
    })
    .finally(() => {
      busy = false
      enableSave()
      if (!dialog.open) sendFocus()
    })
}
function openSetup() {
  if (dialog.open) return
  set(
    'feedback',
    waiting
      ? 'Waiting for the lift. If it does not arrive, open the game without the meter.'
      : printable
        ? ''
        : 'Start a ride to collect a ticket.',
  )
  dialog.showModal()
}
function screenLabel() {
  const text = document.fullscreenElement ? 'Exit full screen' : 'Full screen'
  $('screen').setAttribute('aria-label', text)
  $('screen').title = text
  set('expand', text)
}
async function expand() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
    if (dialog.open) dialog.close()
    sendFocus()
  } catch {
    openSetup()
    announce('For a larger view use your browser’s full-screen control.')
  }
}

$('ticket').onclick = save
$('download').onclick = save
$('help').onclick = openSetup
$('swap').onclick = () => {
  const active = document.documentElement.classList.toggle('left')
  $('swap').setAttribute('aria-pressed', String(active))
  try {
    localStorage.setItem('sfp.stream.side', active ? 'left' : 'right')
  } catch {}
}
try {
  if (localStorage.getItem('sfp.stream.side') === 'left') {
    document.documentElement.classList.add('left')
    $('swap').setAttribute('aria-pressed', 'true')
  }
} catch {}
for (const btn of [$('screen'), $('expand')]) {
  if (!document.fullscreenEnabled) btn.hidden = true
  else btn.onclick = expand
}
document.addEventListener('fullscreenchange', screenLabel)
dialog.addEventListener('close', () => {
  set('feedback', '')
  sendFocus()
})
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close()
})
car.addEventListener('load', () => {
  if (document.activeElement === document.body) sendFocus()
})
setTimeout(() => {
  if (waiting) {
    set('exhibit', 'Waiting for the lift')
    paper('Visitor notice', 'Open stream setup below for a direct ride.')
  }
}, 14000)
