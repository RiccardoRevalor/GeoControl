import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { isValid, parseISO } from "date-fns";

export function findOrThrowNotFound<T>(
  array: T[],
  predicate: (item: T) => boolean,
  errorMessage: string
): T {
  const item = array.find(predicate);
  if (!item) {
    throw new NotFoundError(errorMessage);
  }
  return item;
}

export function throwIfNotFound<T>(entity: T | null | undefined, errorMessage: string): T {
  if (!entity) throw new NotFoundError(errorMessage);
  return entity;
}

export function throwConflictIfFound<T>(
  array: T[],
  predicate: (item: T) => boolean,
  errorMessage: string
): void {
  if (array.find(predicate)) {
    throw new ConflictError(errorMessage);
  }
}

export function parseISODateParamToUTC(param: unknown): Date | undefined {
  if (typeof param !== "string") return undefined;

  const date = parseISO(decodeURIComponent(param));
  return isValid(date) ? new Date(date.getTime()) : undefined;
}

export function parseStringArrayParam(param?: unknown): string[] | undefined {
  if (Array.isArray(param)) {
    return param
      .map((s) => (typeof s === "string" ? s.trim() : ""))
      .join(",")
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s !== "");
  }

  if (typeof param === "string") {
    return param
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s !== "");
  }

  return undefined;
}

export function checkStringIsAlphanumeric(str: string): boolean {
  //Regular expression to match alphanumeric characters.
  //[a-zA-Z0-9] matches any alphanumeric character (case-insensitive).
  //+ matches the previous token between one and unlimited times, as many times as possible, giving back as needed (greedy).
  //$ asserts position at the end of the string.
  const alphanumericRegex = /^[a-zA-Z0-9]+$/;

  //This will give either true or false
  return alphanumericRegex.test(str);
}
