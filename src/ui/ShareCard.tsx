import type { ComponentRef, Ref } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Season } from '../lib/seasons';

/** The image that gets captured and shared. Fixed size so captures are consistent. */
export type ViewHandle = ComponentRef<typeof View>;

export function ShareCard({ season, ref }: { season: Season; ref?: Ref<ViewHandle> }) {
  return (
    <View ref={ref} collapsable={false} style={[styles.card, { backgroundColor: season.tint }]}>
      <Text style={styles.kicker}>MY COLOUR SEASON</Text>
      <Text style={[styles.title, { color: season.accent }]}>{season.name}</Text>
      <Text style={styles.tagline}>{season.tagline}</Text>
      <View style={styles.grid}>
        {season.best.map((s) => (
          <View key={s.hex + s.name} style={[styles.swatch, { backgroundColor: s.hex }]} />
        ))}
      </View>
      <Text style={styles.footer}>{"What's your season? Find out on Seasonly"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 320,
    padding: 24,
    borderRadius: 24,
    alignItems: 'center',
    alignSelf: 'center',
  },
  kicker: { fontSize: 12, letterSpacing: 2, color: '#6F6863', fontWeight: '700' },
  title: { fontSize: 34, fontWeight: '800', marginTop: 6, textAlign: 'center' },
  tagline: { fontSize: 15, color: '#3D3833', marginTop: 4, textAlign: 'center' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
    marginTop: 20,
    width: 272,
  },
  swatch: {
    width: 59,
    height: 59,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,0,0,0.12)',
  },
  footer: { marginTop: 20, fontSize: 13, color: '#3D3833', fontWeight: '600' },
});
