"use server"

import type { z } from "zod"
import { openai } from "@ai-sdk/openai"
import { generateObject } from "ai"
import type { profileFormSchema, EnrichedProfile } from "../lib/schema"

export async function enrichProfile(data: z.infer<typeof profileFormSchema>): Promise<EnrichedProfile> {
  const { fullName, title, bio, skills } = data

  try {
    const result = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: {
        type: "object",
        properties: {
          suggestedTags: {
            type: "array",
            items: { type: "string" },
          },
          categoryMatch: { type: "string" },
          skillLevel: { type: "string" },
          careerSuggestions: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: ["suggestedTags", "categoryMatch", "skillLevel", "careerSuggestions"],
      },
      system:
        "You are a professional career advisor and skills analyst. Analyze the given profile and provide structured insights.",
      prompt: `Given the following professional profile, analyze it and provide insights:

Profile:
Name: ${fullName}
Title: ${title}
Bio: ${bio}
${skills ? `Skills: ${skills}` : ""}

Provide:
1. 5-7 relevant skill tags based on the profile
2. A broad career category that best matches their background
3. An estimated skill level (Junior, Mid-Level, Senior, or Expert)
4. 2-3 career path suggestions based on their experience and interests`,
    })

    return result
  } catch (error) {
    console.error("Error generating profile insights:", error)
    // Return default values in case of error
    return {
      suggestedTags: ["Error occurred"],
      categoryMatch: "Error analyzing category",
      skillLevel: "Unknown",
      careerSuggestions: ["Could not generate suggestions"],
    }
  }
}
