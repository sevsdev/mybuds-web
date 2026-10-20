import type { HealthPageViewModel } from '../view-models/useHealthPageViewModel';
import styles from './HealthPageView.module.css';

const LABELS = {
  checking: 'Checking…',
  ok: 'API ok · DB ok',
  'db-down': 'API ok · DB down',
  unreachable: 'API unreachable',
} as const;

export function HealthPageView({
  health,
  isRechecking,
  recheck,
}: HealthPageViewModel) {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>mybuds</h1>
      <p className={styles.status} data-status={health.status} role="status">
        {LABELS[health.status]}
      </p>
      {'version' in health && (
        <p className={styles.version}>version {health.version}</p>
      )}
      <button
        type="button"
        onClick={recheck}
        disabled={health.status === 'checking' || isRechecking}
      >
        Check again
      </button>
    </main>
  );
}
