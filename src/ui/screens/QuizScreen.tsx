import { router, useCanGoBack } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { QUESTIONS, type Answers } from '../../domain/quiz/questions';
import { Text } from '../atoms/Text';
import { TextButton } from '../atoms/TextButton';
import { useTapGuard } from '../hooks/useTapGuard';
import { ProgressBar } from '../molecules/ProgressBar';
import { QuizQuestionCard } from '../organisms/QuizQuestionCard';
import { useApp } from '../providers/AppProvider';
import { ScreenTemplate } from '../templates/ScreenTemplate';
import { space } from '../theme';

export function QuizScreen() {
  const { services, submitQuiz, result } = useApp();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  // Captured once on mount (lazy initializers), same as the previous useRef values.
  const [startedAt] = useState(() => Date.now());
  const [isRetake] = useState(() => Boolean(result));
  const canGoBack = useCanGoBack();
  // Answers and Back share one guard, so a double tap moves at most one step.
  const allowTap = useTapGuard();
  // A ref (not state) so a second tap in the same render can't submit twice.
  const submitting = useRef(false);

  useEffect(() => {
    services?.analytics.logEvent('quiz_start', { is_retake: isRetake });
  }, [services, isRetake]);

  const q = QUESTIONS[index]!;

  const choose = async (optionId: string) => {
    if (submitting.current || !allowTap()) return;
    const next = { ...answers, [q.id]: optionId };
    setAnswers(next);
    services?.analytics.logEvent('quiz_answer', { question_id: q.id, option_id: optionId, question_index: index });
    if (index < QUESTIONS.length - 1) {
      setIndex(index + 1);
      return;
    }
    submitting.current = true;
    try {
      await submitQuiz(next, Date.now() - startedAt);
    } catch (e) {
      // The result is already in memory; only the storage write failed. Show it anyway.
      console.warn('[quiz] could not save the result', e);
    }
    router.replace('/result');
  };

  const back = () => {
    if (submitting.current || !allowTap()) return;
    if (index > 0) setIndex(index - 1);
    else if (canGoBack) router.back();
  };

  // Android hardware back steps to the previous question instead of leaving the quiz.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (index === 0) return false;
      back();
      return true;
    });
    return () => sub.remove();
  });

  const header = (
    <>
      <View style={styles.header}>
        <TextButton
          label="‹ Back"
          accessibilityLabel={index > 0 ? 'Previous question' : 'Back'}
          onPress={back}
          hidden={index === 0 && !canGoBack}
          testID="quiz-back"
        />
        <Text
          variant="bodyStrong"
          tone="muted"
          accessibilityLabel={`Question ${index + 1} of ${QUESTIONS.length}`}
          testID="quiz-position"
        >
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
  },
  progress: { marginHorizontal: space.lg, marginTop: space.md },
});
