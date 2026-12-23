import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { PaywallSource, PlanId } from '../../application/analytics/events';
import { joinWaitlist } from '../../application/usecases/joinWaitlist';
import { Button } from '../atoms/Button';
import { Text } from '../atoms/Text';
import { TextButton } from '../atoms/TextButton';
import { useApp } from '../providers/AppProvider';
import { ScreenTemplate } from '../templates/ScreenTemplate';
import { borderWidth, colors, gap, radius, space } from '../theme';

const PLANS: { id: PlanId; title: string; price: number; label: string; note: string }[] = [
  { id: 'annual', title: 'Yearly', price: 29.99, label: '$29.99 / year', note: 'New seasonal lookbooks every quarter' },
  {
    id: 'lifetime',
    title: 'Lifetime',
    price: 49.99,
    label: '$49.99 one-time',
    note: 'Unlock your full Pro palette forever',
  },
];

const FEATURES = [
  'Extended 48-colour palette',
  'Makeup shades: lipstick, blush, eyeshadow',
  'Hair colour guide',
  'Shopping assistant: check any colour against your season',
];

function parseSource(s: unknown): PaywallSource {
  return s === 'home' || s === 'deeplink' ? s : 'result';
}

/** Fake-door paywall: no real payments. Buying logs intent and joins the waitlist. Removed in AIN-20. */
export function PaywallScreen() {
  const params = useLocalSearchParams<{ source?: string }>();
  const source = parseSource(params.source);
  const { services, userId } = useApp();
  const [plan, setPlan] = useState<PlanId>('lifetime');
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    services?.analytics.logEvent('paywall_view', { source });
  }, [services, source]);

  const select = (id: PlanId) => {
    setPlan(id);
    services?.analytics.logEvent('paywall_plan_select', { plan: id });
  };

  const buy = () => {
    const p = PLANS.find((x) => x.id === plan)!;
    if (services) joinWaitlist(services, { userId }, p);
    setJoined(true);
  };

  const close = () => {
    if (!joined) services?.analytics.logEvent('paywall_dismiss', { source });
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const header = (
    <View style={styles.top}>
      <TextButton label="✕" accessibilityLabel="Close" onPress={close} variant="iconSmall" testID="paywall-close" />
    </View>
  );

  return (
    <ScreenTemplate header={header}>
      <Text variant="title">Seasonly Pro</Text>
      <Text variant="lead" tone="muted" style={styles.sub}>
        Everything you need to wear your season with confidence.
      </Text>

      <View style={styles.features}>
        {FEATURES.map((f) => (
          <Text key={f} variant="lead">
            ✓ {f}
          </Text>
        ))}
      </View>

      {joined ? (
        <View style={styles.joined} testID="paywall-coming-soon">
          <Text variant="heading">Coming soon 💌</Text>
          <Text variant="leadSnug" style={styles.joinedBody}>
            {"You're on the early list. We'll let you know as soon as Pro is ready."}
          </Text>
          <Button title="Done" onPress={close} style={styles.done} />
        </View>
      ) : (
        <>
          <View style={styles.plans}>
            {PLANS.map((p) => {
              const active = plan === p.id;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => select(p.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  testID={`plan-${p.id}`}
                  style={[styles.plan, active && styles.planActive]}
                >
                  <View style={styles.planText}>
                    <Text variant="labelStrong">{p.title}</Text>
                    <Text variant="caption" tone="muted" style={styles.planNote}>
                      {p.note}
                    </Text>
                  </View>
                  <Text variant="price">{p.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <Button title="Continue" onPress={buy} testID="paywall-buy" />
          <Text variant="caption" tone="muted" align="center" style={styles.fine}>
            No payment is taken today.
          </Text>
        </>
      )}
    </ScreenTemplate>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: space.lg, paddingTop: space.sm },
  sub: { marginTop: space.sm },
  features: { marginVertical: space.lg, gap: gap.md },
  plans: { gap: gap.lg, marginBottom: space.lg },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: borderWidth.thick,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: space.sm,
  },
  planActive: { borderColor: colors.primary },
  planText: { flex: 1 },
  planNote: { marginTop: space.xxs },
  fine: { marginTop: space.sm },
  joined: { padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.highlight },
  joinedBody: { marginTop: space.sm },
  done: { marginTop: space.md },
});
