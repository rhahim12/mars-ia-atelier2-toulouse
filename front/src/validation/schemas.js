import { z } from "zod";

const NO_HTML_REGEX = /[<>]/;
const CSV_IDS_REGEX = /^[0-9,\s]*$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const noHtml = (value) => !NO_HTML_REGEX.test(value);

const withNoHtml = (schema) =>
  schema.refine(noHtml, { message: "Caractères interdits" });

const emptyToUndefined = (value) => {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "string" && value.trim() === "") return undefined;
  return value;
};

export const safeText = (max = 200) =>
  withNoHtml(z.string().trim().min(1, "Champ requis").max(max));

export const safeTextOptional = (max = 200) =>
  z.preprocess(
    emptyToUndefined,
    withNoHtml(z.string().trim().max(max)).optional()
  );

export const safeLongText = (max = 3000) =>
  withNoHtml(z.string().trim().min(1, "Champ requis").max(max));

export const safeLongTextOptional = (max = 3000) =>
  z.preprocess(
    emptyToUndefined,
    withNoHtml(z.string().trim().max(max)).optional()
  );

export const safeDateString = z
  .string()
  .trim()
  .regex(DATE_REGEX, "Date invalide (YYYY-MM-DD)");

export const safeId = z.coerce
  .number()
  .int()
  .positive("ID invalide");

export const safeEmail = withNoHtml(
  z.string().trim().email("Email invalide").max(254)
);

export const safeUrlOptional = z.preprocess(
  emptyToUndefined,
  withNoHtml(z.string().trim().url("URL invalide").max(2048)).optional()
);

export const safePhoneOptional = z.preprocess(
  emptyToUndefined,
  withNoHtml(
    z
      .string()
      .trim()
      .regex(/^[0-9+()\s.-]{6,30}$/, "Téléphone invalide")
  ).optional()
);

export const loginSchema = z.object({
  email: safeEmail,
  password: safeText(128),
});

export const registerSchema = z.object({
  first_name: safeText(80),
  last_name: safeText(80),
  email: safeEmail,
  password: safeText(128),
  country: safeText(80),
  school: safeText(120),
  social_links: safeLongTextOptional(600),
  birth_date: safeDateString,
  bio: safeLongText(2000),
});

export const emailUpdateSchema = z.object({
  email: safeEmail,
});

export const profileUpdateSchema = z.object({
  first_name: safeText(80),
  last_name: safeText(80),
  phone: safePhoneOptional,
  country: safeText(80),
  school: safeText(120),
  social_links: safeLongTextOptional(600),
  birth_date: safeDateString,
  bio: safeLongText(2000),
});

export const listNameSchema = z.object({
  name: safeText(80),
});

export const comiteStatusSchema = z.object({
  status: z.enum(["selected", "refused"]),
});

export const manualAssignSchema = z.object({
  memberId: safeId,
  count: z.coerce.number().int().min(1, "Nombre de films invalide"),
  filmIdsRaw: z.preprocess(
    emptyToUndefined,
    withNoHtml(
      z
        .string()
        .trim()
        .regex(CSV_IDS_REGEX, "Liste d'IDs invalide")
        .max(2000)
    ).optional()
  ),
});

export const FilmFormSchema = z.object({
  title: safeText(200),
  title_en: safeText(200),
  synopsis: safeLongText(3000),
  synopsis_en: safeLongText(3000),
  year: z.coerce
    .number()
    .int()
    .min(1900, "Année invalide")
    .max(2100, "Année invalide"),
  duration_seconds: z.coerce
    .number()
    .int()
    .min(1, "Durée invalide")
    .max(36000, "Durée invalide"),
  country: safeText(80),
  language: safeText(80),
  original_language: safeText(80),
  video_url: safeUrlOptional,
  music_credits: safeLongText(2000),
  director_first_name: safeText(80),
  director_last_name: safeText(80),
  director_email: safeEmail,
  director_phone: safePhoneOptional,
  director_social_links: safeLongTextOptional(1000),
  ai_classification: safeText(80),
  ai_stack: safeLongTextOptional(1500),
  ai_methodology: safeLongTextOptional(2000),
  subtitles_source: z.enum(["upload", "mediawen"]).optional(),
  subtitles_mediawen_ref: safeTextOptional(300),
  rights_confirmed: z.preprocess(
    (value) => value === true || value === "true" || value === "on",
    z.boolean()
  ),
  promo_consent: z.preprocess(
    (value) => value === true || value === "true" || value === "on",
    z.boolean()
  ),
  rules_acceptation: z.preprocess(
    (value) => value === true || value === "true" || value === "on",
    z.boolean()
  ),
  ai_tools: z.array(safeText(80)).optional(),
});
