import type { QuizQuestion, Grade } from '../../types/quiz';
import type { ExerciseFrame } from './ExerciseLayout';
import type { PausableType } from '../../lib/question-pause';
import type { ScheduleOptions } from '../../lib/srs';
import { MultipleChoiceQuestion } from './MultipleChoiceQuestion';
import { TypedAnswerQuestion } from './TypedAnswerQuestion';
import { FlashcardQuestion } from './FlashcardQuestion';
import { ConnectorQuestion } from './ConnectorQuestion';
import { OrderQuestion } from './OrderQuestion';
import { ToneQuestion } from './ToneQuestion';
import { SpeakQuestion } from './SpeakQuestion';
import { ReplyQuestion } from './ReplyQuestion';
import { RuleQuestion } from './RuleQuestion';
import { MatchQuestion, type MissedPairs } from './MatchQuestion';
import { ClassifierQuestion } from './ClassifierQuestion';
import { LetterClassQuestion } from './LetterClassQuestion';
import { PickQuestion } from './PickQuestion';
import { NewWordCard } from './NewWordCard';
import { SolvedContext } from './solved-context';

export interface AnswerOptions extends ScheduleOptions {
  /** A typed question was answered by speaking, which has a score of its own. */
  spoken?: boolean;
}

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  /** Called as soon as it's answered, and again when a swipe or another try replaces that result. */
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string, options?: AnswerOptions) => void;
  onMarkWord?: (wordId: string, grade: Grade, correct: boolean) => void;
  /** The learner can't listen, or type, now. */
  onCantNow: (type: PausableType) => void;
  /** 'match' questions cover several words, so they report every word paired wrong instead of one grade. */
  onPairsAnswered?: (missed: MissedPairs) => void;
  /** "I know this" on a new word's card. */
  onKnown: () => void;
}

export function QuestionRenderer({ onSolved, ...props }: Props & { /** "Skip". */ onSolved: () => void }) {
  return (
    <SolvedContext value={onSolved}>
      <QuestionOfType {...props} />
    </SolvedContext>
  );
}

function QuestionOfType({ question, onMarkWord, onCantNow, onPairsAnswered, onKnown, ...props }: Props) {
  switch (question.type) {
    case 'multiple-choice':
    case 'listening':
      return <MultipleChoiceQuestion question={question} onMarkWord={onMarkWord} onCantListen={() => onCantNow('listening')} {...props} />;
    case 'typed':
      return <TypedAnswerQuestion question={question} onCantType={() => onCantNow('typed')} {...props} />;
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
    case 'reply':
      return <ReplyQuestion question={question} {...props} />;
    case 'rule':
      return <RuleQuestion question={question} {...props} />;
    case 'letter-class':
      return <LetterClassQuestion question={question} {...props} />;
    case 'classifier':
      return <ClassifierQuestion question={question} {...props} />;
    case 'spelling':
    case 'usage':
      return <PickQuestion question={question} {...props} />;
    case 'new-word':
      return <NewWordCard question={question} onKnown={onKnown} {...props} />;
  }
}
