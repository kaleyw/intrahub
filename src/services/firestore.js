import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase'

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
