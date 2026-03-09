import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

interface PlayfulButtonProps extends HTMLMotionProps<"button"> {
  variant?: 'primary' | 'secondary' | 'accent' | 'destructive' | 'success' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export function PlayfulButton({ 
  className, 
  variant = 'primary', 
  size = 'md',
  children, 
  ...props 
}: PlayfulButtonProps) {
  
  const baseStyles = "relative inline-flex items-center justify-center font-bold font-display rounded-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-foreground/20 shadow-playful hover-playful active-playful disabled:opacity-50 disabled:pointer-events-none disabled:shadow-playful-sm disabled:translate-y-0 disabled:translate-x-0";
  
  const variants = {
    primary: "bg-primary text-primary-foreground",
    secondary: "bg-secondary text-secondary-foreground",
    accent: "bg-accent text-accent-foreground",
    destructive: "bg-destructive text-destructive-foreground",
    success: "bg-success text-success-foreground",
    outline: "bg-white text-foreground",
  };

  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-xl",
    icon: "p-3",
  };

  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </motion.button>
  );
}
