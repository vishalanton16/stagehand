import {
  createDecisionRequestResultSchema,
  parseDecisionRequestResult,
} from "@browserbasehq/stagehand-protocol/schemas";
import type { ClientDecisionModel } from "./clientSchemas.js";

/** Ask a callback model to refuse ambiguous prompt targets at or above the supplied probability. */
export function withPromptAmbiguityGuard(
  model: ClientDecisionModel,
  threshold: number,
): ClientDecisionModel {
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1)
    throw new RangeError("The ambiguity threshold must be a probability between 0 and 1");
  if (model.limits?.maxQuestions !== undefined && model.limits.maxQuestions < 3)
    throw new RangeError("The ambiguity guard requires support for three questions");

  return {
    supports: model.supports,
    limits: model.limits,
    async decide(input, context) {
      const { target, match } = input.questions;
      if (
        input.metadata?.source !== "getByPrompt" ||
        target?.type !== "choice" ||
        match?.type !== "boolean" ||
        Object.keys(input.questions).length !== 2 ||
        Object.keys(target.criteria).length < 2
      )
        return model.decide(input, context);

      // The resolver prefixes both questions with the action, quoted prompt and evidence rules.
      // Reuse that context without embedding either question in the new judgment.
      let end = 0;
      while (
        end < match.instructions.length &&
        match.instructions[end] === target.instructions[end]
      )
        end++;
      const prefix = match.instructions.slice(0, end);
      const preamble = prefix.slice(0, prefix.lastIndexOf(" ") + 1);
      if (!preamble) return model.decide(input, context);

      const request = {
        ...input,
        questions: {
          ...input.questions,
          ambiguous: {
            type: "boolean" as const,
            instructions:
              preamble +
              "Are there at least two equally fitting controls for different items or outcomes? Ignore repeated controls for the same action on the same item.",
          },
        },
      };
      const schema = createDecisionRequestResultSchema(request);
      context.signal.throwIfAborted();
      const response = await model.decide(request, context);
      context.signal.throwIfAborted();
      const result = parseDecisionRequestResult(schema, response);
      const { ambiguous, target: choice, match: exists } = result.answers;
      const refuse =
        ambiguous.type === "refusal" ||
        (ambiguous.type === "boolean" && ambiguous.probability >= threshold);
      // Keep match intact so the resolver still reports no match before a target refusal.
      return {
        ...result,
        answers: { match: exists, target: refuse ? { type: "refusal" } : choice },
      };
    },
  };
}
