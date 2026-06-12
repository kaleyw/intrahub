import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  setDoc,
  getDocs,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase'
import { toStudentKey } from '../utils/studentKey'

/**
 * Firestore write operations. Reads are handled by onSnapshot hooks
 * (useEvents, useAttendance, etc.). All writes require an authenticated
 * admin per the Firestore security rules.
 */

const EVENTS = 'events'

/**
 * Creates an event document. The generated doc ID is mirrored into the
 * `id` field and `status` defaults to "upcoming".
 * @param {object} data - event fields (without id/createdAt/status)
 * @param {string} createdBy - admin email
 */
export async function createEvent(data, createdBy) {
  const ref = await addDoc(collection(db, EVENTS), {
    ...data,
    status: data.status || 'upcoming',
    createdBy,
    createdAt: serverTimestamp(),
  })
  // Mirror the doc ID into the document for convenience.
  await updateDoc(ref, { id: ref.id })
  return ref.id
}

/** Updates fields on an existing event. */
export async function updateEvent(eventId, data) {
  await updateDoc(doc(db, EVENTS, eventId), data)
}

/** Permanently deletes an event document. */
export async function deleteEvent(eventId) {
  await deleteDoc(doc(db, EVENTS, eventId))
}

/** Moves an event to the Past tab (or any explicit status). */
export async function setEventStatus(eventId, status) {
  await updateDoc(doc(db, EVENTS, eventId), { status })
}

/** Saves the per-event column mapping (and optionally an updated sheet tab). */
export async function setEventSheetConfig(eventId, { columnMap, sheetTab }) {
  const patch = { columnMap }
  if (sheetTab != null) patch.sheetTab = sheetTab
  await updateDoc(doc(db, EVENTS, eventId), patch)
}

/** Adds an approved admin (document ID is the email). */
export async function addAdmin(email, addedBy) {
  const clean = email.trim().toLowerCase()
  await setDoc(doc(db, 'admins', clean), {
    email: clean,
    displayName: '',
    addedBy,
    addedAt: serverTimestamp(),
  })
}

/** Removes an admin from the whitelist. */
export async function removeAdmin(email) {
  await deleteDoc(doc(db, 'admins', email))
}

/** Deletes every document in a collection, batched to respect Firestore limits. */
async function deleteCollection(collName) {
  const snap = await getDocs(collection(db, collName))
  let batch = writeBatch(db)
  let ops = 0
  for (const d of snap.docs) {
    batch.delete(d.ref)
    ops += 1
    if (ops === 450) {
      await batch.commit()
      batch = writeBatch(db)
      ops = 0
    }
  }
  if (ops > 0) await batch.commit()
}

/**
 * Year Reset: clears all events and attendance (and optionally banned
 * students). Preserves the admins whitelist and settings (API key / sheet
 * config). Google Sheets data is never touched. Cannot be undone.
 */
export async function resetYear(clearBanned = false) {
  await deleteCollection('attendance')
  await deleteCollection('events')
  if (clearBanned) await deleteCollection('bannedStudents')
}

/** Adds a banned student. At least one of name / studentId should be set. */
export async function addBannedStudent(data, addedBy) {
  const ref = await addDoc(collection(db, 'bannedStudents'), {
    name: (data.name || '').trim(),
    studentId: (data.studentId || '').trim(),
    reason: (data.reason || '').trim(),
    addedBy,
    addedAt: serverTimestamp(),
  })
  await updateDoc(ref, { id: ref.id })
  return ref.id
}

/** Removes a banned-student entry. */
export async function removeBannedStudent(id) {
  await deleteDoc(doc(db, 'bannedStudents', id))
}

/**
 * Sets a student's attendance for an event. Document ID is
 * `{eventId}_{studentKey}`. Resetting to "pending" deletes the record so the
 * collection only holds present/absent marks (absence of a doc == pending).
 */
export async function setAttendance(eventId, student, status, markedBy) {
  const key = toStudentKey(student.studentId, student.name)
  const ref = doc(db, 'attendance', `${eventId}_${key}`)
  if (status === 'pending') {
    await deleteDoc(ref)
    return
  }
  await setDoc(ref, {
    eventId,
    studentKey: key,
    studentId: student.studentId || null,
    studentName: student.name,
    status,
    markedAt: serverTimestamp(),
    markedBy: markedBy || null,
  })
}

/**
 * Adds a walk-in student (showed up without signing up via the form). Stored
 * directly in the attendance collection, marked present, with manual: true.
 * Uses the same key scheme so the normal present/absent toggle works on them.
 */
export async function addWalkInStudent(eventId, name, studentId, markedBy) {
  const cleanName = (name || '').trim()
  const cleanId = (studentId || '').trim()
  const key = toStudentKey(cleanId, cleanName)
  await setDoc(doc(db, 'attendance', `${eventId}_${key}`), {
    eventId,
    studentKey: key,
    studentId: cleanId || null,
    studentName: cleanName,
    status: 'present',
    manual: true,
    markedAt: serverTimestamp(),
    markedBy: markedBy || null,
  })
}

/**
 * Writes the global integration settings (Google Sheets API key) to
 * settings/global. Merged so future fields aren't clobbered.
 */
export async function updateSettings(data, updatedBy) {
  await setDoc(
    doc(db, 'settings', 'global'),
    { ...data, updatedBy, updatedAt: serverTimestamp() },
    { merge: true }
  )
}
