import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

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
      className={twMerge(clsx(
        "flex items-center gap-2 justify-center overflow-hidden rounded-md h-10 px-4",
        "text-sm font-bold leading-normal tracking-[0.015em] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer",
        variants[variant],
        className
      ))}
      {...props}
    >
      {icon && <span className="w-5 h-5 flex items-center justify-center">{icon}</span>}
      <span className="truncate">{children}</span>
    </button>
  );
};