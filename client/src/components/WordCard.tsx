import React from 'react';
import { motion } from 'framer-motion';
import { Volume2, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WordCardProps {
  word: string;
  definition?: string;
  example?: string;
  isDiscovered: boolean;
}

export function WordCard({ word, definition, example, isDiscovered }: WordCardProps) {
  const handleSpeak = () => {
    if (!isDiscovered || !('speechSynthesis' in window)) return;
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const text = `${word}. ${definition}. Example: ${example}`;
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Try to find a friendly voice
    const voices = window.speechSynthesis.getVoices();
    const friendlyVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Samantha') || v.lang.includes('en-US'));
    if (friendlyVoice) utterance.voice = friendlyVoice;
    
    utterance.rate = 0.9; // slightly slower for kids
    utterance.pitch = 1.1; // slightly higher pitch
    
    window.speechSynthesis.speak(utterance);
  };

  if (!isDiscovered) {
    return (
      <div className="bg-muted border-3 border-foreground/20 rounded-xl p-4 flex items-center justify-center aspect-video shadow-inner">
        <div className="flex flex-col items-center opacity-40">
          <Lock className="w-8 h-8 mb-2 text-foreground" />
          <div className="font-display font-bold text-xl tracking-[0.3em]">
            {word.split('').map(() => '_').join(' ')}
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleSpeak}
      className={cn(
        "relative bg-white border-3 border-foreground rounded-xl p-4 cursor-pointer shadow-playful-sm overflow-hidden group",
        "before:absolute before:inset-0 before:bg-success/10 before:translate-y-[100%] hover:before:translate-y-0 before:transition-transform before:duration-300"
      )}
    >
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <Volume2 className="w-5 h-5 text-primary" />
      </div>
      <h3 className="font-display font-bold text-2xl text-foreground mb-1">{word}</h3>
      {definition && (
        <p className="text-sm text-muted-foreground line-clamp-2 leading-tight">
          {definition}
        </p>
      )}
    </motion.div>
  );
}
