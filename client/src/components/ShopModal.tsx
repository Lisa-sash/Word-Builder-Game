import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PlayfulButton } from './PlayfulButton';
import { useBuyLetter } from '@/hooks/use-player';
import { Coins, Lightbulb } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export interface LetterSuggestion {
  letter: string;
  newWords: string[];
}

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  coins: number;
  suggestions?: LetterSuggestion[];
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const VOWELS = ['A', 'E', 'I', 'O', 'U'];

export function ShopModal({ isOpen, onClose, playerName, coins, suggestions = [] }: ShopModalProps) {
  const { mutate: buyLetter, isPending } = useBuyLetter(playerName);
  const { toast } = useToast();

  const handleBuy = (char: string) => {
    const isVowel = VOWELS.includes(char);
    const cost = isVowel ? 10 : 20;

    if (coins < cost) {
      toast({
        title: "Not enough coins!",
        description: `You need ${cost} coins to buy '${char}'. Keep discovering words!`,
        variant: "destructive",
      });
      return;
    }

    buyLetter({ letter: char, cost }, {
      onSuccess: () => {
        toast({
          title: "Letter Purchased!",
          description: `You got a new '${char}'!`,
          className: "bg-success text-success-foreground shadow-playful-sm border-2 border-foreground",
        });
      }
    });
  };

  const topSuggestions = suggestions.slice(0, 5);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl bg-[#FFF8E7] border-4 border-foreground shadow-playful-lg rounded-3xl p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
        <DialogHeader className="p-6 pb-0 flex flex-row items-center justify-between">
          <DialogTitle className="font-display text-3xl text-foreground text-outline text-white">
            Letter Shop
          </DialogTitle>
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-playful-sm border-2 border-foreground">
            <Coins className="w-6 h-6 text-primary fill-primary" />
            <span className="font-display font-bold text-xl">{coins}</span>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-6">
          {topSuggestions.length > 0 && (
            <div className="bg-white rounded-2xl p-4 border-3 border-accent/40 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-5 h-5 text-accent" />
                <h3 className="font-display font-bold text-lg">Suggested Letters</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-3">Buy these letters to unlock new words!</p>
              <div className="space-y-2">
                {topSuggestions.map(({ letter, newWords }) => {
                  const isVowel = VOWELS.includes(letter);
                  const cost = isVowel ? 10 : 20;
                  const canAfford = coins >= cost;
                  return (
                    <div
                      key={letter}
                      className="flex items-center gap-3 bg-muted/50 rounded-xl p-3"
                    >
                      <button
                        onClick={() => handleBuy(letter)}
                        disabled={!canAfford || isPending}
                        data-testid={`button-buy-suggested-${letter}`}
                        className={`
                          flex items-center justify-center w-12 h-12 rounded-xl border-3 border-foreground shadow-playful-sm font-display font-bold text-xl text-white shrink-0
                          transition-all duration-200 active:translate-y-1 active:shadow-none
                          ${isVowel ? 'bg-accent' : 'bg-secondary'}
                          ${!canAfford ? 'opacity-50 grayscale cursor-not-allowed' : 'hover:-translate-y-0.5 hover:shadow-playful cursor-pointer'}
                        `}
                      >
                        {letter}
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1 mb-0.5">
                          <Coins className="w-3 h-3 text-primary" />
                          <span className="text-xs font-bold">{cost} coins</span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          Unlocks: <span className="font-bold text-foreground">{newWords.slice(0, 4).join(", ")}</span>
                          {newWords.length > 4 && <span> +{newWords.length - 4} more</span>}
                        </p>
                      </div>
                      <span className="bg-accent/15 text-accent font-bold text-xs px-2 py-1 rounded-full shrink-0">
                        +{newWords.length} words
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <div className="flex justify-center gap-6 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-accent border-2 border-foreground"></div>
                <span className="font-bold text-sm">Vowels (10 Coins)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-secondary border-2 border-foreground"></div>
                <span className="font-bold text-sm">Consonants (20 Coins)</span>
              </div>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-7 gap-3">
              {ALPHABET.map((char) => {
                const isVowel = VOWELS.includes(char);
                const cost = isVowel ? 10 : 20;
                const canAfford = coins >= cost;
                const suggestion = suggestions.find(s => s.letter === char);

                return (
                  <button
                    key={char}
                    onClick={() => handleBuy(char)}
                    disabled={!canAfford || isPending}
                    data-testid={`button-buy-${char}`}
                    className={`
                      relative flex flex-col items-center justify-center p-2 rounded-xl border-3 border-foreground shadow-playful-sm
                      transition-all duration-200 active:translate-y-1 active:translate-x-1 active:shadow-none
                      ${isVowel ? 'bg-accent text-white' : 'bg-secondary text-white'}
                      ${!canAfford ? 'opacity-50 grayscale cursor-not-allowed' : 'hover:-translate-y-1 hover:-translate-x-1 hover:shadow-playful'}
                    `}
                  >
                    <span className="font-display font-bold text-2xl">{char}</span>
                    <div className="flex items-center text-xs mt-1 bg-white/20 rounded px-1">
                      <Coins className="w-3 h-3 mr-1" />
                      <span className="font-bold">{cost}</span>
                    </div>
                    {suggestion && suggestion.newWords.length > 0 && (
                      <div className="absolute -top-2 -right-2 bg-accent text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center border border-white shadow">
                        +{suggestion.newWords.length}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        
        <div className="bg-muted p-4 border-t-4 border-foreground flex justify-end">
          <PlayfulButton variant="outline" onClick={onClose} data-testid="button-close-shop">
            Close Shop
          </PlayfulButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}
