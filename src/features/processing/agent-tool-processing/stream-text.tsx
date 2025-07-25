"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { streamTextAction } from "../app/actions";
import Markdown from "react-markdown";
import { readStreamableValue } from "ai/rsc";
import { Sparkles, Loader2 } from "lucide-react";

export function StreamingText({
  generation,
  setGeneration,
}: {
  generation: string;
  setGeneration: (generation: string) => void;
}) {
  const [isLoading, setIsLoading] = useState(false);

  async function startStreaming() {
    setIsLoading(true);
    setGeneration("");
    try {
      const { output } = await streamTextAction();
      let currentText = "";
      for await (const delta of readStreamableValue(output)) {
        currentText += delta;
        setGeneration(currentText);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-4xl mx-auto overflow-hidden transition-all duration-300 hover:shadow-lg dark:hover:shadow-2xl/10 bg-gradient-to-br from-background via-background to-background/80 dark:from-background dark:via-background/90 dark:to-background/70 backdrop-blur-sm border-t border-primary/10">
      <CardContent className="p-4 sm:p-6 md:p-8">
        <AnimatePresence mode="wait">
          {generation ?
            <motion.div
              key="generation"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="space-y-6"
            >
              <motion.h2
                className="text-xl sm:text-2xl font-light tracking-tighter mb-6 text-foreground"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
              >
                AI Agent Use Cases
              </motion.h2>
              <motion.div
                className="prose prose-sm lg:prose-lg prose-neutral dark:prose-invert max-w-none"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <Markdown>{generation}</Markdown>
              </motion.div>
            </motion.div>
          : <motion.div
              key="button"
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
                Generate AI Agent Use Cases
              </motion.h2>
              <Button
                onClick={startStreaming}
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
                      Stream Text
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
                Click to generate AI agent use cases and explore innovative applications
              </motion.p>
            </motion.div>
          }
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
