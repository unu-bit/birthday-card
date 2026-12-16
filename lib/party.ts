import media from './media.json'

// Everything you edit for a new invitation is in this file. Photos, videos and music come from media/ (run `pnpm media`).
export const party = {
  name: 'Энхцэлмүүн',
  age: 1,
  startsAt: '2026-12-23T15:00:00+08:00',
  hours: 3,
  venue: {
    name: 'Mom Kids Cafe',
    address: 'Яармаг 3-р буудал, Яармаг Тауэр, 2 давхар, 201 тоот',
    landmark: 'Гэгээ сургуулийн хойно, Номин Макрогийн зүүн хойд талд',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Yarmag+Tower+Ulaanbaatar',
  },
  contact: '', // a phone number such as '99112233'; nothing shows while it is empty
  letter: {
    greeting: 'Хайрт ах, эгч, найз нөхөд минь ээ!',
    paragraphs: [
      'Анхны инээд, анхны алхам, анхны үг. Энэ нэг жилд болсон бүхнийг та бүхэнтэйгээ хамт тэмдэглэмээр байна.',
      'Гэр бүлээрээ хүрэлцэн ирж, миний төрсөн өдрийн баярыг хамт өнгөрүүлээрэй.',
      'Хайртай хүмүүсээ хүлээж байя!',
    ],
    sign: 'Пүрэв-Ишийн Энхцэлмүүн',
  },
}

// Captions are matched by file name without the extension: '01' is the caption for media/photos/01.jpg.
const photoCaptions: Record<string, string> = {
  '01': 'Сайн уу, дэлхий ээ!',
  '02': 'Сайхан зүүд',
  '03': 'Бас л унтаж байна',
  '04': 'Цагаан даашинзтай',
  '05': 'Фламинго бид хоёр',
  '06': 'Миний анхны машин',
  '07': 'Гоёлын даашинз',
  '08': 'Зугаалгаар явлаа',
  '09': 'Амттай байна аа!',
  '10': 'Хөлд орж байна',
}
const videoCaptions: Record<string, string> = {
  '01': 'Та бүхнийг урьж байна',
}

export type Photo = { id: string; src: string; width: number; height: number; caption?: string }
export type Video = Photo & { poster: string; audio: boolean }

export const portrait: Photo = media.portrait
export const photos: Photo[] = media.photos.map((p) => ({ ...p, caption: photoCaptions[p.id] }))
export const videos: Video[] = media.videos.map((v) => ({ ...v, caption: videoCaptions[v.id] }))
export const music: string | null = media.music

const WEEKDAYS = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба']
const local = new Date(new Date(party.startsAt).getTime() + 8 * 3600_000) // Ulaanbaatar is UTC+8 all year
const pad = (n: number) => String(n).padStart(2, '0')

export const when = {
  start: new Date(party.startsAt).getTime(),
  end: new Date(party.startsAt).getTime() + party.hours * 3600_000,
  year: local.getUTCFullYear(),
  month: local.getUTCMonth() + 1,
  day: local.getUTCDate(),
  weekday: `${WEEKDAYS[local.getUTCDay()]} гараг`,
  time: `${pad(local.getUTCHours())}:${pad(local.getUTCMinutes())}`,
}
export const title = `${party.name} ${party.age}\u00a0нас хүрлээ`
export const dateLine = `${when.year} оны ${when.month} сарын ${when.day}, ${when.weekday}, ${when.time}`
