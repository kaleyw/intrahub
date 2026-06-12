import Papa from 'papaparse'
import { fetchSheetValues, parseSheetRows } from './sheetsApi'
import { toStudentKey } from '../utils/studentKey'

/** Triggers a client-side CSV download (UTF-8 BOM so Excel reads accents). */
function downloadCSV(filename, rows) {
  const csv = Papa.unparse(rows)
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function safeFilename(name) {
  return (
    (name || 'export')
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase() || 'export'
  )
}

function titleCase(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''
}

/**
 * Per-event attendance CSV. `roster` is the merged list of sheet signups and
 * walk-ins; `attendanceMap` is the studentKey -> record map for the event.
 */
export function exportEventCSV(event, roster, attendanceMap) {
  let present = 0
  let absent = 0
  let pending = 0

  const rows = roster.map((s) => {
    const status =
      attendanceMap.get(toStudentKey(s.studentId, s.name))?.status || 'pending'
    if (status === 'present') present += 1
    else if (status === 'absent') absent += 1
    else pending += 1
    return {
      Name: s.name,
      Email: s.studentId || '',
      Registered: s._walkIn ? 'No (walk-in)' : 'Yes',
      'Attendance Status': titleCase(status),
    }
  })

  // Summary block at the bottom.
  const blank = { Name: '', Email: '', Registered: '', 'Attendance Status': '' }
  const summary = (label, value) => ({
    Name: label,
    Email: '',
    Registered: '',
    'Attendance Status': value,
  })
  rows.push(
    blank,
    summary('Total Present', present),
    summary('Total Absent', absent),
    summary('Total Pending', pending),
    summary('Total Students', roster.length)
  )

  downloadCSV(`${safeFilename(event.name)}-attendance.csv`, rows)
}

/**
 * All-events summary CSV. Present/Absent come from Firestore attendance counts
 * (countsByEvent: Map<eventId, {present, absent}>). Signed Up is fetched live
 * from each event's Sheet when possible; events without a connected/mapped
 * sheet leave it blank.
 */
export async function exportAllEventsSummary(events, countsByEvent, apiKey) {
  const rows = []
  for (const ev of events) {
    let signedUp = ''
    if (ev.sheetId && ev.columnMap && apiKey) {
      try {
        const raw = await fetchSheetValues(ev.sheetId, ev.sheetTab, apiKey)
        signedUp = parseSheetRows(raw, ev.columnMap).length
      } catch {
        signedUp = ''
      }
    }
    const c = countsByEvent.get(ev.id) || { present: 0, absent: 0 }
    const pending =
      signedUp === '' ? '' : Math.max(0, signedUp - c.present - c.absent)
    rows.push({
      'Event Name': ev.name,
      Date: ev.date || '',
      Sport: ev.sport || '',
      Status: ev.status || '',
      Capacity: ev.capacity ?? '',
      'Signed Up': signedUp,
      Present: c.present,
      Absent: c.absent,
      Pending: pending,
    })
  }
  downloadCSV('all-events-summary.csv', rows)
}
