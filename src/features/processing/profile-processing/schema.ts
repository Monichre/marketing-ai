import { z } from "zod"

// This matches the schema defined in the profile-form.tsx component
export const profileFormSchema = z.object({
  fullName: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  title: z.string().min(2, {
    message: "Title must be at least 2 characters.",
  }),
  bio: z.string().min(10, {
    message: "Bio must be at least 10 characters.",
  }),
  skills: z.string().optional(),
})

// This schema defines the structure of the enriched profile data
export const enrichedProfileSchema = z.object({
  suggestedTags: z.array(z.string()),
  categoryMatch: z.string(),
  skillLevel: z.string(),
  careerSuggestions: z.array(z.string()),
})

export type ProfileFormValues = z.infer<typeof profileFormSchema>
export type EnrichedProfile = z.infer<typeof enrichedProfileSchema>
