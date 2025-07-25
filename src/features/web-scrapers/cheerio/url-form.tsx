"use client"

import type React from "react"

import { useState } from "react"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

// List of example scraper-friendly websites
const EXAMPLE_URLS = [
  "https://en.wikipedia.org/wiki/Web_scraping",
  "https://news.ycombinator.com",
  "https://nodejs.org/en/docs",
  "https://www.gutenberg.org/",
  "https://httpbin.org/html",
]

interface UrlFormProps {
  onSubmit: (formData: FormData) => Promise<void>
  isSubmitting: boolean
}

export function UrlForm({ onSubmit, isSubmitting }: UrlFormProps) {
  const [url, setUrl] = useState("")

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const form = e.currentTarget
    const formData = new FormData(form)

    try {
      await onSubmit(formData)
    } catch (error) {
      toast.error("Error", {
        description: error instanceof Error ? error.message : "Failed to process URL",
      })
    }
  }

  const handleExampleClick = (exampleUrl: string) => {
    setUrl(exampleUrl)
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex gap-2">
        <Input
          type="text"
          name="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Enter URL to scrape"
          className="flex-1"
          required
        />
        <Button type="submit" disabled={isSubmitting || !url.trim()} size="sm" className="whitespace-nowrap">
          {isSubmitting ? "..." : "Scrape"}
        </Button>
      </div>

      <div className="mt-2 flex flex-wrap gap-1">
        {EXAMPLE_URLS.map((exampleUrl, index) => (
          <Button
            key={index}
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => handleExampleClick(exampleUrl)}
            className="h-auto py-1 px-1.5 text-xs text-gray-500"
          >
            {new URL(exampleUrl).hostname.replace("www.", "")}
          </Button>
        ))}
      </div>
    </form>
  )
}
