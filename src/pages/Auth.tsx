import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { z } from 'zod';

const emailSchema = z.string().email('Please enter a valid email address');
const passwordSchema = z.string().min(6, 'Password must be at least 6 characters');

export default function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [wantsLogo, setWantsLogo] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<'signin' | 'signup'>(searchParams.get('mode') === 'signup' ? 'signup' : 'signin');

  const { signIn, signUp, user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && user) navigate(isAdmin ? '/admin' : '/my');
  }, [user, loading, isAdmin, navigate]);

  const validate = () => {
    const e: typeof errors = {};
    const er = emailSchema.safeParse(email);
    if (!er.success) e.email = er.error.errors[0].message;
    const pr = passwordSchema.safeParse(password);
    if (!pr.success) e.password = pr.error.errors[0].message;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    try {
      if (mode === 'signin') {
        const { error } = await signIn(email, password);
        if (error) { toast({ title: 'Sign-in failed', description: error.message, variant: 'destructive' }); }
        else { toast({ title: 'Welcome back' }); }
      } else {
        const { error } = await signUp(email, password, fullName);
        if (error) { toast({ title: 'Sign-up failed', description: error.message, variant: 'destructive' }); return; }
        // Save wants_logo preference once authenticated
        const { data: u } = await supabase.auth.getUser();
        if (u?.user) {
          await supabase.from('profiles').update({ wants_logo: wantsLogo }).eq('id', u.user.id);
        }
        toast({ title: 'Account created', description: 'Welcome to Yemi Kings.' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><div className="animate-pulse text-muted-foreground">Loading…</div></div>;
  }

  return (
    <div className="min-h-screen flex bg-background">
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm">
          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8">
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
          <div className="flex border-b border-border mb-6">
            <button type="button" onClick={() => setMode('signin')} className={`pb-2 px-4 text-sm ${mode === 'signin' ? 'border-b-2 border-primary text-foreground' : 'text-muted-foreground'}`}>Sign in</button>
            <button type="button" onClick={() => setMode('signup')} className={`pb-2 px-4 text-sm ${mode === 'signup' ? 'border-b-2 border-primary text-foreground' : 'text-muted-foreground'}`}>Create client account</button>
          </div>
          <div className="mb-10">
            <h1 className="font-display text-4xl text-foreground mb-2">{mode === 'signin' ? 'Sign in' : 'Create your account'}</h1>
            <p className="text-muted-foreground">{mode === 'signin' ? 'Access your Yemi Kings sessions.' : 'Use the email Yemi Kings has on file for your session.'}</p>
          </div>
          <form onSubmit={onSubmit} className="space-y-6">
            {mode === 'signup' && (
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-12" />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email}
                onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors({ ...errors, email: undefined }); }}
                placeholder="you@example.com"
                className={`h-12 ${errors.email ? 'border-destructive' : ''}`} />
              {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input id="password" type={showPassword ? 'text' : 'password'} value={password}
                  onChange={(e) => { setPassword(e.target.value); if (errors.password) setErrors({ ...errors, password: undefined }); }}
                  placeholder="Enter your password"
                  className={`h-12 pr-12 ${errors.password ? 'border-destructive' : ''}`} />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
            </div>
            {mode === 'signup' && (
              <label className="flex items-start gap-3 text-sm">
                <input type="checkbox" checked={wantsLogo} onChange={(e) => setWantsLogo(e.target.checked)} className="mt-1" />
                <span className="text-muted-foreground">Include the <strong className="text-foreground">Yemi Kings</strong> brand logo on my final photos.</span>
              </label>
            )}
            <Button type="submit" className="w-full h-12" disabled={isLoading}>
              {isLoading ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
            </Button>
          </form>
          <div className="mt-6 text-center">
            <button type="button"
              onClick={async () => { await supabase.auth.signOut(); toast({ title: 'Session cleared' }); window.location.reload(); }}
              className="text-xs text-muted-foreground/70 hover:text-foreground">
              Stuck? Clear session and retry
            </button>
          </div>
        </div>
      </div>
      <div className="hidden lg:block lg:flex-1 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/5" />
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <div className="text-center">
            <h2 className="font-display text-5xl text-foreground mb-4">Yemi Kings</h2>
            <p className="text-lg text-muted-foreground max-w-md">Admin console</p>
          </div>
        </div>
      </div>
    </div>
  );
}
