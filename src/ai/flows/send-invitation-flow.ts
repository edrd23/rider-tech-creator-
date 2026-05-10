'use server';
/**
 * @fileOverview A Genkit flow for sending collaborator invitations.
 *
 * This file defines a flow that generates the content for an invitation email
 * and then sends it using the Resend service.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { Resend } from 'resend';

// Initialize Resend with the API key from environment variables
const resend = new Resend(process.env.RESEND_API_KEY);

const SendInvitationInputSchema = z.object({
  inviterName: z.string().describe('The name of the person sending the invitation.'),
  projectName: z.string().describe('The name of the project the user is being invited to.'),
  inviteeEmail: z.string().email().describe('The email address of the person being invited.'),
  invitationLink: z.string().url().describe('The unique link for the user to accept the invitation.'),
  role: z.string().describe("The role assigned to the collaborator (e.g., 'Editor', 'Viewer').")
});
export type SendInvitationInput = z.infer<typeof SendInvitationInputSchema>;

const SendInvitationOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});
export type SendInvitationOutput = z.infer<typeof SendInvitationOutputSchema>;

const prompt = ai.definePrompt({
    name: 'sendInvitationPrompt',
    input: { schema: SendInvitationInputSchema },
    output: { schema: z.object({
        subject: z.string().describe('The subject line of the invitation email.'),
        htmlBody: z.string().describe('The HTML body of the email.'),
    }) },
    prompt: `
    You are an assistant that creates professional and friendly email invitations.
    Generate an email to invite a collaborator to a project on "Rider Tech Creator".

    The email should:
    1.  Have a clear and engaging subject line.
    2.  Personally greet the invitee.
    3.  State that the inviter has invited them to collaborate on a specific project.
    4.  Briefly explain what Rider Tech Creator is (an app to create professional tech riders for live music).
    5.  Explain the role they have been assigned.
    6.  Include a clear call-to-action button or link to accept the invitation.
    7.  Be friendly and professional in tone.

    Here is the information to use:
    - Inviter's Name: {{inviterName}}
    - Project Name: {{projectName}}
    - Invitee's Email: {{inviteeEmail}}
    - Invitation Link: {{invitationLink}}
    - Assigned Role: {{role}}

    Generate the subject and an HTML body for the email.
    For the HTML body, use modern and clean styling with a clear call-to-action button.
    `,
});

const sendInvitationFlow = ai.defineFlow(
  {
    name: 'sendInvitationFlow',
    inputSchema: SendInvitationInputSchema,
    outputSchema: SendInvitationOutputSchema,
  },
  async (input) => {
    // 1. Generate the email content using the AI prompt
    const { output: emailContent } = await prompt(input);

    if (!emailContent) {
        return { success: false, message: 'Failed to generate email content.' };
    }
    
    // 2. Send the email using Resend
    try {
        const { data, error } = await resend.emails.send({
            from: 'Rider Tech Creator <onboarding@resend.dev>', // You can customize this 'from' address
            to: [input.inviteeEmail],
            subject: emailContent.subject,
            html: emailContent.htmlBody,
        });

        if (error) {
            console.error('Resend error:', error);
            return { success: false, message: `Failed to send email: ${error.message}` };
        }

        console.log('Email sent successfully:', data);
        return { success: true, message: 'Invitation sent successfully.' };

    } catch (e: any) {
        console.error('Error in sendInvitationFlow:', e);
        return { success: false, message: `An unexpected error occurred: ${e.message}` };
    }
  }
);

// Export an async wrapper function to be used as a Server Action
export async function sendInvitation(input: SendInvitationInput): Promise<SendInvitationOutput> {
  return await sendInvitationFlow(input);
}
