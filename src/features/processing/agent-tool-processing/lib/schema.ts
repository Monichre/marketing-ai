import { z } from "zod";

export const AIAgentSchema = z.object({
  name: z.string().describe("A catchy, memorable name for the AI agent"),
  tagline: z.string().describe("A short, compelling tagline that describes the agent's purpose"),
  description: z.string().describe("Detailed description of what the agent does"),
  useCase: z.string().describe("Primary use case and target audience"),
  features: z.array(z.string()).describe("Key features and capabilities"),
  uniqueValue: z.string().describe("What makes this agent unique and valuable"),
});

export type AIAgent = z.infer<typeof AIAgentSchema>;

export const AIAgentStreamSchema = z.object({
  thought: z.string().describe("The AI's thought process while generating ideas"),
  ideaFragment: z.string().describe("A fragment of the AI agent idea being generated"),
});

export type AIAgentStream = z.infer<typeof AIAgentStreamSchema>;
