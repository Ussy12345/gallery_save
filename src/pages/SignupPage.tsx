import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { signupSchema, type SignupFormValues } from '@/utils/validators';
import { useAuth } from '@/hooks/useAuth';
import { upsertProfile } from '@/api/profiles';
import { auth } from '@/config/firebase';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function SignupPage() {
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({ resolver: zodResolver(signupSchema) });

  const onSubmit = async (values: SignupFormValues) => {
    try {
      await registerAccount(values.email, values.password, values.displayName);

      const uid = auth.currentUser?.uid;
      if (uid) {
        await upsertProfile({ firebase_uid: uid, username: values.displayName });
      }

      toast.success('Account created! Welcome to Gallery.');
      navigate('/');
    } catch (err) {
      toast.error(err instanceof Error ? mapAuthError(err.message) : 'Sign up failed.');
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-center text-xl text-[var(--color-text)]">Create your account</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input
          label="Display name"
          {...register('displayName')}
          error={errors.displayName?.message}
        />
        <Input label="Email" type="email" {...register('email')} error={errors.email?.message} />
        <Input
          label="Password"
          type="password"
          {...register('password')}
          error={errors.password?.message}
        />
        <Input
          label="Confirm password"
          type="password"
          {...register('confirmPassword')}
          error={errors.confirmPassword?.message}
        />
        <Button type="submit" isLoading={isSubmitting} className="w-full">
          Sign up
        </Button>
      </form>
      <p className="text-center text-sm">
        Already have an account?{' '}
        <Link to="/login" className="text-[var(--color-accent-strong)] hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}

function mapAuthError(message: string): string {
  if (message.includes('email-already-in-use')) {
    return 'An account with that email already exists.';
  }
  if (message.includes('weak-password')) {
    return 'Password is too weak.';
  }
  return 'Sign up failed. Please try again.';
}