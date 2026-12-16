// Turns the raw files in media/ into web versions in public/media, and writes lib/media.json.
//   media/portrait.jpg   media/photos/*   media/videos/*   media/music.mp3
// Files play in name order, so call them 01.jpg, 02.jpg… Files named sample-* are ignored once real ones exist.
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFile, mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, extname, join } from 'node:path'
import { promisify } from 'node:util'
import sharp from 'sharp'

const run = promisify(execFile)
const root = new URL('..', import.meta.url).pathname
const RAW = join(root, 'media')
const OUT = join(root, 'public/media')
const PHOTO = /\.(jpe?g|png|webp|avif|heic|heif)$/i
const VIDEO = /\.(mp4|mov|m4v|webm)$/i
const AUDIO = /\.(mp3|m4a|aac|wav|flac|ogg)$/i
const SETTINGS = 'v4' // bump to force every file to be rebuilt
const WARN_MB = 80 // the free Vercel plan rejects CLI uploads over 100 MB

await mkdir(OUT, { recursive: true })
const tmp = await mkdtemp(join(tmpdir(), 'card-media-'))
const keep = new Set()

const list = async (dir, pattern) => {
  const names = (await readdir(join(RAW, dir)).catch(() => [])).filter((n) => !n.startsWith('.'))
  const skipped = names.filter((n) => extname(n) && !pattern.test(n))
  if (dir && skipped.length) console.warn(`Skipped in media/${dir}: ${skipped.join(', ')}`)
  const all = names.filter((n) => pattern.test(n)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  const real = all.filter((n) => !n.startsWith('sample-'))
  return (real.length ? real : all).map((n) => join(RAW, dir, n))
}

const idOf = (file) => basename(file, extname(file))
const outName = async (file, ext) => {
  const hash = createHash('sha256').update(SETTINGS).update(await readFile(file)).digest('hex').slice(0, 10)
  const name = `${idOf(file).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') || 'file'}-${hash}${ext}`
  keep.add(name)
  return name
}
const exists = (path) => stat(path).then(() => true, () => false)

const photo = async (file, size = 1400) => {
  const name = await outName(file, '.webp')
  const path = join(OUT, name)
  if (!(await exists(path))) {
    let source = file
    if (/\.hei[cf]$/i.test(file)) { // sharp can't read iPhone HEIC; macOS can
      source = join(tmp, `${idOf(file)}.jpg`)
      await run('sips', ['-s', 'format', 'jpeg', file, '--out', source])
    }
    await sharp(source).rotate().resize({ width: size, height: size, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(path)
  }
  const { width, height } = await sharp(path).metadata()
  return { id: idOf(file), src: `/media/${name}`, width, height }
}

const probe = async (file) => {
  const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,codec_name,pix_fmt,width,height,color_transfer:stream_side_data=rotation:format=duration,bit_rate', '-of', 'json', file])
  const { streams, format } = JSON.parse(stdout)
  return { ...streams.find((s) => s.codec_type === 'video'), duration: Number(format?.duration ?? 0), bitRate: Number(format?.bit_rate ?? Infinity), audio: streams.some((s) => s.codec_type === 'audio') }
}

const video = async (file) => {
  const name = await outName(file, '.mp4')
  const poster = name.replace(/\.mp4$/, '.webp')
  keep.add(poster)
  const path = join(OUT, name)
  if (!(await exists(path)) || !(await exists(join(OUT, poster)))) {
    const raw = await probe(file)
    const hdr = ['arib-std-b67', 'smpte2084'].includes(raw.color_transfer)
    // iPhones film in HDR, which looks grey or dark in a normal MP4 unless the colours are converted.
    const colour = hdr ? 'scale=out_color_matrix=bt709:out_primaries=bt709:out_transfer=bt709:intent=relative_colorimetric,' : ''
    const filter = `${colour}scale='if(gt(iw,ih),-2,min(720,iw))':'if(gt(iw,ih),min(720,ih),-2)',scale=trunc(iw/2)*2:trunc(ih/2)*2,fps='min(30,source_fps)',format=yuv420p`
    // A clip that is already small and web-friendly is copied as it is, because encoding it again only loses quality.
    const ready = raw.codec_name === 'h264' && raw.pix_fmt === 'yuv420p' && !hdr && !raw.side_data_list?.length
      && Math.min(raw.width, raw.height) <= 720 && raw.bitRate <= 2_500_000
    const encode = ready ? ['-c:v', 'copy'] : ['-vf', filter, '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-maxrate', '2500k', '-bufsize', '5000k']
    console.log(`${ready ? 'Copying' : 'Encoding'} ${basename(file)}${hdr ? ' (HDR)' : ''}…`)
    const part = join(tmp, name)
    await run('ffmpeg', ['-v', 'error', '-y', '-i', file, '-map', '0:v:0', '-map', '0:a:0?', ...encode,
      '-c:a', 'aac', '-b:a', '128k', '-ac', '2', '-map_metadata', '-1', '-movflags', '+faststart', part])
    const frame = join(tmp, `${name}.png`)
    await run('ffmpeg', ['-v', 'error', '-y', '-ss', String(Math.min(0.5, raw.duration / 2)), '-i', part, '-frames:v', '1', frame])
    await sharp(frame).webp({ quality: 74 }).toFile(join(OUT, poster))
    await copyFile(part, path)
  }
  const { width, height, audio } = await probe(path)
  return { id: idOf(file), src: `/media/${name}`, poster: `/media/${poster}`, width, height, audio }
}

const music = async (file) => {
  const name = await outName(file, '.m4a')
  const path = join(OUT, name)
  if (!(await exists(path))) await run('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vn', '-c:a', 'aac', '-b:a', '112k', '-map_metadata', '-1', '-movflags', '+faststart', path])
  return `/media/${name}`
}

try {
  const rootPhotos = await list('', PHOTO)
  const portraitFile = rootPhotos.find((f) => idOf(f) === 'portrait') ?? rootPhotos.find((f) => idOf(f) === 'sample-portrait')
  if (!portraitFile) throw new Error('Put the main photo at media/portrait.jpg first.')
  const musicFile = (await list('', AUDIO))[0]
  const media = {
    portrait: await photo(portraitFile, 1000),
    photos: await Promise.all((await list('photos', PHOTO)).map((f) => photo(f))),
    videos: [],
    music: musicFile ? await music(musicFile) : null,
  }
  for (const file of await list('videos', VIDEO)) media.videos.push(await video(file))
  const manifest = join(root, 'lib/media.json')
  const before = new Set((await readFile(manifest, 'utf8').catch(() => '')).match(/(?<="\/media\/)[^"]+/g))
  await writeFile(manifest, `${JSON.stringify(media, null, 2)}\n`)

  // Facebook and Messenger preview: the portrait seen through the toono.
  const og = await sharp(join(root, 'public/art/toono.webp')).resize(1500).png().toBuffer()
  const face = await sharp(join(OUT, basename(media.portrait.src))).resize(470, 470, { position: 'attention' }).png().toBuffer()
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#f7aebf' } })
    .composite([{ input: face, left: 365, top: 80 }, { input: await sharp(og).extract({ left: 150, top: 435, width: 1200, height: 630 }).toBuffer(), left: 0, top: 0 }])
    .jpeg({ quality: 82 }).toFile(join(root, 'app/opengraph-image.jpg'))

  // Clear out the previous versions this script made, and nothing else.
  let bytes = 0
  for (const name of (await readdir(OUT)).filter((n) => !n.startsWith('.'))) {
    if (keep.has(name)) bytes += (await stat(join(OUT, name))).size
    else if (before.has(name)) await rm(join(OUT, name))
    else console.warn(`Not used: public/media/${name}. Originals belong in media/.`)
  }
  const mb = bytes / 1024 / 1024
  console.log(`${media.photos.length} photos, ${media.videos.length} videos, ${media.music ? 'music' : 'no music'}: ${mb.toFixed(1)} MB`)
  if (mb > WARN_MB) console.warn(`Over ${WARN_MB} MB. Vercel's free plan rejects CLI uploads above 100 MB, so shorten the videos or move them to Mux.`)
} finally {
  await rm(tmp, { recursive: true, force: true })
}
