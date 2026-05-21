import * as React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  glow?: boolean;
}

export function Card({ className, hoverable = false, glow = false, children, ...props }: CardProps) {
  return (
    <div
      className={twMerge(
        clsx(
          'glass-panel rounded-2xl p-6 border border-white/5 bg-slate-900/40 text-slate-100 overflow-hidden relative',
          {
            'glass-panel-hover': hoverable,
          },
          className
        )
      )}
      {...props}
    >
      {glow && (
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
      )}
      {children}
    </div>
  );
}

export function CardTitle({ className, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={twMerge('text-lg font-bold tracking-tight text-white', className)} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({ className, children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={twMerge('text-sm text-slate-400', className)} {...props}>
      {children}
    </p>
  );
}
