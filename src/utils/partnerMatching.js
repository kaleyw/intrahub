/**
 * Preferred-partner matching.
 *
 * Partner (2-person) events: a pair is "confirmed" when each student lists the
 * other, "unconfirmed" otherwise. Team (3+) events: each listed name becomes a
 * requested teammate with a "mutual" flag when they listed this student back.
 *
 * Name comparison is forgiving of the messiness seen in real form data:
 * case-insensitive, whitespace-collapsed, and token-subset aware so partial
 * entries ("Ryan Moazen") still match full names ("Ryan Moazen Forough").
 */

/** lowercase, trim, collapse internal whitespace */
export function normalize(s) {
  return (s || '').trim().toLowerCase().replace(/\s+/g, ' ')
}

function tokens(s) {
  return normalize(s).split(' ').filter(Boolean)
}

/**
 * True if two names refer to the same person. Exact match always counts; when
 * both names have 2+ tokens, a token-subset also counts (handles partial /
 * reordered names) while avoiding single-token false positives.
 */
export function nameMatches(a, b) {
  const na = normalize(a)
  const nb = normalize(b)
  if (!na || !nb) return false
  if (na === nb) return true
  const ta = tokens(na)
  const tb = tokens(nb)
  if (ta.length >= 2 && tb.length >= 2) {
    const [short, long] = ta.length <= tb.length ? [ta, tb] : [tb, ta]
    return short.every((t) => long.includes(t))
  }
  return false
}

/** Splits a partner field into individual names (handles ",", "and", "&", "/", newlines). */
export function parsePartnerNames(field) {
  if (!field) return []
  return field
    .split(/,|;|\/|\n|&|\band\b/gi)
    .map((s) => s.trim())
    .filter(Boolean)
}

/** Finds the signup matching a listed name (excluding the student themselves). */
function findSignup(students, listedName, self) {
  return students.find((o) => o !== self && nameMatches(o.name, listedName))
}

/** Does `candidate` list `student` back? */
function listsBack(candidate, student) {
  return parsePartnerNames(candidate.partner).some((n) =>
    nameMatches(n, student.name)
  )
}

/**
 * Returns a new array of students annotated with matching info.
 * Partner format adds: partnerStatus ('confirmed'|'unconfirmed'|'none'),
 *   partnerDisplay (resolved/raw partner name).
 * Team format adds: requestedTeammates [{ name, mutual, inEvent }].
 * Solo format: partnerStatus 'none'.
 */
export function matchPartners(students, sportFormat) {
  if (sportFormat === 'team') {
    return students.map((s) => {
      const listed = parsePartnerNames(s.partner)
      const requestedTeammates = listed.map((ln) => {
        const cand = findSignup(students, ln, s)
        return {
          name: cand ? cand.name : ln,
          mutual: cand ? listsBack(cand, s) : false,
          inEvent: Boolean(cand),
        }
      })
      return { ...s, requestedTeammates }
    })
  }

  if (sportFormat === 'partner') {
    return students.map((s) => {
      const listed = parsePartnerNames(s.partner)
      if (listed.length === 0) {
        return { ...s, partnerStatus: 'none', partnerDisplay: '' }
      }
      let confirmedWith = null
      for (const ln of listed) {
        const cand = findSignup(students, ln, s)
        if (cand && listsBack(cand, s)) {
          confirmedWith = cand
          break
        }
      }
      if (confirmedWith) {
        return {
          ...s,
          partnerStatus: 'confirmed',
          partnerDisplay: confirmedWith.name,
        }
      }
      return { ...s, partnerStatus: 'unconfirmed', partnerDisplay: s.partner }
    })
  }

  // solo
  return students.map((s) => ({ ...s, partnerStatus: 'none', partnerDisplay: '' }))
}
