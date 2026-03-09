import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, Eye, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { wordEmojis } from '@/lib/word-emojis';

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
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [spokenText, setSpokenText] = useState("");
  const speakingRef = useRef(false);

  const emoji = wordEmojis[word] || null;

  const stopSpeaking = useCallback(() => {
    speakingRef.current = false;
    setIsSpeaking(false);
    setSpokenText("");
  }, []);

  useEffect(() => {
    return () => {
      if (speakingRef.current) {
        window.speechSynthesis?.cancel();
        stopSpeaking();
      }
    };
  }, [stopSpeaking]);

  const handleSpeak = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isDiscovered || !('speechSynthesis' in window)) return;
    
    window.speechSynthesis.cancel();

    if (speakingRef.current) {
      stopSpeaking();
      return;
    }
    
    setIsExpanded(true);
    setIsSpeaking(true);
    speakingRef.current = true;

    const configureVoice = (utterance: SpeechSynthesisUtterance) => {
      const voices = window.speechSynthesis.getVoices();
      const friendlyVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Samantha') || v.lang.includes('en-US'));
      if (friendlyVoice) utterance.voice = friendlyVoice;
      utterance.rate = 0.85;
      utterance.pitch = 1.1;
    };

    const wordUtterance = new SpeechSynthesisUtterance(word);
    configureVoice(wordUtterance);
    wordUtterance.onstart = () => setSpokenText(word);

    const queue: SpeechSynthesisUtterance[] = [wordUtterance];

    if (definition) {
      const defUtterance = new SpeechSynthesisUtterance(definition);
      configureVoice(defUtterance);
      defUtterance.onstart = () => setSpokenText(definition);
      queue.push(defUtterance);
    }

    if (example) {
      const exampleUtterance = new SpeechSynthesisUtterance(`For example: ${example}`);
      configureVoice(exampleUtterance);
      exampleUtterance.onstart = () => setSpokenText(`"${example}"`);
      queue.push(exampleUtterance);
    }

    const lastUtterance = queue[queue.length - 1];
    lastUtterance.onend = stopSpeaking;
    lastUtterance.onerror = stopSpeaking;

    queue.forEach(u => window.speechSynthesis.speak(u));
  }, [word, definition, example, isDiscovered, stopSpeaking]);

  if (!isDiscovered) {
    return (
      <motion.div
        data-testid={`word-card-locked-${word}`}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => onReveal?.(word)}
        className={cn(
          "bg-white border-3 border-foreground/20 rounded-xl p-4 flex items-center justify-between min-h-[80px] cursor-pointer",
          "hover:border-primary/50 hover:shadow-playful-sm transition-all",
          isRevealing && "opacity-70 pointer-events-none"
        )}
      >
        <div className="flex flex-col items-start gap-1">
          <div className="font-display font-bold text-lg tracking-[0.3em] text-foreground/30">
            {word.split('').map(() => '_').join(' ')}
          </div>
          <span className="text-xs text-accent font-bold">Tap to reveal!</span>
        </div>
        <div className="p-2 rounded-full bg-accent/15 border-2 border-accent/30">
          {isRevealing ? (
            <Loader2 className="w-5 h-5 text-accent animate-spin" />
          ) : (
            <Eye className="w-5 h-5 text-accent" />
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
          <div className="flex items-center gap-2">
            {emoji && <span className="text-2xl" role="img">{emoji}</span>}
            <h3 className="font-display font-bold text-2xl text-foreground">{word}</h3>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={handleSpeak}
              className={cn(
                "p-2 rounded-full transition-colors border-2",
                isSpeaking
                  ? "bg-secondary/20 border-secondary animate-pulse"
                  : "bg-secondary/10 hover:bg-secondary/20 border-secondary/30"
              )}
              data-testid={`button-speak-${word}`}
              aria-label={`Listen to ${word}`}
            >
              <Volume2 className="w-4 h-4 text-secondary" />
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
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-1 border-t-2 border-dashed border-foreground/15 space-y-2">
              {example && (
                <div>
                  <p className="text-sm font-bold text-foreground/70 mb-1">Example:</p>
                  <p className="text-sm text-foreground/80 italic leading-relaxed bg-accent/10 rounded-lg px-3 py-2">
                    "{example}"
                  </p>
                </div>
              )}
              {isSpeaking && spokenText && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-secondary/10 rounded-lg px-3 py-2 flex items-center gap-2"
                >
                  <Volume2 className="w-4 h-4 text-secondary animate-pulse shrink-0" />
                  <p className="text-sm text-secondary font-semibold">{spokenText}</p>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
