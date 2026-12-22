import { Redirect } from 'expo-router';
import { useApp } from '../providers/AppProvider';
import { LoadingTemplate } from '../templates/LoadingTemplate';

/** Boot gate: routes to onboarding, quiz or home based on local state. */
export function BootScreen() {
  const { loaded, onboarded, result } = useApp();
  if (!loaded) return <LoadingTemplate />;
  if (result) return <Redirect href="/home" />;
  if (onboarded) return <Redirect href="/quiz" />;
  return <Redirect href="/onboarding" />;
}
