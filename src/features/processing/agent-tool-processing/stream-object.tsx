"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { streamAgentIdeasAction } from "../app/actions";
import { type AIAgent } from "../lib/schema";
import { readStreamableValue } from "ai/rsc";
import { Sparkles, Loader2, RefreshCw } from "lucide-react";

const tableRowVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.3,
      ease: "easeOut",
    },
  }),
  hover: { scale: 1.01, backgroundColor: "var(--hover-bg)", transition: { duration: 0.2 } },
};

export function StreamObjectArray({
  agents,
  setAgents,
}: {
  agents: AIAgent[];
  setAgents: (agents: AIAgent[]) => void;
}) {
  const [isLoading, setIsLoading] = useState(false);

  async function generateIdeas() {
    setIsLoading(true);
    setAgents([]);
    try {
      const { array } = await streamAgentIdeasAction();
      const newAgents: AIAgent[] = [];
      for await (const agent of readStreamableValue(array)) {
        if (agent) {
          newAgents.push(agent as AIAgent);
          setAgents([...newAgents]);
        }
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
          {agents.length > 0 || isLoading ?
            <motion.div
              key="table"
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
                AI Agent Ideas
              </motion.h2>
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="font-bold">Name</TableHead>
                      <TableHead className="font-bold">Tagline</TableHead>
                      <TableHead className="font-bold">Use Case</TableHead>
                      <TableHead className="font-bold text-center">Unique Value</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <AnimatePresence mode="wait">
                      {isLoading && agents.length === 0 ?
                        Array.from({ length: 3 }).map((_, i) => (
                          <motion.tr
                            key={i}
                            variants={tableRowVariants}
                            initial="hidden"
                            animate="visible"
                            custom={i}
                            className="[&>td]:p-4"
                          >
                            <TableCell>
                              <Skeleton className="h-4 w-[150px]" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-4 w-[200px]" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-4 w-[150px]" />
                            </TableCell>
                            <TableCell className="text-center">
                              <Skeleton className="h-4 w-[40px] mx-auto" />
                            </TableCell>
                          </motion.tr>
                        ))
                      : agents.map((agent, i) => (
                          <motion.tr
                            key={agent.name}
                            variants={tableRowVariants}
                            initial="hidden"
                            animate="visible"
                            whileHover="hover"
                            custom={i}
                            className="text-muted-foreground hover:text-primary [&>td]:p-4"
                          >
                            <TableCell className="font-medium">{agent.name}</TableCell>
                            <TableCell className="max-w-xs">
                              <p className="text-sm">{agent.tagline}</p>
                            </TableCell>
                            <TableCell className="">
                              <span className="text-sm font-medium">{agent.useCase}</span>
                            </TableCell>
                            <TableCell className="text-center">
                              <span className="text-sm font-medium">{agent.uniqueValue}</span>
                            </TableCell>
                          </motion.tr>
                        ))
                      }
                    </AnimatePresence>
                  </TableBody>
                </Table>
              </div>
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
                Generate AI Agent Ideas
              </motion.h2>
              <Button
                onClick={generateIdeas}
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
                      Stream Object Array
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
                Click to generate a list of innovative AI agent ideas
              </motion.p>
            </motion.div>
          }
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
