import { party, title, when } from '@/lib/party'

const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '')
const escape = (s: string) => s.replace(/[\\,;]/g, '\\$&').replace(/\n/g, '\\n')

export const GET = () =>
  new Response(
    [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//birthday-card//MN', 'BEGIN:VEVENT',
      `UID:birthday-${when.start}@birthday-card`, `DTSTAMP:${stamp(when.start)}`, `DTSTART:${stamp(when.start)}`, `DTEND:${stamp(when.end)}`,
      `SUMMARY:${escape(title)}`, `LOCATION:${escape(`${party.venue.name}, ${party.venue.address}`)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-P1D', `DESCRIPTION:${escape(title)}`, 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR', '',
    ].join('\r\n'),
    { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'attachment; filename="birthday.ics"' } },
  )
