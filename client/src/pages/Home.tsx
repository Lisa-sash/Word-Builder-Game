import { useState } from 'react';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { PlayfulButton } from '@/components/PlayfulButton';
import { useCreateOrGetPlayer } from '@/hooks/use-player';
import { Trophy } from 'lucide-react';
import kidsBackgroundPath from '@assets/kids-background.png';

export default function Home() {
  const [name, setName] = useState('');
  const [_, setLocation] = useLocation();
  const { mutate: createPlayer, isPending, error } = useCreateOrGetPlayer();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    createPlayer({ name: name.trim().toUpperCase() }, {
      onSuccess: (data) => {
        setLocation(`/game/${encodeURIComponent(data.name)}`);
      }
    });
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase();
    if (val.length <= 12) setName(val);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${kidsBackgroundPath})` }}
      />
      <div className="absolute inset-0 bg-[#FFF8E7]/70 backdrop-blur-sm" />

      <div className="max-w-md w-full z-10">
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.6 }}
          className="text-center mb-10"
        >
          <div className="inline-block relative">
            <Trophy className="absolute -top-8 -right-8 w-12 h-12 text-primary fill-primary animate-bounce" />
            <h1 className="text-6xl md:text-7xl font-display font-bold text-white text-outline shadow-playful-lg bg-accent px-8 py-4 rounded-3xl inline-block rotate-2">
              Word
              <br />
              Builder
            </h1>
          </div>
          <p className="mt-6 text-xl font-bold text-foreground/80 drop-shadow-sm">
            Spell words, earn coins, have fun!
          </p>
        </motion.div>

        <motion.form
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          onSubmit={handleSubmit}
          className="bg-white/95 backdrop-blur-md p-8 rounded-3xl shadow-playful-lg border-4 border-foreground"
          data-testid="form-start-game"
        >
          <div className="mb-6">
            <label htmlFor="playerName" className="block font-display font-bold text-xl mb-2">
              Start with your name
            </label>
            <input
              id="playerName"
              data-testid="input-player-name"
              type="text"
              value={name}
              onChange={handleNameChange}
              placeholder="ENTER NAME"
              className="w-full text-center text-3xl font-display font-bold px-4 py-4 rounded-xl border-3 border-foreground shadow-playful-sm focus:outline-none focus:ring-4 focus:ring-primary/30 uppercase placeholder:text-muted-foreground/50 transition-all"
              autoComplete="off"
            />
            {error && (
              <p className="text-destructive font-bold mt-2 text-center" data-testid="text-error">
                {error.message || "Oops! Something went wrong."}
              </p>
            )}
          </div>

          <PlayfulButton 
            type="submit" 
            variant="primary" 
            size="lg" 
            className="w-full text-2xl"
            disabled={!name.trim() || isPending}
            data-testid="button-start-game"
          >
            {isPending ? "LOADING..." : "START GAME!"}
          </PlayfulButton>
        </motion.form>
      </div>
    </div>
  );
}
