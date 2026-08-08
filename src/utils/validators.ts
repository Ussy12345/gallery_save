import { z } from 'zod';

export const signupSchema = z
  .object({
    displayName: z.string().min(2, 'Name must be at least 2 characters').max(50),
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export type SignupFormValues = z.infer<typeof signupSchema>;

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().email('Enter a valid email address'),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const uploadImageSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters').max(120),
  description: z.string().max(500).optional(),
});

export type UploadImageFormValues = z.infer<typeof uploadImageSchema>;

export const commentSchema = z.object({
  comment: z.string().min(1, 'Comment cannot be empty').max(1000),
});

export type CommentFormValues = z.infer<typeof commentSchema>;

export const profileSchema = z.object({
  username: z.string().min(2, 'Username must be at least 2 characters').max(30),
  bio: z.string().max(300).optional(),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
