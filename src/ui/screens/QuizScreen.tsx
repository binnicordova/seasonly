import { router, useCanGoBack } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { QUESTIONS, type Answers } from '../../domain/quiz/questions';
import { Text } from '../atoms/Text';
import { TextButton } from '../atoms/TextButton';
import { ProgressBar } from '../molecules/ProgressBar';
import { QuizQuestionCard } from '../organisms/QuizQuestionCard';
import { useApp } from '../providers/AppProvider';
import { ScreenTemplate } from '../templates/ScreenTemplate';
import { space } from '../theme';

export function QuizScreen() {
  const { services, submitQuiz, result } = useApp();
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
    await submitQuiz(next, Date.now() - startedAt);
    router.replace('/result');
  };

  const back = () => {
    if (index > 0) setIndex(index - 1);
    else if (canGoBack) router.back();
  };

  const header = (
    <>
      <View style={styles.header}>
        <TextButton label="‹ Back" accessibilityLabel="Back" onPress={back} hidden={index === 0 && !canGoBack} />
        <Text variant="bodyStrong" tone="muted">
          {index + 1} / {QUESTIONS.length}
        </Text>
      </View>
      <View style={styles.progress}>
        <ProgressBar progress={(index + 1) / QUESTIONS.length} />
      </View>
    </>
  );

  return (
    <ScreenTemplate header={header}>
      <QuizQuestionCard question={q} answers={answers} onChoose={choose} />
    </ScreenTemplate>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.lg, paddingTop: space.sm },
  progress: { marginHorizontal: space.lg, marginTop: space.md },
});
