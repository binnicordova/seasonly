import { router, useCanGoBack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { QUESTIONS, type Answers } from '../lib/scoring';
import { useAppState } from '../state/AppState';
import { colors, radius, space } from '../ui/theme';

export default function Quiz() {
  const { services, submitQuiz, result } = useAppState();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [submitting, setSubmitting] = useState(false);
  // Captured once on mount (lazy initializers), same as the previous useRef values.
  const [startedAt] = useState(() => Date.now());
  const [isRetake] = useState(() => Boolean(result));
  const canGoBack = useCanGoBack();

  useEffect(() => {
    services?.analytics.logEvent('quiz_start', { is_retake: isRetake });
  }, [services, isRetake]);

  const q = QUESTIONS[index]!;
  const progress = (index + 1) / QUESTIONS.length;

  const choose = async (optionId: string) => {
    if (submitting) return;
    const next = { ...answers, [q.id]: optionId };
    setAnswers(next);
    services?.analytics.logEvent('quiz_answer', { question_id: q.id, option_id: optionId, question_index: index });
    if (index < QUESTIONS.length - 1) {
      setIndex(index + 1);
      return;
    }
    setSubmitting(true);
    // Runs in the press handler, not during render (compiler rule false positive).
    // eslint-disable-next-line react-hooks/purity
    await submitQuiz(next, Date.now() - startedAt);
    router.replace('/result');
  };

  const back = () => {
    if (index > 0) setIndex(index - 1);
    else if (canGoBack) router.back();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={back} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
          <Text style={[styles.back, index === 0 && !canGoBack && { opacity: 0 }]}>‹ Back</Text>
        </Pressable>
        <Text style={styles.count}>
          {index + 1} / {QUESTIONS.length}
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progress * 100}%` }]} />
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.prompt}>{q.prompt}</Text>
        {q.hint && <Text style={styles.hint}>{q.hint}</Text>}
        <View style={styles.options}>
          {q.options.map((o) => {
            const selected = answers[q.id] === o.id;
            return (
              <Pressable
                key={o.id}
                testID={`opt-${q.id}-${o.id}`}
                accessibilityRole="button"
                onPress={() => choose(o.id)}
                style={({ pressed }) => [
                  styles.option,
                  selected && styles.optionSelected,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text style={[styles.optionText, selected && { color: colors.primary }]}>{o.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.lg, paddingTop: space.sm },
  back: { fontSize: 17, color: colors.muted, fontWeight: '600' },
  count: { fontSize: 15, color: colors.muted, fontWeight: '600' },
  track: {
    height: 6,
    backgroundColor: colors.border,
    marginHorizontal: space.lg,
    marginTop: space.md,
    borderRadius: 3,
  },
  fill: { height: 6, backgroundColor: colors.primary, borderRadius: 3 },
  body: { padding: space.lg },
  prompt: { fontSize: 26, fontWeight: '800', color: colors.text, marginTop: space.md },
  hint: { fontSize: 15, color: colors.muted, marginTop: space.sm },
  options: { marginTop: space.lg, gap: 12 },
  option: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingVertical: 18,
    paddingHorizontal: space.md,
  },
  optionSelected: { borderColor: colors.primary },
  optionText: { fontSize: 17, color: colors.text, fontWeight: '600' },
});
