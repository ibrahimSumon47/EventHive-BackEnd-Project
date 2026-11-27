import { AppError } from "./AppError";

export const parseId = (
  rawId: string | string[] | undefined,
  name = "ID"
): number => {
  if (typeof rawId !== "string" || !/^\d+$/.test(rawId.trim())) {
    throw new AppError(400, `Invalid ${name}`);
  }

  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new AppError(400, `Invalid ${name}`);
  }

  return id;
};