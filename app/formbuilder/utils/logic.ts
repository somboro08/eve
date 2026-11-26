import type { FormField, LogicOperator } from "../types/form-types";

/**
 * Compares a submitted value against the expected value of a logic rule.
 * Checkbox answers are arrays, so equality/contains check every entry.
 */
export function compareValue(actual: unknown, operator: LogicOperator, expected: unknown): boolean {
  if (actual === undefined || actual === null || actual === "") return false;

  const actualValues = Array.isArray(actual) ? actual : [actual];

  switch (operator) {
    case "equals":
      return actualValues.some((value) => String(value) === String(expected));
    case "notEquals":
      return actualValues.every((value) => String(value) !== String(expected));
    case "contains":
      return actualValues.some((value) =>
        String(value).toLowerCase().includes(String(expected ?? "").toLowerCase())
      );
    case "greaterThan":
      return Number(actual) > Number(expected);
    case "lessThan":
      return Number(actual) < Number(expected);
    default:
      return true;
  }
}

/**
 * Returns whether a field must be displayed for the current answers.
 */
export function evaluateFieldLogic(field: FormField, values: Record<string, unknown>): boolean {
  const logic = field.logic;
  if (!logic?.enabled || !logic.rules || logic.rules.length === 0) return true;

  const results = logic.rules.map((rule) =>
    compareValue(values[rule.fieldId], rule.operator, rule.value)
  );
  const isMatch = logic.strategy === "any" ? results.some(Boolean) : results.every(Boolean);

  return logic.action === "show" ? isMatch : !isMatch;
}
