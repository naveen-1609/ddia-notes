import { getProgress, listQuizzes, canSave, type Attempt } from "@/lib/progress";
import QuizClient from "./QuizClient";

export const dynamic = "force-dynamic";

export default async function QuizPage() {
  const progress = await getProgress();
  const history: Record<string, Attempt[]> = {};
  for (const a of progress.attempts) (history[a.questionId] ||= []).push(a);

  return (
    <div className="container prose">
      <h1>Quiz</h1>
      <p className="muted">
        Answer in your own words. Each answer is graded against the key points and my notes, then saved to the progress log.
        Weak spots are questions whose latest attempt isn&apos;t correct, so retake them until they turn green.
      </p>
      {!canSave() && (
        <div className="banner">Saving is off on this deployment (no GITHUB_TOKEN). Answers will be graded but not recorded.</div>
      )}
      <QuizClient quizzes={listQuizzes()} history={history} />
    </div>
  );
}
