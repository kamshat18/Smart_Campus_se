import { isWithinMaxDuration, startsAfterNow } from './bookingRules';

export interface CandidateInput {
  start: number;
  end: number;
}

export interface ValidationResult {
  fieldErrors: {
    start?: string;
    end?: string;
  };
  candidateValid: boolean;
}

export function isIntegerMinutes(value: number): boolean {
  return Number.isInteger(value);
}

/**
 * Real-time validation of candidate start/end inputs (AC6).
 * Does not consider room state or overlaps — purely input shape.
 */
export function validateCandidate(
  input: CandidateInput,
  now: number
): ValidationResult {
  const errors: ValidationResult['fieldErrors'] = {};

  if (!Number.isFinite(input.start) || !isIntegerMinutes(input.start)) {
    errors.start = 'Start must be a whole number of minutes.';
  } else if (input.start < 0 || input.start >= 1440) {
    errors.start = 'Start must be between 0 and 1439.';
  }

  if (!Number.isFinite(input.end) || !isIntegerMinutes(input.end)) {
    errors.end = 'End must be a whole number of minutes.';
  } else if (input.end < 1 || input.end > 1440) {
    errors.end = 'End must be between 1 and 1440.';
  }

  // Cross-field rules only when both individually parseable
  if (errors.start === undefined && errors.end === undefined) {
    if (input.end <= input.start) {
      errors.end = 'End must be greater than start.';
    } else {
      // AC1: candidate start must be strictly after current simulated time
      if (!startsAfterNow(input.start, now)) {
        errors.start = `Start must be strictly after the current time (${now} min).`;
      }
      // AC2: duration limit
      if (!isWithinMaxDuration(input.start, input.end)) {
        const duration = input.end - input.start;
        errors.end = `Duration is ${duration} min — maximum allowed is 120 min.`;
      }
    }
  }

  return {
    fieldErrors: errors,
    candidateValid: Object.keys(errors).length === 0,
  };
}
