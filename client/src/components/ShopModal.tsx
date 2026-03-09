import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PlayfulButton } from './PlayfulButton';
import { useBuyLetter } from '@/hooks/use-player';
import { Coins, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  coins: number;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const VOWELS = ['A', 'E', 'I', 'O', 'U'];

export function ShopModal({ isOpen, onClose, playerName, coins }: ShopModalProps) {
  const { mutate: buyLetter, isPending } = useBuyLetter(playerName);
  const { toast } = useToast();

  const handleBuy = (char: string) => {
    const isVowel = VOWELS.includes(char);
    const cost = isVowel ? 10 : 20;

    if (coins < cost) {
      toast({
        title: "Not enough coins! 😢",
        description: `You need ${cost} coins to buy '${char}'. Keep discovering words!`,
        variant: "destructive",
      });
      return;
    }

    buyLetter({ letter: char, cost }, {
      onSuccess: () => {
        toast({
          title: "Letter Purchased! 🎉",
          description: `You got a new '${char}'!`,
          className: "bg-success text-success-foreground shadow-playful-sm border-2 border-foreground",
        });
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl bg-[#FFF8E7] border-4 border-foreground shadow-playful-lg rounded-3xl p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-0 flex flex-row items-center justify-between">
          <DialogTitle className="font-display text-3xl text-foreground text-outline text-white">
            Letter Shop
          </DialogTitle>
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-playful-sm border-2 border-foreground">
            <Coins className="w-6 h-6 text-primary fill-primary" />
            <span className="font-display font-bold text-xl">{coins}</span>
          </div>
        </DialogHeader>

        <div className="p-6">
          <div className="flex justify-center gap-6 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-accent border-2 border-foreground"></div>
              <span className="font-bold">Vowels (10 Coins)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-secondary border-2 border-foreground"></div>
              <span className="font-bold">Consonants (20 Coins)</span>
            </div>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-7 gap-3">
            {ALPHABET.map((char) => {
              const isVowel = VOWELS.includes(char);
              const cost = isVowel ? 10 : 20;
              const canAfford = coins >= cost;

              return (
                <button
                  key={char}
                  onClick={() => handleBuy(char)}
                  disabled={!canAfford || isPending}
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
                </button>
              );
            })}
          </div>
        </div>
        
        <div className="bg-muted p-4 border-t-4 border-foreground flex justify-end">
          <PlayfulButton variant="outline" onClick={onClose}>
            Close Shop
          </PlayfulButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}
