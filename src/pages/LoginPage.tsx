import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { loginSchema, type LoginFormValues } from '@/utils/validators';
import { useAuth } from '@/hooks/useAuth';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await login(values.email, values.password);
      toast.success('Welcome back!');
      const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/';
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? mapAuthError(err.message) : 'Login failed.');
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-center text-xl text-[var(--color-text)]">Log in to your account</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input label="Email" type="email" {...register('email')} error={errors.email?.message} />
        <Input
          label="Password"
          type="password"
          {...register('password')}
          error={errors.password?.message}
        />
        <Button type="submit" isLoading={isSubmitting} className="w-full">
          Log in
        </Button>
      </form>
      <div className="flex justify-between text-sm">
        <Link to="/forgot-password" className="text-[var(--color-accent-strong)] hover:underline">
          Forgot password?
        </Link>
        <Link to="/signup" className="text-[var(--color-accent-strong)] hover:underline">
          Create an account
        </Link>
      </div>
    </div>
  );
}

function mapAuthError(message: string): string {
  if (message.includes('invalid-credential') || message.includes('wrong-password')) {
    return 'Invalid email or password.';
  }
  if (message.includes('user-not-found')) {
    return 'No account found with that email.';
  }
  if (message.includes('too-many-requests')) {
    return 'Too many attempts. Please try again later.';
  }
  return 'Login failed. Please try again.';
}