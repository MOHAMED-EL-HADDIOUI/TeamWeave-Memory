import { NextResponse } from 'next/server';
import { signUp } from '@teamweave/auth';
import { prisma } from '@teamweave/db';
import { validateInput, formatValidationErrors, RegisterInputSchema } from '@teamweave/core';
import { sanitizeError } from '@teamweave/core';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate input with shared Zod schema
    const validation = validateInput(RegisterInputSchema, body);
    if (!validation.success) {
      return NextResponse.json({
        error: 'Invalid input',
        details: formatValidationErrors(validation.errors),
      }, { status: 400 });
    }

    const { email, password, name, teamName, teamSlug, inviteToken } = validation.data;

    // Sign up using auth package
    const signUpResult = await signUp({
      email,
      password,
      name,
      teamName: inviteToken ? undefined : teamName,
      teamSlug: inviteToken ? undefined : teamSlug,
    });

    if (!signUpResult.user) {
      return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
    }

    const userId = signUpResult.user.id;

    // If there is an invite token, accept the invitation and add the user to the team
    if (inviteToken) {
      const invitation = await prisma.invitation.findUnique({
        where: { token: inviteToken },
      });

      if (invitation && invitation.expiresAt > new Date() && !invitation.acceptedAt) {
        await prisma.teamMember.create({
          data: {
            teamId: invitation.teamId,
            userId,
            role: invitation.role,
          },
        });

        await prisma.invitation.update({
          where: { id: invitation.id },
          data: { acceptedAt: new Date() },
        });
      }
    }

    // Use generic message to prevent user enumeration
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('Registration error:', sanitizeError(error));
    // Generic error message to prevent user enumeration
    return NextResponse.json({ error: 'Registration failed. Please try again.' }, { status: 400 });
  }
}
