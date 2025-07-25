"use server";
// app/registry/ai-product-table/app/actions.tsx
import { openai } from "@ai-sdk/openai";
import { createStreamableValue } from "ai/rsc";
import { generateObject, generateText, streamObject, streamText } from "ai";

import { AIAgentSchema } from "../lib/schema";

export async function streamAgentIdeasAction() {
  const stream = createStreamableValue();

  (async () => {
    const { elementStream } = streamObject({
      output: "array",
      schema: AIAgentSchema,
      model: openai("gpt-4o-mini"),
      system: `You are an expert AI product strategist specializing in innovative AI agents. Generate ideas that are technically feasible with current AI technology and have clear market potential.`,
      messages: [
        {
          role: "user",
          content: "Generate 3 innovative AI agent ideas with their details.",
        },
        {
          role: "assistant",
          content: JSON.stringify([
            {
              name: "Creative Writing Mentor",
              tagline: "Your personal writing coach powered by AI",
              description:
                "An AI agent that provides real-time feedback and suggestions while you write, helping improve your writing style and storytelling.",
              useCase: "Aspiring writers and content creators looking to improve their craft",
              features: [
                "Real-time style and grammar feedback",
                "Story structure analysis",
                "Character development suggestions",
                "Genre-specific writing tips",
              ],
              uniqueValue: "Combines writing analysis with personalized coaching and learning path",
            },
          ]),
        },

        {
          role: "user",
          content:
            "Now generate 3 unique AI agent ideas that haven't been widely explored yet. Focus on practical applications that could be built today.",
        },
      ],
    });

    for await (const element of elementStream) {
      stream.update(element);
    }
    stream.done();
  })();
  return { array: stream.value };
}

export async function generateAgentIdeaAction() {
  const { object } = await generateObject({
    model: openai("gpt-4o-mini"),
    schema: AIAgentSchema,
    system: `You are a visionary AI product designer who creates groundbreaking AI agent concepts. Generate detailed, well-thought-out ideas that are technically feasible and commercially viable.`,
    messages: [
      {
        role: "user",
        content: "Generate a detailed AI agent concept for the education sector.",
      },
      {
        role: "assistant",
        content: JSON.stringify({
          name: "StudyPathPro",
          tagline: "Personalized learning journeys powered by AI",
          description:
            "An adaptive learning system that creates personalized study paths based on individual learning styles, goals, and progress.",
          useCase: "Students and lifelong learners seeking efficient, personalized education",
          features: [
            "Learning style assessment",
            "Adaptive content sequencing",
            "Progress tracking and adjustment",
            "Resource recommendation engine",
          ],
          techStack: [
            "Machine Learning",
            "Natural Language Processing",
            "Educational Content APIs",
            "Analytics Engine",
          ],
          businessModel: "B2B2C through educational institutions with direct consumer options",
          uniqueValue: "Truly personalized learning paths that adapt in real-time to student progress",
          marketPotential: 9,
          implementationComplexity: 7,
        }),
      },
      {
        role: "user",
        content:
          "Generate a unique AI agent concept that hasn't been widely explored yet. Make it detailed and commercially viable.",
      },
    ],
  });
  return { object };
}

export async function generateTextAction() {
  const { text } = await generateText({
    model: openai("gpt-4o-mini"),
    temperature: 0.7,
    maxTokens: 100,
    prompt: `You think deeply using first principles, and predict the market potential and future of AI agents. In one sentence, describe the market potential and future of AI agents.`,
  });
  return { text };
}

export async function streamTextAction() {
  const stream = createStreamableValue();

  (async () => {
    const { textStream } = streamText({
      model: openai("gpt-4o-mini"),
      maxTokens: 100,
      temperature: 0.8,
      system: `You are an AI product strategist who identifies unique, high-potential use cases for AI agents. You specialize in finding niche opportunities that are both technically feasible and commercially viable.`,
      messages: [
        { role: "user", content: "Identify specific use cases where an AI agent could provide unique value." },
        {
          role: "assistant",
          content: `- AI Legal Contract Reviewer: Automated analysis and risk assessment of legal documents for small businesses, - Restaurant Menu Optimizer: AI agent that analyzes sales data, costs, and customer feedback to suggest menu improvements`,
        },
        { role: "user", content: "Generate unique AI agent use cases that haven't been widely explored yet." },
      ],
    });

    for await (const delta of textStream) {
      stream.update(delta);
    }
    stream.done();
  })();
  return { output: stream.value };
}
