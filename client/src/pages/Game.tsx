import { useState, useMemo, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ChevronLeft, Coins, Store, RefreshCcw, Check, Sparkles, Lightbulb } from 'lucide-react';
import { usePlayer, useDiscoverWord } from '@/hooks/use-player';
import { PlayfulButton } from '@/components/PlayfulButton';
import { LetterTile, type LetterInfo } from '@/components/LetterTile';
import { ShopModal, type LetterSuggestion } from '@/components/ShopModal';
import { WordCard } from '@/components/WordCard';
import { useToast } from '@/hooks/use-toast';
import { dictionary } from '@shared/schema';

export default function Game() {
  const [match, params] = useRoute('/game/:name');
  const [_, setLocation] = useLocation();
  const playerName = params?.name ? decodeURIComponent(params.name) : '';
  
  const { data: player, isLoading, error } = usePlayer(playerName);
  const { mutate: discoverWord, isPending: isChecking } = useDiscoverWord(playerName);
  const { toast } = useToast();

  const [isShopOpen, setIsShopOpen] = useState(false);
  const [builderLetterIds, setBuilderLetterIds] = useState<string[]>([]);
  const [isShaking, setIsShaking] = useState(false);
  const [revealingWord, setRevealingWord] = useState<string | null>(null);

  useEffect(() => {
    if (error || (!isLoading && !player)) {
      setLocation('/');
    }
  }, [error, player, isLoading, setLocation]);

  const allLetters = useMemo<LetterInfo[]>(() => {
    if (!player) return [];
    
    const originalNameLetters = player.name.toUpperCase().split('');
    return player.availableLetters.map((char, index) => {
      const origIndex = originalNameLetters.indexOf(char);
      let isOriginal = false;
      if (origIndex !== -1) {
        isOriginal = true;
        originalNameLetters.splice(origIndex, 1);
      }
      return { id: `letter-${index}-${char}`, char, isOriginal };
    });
  }, [player?.availableLetters, player?.name]);

  const canBuildWithLetters = (word: string, letterCounts: Record<string, number>) => {
    const counts = { ...letterCounts };
    for (const char of word) {
      if (!counts[char] || counts[char] <= 0) return false;
      counts[char]--;
    }
    return true;
  };

  const availableCounts = useMemo(() => {
    if (!player) return {};
    const counts: Record<string, number> = {};
    for (const char of player.availableLetters) {
      counts[char] = (counts[char] || 0) + 1;
    }
    return counts;
  }, [player?.availableLetters]);

  const possibleWords = useMemo(() => {
    if (!player) return [];

    return dictionary.filter(entry => {
      const isLevel1 = player.level === 1;
      const isShortEnough = entry.word.length <= 4;
      const isDiscovered = player.discoveredWords.includes(entry.word);
      
      if (isLevel1 && !isShortEnough && !isDiscovered) return false;
      
      return canBuildWithLetters(entry.word, availableCounts);
    }).sort((a, b) => a.word.length - b.word.length);
  }, [player?.availableLetters, player?.level, player?.discoveredWords, availableCounts]);

  const undiscoveredCount = useMemo(() => {
    if (!player) return 0;
    return possibleWords.filter(w => !player.discoveredWords.includes(w.word)).length;
  }, [possibleWords, player?.discoveredWords]);

  const letterSuggestions = useMemo<LetterSuggestion[]>(() => {
    if (!player) return [];
    
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const suggestions: LetterSuggestion[] = [];

    for (const letter of alphabet) {
      const hypotheticalCounts = { ...availableCounts };
      hypotheticalCounts[letter] = (hypotheticalCounts[letter] || 0) + 1;

      const newWords: string[] = [];
      for (const entry of dictionary) {
        if (player.discoveredWords.includes(entry.word)) continue;
        
        const isLevel1 = player.level === 1;
        const isShortEnough = entry.word.length <= 4;
        if (isLevel1 && !isShortEnough) continue;

        const canBuildNow = canBuildWithLetters(entry.word, availableCounts);
        const canBuildWithNew = canBuildWithLetters(entry.word, hypotheticalCounts);
        
        if (!canBuildNow && canBuildWithNew) {
          newWords.push(entry.word);
        }
      }

      if (newWords.length > 0) {
        suggestions.push({ letter, newWords });
      }
    }

    return suggestions.sort((a, b) => b.newWords.length - a.newWords.length);
  }, [player?.availableLetters, player?.level, player?.discoveredWords, availableCounts]);

  if (isLoading || !player) {
    return <div className="min-h-screen bg-[#FFF8E7] flex items-center justify-center font-display text-2xl font-bold">Loading your game...</div>;
  }

  const poolLetters = allLetters.filter(l => !builderLetterIds.includes(l.id));
  const builderLetters = builderLetterIds.map(id => allLetters.find(l => l.id === id)!).filter(Boolean);

  const handleLetterClick = (id: string) => {
    if (builderLetterIds.includes(id)) {
      setBuilderLetterIds(prev => prev.filter(x => x !== id));
    } else {
      setBuilderLetterIds(prev => [...prev, id]);
    }
  };

  const handleClear = () => {
    setBuilderLetterIds([]);
  };

  const fireConfetti = () => {
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#FFD93D', '#6BCF7F', '#FF6B9D', '#4ECDC4']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#FFD93D', '#6BCF7F', '#FF6B9D', '#4ECDC4']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  const handleCheck = () => {
    if (builderLetters.length < 2) {
      toast({ title: "Too short!", description: "Words must be at least 2 letters long.", variant: "destructive" });
      return;
    }

    const word = builderLetters.map(l => l.char).join('');

    if (player.discoveredWords.includes(word)) {
      toast({ title: "Already Found!", description: "You already know this word!" });
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
      handleClear();
      return;
    }

    discoverWord({ word }, {
      onSuccess: () => {
        toast({
          title: "Awesome!",
          description: `You discovered ${word} and earned coins!`,
          className: "bg-success text-success-foreground shadow-playful-sm border-2 border-foreground font-bold",
        });
        fireConfetti();
        handleClear();
      },
      onError: () => {
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 500);
      }
    });
  };

  const handleRevealWord = (word: string) => {
    if (player.discoveredWords.includes(word)) return;
    setRevealingWord(word);
    discoverWord({ word }, {
      onSuccess: () => {
        toast({
          title: "Word Revealed!",
          description: `You discovered ${word} and earned coins!`,
          className: "bg-success text-success-foreground shadow-playful-sm border-2 border-foreground font-bold",
        });
        fireConfetti();
        setRevealingWord(null);
      },
      onError: () => {
        toast({ title: "Oops!", description: "Something went wrong revealing that word.", variant: "destructive" });
        setRevealingWord(null);
      }
    });
  };

  const allCurrentWordsFound = undiscoveredCount === 0 && possibleWords.length > 0;
  const topSuggestion = letterSuggestions[0];

  return (
    <div className="min-h-screen bg-[#FFF8E7] flex flex-col pb-10">
      <header className="bg-white border-b-4 border-foreground p-4 sticky top-0 z-20 shadow-playful-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <button 
            onClick={() => setLocation('/')}
            className="p-2 rounded-full hover:bg-muted transition-colors border-2 border-transparent hover:border-foreground"
            data-testid="button-back"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>
          
          <div className="flex-1 flex justify-center">
            <div className="bg-primary px-6 py-2 rounded-2xl border-3 border-foreground shadow-playful-sm transform -rotate-1">
              <span className="font-display font-bold text-xl text-white text-outline">{player.name}</span>
              <span className="ml-2 bg-white text-foreground rounded-full px-2 py-0.5 text-sm font-bold border-2 border-foreground">
                Lvl {player.level}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-muted px-4 py-2 rounded-full border-3 border-foreground shadow-[2px_2px_0px_0px_#2D3436]">
            <Coins className="w-6 h-6 text-primary fill-primary" />
            <span className="font-display font-bold text-xl" data-testid="text-coins">{player.coins}</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full p-4 space-y-8 mt-4">
        
        <div className="grid md:grid-cols-2 gap-8">
          
          <div className="bg-white rounded-3xl p-6 border-4 border-foreground shadow-playful-lg relative">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-display font-bold text-2xl flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-accent" />
                My Letters
              </h2>
              <PlayfulButton size="sm" variant="accent" onClick={() => setIsShopOpen(true)} data-testid="button-open-shop">
                <Store className="w-4 h-4 mr-2" />
                SHOP
              </PlayfulButton>
            </div>
            
            <div className="flex flex-wrap gap-2 min-h-[120px] content-start bg-muted/50 p-4 rounded-2xl border-2 border-dashed border-foreground/30">
              <AnimatePresence>
                {poolLetters.map((letter) => (
                  <LetterTile 
                    key={letter.id} 
                    letter={letter} 
                    onClick={() => handleLetterClick(letter.id)} 
                  />
                ))}
              </AnimatePresence>
              {poolLetters.length === 0 && (
                <div className="w-full text-center text-muted-foreground font-bold py-4">
                  All letters are in the builder!
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#E8F3F1] rounded-3xl p-6 border-4 border-foreground shadow-playful-lg">
            <h2 className="font-display font-bold text-2xl mb-4 text-center">Build a Word!</h2>
            
            <motion.div 
              animate={isShaking ? { x: [-10, 10, -10, 10, 0] } : {}}
              transition={{ duration: 0.4 }}
              className="flex justify-center flex-wrap gap-2 min-h-[100px] items-center bg-white p-4 rounded-2xl border-3 border-foreground shadow-inner mb-6"
            >
              <AnimatePresence>
                {builderLetters.map((letter) => (
                  <LetterTile 
                    key={letter.id} 
                    letter={letter} 
                    size="lg"
                    onClick={() => handleLetterClick(letter.id)} 
                  />
                ))}
              </AnimatePresence>
              {builderLetters.length === 0 && (
                <div className="text-muted-foreground/50 font-display text-2xl font-bold tracking-widest uppercase">
                  TAP LETTERS
                </div>
              )}
            </motion.div>

            <div className="flex gap-4">
              <PlayfulButton 
                variant="outline" 
                className="flex-1 border-3 border-foreground"
                onClick={handleClear}
                disabled={builderLetters.length === 0 || isChecking}
                data-testid="button-clear"
              >
                <RefreshCcw className="w-5 h-5 mr-2" /> CLEAR
              </PlayfulButton>
              <PlayfulButton 
                variant="primary" 
                className="flex-[2] text-xl"
                onClick={handleCheck}
                disabled={builderLetters.length === 0 || isChecking}
                data-testid="button-check"
              >
                <Check className="w-6 h-6 mr-2" /> CHECK!
              </PlayfulButton>
            </div>
          </div>
        </div>

        {allCurrentWordsFound && topSuggestion && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl p-6 border-4 border-accent shadow-playful-lg"
          >
            <div className="flex items-start gap-4">
              <div className="bg-accent/15 p-3 rounded-2xl shrink-0">
                <Lightbulb className="w-8 h-8 text-accent" />
              </div>
              <div className="flex-1">
                <h3 className="font-display font-bold text-xl mb-1">Great job! You found all current words!</h3>
                <p className="text-muted-foreground mb-3">
                  Visit the shop to buy new letters and unlock more words. 
                  Try buying the letter <span className="font-bold text-accent text-lg">"{topSuggestion.letter}"</span> to 
                  unlock <span className="font-bold text-accent">{topSuggestion.newWords.length} new word{topSuggestion.newWords.length !== 1 ? 's' : ''}</span> like{' '}
                  <span className="font-bold">{topSuggestion.newWords.slice(0, 3).join(', ')}</span>
                  {topSuggestion.newWords.length > 3 ? ` and ${topSuggestion.newWords.length - 3} more` : ''}!
                </p>
                <PlayfulButton
                  variant="accent"
                  onClick={() => setIsShopOpen(true)}
                  data-testid="button-shop-suggestion"
                >
                  <Store className="w-4 h-4 mr-2" />
                  Open Shop
                </PlayfulButton>
              </div>
            </div>
          </motion.div>
        )}

        <div className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-bold text-3xl text-outline text-white drop-shadow-md">
              Word Collection
            </h2>
            <div className="bg-white px-4 py-1 rounded-full border-2 border-foreground font-bold shadow-playful-sm">
              Found: {player.discoveredWords.length} / {possibleWords.length}
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {possibleWords.map((entry) => {
              const isDiscovered = player.discoveredWords.includes(entry.word);
              return (
                <WordCard 
                  key={entry.word}
                  word={entry.word}
                  definition={entry.definition}
                  example={entry.example}
                  isDiscovered={isDiscovered}
                  onReveal={handleRevealWord}
                  isRevealing={revealingWord === entry.word}
                />
              );
            })}
          </div>
          
          {possibleWords.length === 0 && (
            <div className="text-center p-12 bg-white rounded-3xl border-4 border-foreground border-dashed">
              <h3 className="font-display text-2xl text-muted-foreground">Buy more letters to make words!</h3>
            </div>
          )}
        </div>
      </main>

      <ShopModal 
        isOpen={isShopOpen} 
        onClose={() => setIsShopOpen(false)} 
        playerName={player.name}
        coins={player.coins}
        suggestions={letterSuggestions}
      />
    </div>
  );
}
