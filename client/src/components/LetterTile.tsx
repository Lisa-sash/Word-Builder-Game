import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface LetterInfo {
  id: string;
  char: string;
  isOriginal: boolean;
}

interface LetterTileProps {
  letter: LetterInfo;
  onClick?: () => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
}

export function LetterTile({ letter, onClick, className, size = 'md', disabled = false }: LetterTileProps) {
  const isVowel = ['A', 'E', 'I', 'O', 'U'].includes(letter.char.toUpperCase());
  
  // Original letters (from name) are amber/yellow, bought are green (consonants) or pink (vowels)
  const bgClass = letter.isOriginal 
    ? "bg-[#FFD93D]" // primary
    : isVowel 
      ? "bg-[#FF6B9D]" // accent
      : "bg-[#6BCF7F]"; // secondary

  const sizes = {
    sm: "w-10 h-12 text-xl border-2",
    md: "w-14 h-16 text-3xl border-3",
    lg: "w-16 h-20 text-4xl border-4",
  };

  return (
    <motion.div
      layoutId={letter.id}
      onClick={disabled ? undefined : onClick}
      whileHover={disabled ? {} : { y: -4, scale: 1.05 }}
      whileTap={disabled ? {} : { scale: 0.95 }}
      initial={{ scale: 0, rotate: -10 }}
      animate={{ scale: 1, rotate: 0 }}
      exit={{ scale: 0, opacity: 0 }}
      className={cn(
        "flex items-center justify-center font-display font-bold rounded-lg shadow-playful-sm select-none cursor-pointer text-foreground border-foreground",
        bgClass,
        sizes[size],
        disabled && "opacity-50 cursor-not-allowed filter grayscale",
        className
      )}
    >
      {letter.char.toUpperCase()}
    </motion.div>
  );
}
