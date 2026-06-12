import { useEffect, useState } from 'react'
import Modal from '../common/Modal'
import Button from '../common/Button'
import styles from './NewEventModal.module.css'

const SPORTS = [
  'Volleyball',
  'Basketball',
  'Soccer',
  'Badminton',
  'Table Tennis',
  'Dodgeball',
  'Spikeball',
  'Pickleball',
]

const SPORT_FORMATS = [
  { value: 'solo', label: 'Solo (individual)' },
  { value: 'partner', label: '2-Person (Partner)' },
  { value: 'team', label: '3+ Person (Team)' },
]

function blankForm() {
  return {
    name: '',
    sport: SPORTS[0],
    customSport: '',
    sportFormat: 'solo',
    date: '',
    time: '',
    capacity: '',
    sheetId: '',
    sheetTab: 'Form Responses 1',
    description: '',
  }
}

/** Maps an existing event doc back into editable form state. */
function eventToForm(event) {
  const isPreset = SPORTS.includes(event.sport)
  return {
    name: event.name || '',
    sport: isPreset ? event.sport : 'Custom',
    customSport: isPreset ? '' : event.sport || '',
    sportFormat: event.sportFormat || 'solo',
    date: event.date || '',
    time: event.time || '',
    capacity: event.capacity != null ? String(event.capacity) : '',
    sheetId: event.sheetId || '',
    sheetTab: event.sheetTab || 'Form Responses 1',
    description: event.description || '',
  }
}

/**
 * Create/Edit event modal. When `event` is provided the form is pre-filled
 * and the title/submit label switch to edit mode. `onSubmit(data)` receives
 * the cleaned event payload and should persist it (returns a promise).
 */
export default function NewEventModal({ isOpen, onClose, onSubmit, event }) {
  const isEdit = Boolean(event)
  const [form, setForm] = useState(blankForm())
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setForm(event ? eventToForm(event) : blankForm())
      setErrors({})
      setSaving(false)
    }
  }, [isOpen, event])

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = 'Event name is required.'
    if (form.sport === 'Custom' && !form.customSport.trim())
      e.customSport = 'Enter a sport name.'
    if (!form.date) e.date = 'Date is required.'
    if (!form.time) e.time = 'Time is required.'
    const cap = Number(form.capacity)
    if (!form.capacity || Number.isNaN(cap) || cap <= 0)
      e.capacity = 'Capacity must be a positive number.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      sport: form.sport === 'Custom' ? form.customSport.trim() : form.sport,
      sportFormat: form.sportFormat,
      date: form.date,
      time: form.time,
      capacity: Number(form.capacity),
      sheetId: form.sheetId.trim(),
      sheetTab: form.sheetTab.trim() || 'Form Responses 1',
      description: form.description.trim(),
    }
    try {
      await onSubmit(payload)
      onClose()
    } catch (err) {
      console.error('[NewEventModal] save failed:', err)
      setErrors({ form: 'Could not save. Please try again.' })
      setSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Event' : 'New Event'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={saving}>
            {isEdit ? 'Save Changes' : 'Create Event'}
          </Button>
        </>
      }
    >
      <form className={styles.form} onSubmit={handleSubmit}>
        <Field label="Event Name" error={errors.name}>
          <input
            className={styles.input}
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="Volleyball Night"
            autoFocus
          />
        </Field>

        <div className={styles.row}>
          <Field label="Sport / Activity" error={errors.customSport}>
            <select
              className={styles.input}
              value={form.sport}
              onChange={(e) => set('sport', e.target.value)}
            >
              {SPORTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
              <option value="Custom">Custom…</option>
            </select>
            {form.sport === 'Custom' && (
              <input
                className={styles.input}
                style={{ marginTop: 'var(--space-2)' }}
                value={form.customSport}
                onChange={(e) => set('customSport', e.target.value)}
                placeholder="Enter sport name"
              />
            )}
          </Field>

          <Field label="Format">
            <select
              className={styles.input}
              value={form.sportFormat}
              onChange={(e) => set('sportFormat', e.target.value)}
            >
              {SPORT_FORMATS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className={styles.row}>
          <Field label="Date" error={errors.date}>
            <input
              type="date"
              className={styles.input}
              value={form.date}
              onChange={(e) => set('date', e.target.value)}
            />
          </Field>
          <Field label="Time" error={errors.time}>
            <input
              type="time"
              className={styles.input}
              value={form.time}
              onChange={(e) => set('time', e.target.value)}
            />
          </Field>
          <Field label="Capacity" error={errors.capacity}>
            <input
              type="number"
              min="1"
              className={styles.input}
              value={form.capacity}
              onChange={(e) => set('capacity', e.target.value)}
              placeholder="60"
            />
          </Field>
        </div>

        <Field
          label="Google Sheet ID"
          hint={
            <>
              From the Sheet's URL, copy the part between <code>/d/</code> and{' '}
              <code>/edit</code>:
              <br />
              docs.google.com/spreadsheets/d/
              <strong className={styles.hintHighlight}>1BxiMVs0XRA5…</strong>
              /edit
              <br />
              Optional now — you can add it later by editing the event. Share
              the Sheet as “Anyone with the link → Viewer.”
            </>
          }
        >
          <input
            className={styles.input}
            value={form.sheetId}
            onChange={(e) => set('sheetId', e.target.value)}
            placeholder="1BxiMVs0XRA5nFMdKvBd..."
          />
        </Field>

        <Field label="Sheet Tab Name">
          <input
            className={styles.input}
            value={form.sheetTab}
            onChange={(e) => set('sheetTab', e.target.value)}
            placeholder="Form Responses 1"
          />
        </Field>

        <Field label="Description (optional)">
          <textarea
            className={styles.textarea}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            rows={2}
          />
        </Field>

        {errors.form && <p className={styles.formError}>{errors.form}</p>}
      </form>
    </Modal>
  )
}

function Field({ label, error, hint, children }) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      {children}
      {hint && !error && <span className={styles.hint}>{hint}</span>}
      {error && <span className={styles.error}>{error}</span>}
    </label>
  )
}
