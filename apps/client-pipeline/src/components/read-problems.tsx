import { ErrorNote } from "#components/error-note";

/** Why the Gallery's or Photos in Flight's photos couldn't be read, so some may be missing. */
export function ReadProblems({ problems }: { problems: string[] }) {
  if (problems.length === 0) return null;
  return (
    <ErrorNote>
      {problems.map((problem) => (
        <p key={problem}>Couldn&apos;t read every photo: {problem}</p>
      ))}
    </ErrorNote>
  );
}
