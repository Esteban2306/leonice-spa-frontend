import type { PromptStatus } from "@/src/features/admin/types/conduit.types";

/** Una frase por cada problema; lista vacía si el asistente recibe todo. */
export function promptStatusProblems(
  status: PromptStatus | null | undefined,
): string[] {
  const data = status?.externalData;
  if (!data) return [];
  const problems: string[] = [];
  if (data.droppedKeys.length > 0) {
    problems.push(
      `No le llegan (solo caben ${data.maxVariables}): ${data.droppedKeys.join(", ")}.`,
    );
  }
  if (data.clippedKeys.length > 0) {
    problems.push(
      `Le llegan cortados (más de ${data.maxValueChars} caracteres): ${data.clippedKeys.join(", ")}.`,
    );
  }
  return problems;
}
