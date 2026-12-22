import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { PaywallSource, PlanId } from '../services';
import { useAppState } from '../state/AppState';
import { Button } from '../ui/components';
import { colors, radius, space } from '../ui/theme';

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

/** Fake-door paywall: no real payments. Buying logs intent and joins the waitlist. */
export default function Paywall() {
  const params = useLocalSearchParams<{ source?: string }>();
  const source = parseSource(params.source);
  const { services, userId } = useAppState();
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
    services?.analytics.logEvent('paywall_buy_tap', { plan: p.id, price: p.price, currency: 'USD' });
    services?.analytics.logEvent('waitlist_join', { plan: p.id });
    if (services && userId) {
      services.db
        .saveWaitlistIntent(userId, { plan: p.id, price: p.price, createdAt: Date.now() })
        .catch((e) => console.warn('[db] saveWaitlistIntent failed', e));
    }
    setJoined(true);
  };

  const close = () => {
    if (!joined) services?.analytics.logEvent('paywall_dismiss', { source });
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.top}>
        <Pressable
          onPress={close}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Close"
          testID="paywall-close"
        >
          <Text style={styles.close}>✕</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.title}>Seasonly Pro</Text>
        <Text style={styles.sub}>Everything you need to wear your season with confidence.</Text>

        <View style={styles.features}>
          {FEATURES.map((f) => (
            <Text key={f} style={styles.feature}>
              ✓ {f}
            </Text>
          ))}
        </View>

        {joined ? (
          <View style={styles.joined} testID="paywall-coming-soon">
            <Text style={styles.joinedTitle}>Coming soon 💌</Text>
            <Text style={styles.joinedBody}>
              {"You're on the early list. We'll let you know as soon as Pro is ready."}
            </Text>
            <Button title="Done" onPress={close} style={{ marginTop: space.md }} />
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
                    <View style={{ flex: 1 }}>
                      <Text style={styles.planTitle}>{p.title}</Text>
                      <Text style={styles.planNote}>{p.note}</Text>
                    </View>
                    <Text style={styles.planPrice}>{p.label}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Button title="Continue" onPress={buy} testID="paywall-buy" />
            <Text style={styles.fine}>No payment is taken today.</Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  top: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: space.lg, paddingTop: space.sm },
  close: { fontSize: 22, color: colors.muted },
  body: { padding: space.lg },
  title: { fontSize: 34, fontWeight: '800', color: colors.text },
  sub: { fontSize: 16, color: colors.muted, marginTop: space.sm },
  features: { marginVertical: space.lg, gap: 10 },
  feature: { fontSize: 16, color: colors.text },
  plans: { gap: 12, marginBottom: space.lg },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: space.sm,
  },
  planActive: { borderColor: colors.primary },
  planTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  planNote: { fontSize: 13, color: colors.muted, marginTop: 2 },
  planPrice: { fontSize: 16, fontWeight: '700', color: colors.text },
  fine: { textAlign: 'center', fontSize: 13, color: colors.muted, marginTop: space.sm },
  joined: { padding: space.lg, borderRadius: radius.lg, backgroundColor: '#FFF1EC' },
  joinedTitle: { fontSize: 22, fontWeight: '800', color: colors.text },
  joinedBody: { fontSize: 16, color: colors.text, marginTop: space.sm, lineHeight: 22 },
});
