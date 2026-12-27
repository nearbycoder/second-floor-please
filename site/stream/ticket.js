// Render only the museum receipt. No screen capture, camera or remote image is used.
export async function makeTicket(ride, qr) {
  const canvas = document.createElement('canvas')
  const width = 1080,
    height = 1350
  canvas.width = width
  canvas.height = height
  const c = canvas.getContext('2d')
  if (!c) throw Error('Canvas unavailable')
  await Promise.all([
    qr.decode(),
    document.fonts.load('700 48px Railway'),
    document.fonts.load('400 76px Salon'),
  ])
  const green = '#103c37',
    ink = '#182e2d',
    red = '#9a291c',
    paper = '#ffecbb',
    gold = '#be8533'
  const rect = (x, y, w, h, fill) => {
    c.fillStyle = fill
    c.fillRect(x, y, w, h)
  }
  const dot = (x, y, r, fill) => {
    c.fillStyle = fill
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  function line(x, y, u, v, col = green, w = 3) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.strokeStyle = col
    c.lineWidth = w
    c.stroke()
  }
  function text(value, x, y, size, colour = ink, family = 'Railway', max = 860) {
    c.textAlign = 'center'
    c.fillStyle = colour
    c.font = (family === 'Railway' ? '700 ' : '400 ') + size + 'px ' + family + ', sans-serif'
    c.fillText(value, x, y, max)
  }
  function pair(y, x, d, length, colour) {
    for (const sign of [-1, 1])
      for (let i = 0; i < 3; i++) {
        line(x + sign * d, y + i * 9, x + sign * (d + length - 17 * i), y + i * 9, colour, 5)
      }
  }

  rect(0, 0, width, height, green)
  for (let j = -height; j < width; j += 24) line(j, 0, j + height, height, '#224941', 2)
  const perforation = 1025
  c.save()
  c.beginPath()
  c.roundRect(72, 57, 936, 1236, 20)
  c.fillStyle = paper
  c.shadowColor = '#07191c'
  c.shadowBlur = 29
  c.shadowOffsetY = 18
  c.fill()
  c.restore()
  c.save()
  c.beginPath()
  c.roundRect(72, 57, 936, 1236, 20)
  c.clip()
  for (let y = 960; y < 1293; y += 5) line(73, y, 1007, y, '#8e520d12', 1)
  for (let x = 72; x < 1008; x += 12) {
    line(x, 62, x + 58, 96, '#87380b30', 1)
    line(x, 1288, x + 58, 1254, '#87380b30', 1)
  }
  rect(95, 82, 890, 6, green)
  rect(95, 1260, 890, 6, green)
  for (const x of [96, 984]) {
    line(x, 86, x, 1260, green, 4)
    line(x + (x < 540 ? 9 : -9), 88, x + (x < 540 ? 9 : -9), 1260, green, 1)
  }
  for (let i = 0; i < 34; i++) {
    const x = 126 + i * 25
    line(x, perforation, x + 12, perforation, green, 3)
  }
  c.restore()
  for (const x of [72, 1008]) {
    dot(x, perforation, 26, green)
    for (let y = 105; y <= 1244; y += 24) dot(x, y, 5.3, green)
  }

  pair(131, 540, 230, 161, gold)
  text('MUSEUM  OF  UPSTAIRS', 540, 157, 45, green)
  line(139, 187, 941, 187, green, 3)
  text('SECOND FLOOR,', 540, 287, 92, green, 'Salon', 774)
  text('PLEASE', 540, 387, 109, green, 'Salon', 620)
  pair(338, 540, 243, 138, gold)
  line(139, 418, 941, 418, green, 3)

  rect(142, 452, 796, 249, green)
  rect(149, 459, 782, 235, paper)
  rect(151, 461, 778, 231, green)
  text('W O R S T   D R O P', 540, 525, 44, paper)
  text(ride.worst.toFixed(1) + ' m', 540, 660, 161, paper, 'Railway', 662)
  for (const x of [170, 910]) {
    dot(x, 480, 6, gold)
    dot(x, 674, 6, gold)
  }
  const values = [
    ['HIGH MARK', ride.peak.toFixed(1) + ' m'],
    ['FALLS', String(ride.falls)],
    ['LAST SEEN', ride.height.toFixed(1) + ' m'],
  ]
  for (const [i, [label, value]] of values.entries()) {
    const x = 268 + i * 272
    text(label, x, 769, 40, green)
    text(value, x, 842, 73, ink, 'Railway', 230)
  }
  for (const x of [404, 676]) line(x, 736, x, 855, gold, 3)
  line(139, 887, 941, 887, green, 3)
  text(ride.receipt, 540, 962, 43, red, 'Salon', 786)

  // A fixed-size, opaque quiet zone keeps the code readable after social resizing.
  c.imageSmoothingEnabled = false
  c.drawImage(qr, 123, 1040, 205, 205)
  text('S C A N   T O   R I D E', 499, 1123, 33, green, 'Railway', 290)
  text('nearbycoder', 499, 1181, 42, green, 'Salon', 290)
  c.save()
  c.translate(801, 1147)
  c.rotate(-0.13)
  const won = ride.mode === 'won'
  const stamp = won ? green : red
  c.strokeStyle = stamp
  c.lineWidth = 6
  c.strokeRect(-128, -68, 256, 136)
  c.lineWidth = 2
  c.strokeRect(-119, -59, 238, 118)
  text(won ? 'FLOOR TWO' : 'ROUND TRIP', 0, -5, 42, stamp, 'Railway', 223)
  line(-96, 6, 96, 6, stamp, 2)
  text(won ? 'CERTIFIED' : 'INSPECTED', 0, 42, 33, stamp, 'Railway', 212)
  c.restore()
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(Error('Could not encode ticket'))
    }, 'image/png'),
  )
}
