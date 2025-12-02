import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

// Asegúrate de que esta línea diga "export const Input"
export const Input = ({ label, className, ...props }: InputProps) => (
  <div className="mb-4">
    {label && (
      <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">
        {label}
      </label>
    )}
    <input
      className={twMerge(clsx(
        "flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-md",
        "text-gray-900 dark:text-white bg-white dark:bg-[#1c2327]",
        "focus:outline-0 focus:ring-2 focus:ring-[var(--color-brand)]",
        "border border-gray-300 dark:border-none",
        "h-9 placeholder:text-gray-400 dark:placeholder:text-[#9db0b9]",
        "px-3 text-sm font-normal leading-normal",
        className
      ))}
      {...props}
    />
  </div>
);