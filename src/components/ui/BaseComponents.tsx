import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Helper para combinar clases
function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

// --- INPUT ---
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input = ({ label, className, ...props }: InputProps) => (
  <div className="mb-4">
    {label && (
      <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">
        {label}
      </label>
    )}
    <input
      className={cn(
        "flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-md",
        "text-gray-900 dark:text-white bg-white dark:bg-[#1c2327]",
        "focus:outline-0 focus:ring-2 focus:ring-[var(--color-brand)]",
        "border border-gray-300 dark:border-none",
        "h-9 placeholder:text-gray-400 dark:placeholder:text-[#9db0b9]",
        "px-3 text-sm font-normal leading-normal",
        className
      )}
      {...props}
    />
  </div>
);

// --- BUTTON ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  icon?: React.ReactNode;
}

export const Button = ({ children, variant = 'primary', icon, className, ...props }: ButtonProps) => {
  const variants = {
    primary: "bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] text-white",
    secondary: "bg-gray-200 dark:bg-[#283339] hover:bg-gray-300 dark:hover:bg-[#3b4b54] text-gray-800 dark:text-white",
    danger: "bg-red-600 hover:bg-red-700 text-white",
    ghost: "bg-transparent hover:bg-gray-100 dark:hover:bg-[#3b4b54] text-gray-700 dark:text-white"
  };

  return (
    <button
      className={cn(
        "flex items-center gap-2 justify-center overflow-hidden rounded-md h-10 px-4",
        "text-sm font-bold leading-normal tracking-[0.015em] transition-colors disabled:opacity-50",
        variants[variant],
        className
      )}
      {...props}
    >
      {icon && <span className="w-5 h-5 flex items-center justify-center">{icon}</span>}
      <span className="truncate">{children}</span>
    </button>
  );
};