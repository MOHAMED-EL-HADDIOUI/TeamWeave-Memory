'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, User, AlertCircle, Loader2, ArrowRight, Eye, EyeOff, Sparkles, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { Logo } from '@/components/Logo';

const signUpSchema = z.object({
  name: z.string().min(2, 'Name must be least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  teamName: z.string().min(2, 'Team name must be at least 2 characters').optional(),
  teamSlug: z.string().min(2, 'Team slug must be at least 2 characters').optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type SignUpForm = z.infer<typeof signUpSchema>;

function SignUpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard';
  const inviteToken = searchParams.get('token');
  const [isLoading, setIsLoading] = useState(false);
  const [showTeamFields, setShowTeamFields] = useState(!inviteToken);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { teamName: '', teamSlug: '' },
  });

  const onSubmit = async (data: SignUpForm) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          password: data.password,
          teamName: data.teamName || `${data.name}'s Team`,
          teamSlug: data.teamSlug || data.name.toLowerCase().replace(/\s+/g, '-'),
          inviteToken,
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Registration failed');

      toast({ title: 'Account created!', description: 'Welcome to TeamWeave Memory.' });

      const signInResult = await signIn('credentials', {
        email: data.email, password: data.password, redirect: false, callbackUrl,
      });

      signInResult?.error
        ? router.push(`/auth/signin?callbackUrl=${callbackUrl}`)
        : (router.push(callbackUrl), router.refresh());
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-hero">
      <div className="fixed inset-0 bg-noise pointer-events-none z-0" />
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[400px] h-[400px] rounded-full bg-violet-500/5 blur-3xl" />
      </div>

      <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md animate-fade-in-up">
          <Link href="/" className="flex items-center justify-center gap-2.5 mb-8 group">
            <Logo size="md" />
            <span className="font-bold text-xl tracking-tight">TeamWeave Memory</span>
          </Link>

          <div className="bg-card border border-border/60 rounded-2xl shadow-xl">
            <div className="px-6 pt-8 pb-6 text-center">
              <div className="mx-auto mb-4 w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/25">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold mb-1">Create your account</h1>
              <p className="text-muted-foreground text-sm">Start building your team&apos;s collective memory</p>
            </div>

            <div className="px-6 pb-8">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input id="name" placeholder="John Doe" autoComplete="name" className="pl-10 h-11 rounded-xl" {...register('name')} disabled={isLoading} aria-invalid={!!errors.name} />
                  </div>
                  {errors.name && <p className="text-xs text-destructive" role="alert">{errors.name.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input id="email" type="email" placeholder="you@company.com" autoComplete="email" className="pl-10 h-11 rounded-xl" {...register('email')} disabled={isLoading} aria-invalid={!!errors.email} />
                  </div>
                  {errors.email && <p className="text-xs text-destructive" role="alert">{errors.email.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="Create a strong password" autoComplete="new-password" className="pl-10 pr-10 h-11 rounded-xl" {...register('password')} disabled={isLoading} aria-invalid={!!errors.password} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && <p className="text-xs text-destructive" role="alert">{errors.password.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirm Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input id="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} placeholder="Repeat your password" autoComplete="new-password" className="pl-10 pr-10 h-11 rounded-xl" {...register('confirmPassword')} disabled={isLoading} aria-invalid={!!errors.confirmPassword} />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}>
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.confirmPassword && <p className="text-xs text-destructive" role="alert">{errors.confirmPassword.message}</p>}
                </div>

                {showTeamFields && (
                  <div className="space-y-3.5 border-t border-border/60 pt-4">
                    <p className="text-sm font-semibold flex items-center gap-2">
                      <Users className="w-4 h-4 text-primary" />
                      Create your team <span className="text-muted-foreground font-normal">(optional)</span>
                    </p>
                    <div className="space-y-1.5">
                      <Label htmlFor="teamName" className="text-sm font-medium">Team Name</Label>
                      <Input id="teamName" placeholder="Acme Inc" className="h-11 rounded-xl" {...register('teamName')} disabled={isLoading} aria-invalid={!!errors.teamName} />
                      {errors.teamName && <p className="text-xs text-destructive">{errors.teamName.message}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="teamSlug" className="text-sm font-medium">Team URL</Label>
                      <div className="flex items-center rounded-xl border border-input bg-background overflow-hidden focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 ring-offset-background">
                        <span className="px-3 text-sm text-muted-foreground bg-muted/50 h-11 flex items-center border-r">app.teamweave.com/</span>
                        <Input id="teamSlug" placeholder="acme-inc" className="border-0 h-11 rounded-none focus-visible:ring-0 focus-visible:ring-offset-0" {...register('teamSlug')} disabled={isLoading} aria-invalid={!!errors.teamSlug} />
                      </div>
                      {errors.teamSlug && <p className="text-xs text-destructive">{errors.teamSlug.message}</p>}
                    </div>
                  </div>
                )}

                <Button type="submit" className="w-full h-11 rounded-xl text-base mt-2" size="lg" disabled={isLoading}>
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <>
                      {inviteToken ? 'Accept Invitation' : 'Create Account'}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </form>

              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border/60" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-3 text-muted-foreground font-medium">Or continue with</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" onClick={() => signIn('google', { callbackUrl })} disabled={isLoading} className="h-11 rounded-xl">
                  <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Google
                </Button>
                <Button variant="outline" onClick={() => signIn('github', { callbackUrl })} disabled={isLoading} className="h-11 rounded-xl">
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                  </svg>
                  GitHub
                </Button>
              </div>
            </div>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{' '}
            <Link href="/auth/signin" className="font-semibold text-primary hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-hero">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    }>
      <SignUpContent />
    </Suspense>
  );
}
