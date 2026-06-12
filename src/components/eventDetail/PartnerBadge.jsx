import Badge from '../common/Badge'
import styles from './PartnerBadge.module.css'

/**
 * Renders the partner/teammate area of a student row based on sport format:
 * - solo: nothing
 * - partner: "Partner: Name" + Confirmed Pair / Unconfirmed badge
 * - team: a Requested Teammates list with mutual indicators
 */
export default function PartnerBadge({ student, sportFormat }) {
  if (sportFormat === 'solo') return null

  if (sportFormat === 'team') {
    const teammates = student.requestedTeammates || []
    if (teammates.length === 0) {
      return <span className={styles.none}>No teammates listed</span>
    }
    return (
      <div className={styles.team}>
        <span className={styles.teamLabel}>Requested teammates:</span>
        <div className={styles.teamList}>
          {teammates.map((t, i) => (
            <span key={i} className={styles.teammate}>
              {t.name}
              {t.mutual && (
                <Badge variant="confirmed" title="Listed each other">
                  mutual
                </Badge>
              )}
              {!t.inEvent && (
                <span className={styles.notInEvent}>(not signed up)</span>
              )}
            </span>
          ))}
        </div>
      </div>
    )
  }

  // partner format
  if (!student.partner) {
    return <span className={styles.none}>No partner listed</span>
  }

  const confirmed = student.partnerStatus === 'confirmed'
  return (
    <div className={styles.partnerLine}>
      <span className={styles.partnerText}>
        Partner:{' '}
        <span className={styles.partnerName}>
          {student.partnerDisplay || student.partner}
        </span>
      </span>
      {confirmed ? (
        <Badge variant="confirmed">Confirmed Pair</Badge>
      ) : (
        <Badge
          variant="unconfirmed"
          title="This partner did not list them back."
        >
          Unconfirmed
        </Badge>
      )}
    </div>
  )
}
