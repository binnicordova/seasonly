import { Redirect, router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { ExtrasExportKind, OfferPlacement } from '../../application/analytics/events';
import { shareLink } from '../../application/usecases/shareResult';
import { extendedPalette } from '../../domain/extras/extendedPalette';
import { recordAutoShown, recordClose, recordPaletteOpen, shouldAutoShow } from '../../domain/extras/offerSheet';
import { getSeason } from '../../domain/season/seasons';
import { Button } from '../atoms/Button';
import { Offscreen } from '../atoms/Offscreen';
import { Text } from '../atoms/Text';
import { TextButton } from '../atoms/TextButton';
import { EXTRAS_COPY, useExtras } from '../hooks/useExtras';
import { useShareResult } from '../hooks/useShareResult';
import { Section } from '../molecules/Section';
import { SwatchGrid } from '../molecules/SwatchGrid';
import { EXPORT_PX, HdPaletteCard, PaletteWallpaper } from '../organisms/ExtrasExportViews';
import { ExtrasCard } from '../organisms/ExtrasCard';
import { ExtrasSheet } from '../organisms/ExtrasSheet';
import { ShareActions } from '../organisms/ShareActions';
import type { ViewHandle } from '../organisms/ShareCard';
import { ShareCard } from '../organisms/ShareCard';
import { useApp } from '../providers/AppProvider';
import { ScreenTemplate } from '../templates/ScreenTemplate';
import { sizes, space } from '../theme';

export function HomeScreen() {
  const { result, services, userId, offerSheet, refCode } = useApp();
  const season = result ? getSeason(result.seasonId) : null;
  const palette = useMemo(() => (season ? extendedPalette(season) : null), [season]);
  const { cardRef, busy, share, invite } = useShareResult(season, 'home');
  const extras = useExtras();
  const [sheet, setSheet] = useState<OfferPlacement | null>(null);
  const [exporting, setExporting] = useState<ExtrasExportKind | null>(null);
  const hdRef = useRef<ViewHandle>(null);
  const wallRef = useRef<ViewHandle>(null);
  const counted = useRef(false);
  const autoChecked = useRef(false);

  useEffect(() => {
    if (season) services?.analytics.logEvent('palette_view', { season: season.id });
  }, [season, services]);

  // Count this visit to "My palette" (once per mount).
  useEffect(() => {
    if (!season || !offerSheet || counted.current) return;
    counted.current = true;
    void offerSheet.update(recordPaletteOpen);
  }, [season, offerSheet]);

  // The one automatic sheet: only once the product is buyable, at most once per mount, within the rules.
  useEffect(() => {
    if (!season || !offerSheet || !services || !extras.available || autoChecked.current) return;
    autoChecked.current = true;
    void offerSheet.load().then((state) => {
      const show = shouldAutoShow({
        state,
        now: services.clock.now(),
        enabled: services.flags.get('extras_sheet_enabled'),
        cooldownDays: services.flags.get('extras_sheet_cooldown_days'),
        hasResult: true,
        offerAvailable: true,
      });
      if (!show) return;
      void offerSheet.update((s) => recordAutoShown(s, services.clock.now()));
      setSheet('palette_sheet');
    });
  }, [season, offerSheet, services, extras.available]);

  const closeSheet = useCallback(
    (bought: boolean) => {
      // Only closing the automatic sheet counts toward "after 2 closes, show only the card".
      if (sheet === 'palette_sheet' && !bought) void offerSheet?.update(recordClose);
      setSheet(null);
    },
    [offerSheet, sheet],
  );

  const exportImage = async (kind: ExtrasExportKind) => {
    if (!season || !services || exporting) return;
    setExporting(kind);
    try {
      const link = shareLink(refCode, season.id);
      const { method, opened } = await services.sharer.shareImage(
        kind === 'hd_card' ? hdRef : wallRef,
        `My ${season.name} palette, from Seasonly`,
        link,
        {
          ...(kind === 'hd_card' ? EXPORT_PX.hdCard : EXPORT_PX.wallpaper),
          dialogTitle: kind === 'hd_card' ? 'Save my HD palette card' : 'Save my palette wallpaper',
        },
      );
      if (opened) services.analytics.logEvent('extras_export', { season: season.id, kind, method });
    } catch (e) {
      console.warn('[extras] export failed', e);
    } finally {
      setExporting(null);
    }
  };

  if (!season) return <Redirect href="/" />;

  const retake = () => {
    services?.analytics.logEvent('retake_quiz', {});
    router.push('/quiz');
  };

  return (
    <ScreenTemplate bottomInset>
      <Text variant="overline" tone="muted">
        My palette
      </Text>
      <Text variant="display" color={season.accent} style={styles.season}>
        {season.name}
      </Text>
      <Text variant="lead" tone="muted">
        {season.tagline}
      </Text>

      <Section title="Your best colours" style={styles.section}>
        <SwatchGrid swatches={season.best} size={sizes.swatchLarge} />
      </Section>

      <Section title="Colours to skip" style={styles.section}>
        <SwatchGrid swatches={season.avoid} size={sizes.swatchSmall} />
      </Section>

      <Section title="Metals" style={styles.section}>
        <Text variant="bodyRelaxed">{season.metals}</Text>
      </Section>

      {palette && (
        <ExtrasCard
          season={season}
          palette={palette}
          extras={extras}
          onLocked={setSheet}
          onExport={(kind) => void exportImage(kind)}
          exporting={exporting}
          style={styles.section}
        />
      )}

      <ShareActions accent={season.accent} busy={busy} onShare={share} onInvite={invite} style={styles.section} />

      <Button title="Retake the quiz" variant="ghost" onPress={retake} style={styles.section} />

      {/* Settings-style footer: Seasonly has no Settings screen, so Restore purchases lives here too. */}
      {extras.canRestore && (
        <View style={styles.restore}>
          <TextButton
            label={EXTRAS_COPY.restore}
            accessibilityLabel={EXTRAS_COPY.restore}
            variant="caption"
            onPress={() => void extras.restore('settings')}
            testID="settings-restore"
          />
          {/* The offer card shows its own message; this one covers owners and stores with nothing to sell. */}
          {extras.message && !extras.available && (
            <Text variant="captionStrong" align="center" accessibilityLiveRegion="polite">
              {extras.message}
            </Text>
          )}
        </View>
      )}

      {/* About / debug line: lets QA read the local install id. Selectable so it can be copied. */}
      <Text variant="caption" tone="muted" align="center" selectable style={styles.about} testID="install-id">
        Seasonly · No account needed · ID {userId ?? 'unavailable'}
      </Text>

      {/* Off-screen copy of the share card, used only for image capture. */}
      <Offscreen>
        <ShareCard ref={cardRef} season={season} />
        {extras.owned && palette && (
          <>
            <HdPaletteCard ref={hdRef} season={season} palette={palette} />
            <PaletteWallpaper ref={wallRef} season={season} palette={palette} />
          </>
        )}
      </Offscreen>

      {palette && (
        <ExtrasSheet season={season} palette={palette} extras={extras} placement={sheet} onClose={closeSheet} />
      )}
    </ScreenTemplate>
  );
}

const styles = StyleSheet.create({
  season: { marginTop: space.xs },
  section: { marginTop: space.md },
  about: { marginTop: space.sm },
  restore: { alignItems: 'center', marginTop: space.lg },
});
