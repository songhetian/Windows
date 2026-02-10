import React from 'react';
import { motion } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const GlassCard = ({ children, className }: { children: React.ReactNode, className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className={cn(
      "bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 shadow-xl",
      className
    )}
  >
    {children}
  </motion.div>
);

export const GlassButton = ({ children, onClick, className, variant = 'primary' }: any) => {
  const variants = {
    primary: "bg-blue-500/50 hover:bg-blue-500/70 border-blue-400/30",
    secondary: "bg-white/5 hover:bg-white/10 border-white/10",
    danger: "bg-red-500/50 hover:bg-red-500/70 border-red-400/30",
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        "px-4 py-2 rounded-xl border backdrop-blur-sm transition-all active:scale-95 text-white text-sm font-medium",
        variants[variant as keyof typeof variants],
        className
      )}
    >
      {children}
    </button>
  );
};
