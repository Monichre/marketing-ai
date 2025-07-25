"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, Sparkles, User, Briefcase, BookText, Wrench, ArrowRight } from "lucide-react"
import { enrichProfile } from "../app/actions"
import { cn } from "@/lib/utils/utils"
import { motion, AnimatePresence, LayoutGroup } from "motion/react"
import { BlockPreviewIntro } from "./block-intro"
import type { EnrichedProfile } from "@/lib/schema" // Import the type from schema

const profileFormSchema = z.object({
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

export type ProfileFormValues = z.infer<typeof profileFormSchema>

export function ProfileForm() {
  const [isEnriching, setIsEnriching] = useState(false)
  const [enrichedData, setEnrichedData] = useState<EnrichedProfile | null>(null)
  const [isFormTouched, setIsFormTouched] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      fullName: "",
      title: "",
      bio: "",
      skills: "",
    },
  })

  const onFieldChange = () => {
    if (!isFormTouched) setIsFormTouched(true)
  }

  async function onSubmit(data: ProfileFormValues) {
    setIsEnriching(true)
    setError(null)

    try {
      const result = await enrichProfile(data)
      setEnrichedData(result)
    } catch (error) {
      console.error("Error enriching profile:", error)
      setError("Failed to analyze profile. Please try again.")
    } finally {
      setIsEnriching(false)
    }
  }

  return (
    <div className=" max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <LayoutGroup>
        <motion.div
          layout
          className={cn("grid gap-8 lg:gap-12 lg:grid-cols-2 ", enrichedData ? "items-start" : "items-center")}
        >
          {/* Profile Form */}
          <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              layout: { duration: 0.4, ease: [0.32, 0.72, 0, 1] },
              duration: 0.5,
            }}
            className="lg:sticky lg:top-8"
          >
            <Card className="relative overflow-hidden border border-border/50 bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-background/60 rounded-3xl shadow-sm">
              <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
              <CardHeader className="space-y-1.5 pb-6 lg:pb-8">
                <CardTitle className="text-xl lg:text-2xl font-semibold tracking-tight">Professional Profile</CardTitle>
                <CardDescription className="text-sm lg:text-base text-muted-foreground">
                  Fill in your professional details for AI-powered career insights.
                </CardDescription>
              </CardHeader>
              <CardContent className="pb-6 lg:pb-8">
                <Form {...form}>
                  <form
                    onChange={onFieldChange}
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-5 lg:space-y-7"
                  >
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2 text-sm font-medium">
                            <User className="h-3.5 w-3.5 text-muted-foreground" />
                            Full Name
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="John Doe"
                              {...field}
                              className={cn(
                                "h-10 border-border/50 bg-background/50 rounded-xl",
                                "focus:bg-background focus:border-primary/50 focus:ring-1 focus:ring-primary/20",
                                field.value && "border-primary/30 bg-primary/[0.03]",
                              )}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2 text-sm font-medium">
                            <Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
                            Professional Title
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Senior Software Engineer"
                              {...field}
                              className={cn(
                                "h-10 border-border/50 bg-background/50 rounded-xl",
                                "focus:bg-background focus:border-primary/50 focus:ring-1 focus:ring-primary/20",
                                field.value && "border-primary/30 bg-primary/[0.03]",
                              )}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="bio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2 text-sm font-medium">
                            <BookText className="h-3.5 w-3.5 text-muted-foreground" />
                            Professional Bio
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Tell us about your professional experience, achievements, and interests..."
                              className={cn(
                                "min-h-[140px] border-border/50 bg-background/50 resize-none rounded-xl",
                                "focus:bg-background focus:border-primary/50 focus:ring-1 focus:ring-primary/20",
                                field.value && "border-primary/30 bg-primary/[0.03]",
                              )}
                              {...field}
                            />
                          </FormControl>
                          <FormDescription className="text-xs text-muted-foreground/80">
                            Include key achievements, responsibilities, and career goals for better insights.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="skills"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2 text-sm font-medium">
                            <Wrench className="h-3.5 w-3.5 text-muted-foreground" />
                            Skills (optional)
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g. React, TypeScript, Node.js"
                              {...field}
                              className={cn(
                                "h-10 border-border/50 bg-background/50 rounded-xl",
                                "focus:bg-background focus:border-primary/50 focus:ring-1 focus:ring-primary/20",
                                field.value && "border-primary/30 bg-primary/[0.03]",
                              )}
                            />
                          </FormControl>
                          <FormDescription className="text-xs text-muted-foreground/80">
                            Separate skills with commas
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {error && <div className="text-sm text-red-500 font-medium">{error}</div>}

                    <AnimatePresence>
                      {!enrichedData ? (
                        <motion.div layout exit={{ opacity: 0, y: 10 }}>
                          <Button
                            type="submit"
                            disabled={isEnriching || !isFormTouched}
                            className={cn(
                              "w-full h-10 lg:h-11 mt-2 lg:mt-4 transition-all font-medium text-sm lg:text-base rounded-full",
                              !isFormTouched && "opacity-50",
                              isEnriching && "bg-primary/90",
                            )}
                          >
                            {isEnriching ? (
                              <>
                                <Loader2 className="mr-2 h-3.5 w-3.5 lg:h-4 lg:w-4 animate-spin" />
                                Analyzing Profile...
                              </>
                            ) : (
                              <>
                                <Sparkles className="mr-2 h-3.5 w-3.5 lg:h-4 lg:w-4" />
                                Analyze Profile
                              </>
                            )}
                          </Button>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </motion.div>

          {/* AI Insights */}
          <div className="space-y-8 lg:space-y-12">
            <div className="relative min-h-[200px]">
              <AnimatePresence mode="wait" initial={false}>
                {!enrichedData ? (
                  <motion.div
                    key="intro"
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      y: 0,
                      transition: {
                        duration: 0.4,
                        ease: [0.32, 0.72, 0, 1],
                      },
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.95,
                      y: -10,
                      transition: {
                        duration: 0.3,
                        ease: [0.32, 0.72, 0, 1],
                      },
                    }}
                    className="absolute inset-0 origin-center"
                  >
                    <motion.div layout className="text-sm text-muted-foreground h-full">
                      <div className="hidden lg:block">
                        <BlockPreviewIntro
                          title="AI-Enriched Profile Form"
                          description="A smart profile form that uses AI to analyze and enrich user profiles with relevant tags, categories, and career suggestions."
                        />
                      </div>
                    </motion.div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="insights"
                    layout
                    initial={{ opacity: 0, scale: 1.02, y: 20 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      y: 0,
                      transition: {
                        duration: 0.5,
                        ease: [0.32, 0.72, 0, 1],
                        staggerChildren: 0.1,
                        delayChildren: 0.2,
                      },
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.98,
                      y: 10,
                      transition: {
                        duration: 0.3,
                        ease: [0.32, 0.72, 0, 1],
                      },
                    }}
                    className="absolute inset-0"
                  >
                    <Card
                      className={cn(
                        "relative overflow-hidden border border-border/50 bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-background/60 rounded-3xl shadow-sm",
                        isEnriching && "animate-pulse",
                      )}
                    >
                      <motion.div
                        layout
                        className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent"
                      />
                      <CardHeader className="space-y-1.5 pb-6 lg:pb-8">
                        <motion.div
                          layout="position"
                          className="flex items-center gap-2"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4 }}
                        >
                          <Sparkles className="h-4 w-4 lg:h-5 lg:w-5 text-primary/80" />
                          <CardTitle className="text-xl lg:text-2xl font-semibold tracking-tight">
                            AI Insights
                          </CardTitle>
                        </motion.div>
                        <motion.div
                          layout="position"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: 0.1 }}
                        >
                          <CardDescription className="text-sm lg:text-base text-muted-foreground">
                            AI-generated insights based on your professional profile
                          </CardDescription>
                        </motion.div>
                      </CardHeader>
                      <CardContent className="space-y-6 lg:space-y-8">
                        <motion.div
                          layout
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: 0.2 }}
                          className="space-y-2.5 lg:space-y-3"
                        >
                          <motion.h4
                            layout="position"
                            className="text-sm font-medium flex items-center gap-2 text-muted-foreground"
                          >
                            <ArrowRight className="h-3 w-3 lg:h-3.5 lg:w-3.5 text-primary/70" />
                            Suggested Tags
                          </motion.h4>
                          <motion.div layout className="flex flex-wrap gap-1.5">
                            <AnimatePresence mode="popLayout">
                              {enrichedData?.suggestedTags?.map((tag, i) => (
                                <motion.div
                                  key={tag}
                                  layout
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  animate={{
                                    opacity: 1,
                                    scale: 1,
                                    transition: {
                                      duration: 0.3,
                                      delay: 0.3 + i * 0.05,
                                      ease: [0.32, 0.72, 0, 1],
                                    },
                                  }}
                                  exit={{
                                    opacity: 0,
                                    scale: 0.8,
                                    transition: { duration: 0.2 },
                                  }}
                                >
                                  <Badge
                                    variant="secondary"
                                    className="px-2.5 py-1 text-xs font-medium bg-primary/[0.03] hover:bg-primary/[0.06] border-primary/20 rounded-lg"
                                  >
                                    {tag}
                                  </Badge>
                                </motion.div>
                              ))}
                            </AnimatePresence>
                          </motion.div>
                        </motion.div>

                        {/* Career Category */}
                        <motion.div
                          layout
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: 0.4 }}
                          className="space-y-2.5 lg:space-y-3"
                        >
                          <motion.h4
                            layout="position"
                            className="text-sm font-medium flex items-center gap-2 text-muted-foreground"
                          >
                            <ArrowRight className="h-3 w-3 lg:h-3.5 lg:w-3.5 text-primary/70" />
                            Career Category
                          </motion.h4>
                          <motion.div layout>
                            <Badge
                              variant="outline"
                              className="px-2.5 py-1 text-xs font-medium border-primary/20 rounded-lg"
                            >
                              {enrichedData?.categoryMatch || "Analyzing..."}
                            </Badge>
                          </motion.div>
                        </motion.div>

                        {/* Experience Level */}
                        <motion.div
                          layout
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: 0.5 }}
                          className="space-y-2.5 lg:space-y-3"
                        >
                          <motion.h4
                            layout="position"
                            className="text-sm font-medium flex items-center gap-2 text-muted-foreground"
                          >
                            <ArrowRight className="h-3 w-3 lg:h-3.5 lg:w-3.5 text-primary/70" />
                            Experience Level
                          </motion.h4>
                          <motion.div layout>
                            <Badge
                              variant="outline"
                              className="px-2.5 py-1 text-xs font-medium border-primary/20 rounded-lg"
                            >
                              {enrichedData?.skillLevel || "Analyzing..."}
                            </Badge>
                          </motion.div>
                        </motion.div>

                        {/* Career Suggestions */}
                        <motion.div
                          layout
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: 0.6 }}
                          className="space-y-2.5 lg:space-y-3"
                        >
                          <motion.h4
                            layout="position"
                            className="text-sm font-medium flex items-center gap-2 text-muted-foreground"
                          >
                            <ArrowRight className="h-3 w-3 lg:h-3.5 lg:w-3.5 text-primary/70" />
                            Career Path Suggestions
                          </motion.h4>
                          <motion.ul layout className="space-y-2">
                            <AnimatePresence mode="popLayout">
                              {enrichedData?.careerSuggestions?.map((suggestion, i) => (
                                <motion.li
                                  key={suggestion}
                                  layout
                                  initial={{ opacity: 0, x: -10, y: 10 }}
                                  animate={{
                                    opacity: 1,
                                    x: 0,
                                    y: 0,
                                    transition: {
                                      duration: 0.4,
                                      delay: 0.7 + i * 0.1,
                                      ease: [0.32, 0.72, 0, 1],
                                    },
                                  }}
                                  exit={{
                                    opacity: 0,
                                    x: -10,
                                    transition: { duration: 0.2 },
                                  }}
                                  className="text-xs p-[10px] rounded-xl bg-primary/[0.03] hover:bg-primary/[0.06] border border-primary/10 transition-colors"
                                >
                                  {suggestion}
                                </motion.li>
                              ))}
                            </AnimatePresence>
                          </motion.ul>
                        </motion.div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </LayoutGroup>
    </div>
  )
}
