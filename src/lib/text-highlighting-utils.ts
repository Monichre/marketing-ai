import React from 'react'
import { BrandDetectionResult } from './ai/branding/brand-detection-utils'

export interface TextSegment {
  text: string
  isHighlighted: boolean
  brandName?: string
  confidence?: number
  startIndex: number
  endIndex: number
}

/**
 * Converts text with brand mentions into highlighted segments
 */
export function highlightBrandMentions(
  text: string,
  detectionResults: Map<string, BrandDetectionResult>
): TextSegment[] {
  if ( detectionResults.size === 0 ) {
    return [{
      text,
      isHighlighted: false,
      startIndex: 0,
      endIndex: text.length
    }]
  }

  // Collect all matches with their brand names
  const allMatches: Array<{
    startIndex: number
    endIndex: number
    brandName: string
    confidence: number
  }> = []

  for ( const [brandName, result] of detectionResults ) {
    for ( const match of result.matches ) {
      allMatches.push( {
        startIndex: match.startIndex,
        endIndex: match.endIndex,
        brandName,
        confidence: match.confidence
      } )
    }
  }

  // Sort matches by start index
  allMatches.sort( ( a, b ) => a.startIndex - b.startIndex )

  // Merge overlapping matches (keep the one with higher confidence)
  const mergedMatches: typeof allMatches = []
  for ( const match of allMatches ) {
    const lastMerged = mergedMatches[mergedMatches.length - 1]

    if ( lastMerged && match.startIndex < lastMerged.endIndex ) {
      // Overlapping matches - keep the one with higher confidence
      if ( match.confidence > lastMerged.confidence ) {
        mergedMatches[mergedMatches.length - 1] = {
          ...match,
          startIndex: Math.min( lastMerged.startIndex, match.startIndex ),
          endIndex: Math.max( lastMerged.endIndex, match.endIndex )
        }
      } else {
        // Extend the existing match if needed
        lastMerged.endIndex = Math.max( lastMerged.endIndex, match.endIndex )
      }
    } else {
      mergedMatches.push( match )
    }
  }

  // Create segments
  const segments: TextSegment[] = []
  let currentIndex = 0

  for ( const match of mergedMatches ) {
    // Add non-highlighted text before the match
    if ( currentIndex < match.startIndex ) {
      segments.push( {
        text: text.substring( currentIndex, match.startIndex ),
        isHighlighted: false,
        startIndex: currentIndex,
        endIndex: match.startIndex
      } )
    }

    // Add highlighted match
    segments.push( {
      text: text.substring( match.startIndex, match.endIndex ),
      isHighlighted: true,
      brandName: match.brandName,
      confidence: match.confidence,
      startIndex: match.startIndex,
      endIndex: match.endIndex
    } )

    currentIndex = match.endIndex
  }

  // Add remaining non-highlighted text
  if ( currentIndex < text.length ) {
    segments.push( {
      text: text.substring( currentIndex ),
      isHighlighted: false,
      startIndex: currentIndex,
      endIndex: text.length
    } )
  }

  return segments
}

/**
 * Converts text segments into React elements with highlighting
 */
export function segmentsToReactElements(
  segments: TextSegment[],
  highlightClassName: string = 'bg-yellow-200'
): React.ReactNode[] {
  return segments.map( ( segment, index ) => {
    if ( segment.isHighlighted ) {
      return React.createElement(
        'span',
        {
          key: `highlight-${index}`,
          className: highlightClassName,
          title: segment.brandName
            ? `${segment.brandName} (${Math.round( ( segment.confidence || 0 ) * 100 )}% confidence)`
            : undefined
        },
        segment.text
      )
    } else {
      return React.createElement(
        'span',
        { key: `text-${index}` },
        segment.text
      )
    }
  } )
}

/**
 * Simple function to highlight a single brand in text
 */
export function highlightSingleBrand(
  text: string,
  brandName: string,
  highlightClassName: string = 'bg-yellow-200',
  caseSensitive: boolean = false
): React.ReactNode[] {
  const regex = new RegExp(
    `(${brandName.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' )})`,
    caseSensitive ? 'g' : 'gi'
  )

  const parts = text.split( regex )

  return parts.map( ( part, index ) => {
    const isMatch = caseSensitive
      ? part === brandName
      : part.toLowerCase() === brandName.toLowerCase()

    if ( isMatch ) {
      return React.createElement(
        'span',
        {
          key: `highlight-${index}`,
          className: highlightClassName,
          title: brandName
        },
        part
      )
    } else {
      return React.createElement(
        'span',
        { key: `text-${index}` },
        part
      )
    }
  } )
}

/**
 * Removes highlighting and returns plain text
 */
export function segmentsToPlainText( segments: TextSegment[] ): string {
  return segments.map( segment => segment.text ).join( '' )
} 