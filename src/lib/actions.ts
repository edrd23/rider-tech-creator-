'use server';

import { optimizeStageLayout } from '@/ai/flows/optimize-stage-layout';
import type { OptimizeStageLayoutOutput } from '@/ai/flows/optimize-stage-layout';

export async function getOptimizedLayout(
  stagePlotDescription: string,
  inputListDescription: string
): Promise<OptimizeStageLayoutOutput> {
  try {
    const result = await optimizeStageLayout({
      stagePlotDescription,
      inputListDescription,
    });
    return result;
  } catch (error) {
    console.error('Error optimizing layout:', error);
    throw new Error('Failed to get optimization suggestions from AI.');
  }
}
