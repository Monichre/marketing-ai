"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { generateAgentIdeaAction } from "../app/actions";
import { type AIAgent } from "../lib/schema";

import { motion, AnimatePresence } from "motion/react";
import { Loader2, Sparkles } from "lucide-react";
import { GradientHeading } from "./block-intro";

export function GenerateObject({
  agent,
  setAgent,
}: {
  agent: AIAgent | null;
  setAgent: (agent: AIAgent | null) => void;
}) {
  const [isLoading, setIsLoading] = useState(false);

  async function generateIdea() {
    setIsLoading(true);
    try {
      const { object } = await generateAgentIdeaAction();
      setAgent(object);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-4xl mx-auto overflow-hidden transition-all duration-300 hover:shadow-lg dark:hover:shadow-lg/10 bg-gradient-to-br from-background via-background to-background/80 dark:from-background dark:via-background/90 dark:to-background/70 backdrop-blur-sm border-t border-primary/10">
      <CardContent className="p-4 sm:p-6 md:p-8">
        <AnimatePresence mode="wait">
          {agent ?
            <motion.div
              key="agent-details"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="space-y-10"
            >
              <div className="space-y-4">
                <motion.h2
                  className="text-xl sm:text-2xl font-light tracking-tighter mb-6 text-foreground"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                >
                  {agent.name}
                </motion.h2>
                <motion.p
                  className="text-xl sm:text-2xl font-medium text-primary/80"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                >
                  {agent.tagline}
                </motion.p>
              </div>

              <div className="space-y-10">
                <AgentSection title="Description" content={agent.description} />
                <AgentSection title="Use Case" content={agent.useCase} />

                <AgentSection
                  title="Features"
                  content={
                    <div className="flex flex-wrap gap-3">
                      {agent.features.map((feature, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.05 * i, duration: 0.3 }}
                        >
                          <Badge
                            variant="secondary"
                            className="md:rounded-full md:px-4 md:py-1.5 text-xs md:text-sm font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors cursor-default"
                          >
                            {feature}
                          </Badge>
                        </motion.div>
                      ))}
                    </div>
                  }
                />
                <AgentSection title="Unique Value" content={agent.uniqueValue} />
              </div>
            </motion.div>
          : <motion.div
              key="generate-button"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="flex min-h-[400px] flex-col items-center justify-center text-center"
            >
              <motion.h2
                className="text-3xl sm:text-2xl font-light tracking-tighter mb-6 text-foreground"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
              >
                Generate AI Agent Idea
              </motion.h2>
              <Button
                onClick={generateIdea}
                disabled={isLoading}
                className="relative  overflow-hidden rounded-full px-8 sm:px-10  font-medium transition-all hover:bg-primary/90 hover:shadow-md group"
              >
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-primary to-neutral-900 opacity-0 group-hover:opacity-100 transition-opacity"
                  initial={false}
                  animate={{ opacity: isLoading ? 1 : 0 }}
                />
                <motion.div
                  className="relative z-10 flex items-center gap-3"
                  initial={false}
                  animate={{ x: isLoading ? -20 : 0 }}
                >
                  {isLoading ?
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>Generating...</span>
                    </>
                  : <>
                      <Sparkles className="size-4 fill-primary" />
                      Generate Object
                    </>
                  }
                </motion.div>
              </Button>
              <motion.p
                className="mt-6 text-sm text-muted-foreground max-w-sm"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                Click to generate a new AI agent concept and explore innovative possibilities
              </motion.p>
            </motion.div>
          }
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

function AgentSection({ title, content }: { title: string; content: React.ReactNode }) {
  return (
    <motion.div
      className="space-y-3"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <GradientHeading size="xxs" className="text-foreground" weight="light">
        {title}
      </GradientHeading>
      {typeof content === "string" ?
        <p className="leading-relaxed text-muted-foreground text-xs md:text-lg">{content}</p>
      : content}
    </motion.div>
  );
}
