import { z } from "zod";

const NO_HTML_REGEX = /[<>]/;

const noHtml = (value) => !NO_HTML_REGEX.test(value);

const withNoHtml = (schema) =>
  schema.refine(noHtml, { message: "invalid characters" });

const emptyToUndefined = (value) => {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "string" && value.trim() === "") return undefined;
  return value;
};

export const safeText = (max = 200) =>
  withNoHtml(z.string().trim().min(1).max(max));

export const safeTextOptional = (max = 200) =>
  z.preprocess(
    emptyToUndefined,
    withNoHtml(z.string().trim().max(max)).optional()
  );

export const safeLongText = (max = 4000) =>
  withNoHtml(z.string().trim().min(1).max(max));

export const safeLongTextOptional = (max = 4000) =>
  z.preprocess(
    emptyToUndefined,
    withNoHtml(z.string().trim().max(max)).optional()
  );

export const safeEmail = withNoHtml(
  z.string().trim().email().max(254)
);

export const safeUrl = withNoHtml(
  z.string().trim().url().max(2048)
);

export const safeUrlOptional = z.preprocess(
  emptyToUndefined,
  withNoHtml(z.string().trim().url().max(2048)).optional()
);

export const safePhoneOptional = z.preprocess(
  emptyToUndefined,
  withNoHtml(
    z
      .string()
      .trim()
      .regex(/^[0-9+()\s.-]{6,30}$/)
  ).optional()
);

export const idParam = z.coerce.number().int().positive();

export const idParamOptional = z.preprocess(
  emptyToUndefined,
  z.coerce.number().int().positive().optional()
);

export const booleanLike = z.preprocess((value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (["true", "1", "yes", "on"].includes(normalized)) return true;
    if (["false", "0", "no", "off"].includes(normalized)) return false;
  }
  return value;
}, z.boolean());

export const booleanLikeOptional = z.preprocess(
  emptyToUndefined,
  booleanLike.optional()
);

export const dateString = z
  .string()
  .trim()
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "invalid date",
  });

export const dateStringOptional = z.preprocess(
  emptyToUndefined,
  dateString.optional()
);

export const intArray = z.preprocess(
  (value) => {
    if (value == null) return [];
    if (Array.isArray(value)) return value;
    return [value];
  },
  z.array(z.coerce.number().int().positive())
);

export const stringArray = (schema = safeText(80)) =>
  z.preprocess((value) => {
    if (value == null || value === "") return [];
    if (Array.isArray(value)) return value;
    return [value];
  }, z.array(schema));

export const jsonArray = (schema) =>
  z.preprocess((value) => {
    if (value == null || value === "") return [];
    if (Array.isArray(value)) return value;
    if (typeof value === "string") {
      try {
        const parsed = JSON.parse(value);
        return parsed;
      } catch {
        return [];
      }
    }
    return value;
  }, z.array(schema));

export { z };
