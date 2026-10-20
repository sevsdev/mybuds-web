import { useHealthPageViewModel } from '../view-models/useHealthPageViewModel';
import { HealthPageView } from './HealthPageView';

export function HealthPage() {
  const vm = useHealthPageViewModel();
  return <HealthPageView {...vm} />;
}
