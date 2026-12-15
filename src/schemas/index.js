const { z } = require("zod");

const email = z
  .string()
  .trim()
  .email()
  .max(190)
  .transform((value) => value.toLowerCase());

const withinBcryptLimit = (value) => Buffer.byteLength(value, "utf8") <= 72;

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
  z
    .object({
      ...commonRegistration,
      role: z.literal("customer"),
    })
    .strict(),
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

module.exports = { register, login };
