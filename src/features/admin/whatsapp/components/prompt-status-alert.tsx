import type { PromptStatus } from "@/src/features/admin/types/conduit.types";

import { promptStatusProblems } from "../lib/prompt-status";

export function PromptStatusAlert({
  status,
}: {
  status: PromptStatus | null | undefined;
}) {
  const problems = promptStatusProblems(status);
  if (problems.length === 0) return null;

  return (
    <div
      role="alert"
      className="flex flex-col gap-1 rounded-2xl border border-red-200 bg-red-50 p-4 font-sans text-sm text-red-900"
    >
      <p className="font-medium">
        El asistente no está recibiendo completos algunos datos del negocio.
      </p>
      {problems.map((problem) => (
        <p key={problem} className="break-words">
          {problem}
        </p>
      ))}
    </div>
  );
}
