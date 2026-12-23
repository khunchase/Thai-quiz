import type { QuizQuestion, Grade } from '../../types/quiz';
import type { ExerciseFrame } from './ExerciseLayout';
import type { ScheduleOptions } from '../../lib/srs';
import { MultipleChoiceQuestion } from './MultipleChoiceQuestion';
import { TypedAnswerQuestion } from './TypedAnswerQuestion';
import { FlashcardQuestion } from './FlashcardQuestion';
import { ConnectorQuestion } from './ConnectorQuestion';
import { OrderQuestion } from './OrderQuestion';
import { ToneQuestion } from './ToneQuestion';
import { SpeakQuestion } from './SpeakQuestion';
import { RuleQuestion } from './RuleQuestion';
import { MatchQuestion, type MissedPairs } from './MatchQuestion';
import { LetterClassQuestion } from './LetterClassQuestion';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  /** Called as soon as it's answered, and again when a swipe or another try replaces that result. */
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string, options?: ScheduleOptions) => void;
  onMarkWord?: (wordId: string, grade: Grade, correct: boolean) => void;
  /** Listening questions: the learner can't listen now. */
  onCantListen?: () => void;
  /** 'match' questions cover several words, so they report every word paired wrong instead of one grade. */
  onPairsAnswered?: (missed: MissedPairs) => void;
}

export function QuestionRenderer({ question, onMarkWord, onCantListen, onPairsAnswered, ...props }: Props) {
  switch (question.type) {
    case 'multiple-choice':
    case 'listening':
      return <MultipleChoiceQuestion question={question} onMarkWord={onMarkWord} onCantListen={onCantListen} {...props} />;
    case 'typed':
      return <TypedAnswerQuestion question={question} {...props} />;
    case 'flashcard':
      return <FlashcardQuestion question={question} {...props} />;
    case 'connector':
    case 'context':
      return <ConnectorQuestion question={question} onMarkWord={onMarkWord} {...props} />;
    case 'order':
      return <OrderQuestion question={question} {...props} />;
    case 'tone':
      return <ToneQuestion question={question} {...props} />;
    case 'speak':
      return <SpeakQuestion question={question} {...props} />;
    case 'match':
      return (
        <MatchQuestion
          question={question}
          title={props.title}
          subtitle={props.subtitle}
          onExit={props.onExit}
          onNext={props.onNext}
          onPairsAnswered={onPairsAnswered}
        />
      );
    case 'rule':
      return <RuleQuestion question={question} {...props} />;
    case 'letter-class':
      return <LetterClassQuestion question={question} {...props} />;
  }
}
