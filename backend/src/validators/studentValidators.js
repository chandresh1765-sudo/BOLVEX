import { z } from 'zod';

export const practiceConfigSchema = z
  .object({
    modules: z.object({
      eyeContact: z.boolean(),
      lipMovement: z.boolean(),
      facialExpression: z.boolean(),
      bodyLanguage: z.boolean(),
      voiceAndSpeech: z.boolean(),
    }),
    topic: z.enum([
      'General Presentation',
      'Self Introduction',
      'Job Interview',
      'Group Discussion',
      'Custom Topic',
    ]),
    customTopic: z.string().max(140).optional().default(''),
    durationMinutes: z.union([
      z.literal(1),
      z.literal(2),
      z.literal(5),
      z.literal(10),
    ]),
    language: z.enum(['English', 'Hindi', 'Hinglish']),
    languageLevel: z.enum(['Easy', 'Medium', 'Hard']).optional().default('Medium'),
  })
  .refine((data) => Object.values(data.modules).some(Boolean), {
    message: 'At least one monitoring feature must be enabled.',
    path: ['modules'],
  })
  .refine(
    (data) =>
      data.topic !== 'Custom Topic' || data.customTopic.trim().length >= 3,
    {
      message: 'Custom topic must be at least 3 characters.',
      path: ['customTopic'],
    }
  );

export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(80, 'Full name must be 80 characters or fewer.'),
});
