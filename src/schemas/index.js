const { z } = require("zod");
const { isValidDate } = require("../util/dates");

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const email = z
  .string()
  .trim()
  .email()
  .max(190)
  .transform((value) => value.toLowerCase());

const withinBcryptLimit = (value) => Buffer.byteLength(value, "utf8") <= 72;
const optionalText = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null));

const password = z.string().min(8).max(72).refine(withinBcryptLimit, {
  message: "Password must not exceed 72 bytes",
});

const phone = z
  .string()
  .trim()
  .max(30)
  .transform((value) => value || null)
  .nullable()
  .optional();

const commonRegistration = {
  name: z.string().trim().min(1).max(100),
  email,
  phone,
  password,
};

const register = z.discriminatedUnion("role", [
  z.object({ ...commonRegistration, role: z.literal("customer") }).strict(),
  z
    .object({
      ...commonRegistration,
      role: z.literal("provider"),
      business_name: z.string().trim().min(1).max(120),
      category: z.string().trim().min(1).max(60),
    })
    .strict(),
]);

const login = z
  .object({
    email,
    password: z.string().min(1).refine(withinBcryptLimit, {
      message: "Password must not exceed 72 bytes",
    }),
  })
  .strict();

const services = z
  .object({
    name: z.string().trim().min(2).max(100),
    description: optionalText(500),
    duration_minutes: z.number().int().min(5).max(600),
    price: z.number().min(0).max(10_000_000),
    is_active: z.boolean().optional(),
  })
  .strict();

const availability = z
  .object({
    day_of_week: z.number().int().min(0).max(6),
    start_time: z.string().regex(TIME, "Use HH:MM (24h)"),
    end_time: z.string().regex(TIME, "Use HH:MM (24h)"),
  })
  .refine((v) => v.start_time < v.end_time, {
    path: ["end_time"],
    message: "end_time must be after start_time",
  });

const appointment = z.object({
  service_id: z.number().int().positive(),
  date: z.string().refine(isValidDate, "Use YYYY-MM-DD"),
  time: z.string().regex(TIME, "Use HH:MM (24h)"),
  notes: optionalText(500),
});

const idParam = z.object({ id: z.coerce.number().int().positive() });

const listProviders = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(60).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

const listAppointments = z.object({
  when: z.enum(["upcoming", "history"]).optional(),
  status: z
    .enum(["pending", "confirmed", "declined", "cancelled", "completed"])
    .optional(),
});

const statusChange = z.object({
  action: z.enum(["confirm", "decline", "cancel", "complete"]),
  reason: optionalText(300),
});

const slotsQuery = z.object({
  service_id: z.coerce.number().int().positive(),
  date: z.string().refine(isValidDate, "Use YYYY-MM-DD"),
});

const servicePatch = services
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Nothing to update");

const profile = z.object({
  business_name: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(60),
  bio: optionalText(2000),
  location: optionalText(160),
  phone: optionalText(30),
});

module.exports = {
  register,
  login,
  services,
  availability,
  appointment,
  idParam,
  profile,
  listProviders,
  listAppointments,
  statusChange,
  servicePatch,
    slotsQuery
};
