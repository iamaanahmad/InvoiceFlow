// Implemented the Genkit flow for smart invoice item completion based on past invoices.

'use server';

/**
 * @fileOverview An AI agent for suggesting invoice line items and descriptions based on past invoices.
 *
 * - smartInvoiceItemCompletion - A function that suggests invoice line items and descriptions.
 * - SmartInvoiceItemCompletionInput - The input type for the smartInvoiceItemCompletion function.
 * - SmartInvoiceItemCompletionOutput - The return type for the smartInvoiceItemCompletion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartInvoiceItemCompletionInputSchema = z.object({
  invoiceItems: z
    .array(
      z.object({
        description: z.string().describe('Description of the item.'),
        amount: z.number().describe('Amount of the item.'),
      })
    )
    .describe('A list of invoice items from past invoices.'),
  currentItemDescription: z.string().describe('The current item description.'),
});
export type SmartInvoiceItemCompletionInput = z.infer<
  typeof SmartInvoiceItemCompletionInputSchema
>;

const SmartInvoiceItemCompletionOutputSchema = z.object({
  suggestions: z
    .array(
      z.object({
        description: z.string().describe('Suggested description for the item.'),
        amount: z.number().describe('Suggested amount for the item.'),
      })
    )
    .describe('A list of suggested invoice items.'),
});
export type SmartInvoiceItemCompletionOutput = z.infer<
  typeof SmartInvoiceItemCompletionOutputSchema
>;

export async function smartInvoiceItemCompletion(
  input: SmartInvoiceItemCompletionInput
): Promise<SmartInvoiceItemCompletionOutput> {
  return smartInvoiceItemCompletionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartInvoiceItemCompletionPrompt',
  input: {schema: SmartInvoiceItemCompletionInputSchema},
  output: {schema: SmartInvoiceItemCompletionOutputSchema},
  prompt: `You are an AI assistant that suggests invoice line items and descriptions based on past invoices.

  Given the following list of invoice items from past invoices:
  
  {{#each invoiceItems}}
  - Description: {{this.description}}, Amount: {{this.amount}}
  {{/each}}

  Suggest invoice line items and descriptions that are similar to the current item description: {{currentItemDescription}}.
  Return at most 5 suggestions.
  `,
});

const smartInvoiceItemCompletionFlow = ai.defineFlow(
  {
    name: 'smartInvoiceItemCompletionFlow',
    inputSchema: SmartInvoiceItemCompletionInputSchema,
    outputSchema: SmartInvoiceItemCompletionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
