// Draws the felt artwork and writes public/art/*.webp. Run with `pnpm art` after changing a colour or shape.
import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'

const OUT = new URL('../public/art/', import.meta.url).pathname
const C = {
  rose: '#ee82a2', roseDark: '#c4466f', berry: '#a8326a', blush: '#fbd3dd', felt: '#fffaf6', gold: '#f3bf4f', meadow: '#a3c48c', leaf: '#6f9f63',
  ink: '#4d1f3c', fur: '#eed6b8', furDark: '#dcbd98', earPink: '#f4a9b8',
}

const felt = (id, { puff = 9, grain = 1.5, wobble = 5, shadow = 7 } = {}) => `
  <filter id="${id}" x="-12%" y="-12%" width="124%" height="130%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4" result="warp"/>
    <feDisplacementMap in="SourceGraphic" in2="warp" scale="${wobble}" xChannelSelector="R" yChannelSelector="G" result="shape"/>
    <feTurbulence type="fractalNoise" baseFrequency=".55 .38" numOctaves="4" seed="9" result="fibre"/>
    <feDiffuseLighting in="fibre" surfaceScale="${grain}" diffuseConstant="1.12" lighting-color="#fff" result="grain"><feDistantLight azimuth="235" elevation="62"/></feDiffuseLighting>
    <feGaussianBlur in="shape" stdDeviation="${puff}" result="soft"/>
    <feDiffuseLighting in="soft" surfaceScale="${puff * 1.1}" diffuseConstant="1.18" lighting-color="#fff" result="volume"><feDistantLight azimuth="245" elevation="58"/></feDiffuseLighting>
    <feBlend in="shape" in2="grain" mode="multiply" result="a"/>
    <feBlend in="a" in2="volume" mode="multiply" result="b"/>
    <feComposite in="b" in2="shape" operator="in" result="body"/>
    <feGaussianBlur in="shape" stdDeviation="${shadow}" result="sb"/>
    <feOffset in="sb" dy="${shadow}" result="so"/>
    <feColorMatrix in="so" type="matrix" values="0 0 0 0 .32  0 0 0 0 .1  0 0 0 0 .2  0 0 0 ${shadow ? 0.38 : 0} 0" result="drop"/>
    <feMerge><feMergeNode in="drop"/><feMergeNode in="body"/></feMerge>
  </filter>`

const svg = (w, h, defs, body, bleed = 0) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-bleed} ${-bleed} ${w + bleed * 2} ${h + bleed * 2}" width="${w + bleed * 2}" height="${h + bleed * 2}"><defs>${defs}</defs>${body}</svg>`
const stitch = (d, color = '#fff', w = 4) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${w * 3} ${w * 2.6}"/>`
const ring = (n, fn) => Array.from({ length: n }, (_, k) => `<g transform="rotate(${((k * 360) / n).toFixed(3)} 800 800)">${fn(k)}</g>`).join('')

const BLEED = 100
const HOLE = 240 // 30% of the width across; Gate.module.css sizes the photo to match

const toono = () => {
  const poles = ring(52, () => `
    <path d="M791 505 L809 505 L815 -420 L785 -420Z" fill="${C.rose}"/>
    <path d="M791.200 470h17.600v-16h-17.600z" fill="${C.gold}"/><path d="M790.800 450h18.400v-30h-18.400z" fill="${C.berry}"/><path d="M790.600 416h18.800v-12h-18.800z" fill="${C.felt}"/><path d="M790.400 400h19.200v-22h-19.200z" fill="${C.leaf}"/><path d="M790 374h20v-9h-20z" fill="${C.gold}"/>`)
  const beads = ring(26, (k) => k % 2
    ? `<circle cx="800" cy="531" r="9" fill="${C.gold}"/>`
    : `<path d="M784 540v-18h32v18h-10v-8h-12v8z" fill="${C.felt}"/>`)
  return svg(1600, 1600, `
    ${felt('lining', { puff: 2, grain: .9, wobble: 0, shadow: 0 })}${felt('wood', { puff: 5, grain: .5, wobble: 2, shadow: 9 })}${felt('bead', { puff: 3, grain: .9, wobble: 1.5, shadow: 2 })}
    <radialGradient id="light" gradientUnits="userSpaceOnUse" cx="800" cy="800" r="1000"><stop offset=".28" stop-color="#ffffff"/><stop offset=".5" stop-color="#fbeef0"/><stop offset="1" stop-color="#d9a9b5"/></radialGradient>
    <mask id="hole"><rect x="-100" y="-100" width="1800" height="1800" fill="#fff"/><circle cx="800" cy="800" r="${HOLE}" fill="#000"/></mask>`,
  `<g mask="url(#hole)">
    <rect x="-100" y="-100" width="1800" height="1800" fill="url(#light)" filter="url(#lining)"/>
    ${[430, 570, 710].map((r) => `<circle cx="800" cy="800" r="${r}" fill="none" stroke="#c98a9b" stroke-opacity=".35" stroke-width="5" stroke-dasharray="16 13" stroke-linecap="round"/>`).join('')}
    <g filter="url(#wood)">${poles}</g>
    <g filter="url(#wood)"><circle cx="800" cy="800" r="${HOLE + 31}" fill="none" stroke="${C.roseDark}" stroke-width="66"/></g>
    <g filter="url(#wood)"><circle cx="800" cy="800" r="${HOLE + 31}" fill="none" stroke="${C.berry}" stroke-width="36"/></g>
    <g filter="url(#bead)">${beads}</g>
  </g>`, BLEED)
}

const spiral = (x, y, flip = 1) => `M${x} ${y} c${-34 * flip} 4 ${-60 * flip} -16 ${-58 * flip} -44 c${2 * flip} -26 ${40 * flip} -34 ${50 * flip} -10 c${6 * flip} 18 ${-18 * flip} 28 ${-28 * flip} 14`
const cloud = () => svg(640, 340, felt('f', { puff: 16, grain: 1.5, wobble: 8, shadow: 9 }), `
  <g filter="url(#f)"><path d="M120 278c-52 0-86-32-84-72 2-38 36-62 72-58 2-54 46-92 98-88 22 2 40 10 54 24 22-34 62-52 104-44 52 10 86 52 84 104 8-4 20-6 30-6 50 0 92 30 92 72 0 40-36 68-84 68z" fill="${C.felt}"/></g>
  ${stitch(spiral(232, 226), '#ef9db3', 5)}${stitch(spiral(414, 230, -1), '#ef9db3', 5)}${stitch('M120 258h380', '#f8cfd9', 4)}`)

const petals = (n, r, rx, ry, fill, turn = 0) => Array.from({ length: n }, (_, k) =>
  `<ellipse transform="rotate(${(k * 360) / n + turn} 300 300)" cx="300" cy="${300 - r}" rx="${rx}" ry="${ry}" fill="${fill}"/>`).join('')
const bloom = () => svg(600, 600, felt('f', { puff: 9, grain: 1.2, wobble: 5, shadow: 8 }), `
  <g filter="url(#f)">${petals(10, 206, 68, 80, C.roseDark, 18)}</g>
  <g filter="url(#f)">${petals(10, 188, 64, 78, C.rose)}</g>
  <g filter="url(#f)"><circle cx="300" cy="300" r="192" fill="${C.gold}"/></g>
  ${petals(10, 222, 30, 34, 'none').replaceAll('fill="none"', 'fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="12 10"')}`)

const heart = () => svg(200, 190, felt('f', { puff: 9, grain: 1.2, wobble: 3, shadow: 5 }), `
  <g filter="url(#f)"><path d="M100 166C44 128 18 96 22 62c4-40 56-52 78-14 22-38 74-26 78 14 4 34-22 66-78 104z" fill="${C.rose}"/></g>
  ${stitch('M100 146C58 116 38 92 40 66c4-26 38-32 60 8 22-40 56-34 60-8 2 26-18 50-60 80', '#fff', 4)}`)

// The bunny is drawn in parts so it can hop: body with head, ear, bow, hind foot and front paw.
const furFelt = felt('f', { puff: 9, grain: 1.5, wobble: 4, shadow: 0 }) + felt('s', { puff: 4, grain: 1.1, wobble: 2, shadow: 0 })
const bunnyBody = () => svg(440, 360, furFelt, `
  <g filter="url(#f)"><circle cx="48" cy="236" r="36" fill="${C.felt}"/></g>
  <g filter="url(#f)"><path d="M60 250c-6-74 48-128 128-130 34-2 58 8 78 24 26 20 60 60 58 112-2 52-50 76-128 76-86 0-130-20-136-82z" fill="${C.fur}"/></g>
  <g filter="url(#s)"><path d="M262 206c34-4 58 16 58 52 0 40-34 62-74 62 22-30 10-76 16-114z" fill="${C.felt}"/></g>
  <g filter="url(#f)"><path d="M232 118c2-56 44-92 98-90 54 2 88 40 86 88-2 50-42 80-94 78-54-2-92-28-90-76z" fill="${C.fur}"/></g>
  <g filter="url(#s)"><ellipse cx="382" cy="140" rx="36" ry="29" fill="${C.felt}"/></g>
  <g filter="url(#s)"><ellipse cx="402" cy="118" rx="12" ry="9" fill="${C.roseDark}"/></g>
  <path d="M401 128c-1 12-10 18-20 16M401 128c2 9 7 13 12 13" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
  <circle cx="345" cy="100" r="12" fill="${C.ink}"/><circle cx="349.500" cy="95.500" r="4" fill="#fff"/>
  <path d="M332 88c-5-3-8-7-9-12M339 84c-3-4-4-8-4-12" fill="none" stroke="${C.ink}" stroke-width="3.500" stroke-linecap="round"/>
  <circle cx="322" cy="140" r="17" fill="${C.rose}" opacity=".5"/>`)
const bunnyEar = () => svg(110, 240, furFelt, `
  <g filter="url(#f)"><path d="M56 228C18 206 8 60 48 14c10-10 22-6 28 8 26 60 24 180-20 206z" fill="${C.fur}"/></g>
  <g filter="url(#s)"><path d="M54 200C32 170 28 80 52 40c18 40 22 130 2 160z" fill="${C.earPink}"/></g>`)
const bunnyBow = () => svg(170, 120, felt('s', { puff: 6, grain: 1, wobble: 2, shadow: 4 }), `
  <g filter="url(#s)"><path d="M84 58C56 18 18 12 14 34c-4 22-2 46 6 58 12 14 46-4 64-34z" fill="${C.roseDark}"/><path d="M86 58c28-40 66-46 70-24 4 22 2 46-6 58-12 14-46-4-64-34z" fill="${C.roseDark}"/></g>
  <g filter="url(#s)"><circle cx="85" cy="58" r="18" fill="${C.rose}"/></g>`)
const bunnyFoot = () => svg(200, 150, furFelt, `
  <g filter="url(#f)"><path d="M20 70C22 26 66 10 104 24c34 12 42 44 36 66 22 2 48 8 48 26 0 16-16 22-40 22H56C28 138 18 108 20 70z" fill="${C.fur}"/></g>`)
const bunnyPaw = () => svg(90, 130, furFelt, `
  <g filter="url(#f)"><path d="M22 24c4-18 40-18 44 2 6 30 2 50 8 72 6 18-8 26-28 26-18 0-28-8-26-26 2-24-2-48 2-74z" fill="${C.fur}"/></g>`)

const ger = () => svg(760, 520, felt('f', { puff: 12, grain: 1.7, wobble: 4, shadow: 9 }) + felt('s', { puff: 4, grain: .8, wobble: 2, shadow: 3 }), `
  <g filter="url(#f)"><path d="M86 250h588c10 70 8 150-2 218H88c-12-68-14-148-2-218z" fill="${C.felt}"/></g>
  <g filter="url(#f)"><path d="M56 262C150 196 240 136 316 96h128c76 40 166 100 260 166-14 14-40 18-60 16H116c-22 2-46-2-60-16z" fill="#fff4f1"/></g>
  <g filter="url(#s)"><path d="M78 270h604v34H78z" fill="${C.berry}"/></g>
  ${Array.from({ length: 15 }, (_, k) => k === 7 ? '' : `<path transform="translate(${88 + k * 40} 277)" d="M2 20V2h24v13H11V9h6" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
  ${stitch('M324 104C262 148 190 200 130 256', '#dda3b1')}${stitch('M436 104c62 44 134 96 194 152', '#dda3b1')}${stitch('M356 100c-18 50-32 102-40 160', '#dda3b1')}${stitch('M404 100c18 50 32 102 40 160', '#dda3b1')}
  <g filter="url(#s)"><path d="M84 372h592v13H84zM86 428h588v13H86z" fill="${C.roseDark}"/></g>
  <g filter="url(#s)"><path d="M308 98c10-40 134-40 144 0z" fill="${C.rose}"/><path d="M300 92h160v16H300z" fill="${C.berry}"/></g>
  <g filter="url(#s)"><path d="M310 284h140v188H310z" fill="${C.roseDark}"/><path d="M324 298h112v174H324z" fill="${C.rose}"/></g>
  <path d="M380 300v170" stroke="${C.roseDark}" stroke-width="5"/>
  ${[352, 408].map((x) => `<g transform="translate(${x} 0)"><rect x="-19" y="314" width="38" height="58" rx="4" fill="${C.berry}"/><path d="M-9 362v-34h20v22H0v-10" fill="none" stroke="${C.gold}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><rect x="-19" y="388" width="38" height="64" rx="4" fill="${C.leaf}"/><circle cy="420" r="11" fill="none" stroke="${C.gold}" stroke-width="4"/></g>`).join('')}`)

const hills = () => svg(1600, 460, felt('f', { puff: 16, grain: 2, wobble: 8, shadow: 10 }), `
  <g filter="url(#f)"><path d="M-200 300C160 90 380 70 620 190c180-110 420-150 640-30 150 80 320 90 560 20v500H-200z" fill="#bfd8a6"/></g>
  <g filter="url(#f)"><path d="M-200 370c300-130 610-140 900-60 320 90 640 10 1120-60v430H-200z" fill="${C.meadow}"/></g>
  ${stitch('M-40 352C190 270 450 258 720 334c320 86 590 14 920-30', '#f4fbe6', 5)}${stitch('M-40 262C180 116 390 98 606 204', '#fbfdf0', 5)}`, BLEED)

const grass = () => svg(512, 512, `
  <filter id="t" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".55 .38" numOctaves="4" seed="9" stitchTiles="stitch" result="fibre"/>
    <feDiffuseLighting in="fibre" surfaceScale="2" diffuseConstant="1.12" lighting-color="#fff" result="grain"><feDistantLight azimuth="235" elevation="62"/></feDiffuseLighting>
    <feBlend in="SourceGraphic" in2="grain" mode="multiply"/>
  </filter>`, `<rect width="512" height="512" fill="${C.meadow}" filter="url(#t)"/>`)

const flower = () => svg(160, 200, felt('f', { puff: 5, grain: 1.2, wobble: 3, shadow: 3 }), `
  <path d="M80 90c4 40 0 70-4 104" fill="none" stroke="${C.leaf}" stroke-width="9" stroke-linecap="round"/>
  <g filter="url(#f)"><path d="M78 160c14-26 34-30 50-26-4 22-24 34-50 34z" fill="${C.leaf}"/></g>
  <g filter="url(#f)">${[0, 72, 144, 216, 288].map((a) => `<ellipse transform="rotate(${a} 80 74)" cx="80" cy="42" rx="21" ry="28" fill="${C.rose}"/>`).join('')}</g>
  <g filter="url(#f)"><circle cx="80" cy="74" r="17" fill="${C.gold}"/></g>`)

const jobs = {
  toono: [toono, 1600, 52, BLEED], cloud: [cloud, 640, 80], bloom: [bloom, 600, 80], heart: [heart, 200, 84],
  'bunny-body': [bunnyBody, 440, 88], 'bunny-ear': [bunnyEar, 110, 88], 'bunny-bow': [bunnyBow, 170, 88], 'bunny-foot': [bunnyFoot, 200, 88], 'bunny-paw': [bunnyPaw, 90, 88],
  ger: [ger, 760, 82], hills: [hills, 1600, 66, BLEED], grass: [grass, 512, 60], flower: [flower, 160, 86],
}

await mkdir(OUT, { recursive: true })
for (const [name, [draw, width, quality, bleed = 0]] of Object.entries(jobs)) {
  const drawn = sharp(Buffer.from(draw()), { limitInputPixels: false })
  const meta = await drawn.metadata()
  const flat = await drawn.extract({ left: bleed, top: bleed, width: meta.width - bleed * 2, height: meta.height - bleed * 2 }).png().toBuffer()
  const info = await sharp(flat).resize({ width }).webp({ quality, alphaQuality: 90, effort: 6 }).toFile(`${OUT}${name}.webp`)
  console.log(name, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`)
}
await sharp(Buffer.from(bloom())).resize(192).png({ palette: true }).toFile(new URL('../app/icon.png', import.meta.url).pathname)
