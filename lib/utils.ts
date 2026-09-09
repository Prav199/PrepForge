import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string | Date | null | undefined): string {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getZodErrorMessage(err: any): string {
  if (!err) return 'Validation error';
  if (Array.isArray(err.issues) && err.issues.length > 0) {
    return err.issues[0].message || 'Validation error';
  }
  if (Array.isArray(err.errors) && err.errors.length > 0) {
    return err.errors[0].message || 'Validation error';
  }
  return err.message || 'Validation error';
}
