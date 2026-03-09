import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, Eye, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WordCardProps {
  word: string;
  definition?: string;
  example?: string;
  isDiscovered: boolean;
  onReveal?: (word: string) => void;
  isRevealing?: boolean;
}

export function WordCard({ word, definition, example, isDiscovered, onReveal, isRevealing }: WordCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isDiscovered || !('speechSynthesis' in window)) return;
    
    window.speechSynthesis.cancel();
    
    const text = `${word}. ${definition}. For example: ${example}`;
    const utterance = new SpeechSynthesisUtterance(text);
    
    const voices = window.speechSynthesis.getVoices();
    const friendlyVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Samantha') || v.lang.includes('en-US'));
    if (friendlyVoice) utterance.voice = friendlyVoice;
    
    utterance.rate = 0.85;
    utterance.pitch = 1.1;
    
    window.speechSynthesis.speak(utterance);
  };

  if (!isDiscovered) {
    return (
      <motion.div
        data-testid={`word-card-locked-${word}`}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => onReveal?.(word)}
        className={cn(
          "bg-gradient-to-br from-muted to-muted/80 border-3 border-foreground/20 rounded-xl p-4 flex items-center justify-between min-h-[80px] shadow-inner cursor-pointer",
          "hover:border-primary/40 hover:shadow-md transition-all",
          isRevealing && "opacity-70 pointer-events-none"
        )}
      >
        <div className="flex flex-col items-start gap-1">
          <div className="font-display font-bold text-lg tracking-[0.3em] text-foreground/40">
            {word.split('').map(() => '_').join(' ')}
          </div>
          <span className="text-xs text-primary font-bold">Tap to reveal!</span>
        </div>
        <div className="p-2 rounded-full bg-primary/10 border-2 border-primary/30">
          {isRevealing ? (
            <Loader2 className="w-5 h-5 text-primary animate-spin" />
          ) : (
            <Eye className="w-5 h-5 text-primary" />
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      data-testid={`word-card-${word}`}
      layout
      className={cn(
        "relative bg-white border-3 border-foreground rounded-xl overflow-hidden shadow-playful-sm",
        "hover:shadow-playful-lg transition-shadow"
      )}
    >
      <div
        className="p-4 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
        data-testid={`word-card-toggle-${word}`}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display font-bold text-2xl text-foreground">{word}</h3>
          <div className="flex items-center gap-1">
            <button
              onClick={handleSpeak}
              className="p-2 rounded-full bg-primary/10 hover:bg-primary/20 transition-colors border-2 border-primary/30"
              data-testid={`button-speak-${word}`}
              aria-label={`Listen to ${word}`}
            >
              <Volume2 className="w-4 h-4 text-primary" />
            </button>
            <div className="p-1">
              {isExpanded ? (
                <ChevronUp className="w-4 h-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              )}
            </div>
          </div>
        </div>
        {definition && (
          <p className="text-sm text-muted-foreground leading-tight mt-1 line-clamp-2">
            {definition}
          </p>
        )}
      </div>

      <AnimatePresence>
        {isExpanded && example && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-1 border-t-2 border-dashed border-foreground/15">
              <p className="text-sm font-bold text-foreground/70 mb-1">Example:</p>
              <p className="text-sm text-foreground/80 italic leading-relaxed bg-accent/10 rounded-lg px-3 py-2">
                "{example}"
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
