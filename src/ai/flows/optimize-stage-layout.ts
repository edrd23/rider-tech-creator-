'use server';

/**
 * @fileOverview A Genkit flow that analyzes a stage plot and input list to suggest optimal equipment placement and input routing.
 *
 * - optimizeStageLayout - A function that takes the stage plot and input list as input and returns suggestions for optimization.
 * - OptimizeStageLayoutInput - The input type for the optimizeStageLayout function.
 * - OptimizeStageLayoutOutput - The return type for the optimizeStageLayout function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OptimizeStageLayoutInputSchema = z.object({
  stagePlotDescription: z
    .string()
    .describe('A description of the current stage plot, including the placement of instruments, performers, and equipment.'),
  inputListDescription: z
    .string()
    .describe('A description of the current input list, including channel assignments, input names, and microphone types.'),
  optimizationGoals: z
    .string()
    .optional()
    .describe('Optional: Specific optimization goals, such as minimizing cable runs or reducing signal interference.'),
});

export type OptimizeStageLayoutInput = z.infer<typeof OptimizeStageLayoutInputSchema>;

const OptimizeStageLayoutOutputSchema = z.object({
  suggestedEquipmentPlacement: z
    .string()
    .describe('Suggestions for optimal equipment placement to minimize stage clutter and improve workflow.'),
  suggestedInputRouting: z
    .string()
    .describe('Suggestions for optimal input routing to minimize signal interference and ensure efficient workflow.'),
  reasoning: z
    .string()
    .describe('Explanation of why the suggested changes are beneficial.'),
});

export type OptimizeStageLayoutOutput = z.infer<typeof OptimizeStageLayoutOutputSchema>;

export async function optimizeStageLayout(input: OptimizeStageLayoutInput): Promise<OptimizeStageLayoutOutput> {
  return optimizeStageLayoutFlow(input);
}

const prompt = ai.definePrompt({
  name: 'optimizeStageLayoutPrompt',
  input: {schema: OptimizeStageLayoutInputSchema},
  output: {schema: OptimizeStageLayoutOutputSchema},
  prompt: `You are an expert audio engineer specializing in optimizing stage layouts and input routings for live music performances.

You will receive a description of the current stage plot and input list. Your goal is to provide suggestions for optimal equipment placement and input routing to minimize stage clutter and signal interference, ensuring an efficient workflow.

Consider the following factors when generating your suggestions:

- Proximity of instruments to microphones
- Cable runs and potential trip hazards
- Signal interference and grounding issues
- Ease of access for performers and technicians
- Aesthetic considerations

Description of the stage plot:
{{stagePlotDescription}}

Description of the input list:
{{inputListDescription}}

Optional optimization goals:
{{optimizationGoals}}

Based on this information, provide the following:

1.  Suggested Equipment Placement: Detailed suggestions for optimizing the placement of instruments, performers, and equipment on stage.
2.  Suggested Input Routing: Detailed suggestions for optimizing the input routing to the mixing console.
3.  Reasoning: A clear explanation of why the suggested changes are beneficial.

Ensure suggestions are actionable and specific.
`,
});

const optimizeStageLayoutFlow = ai.defineFlow(
  {
    name: 'optimizeStageLayoutFlow',
    inputSchema: OptimizeStageLayoutInputSchema,
    outputSchema: OptimizeStageLayoutOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
