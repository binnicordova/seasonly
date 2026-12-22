import type { PlanId } from '../analytics/events';
import type { AppServices } from '../ports/AppServices';
import { background, type Session } from './session';

/** Paywall fake door: logs purchase intent and joins the waitlist. No payment. Removed in AIN-20. */
export function joinWaitlist(
  deps: Pick<AppServices, 'analytics' | 'results' | 'clock'>,
  session: Pick<Session, 'userId'>,
  plan: { id: PlanId; price: number },
): void {
  deps.analytics.logEvent('paywall_buy_tap', { plan: plan.id, price: plan.price, currency: 'USD' });
  deps.analytics.logEvent('waitlist_join', { plan: plan.id });
  if (session.userId) {
    background(
      deps.results.saveWaitlistIntent(session.userId, {
        plan: plan.id,
        price: plan.price,
        createdAt: deps.clock.now(),
      }),
      'saveWaitlistIntent',
    );
  }
}
