"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ExternalLink, FileText, Search, BarChart3, Target, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface SEOInsight {
  category: string;
  score: number;
  issues: string[];
  recommendations: string[];
}

interface ContentIdea {
  type: "social" | "blog" | "email" | "ad";
  title: string;
  description: string;
  audience: string;
}

interface ResearchResult {
  title: string;
  url: string;
  summary: string;
  relevance: number;
}

interface MarketingToolsProps {
  type: "seo-analysis" | "content-ideas" | "research-results" | "data-insights";
  data: any;
}

export const SEOAnalysisCard = ({ insights }: { insights: SEOInsight[] }) => {
  const overallScore = Math.round(
    insights.reduce((sum, insight) => sum + insight.score, 0) / insights.length
  );

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-blue-600" />
          <CardTitle>SEO Analysis Results</CardTitle>
        </div>
        <CardDescription>
          Overall SEO Score: <span className="font-bold text-lg">{overallScore}/100</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4">
          {insights.map((insight, index) => (
            <div key={index} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">{insight.category}</h4>
                <Badge variant={insight.score >= 80 ? "default" : insight.score >= 60 ? "secondary" : "destructive"}>
                  {insight.score}/100
                </Badge>
              </div>
              <Progress value={insight.score} className="mb-3" />
              
              {insight.issues.length > 0 && (
                <div className="mb-3">
                  <h5 className="text-sm font-medium text-red-600 mb-1">Issues Found:</h5>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {insight.issues.map((issue, i) => (
                      <li key={i}>• {issue}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              {insight.recommendations.length > 0 && (
                <div>
                  <h5 className="text-sm font-medium text-green-600 mb-1">Recommendations:</h5>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {insight.recommendations.map((rec, i) => (
                      <li key={i}>• {rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
        
        <Button className="w-full" onClick={() => window.open('/seo-audit', '_blank')}>
          <ExternalLink className="h-4 w-4 mr-2" />
          Open Full SEO Audit Tool
        </Button>
      </CardContent>
    </Card>
  );
};

export const ContentIdeasCard = ({ ideas }: { ideas: ContentIdea[] }) => {
  const [selectedType, setSelectedType] = useState<string>("all");
  
  const filteredIdeas = selectedType === "all" 
    ? ideas 
    : ideas.filter(idea => idea.type === selectedType);

  const typeIcons = {
    social: <Target className="h-4 w-4" />,
    blog: <FileText className="h-4 w-4" />,
    email: <TrendingUp className="h-4 w-4" />,
    ad: <Search className="h-4 w-4" />
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-purple-600" />
          Content Ideas Generated
        </CardTitle>
        <CardDescription>
          {ideas.length} content ideas across different formats
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2 flex-wrap">
          <Button 
            variant={selectedType === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedType("all")}
          >
            All ({ideas.length})
          </Button>
          {["social", "blog", "email", "ad"].map(type => {
            const count = ideas.filter(idea => idea.type === type).length;
            return count > 0 ? (
              <Button
                key={type}
                variant={selectedType === type ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedType(type)}
                className="capitalize"
              >
                {typeIcons[type as keyof typeof typeIcons]}
                <span className="ml-1">{type} ({count})</span>
              </Button>
            ) : null;
          })}
        </div>
        
        <div className="grid gap-3">
          {filteredIdeas.map((idea, index) => (
            <div key={index} className="border rounded-lg p-3 hover:bg-muted/50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {typeIcons[idea.type]}
                    <Badge variant="secondary" className="capitalize">
                      {idea.type}
                    </Badge>
                  </div>
                  <h4 className="font-medium text-sm mb-1">{idea.title}</h4>
                  <p className="text-sm text-muted-foreground mb-2">{idea.description}</p>
                  <p className="text-xs text-muted-foreground">
                    Target: {idea.audience}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export const ResearchResultsCard = ({ results }: { results: ResearchResult[] }) => {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5 text-green-600" />
          Research Results
        </CardTitle>
        <CardDescription>
          Found {results.length} relevant sources
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {results.map((result, index) => (
          <div key={index} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
            <div className="flex items-start justify-between mb-2">
              <h4 className="font-medium text-sm flex-1 mr-2">{result.title}</h4>
              <Badge variant={result.relevance >= 80 ? "default" : "secondary"}>
                {result.relevance}% relevant
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">{result.summary}</p>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => window.open(result.url, '_blank')}
              className="w-full"
            >
              <ExternalLink className="h-3 w-3 mr-2" />
              View Source
            </Button>
          </div>
        ))}
        
        <Button 
          className="w-full" 
          onClick={() => window.open('/?mode=open-researcher', '_blank')}
        >
          <Search className="h-4 w-4 mr-2" />
          Open Full Research Tool
        </Button>
      </CardContent>
    </Card>
  );
};

export const DataInsightsCard = ({ metric, data }: { metric: string, data: any }) => {
  const insights = data.insights || [];
  const trend = data.trend || 0;
  const value = data.value || 0;

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-orange-600" />
          {metric.charAt(0).toUpperCase() + metric.slice(1)} Insights
        </CardTitle>
        <CardDescription>
          Performance analysis for the selected timeframe
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 border rounded-lg">
            <div className="text-2xl font-bold">{value.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground capitalize">{metric}</div>
          </div>
          <div className="text-center p-4 border rounded-lg">
            <div className={cn(
              "text-2xl font-bold",
              trend > 0 ? "text-green-600" : trend < 0 ? "text-red-600" : "text-gray-600"
            )}>
              {trend > 0 ? "+" : ""}{trend}%
            </div>
            <div className="text-sm text-muted-foreground">Trend</div>
          </div>
        </div>
        
        {insights.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium">Key Insights:</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              {insights.map((insight: string, index: number) => (
                <li key={index}>• {insight}</li>
              ))}
            </ul>
          </div>
        )}
        
        <Button 
          className="w-full" 
          onClick={() => window.open('/fire-enrich', '_blank')}
        >
          <BarChart3 className="h-4 w-4 mr-2" />
          Open Analytics Dashboard
        </Button>
      </CardContent>
    </Card>
  );
};

export const MarketingTools = ({ type, data }: MarketingToolsProps) => {
  switch (type) {
    case "seo-analysis":
      return <SEOAnalysisCard insights={data} />;
    case "content-ideas":
      return <ContentIdeasCard ideas={data} />;
    case "research-results":
      return <ResearchResultsCard results={data} />;
    case "data-insights":
      return <DataInsightsCard metric={data.metric} data={data} />;
    default:
      return <div>Unknown tool type</div>;
  }
};