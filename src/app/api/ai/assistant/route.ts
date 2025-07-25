import { openai } from "@ai-sdk/openai";
import { frontendTools } from "@assistant-ui/react-ai-sdk";
import { streamText } from "ai";
import { z } from "zod";
import React from "react";
import { MarketingTools } from "@/components/ui/assistant/marketing-tools";

export const runtime = "edge";
export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages, system, tools } = await req.json();

  const result = streamText({
    model: openai("gpt-4o"),
    messages,
    toolCallStreaming: true,
    system: system || `You are a helpful AI assistant for a marketing platform. You can help with:
- Content analysis and insights
- SEO optimization recommendations  
- Research and data gathering
- Marketing strategy suggestions
- Social media content ideas
- CSV data enrichment
- Web research and competitor analysis

Be concise and actionable in your responses. When using tools, provide context about what the results show and suggest next steps.`,
    tools: {
      ...frontendTools(tools),
      
      // Web search tool for marketing research
      webSearch: {
        description: "Search the web for marketing insights, trends, and competitor analysis",
        parameters: z.object({
          query: z.string().describe("Search query for marketing research"),
          focus: z.enum(["trends", "competitors", "strategies", "tools", "general"])
            .describe("Focus area for the search")
        }),
        execute: async ({ query, focus }) => {
          // Simulate research results with realistic data
          const results = [
            {
              title: `${focus === "trends" ? "Latest Marketing Trends" : focus === "competitors" ? "Competitor Analysis" : "Marketing Strategy"} for "${query}"`,
              url: `https://example.com/research/${query.replace(/\s+/g, '-')}`,
              summary: `Comprehensive analysis of ${query} showing key insights and actionable recommendations for your marketing strategy.`,
              relevance: Math.floor(Math.random() * 20) + 80
            },
            {
              title: `Industry Report: ${query}`,
              url: `https://industry-report.com/${query.replace(/\s+/g, '-')}`,
              summary: `Recent industry data and benchmarks related to ${query}, including performance metrics and best practices.`,
              relevance: Math.floor(Math.random() * 15) + 75
            },
            {
              title: `Case Study: Successful ${query} Implementation`,
              url: `https://case-studies.com/${query.replace(/\s+/g, '-')}`,
              summary: `Real-world example of successful ${query} strategy implementation with measurable results and lessons learned.`,
              relevance: Math.floor(Math.random() * 25) + 70
            }
          ];

          return React.createElement(MarketingTools, {
            type: "research-results",
            data: results
          });
        },
      },

      // SEO analysis tool
      seoAnalysis: {
        description: "Analyze content or URLs for SEO optimization opportunities",
        parameters: z.object({
          content: z.string().describe("Content or URL to analyze"),
          type: z.enum(["content", "url"]).describe("Type of analysis")
        }),
        execute: async ({ content, type }) => {
          // Simulate SEO analysis results
          const insights = [
            {
              category: "Technical SEO",
              score: Math.floor(Math.random() * 30) + 70,
              issues: ["Missing meta description", "Slow page load time"],
              recommendations: ["Add descriptive meta tags", "Optimize images", "Enable compression"]
            },
            {
              category: "Content Quality",
              score: Math.floor(Math.random() * 25) + 75,
              issues: ["Low keyword density", "Missing H1 tag"],
              recommendations: ["Include target keywords naturally", "Add proper heading structure", "Increase content length"]
            },
            {
              category: "User Experience",
              score: Math.floor(Math.random() * 20) + 80,
              issues: ["Non-mobile responsive"],
              recommendations: ["Implement responsive design", "Improve navigation", "Optimize for mobile"]
            }
          ];

          return React.createElement(MarketingTools, {
            type: "seo-analysis",
            data: insights
          });
        },
      },

      // Content generator tool
      generateContent: {
        description: "Generate marketing content like social media posts, blog outlines, or ad copy",
        parameters: z.object({
          type: z.enum(["social", "blog", "ad", "email"]).describe("Type of content to generate"),
          topic: z.string().describe("Topic or theme for the content"),
          tone: z.enum(["professional", "casual", "persuasive", "informative"])
            .describe("Tone of voice for the content")
        }),
        execute: async ({ type, topic, tone }) => {
          // Generate content ideas based on parameters
          const contentTypes = {
            social: [
              { title: `5 Quick Tips for ${topic}`, description: `Share actionable tips about ${topic} in a carousel post`, audience: "General audience interested in " + topic },
              { title: `Behind the Scenes: ${topic}`, description: `Show the process or story behind ${topic}`, audience: "Engaged followers" },
              { title: `${topic} Myths vs Facts`, description: `Debunk common misconceptions about ${topic}`, audience: "Educational content seekers" }
            ],
            blog: [
              { title: `The Complete Guide to ${topic}`, description: `Comprehensive guide covering all aspects of ${topic}`, audience: "Beginners and intermediates" },
              { title: `${topic} Trends for 2024`, description: `Latest trends and predictions in ${topic}`, audience: "Industry professionals" },
              { title: `Case Study: How We Improved ${topic}`, description: `Real example with results and learnings`, audience: "Business decision makers" }
            ],
            ad: [
              { title: `Transform Your ${topic} Today`, description: `Action-oriented ad copy focused on benefits`, audience: "Potential customers" },
              { title: `Why Choose Us for ${topic}?`, description: `Comparison-focused ad highlighting unique value`, audience: "Comparison shoppers" },
              { title: `Get Started with ${topic}`, description: `Entry-level offer to attract new customers`, audience: "First-time buyers" }
            ],
            email: [
              { title: `Your ${topic} Questions Answered`, description: `FAQ-style email addressing common concerns`, audience: "Email subscribers" },
              { title: `Weekly ${topic} Update`, description: `Regular newsletter with latest news and tips`, audience: "Engaged subscribers" },
              { title: `Exclusive ${topic} Offer Inside`, description: `Special promotion for email subscribers only`, audience: "Loyal customers" }
            ]
          };

          const ideas = contentTypes[type].map(idea => ({
            ...idea,
            type: type as "social" | "blog" | "ad" | "email"
          }));

          return React.createElement(MarketingTools, {
            type: "content-ideas",
            data: ideas
          });
        },
      },

      // Data insights tool
      getInsights: {
        description: "Get data insights and analytics for marketing performance",
        parameters: z.object({
          metric: z.enum(["traffic", "engagement", "conversions", "roi"])
            .describe("Metric to analyze"),
          timeframe: z.enum(["week", "month", "quarter", "year"])
            .describe("Time period for analysis")
        }),
        execute: async ({ metric, timeframe }) => {
          // Simulate analytics data
          const baseValue = Math.floor(Math.random() * 10000) + 1000;
          const trend = Math.floor(Math.random() * 40) - 20; // -20% to +20%
          
          const insights = [
            `${metric} has ${trend > 0 ? 'increased' : 'decreased'} by ${Math.abs(trend)}% compared to the previous ${timeframe}`,
            `Peak performance was observed during ${timeframe === 'week' ? 'weekends' : timeframe === 'month' ? 'month-end' : 'quarter-end'}`,
            `${trend > 0 ? 'Positive' : 'Negative'} trend indicates ${trend > 0 ? 'successful' : 'areas for improvement in'} current marketing strategies`
          ];

          const data = {
            metric,
            value: baseValue,
            trend,
            insights
          };

          return React.createElement(MarketingTools, {
            type: "data-insights",
            data
          });
        },
      },

      // CSV enrichment helper
      enrichData: {
        description: "Help with CSV data enrichment strategies and field suggestions",
        parameters: z.object({
          dataType: z.string().describe("Type of data in CSV (e.g., contacts, companies, leads)"),
          goal: z.string().describe("What you want to achieve with enrichment")
        }),
        execute: async ({ dataType, goal }) => {
          return `For ${dataType} enrichment with goal "${goal}", I recommend using our Fire Enrich tool. You can:

1. **Upload your CSV** with email addresses or company domains
2. **Select enrichment fields** like:
   - Company information (size, industry, revenue)
   - Contact details (job title, social profiles)
   - Technographic data (tech stack, tools used)
   - Firmographic data (funding, location, employees)

3. **AI-powered enrichment** will automatically populate missing data
4. **Export enriched data** for use in your marketing campaigns

Click the "Fire Enrich" tab above to get started, or visit [Fire Enrich](/fire-enrich) directly.`;
        },
      },
    },
  });

  return result.toDataStreamResponse();
}