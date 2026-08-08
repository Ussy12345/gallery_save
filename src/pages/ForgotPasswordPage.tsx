import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { forgotPasswordSchema, type ForgotPasswordFormValues } from '@/utils/validators';
import { useAuth } from '@/hooks/useAuth';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<ForgotPasswordFormValues>({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    try {
      await resetPassword(values.email);
      toast.success('Password reset email sent. Check your inbox.');
    } catch {
      toast.error('Could not send reset email. Please check the address and try again.');
      reset(values);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-center text-xl text-[var(--color-text)]">Reset your password</h1>
      <p className="text-center text-sm text-[var(--color-text-muted)]">
        Enter your email and we'll send you a link to reset your password.
      </p>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input label="Email" type="email" {...register('email')} error={errors.email?.message} />
        <Button type="submit" isLoading={isSubmitting} className="w-full">
          {isSubmitSuccessful ? 'Email sent' : 'Send reset link'}
        </Button>
      </form>
      <p className="text-center text-sm">
        <Link to="/login" className="text-[var(--color-accent-strong)] hover:underline">
          Back to login
        </Link>
      </p>
    </div>
  );
}