'use client'

import {useState} from 'react'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card'
import {Badge} from '@/components/ui/badge'
import {Progress} from '@/components/ui/progress'
import {Tabs, TabsContent, TabsList, TabsTrigger} from '@/components/ui/tabs'
import {Gauge} from '@/components/ui/gauge'
import {AnimatedNumber} from '@/components/ui/animated-number'
import {LoadingButton} from '@/components/ui/loading-button'
import {
  Search,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Globe,
  Smartphone,
  Monitor,
  Zap,
  Eye,
  BarChart3,
} from 'lucide-react'

interface SEOAnalysis {
  url: string
  score: number
  metrics: {
    performance: number
    accessibility: number
    bestPractices: number
    seo: number
    lcp: number
    fid: number
    cls: number
  }
  issues: Array<{
    type: 'error' | 'warning' | 'info'
    category: string
    message: string
  }>
  meta: {
    title: string
    description: string
    keywords: string[]
  }
}

export const SeoAudit = () => {
  const [url, setUrl] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState<SEOAnalysis | null>(null)
  const [status, setStatus] = useState<
    'idle' | 'loading' | 'success' | 'error'
  >('idle')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim()) return

    setIsAnalyzing(true)
    setStatus('loading')

    try {
      // Simulate SEO analysis
      await new Promise((resolve) => setTimeout(resolve, 3000))

      const mockAnalysis: SEOAnalysis = {
        url: url,
        score: 78,
        metrics: {
          performance: 82,
          accessibility: 89,
          bestPractices: 75,
          seo: 91,
          lcp: 2.1,
          fid: 95,
          cls: 0.08,
        },
        issues: [
          {
            type: 'error',
            category: 'Performance',
            message: 'Image sizes not optimized',
          },
          {
            type: 'warning',
            category: 'SEO',
            message: 'Meta description too long',
          },
          {
            type: 'info',
            category: 'Best Practices',
            message: 'Consider implementing HTTPS',
          },
        ],
        meta: {
          title: 'Example Website - Professional Services',
          description:
            'This is an example meta description for the analyzed website.',
          keywords: ['professional', 'services', 'business', 'consulting'],
        },
      }

      setAnalysis(mockAnalysis)
      setStatus('success')
    } catch (error) {
      console.error('Analysis error:', error)
      setStatus('error')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getIssueIcon = (type: string) => {
    switch (type) {
      case 'error':
        return <XCircle className='h-4 w-4 text-red-500' />
      case 'warning':
        return <AlertTriangle className='h-4 w-4 text-yellow-500' />
      default:
        return <CheckCircle className='h-4 w-4 text-blue-500' />
    }
  }

  return (
    <div className='w-full'>
      <div className='text-center pb-8'>
        <h1 className='text-4xl font-semibold tracking-tight mb-2'>
          SEO Audit
        </h1>
        <p className='text-base text-[#8E8E93]'>
          Comprehensive website SEO analysis and optimization insights
        </p>
      </div>

      {/* URL Input Form */}
      <Card className='mb-8'>
        <CardContent className='pt-6'>
          <form onSubmit={handleSubmit} className='flex gap-4'>
            <div className='flex-1'>
              <Input
                type='url'
                placeholder='Enter website URL (e.g., https://example.com)'
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={isAnalyzing}
                className='text-lg'
              />
            </div>
            <LoadingButton
              status={status}
              type='submit'
              disabled={!url.trim()}
            />
          </form>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysis && (
        <div className='space-y-6'>
          {/* Overall Score */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <BarChart3 className='h-5 w-5' />
                Overall SEO Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='flex items-center justify-center'>
                <Gauge
                  value={analysis.score}
                  size='large'
                  showValue={true}
                  color='text-green-500'
                />
              </div>
              <p className='text-center text-sm text-muted-foreground mt-4'>
                {analysis.url}
              </p>
            </CardContent>
          </Card>

          <Tabs defaultValue='metrics' className='w-full'>
            <TabsList className='grid w-full grid-cols-4'>
              <TabsTrigger value='metrics'>Core Metrics</TabsTrigger>
              <TabsTrigger value='vitals'>Web Vitals</TabsTrigger>
              <TabsTrigger value='issues'>Issues</TabsTrigger>
              <TabsTrigger value='meta'>Meta Data</TabsTrigger>
            </TabsList>

            {/* Core Metrics */}
            <TabsContent value='metrics' className='space-y-4'>
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
                <Card>
                  <CardHeader className='pb-3'>
                    <CardTitle className='text-sm font-medium flex items-center gap-2'>
                      <Zap className='h-4 w-4 text-orange-500' />
                      Performance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className='text-2xl font-bold'>
                      <AnimatedNumber value={analysis.metrics.performance} />
                    </div>
                    <Progress
                      value={analysis.metrics.performance}
                      className='mt-2'
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className='pb-3'>
                    <CardTitle className='text-sm font-medium flex items-center gap-2'>
                      <Eye className='h-4 w-4 text-blue-500' />
                      Accessibility
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className='text-2xl font-bold'>
                      <AnimatedNumber value={analysis.metrics.accessibility} />
                    </div>
                    <Progress
                      value={analysis.metrics.accessibility}
                      className='mt-2'
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className='pb-3'>
                    <CardTitle className='text-sm font-medium flex items-center gap-2'>
                      <CheckCircle className='h-4 w-4 text-green-500' />
                      Best Practices
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className='text-2xl font-bold'>
                      <AnimatedNumber value={analysis.metrics.bestPractices} />
                    </div>
                    <Progress
                      value={analysis.metrics.bestPractices}
                      className='mt-2'
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className='pb-3'>
                    <CardTitle className='text-sm font-medium flex items-center gap-2'>
                      <Search className='h-4 w-4 text-purple-500' />
                      SEO
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className='text-2xl font-bold'>
                      <AnimatedNumber value={analysis.metrics.seo} />
                    </div>
                    <Progress value={analysis.metrics.seo} className='mt-2' />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Web Vitals */}
            <TabsContent value='vitals' className='space-y-4'>
              <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                <Card>
                  <CardHeader>
                    <CardTitle className='text-sm'>
                      Largest Contentful Paint
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className='text-2xl font-bold'>
                      {analysis.metrics.lcp}s
                    </div>
                    <p className='text-xs text-muted-foreground'>
                      Good: &lt; 2.5s
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className='text-sm'>First Input Delay</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className='text-2xl font-bold'>
                      {analysis.metrics.fid}ms
                    </div>
                    <p className='text-xs text-muted-foreground'>
                      Good: &lt; 100ms
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className='text-sm'>
                      Cumulative Layout Shift
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className='text-2xl font-bold'>
                      {analysis.metrics.cls}
                    </div>
                    <p className='text-xs text-muted-foreground'>
                      Good: &lt; 0.1
                    </p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Issues */}
            <TabsContent value='issues' className='space-y-4'>
              <Card>
                <CardHeader>
                  <CardTitle>Issues & Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className='space-y-3'>
                    {analysis.issues.map((issue, index) => (
                      <div
                        key={index}
                        className='flex items-start gap-3 p-3 rounded-lg border'
                      >
                        {getIssueIcon(issue.type)}
                        <div className='flex-1'>
                          <div className='flex items-center gap-2 mb-1'>
                            <Badge variant='outline'>{issue.category}</Badge>
                          </div>
                          <p className='text-sm'>{issue.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Meta Data */}
            <TabsContent value='meta' className='space-y-4'>
              <Card>
                <CardHeader>
                  <CardTitle>Meta Information</CardTitle>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div>
                    <label className='text-sm font-medium'>Title</label>
                    <p className='text-sm text-muted-foreground'>
                      {analysis.meta.title}
                    </p>
                  </div>
                  <div>
                    <label className='text-sm font-medium'>Description</label>
                    <p className='text-sm text-muted-foreground'>
                      {analysis.meta.description}
                    </p>
                  </div>
                  <div>
                    <label className='text-sm font-medium'>Keywords</label>
                    <div className='flex flex-wrap gap-1 mt-1'>
                      {analysis.meta.keywords.map((keyword, index) => (
                        <Badge key={index} variant='secondary'>
                          {keyword}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* Empty State */}
      {!analysis && !isAnalyzing && (
        <Card>
          <CardContent className='text-center py-12'>
            <Search className='h-12 w-12 mx-auto mb-4 text-muted-foreground' />
            <h3 className='text-lg font-semibold mb-2'>Analyze Your Website</h3>
            <p className='text-muted-foreground'>
              Enter a URL above to get comprehensive SEO insights and
              recommendations
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
