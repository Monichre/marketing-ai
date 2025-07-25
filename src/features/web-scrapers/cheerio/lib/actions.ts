"use server"

import { z } from "zod"
import { scrapeUrl, type ScrapedData } from "./scraper"

// URL validation schema
const urlSchema = z
  .string()
  .min(1, "URL cannot be empty")
  .transform((str) => {
    // Add protocol if missing
    if (!str.startsWith("http://") && !str.startsWith("https://")) {
      return `https://${str}`
    }
    return str
  })
  .refine((url) => {
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }, "Invalid URL format")

export async function scrapeWebsite(
  formData: FormData,
): Promise<{ success: boolean; data?: ScrapedData; error?: string }> {
  try {
    // Get the URL from form data
    const urlInput = formData.get("url") as string

    // Validate the URL
    const validatedUrl = urlSchema.parse(urlInput)

    // Scrape the website
    const scrapedData = await scrapeUrl(validatedUrl)

    return {
      success: true,
      data: scrapedData,
    }
  } catch (error) {
    console.error("Error scraping website:", error)

    // Return appropriate error message
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: "Invalid URL format. Please include the full URL (e.g., https://example.com)",
      }
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : "An unexpected error occurred",
    }
  }
}
