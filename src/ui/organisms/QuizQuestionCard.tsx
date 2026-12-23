import { StyleSheet, View } from 'react-native';
import type { Answers, QuizQuestion } from '../../domain/quiz/questions';
import { Text } from '../atoms/Text';
import { OptionRow } from '../molecules/OptionRow';
import { gap, space } from '../theme';

export function QuizQuestionCard({
  question,
  answers,
  onChoose,
}: {
  question: QuizQuestion;
  answers: Answers;
  onChoose: (optionId: string) => void;
}) {
  return (
    <>
      <Text variant="question" style={styles.prompt}>
        {question.prompt}
      </Text>
      {question.hint && (
        <Text tone="muted" style={styles.hint}>
          {question.hint}
        </Text>
      )}
      <View style={styles.options}>
        {question.options.map((o) => (
          <OptionRow
            key={o.id}
            testID={`opt-${question.id}-${o.id}`}
            label={o.label}
            selected={answers[question.id] === o.id}
            onPress={() => onChoose(o.id)}
          />
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  prompt: { marginTop: space.md },
  hint: { marginTop: space.sm },
  options: { marginTop: space.lg, gap: gap.lg },
});
