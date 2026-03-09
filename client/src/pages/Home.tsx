import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { PlayfulButton } from '@/components/PlayfulButton';
import { useCreateOrGetPlayer } from '@/hooks/use-player';
import { Sparkles, Trophy, Star } from 'lucide-react';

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
    // Only allow letters
    const val = e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase();
    if (val.length <= 12) setName(val);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden" style={{
      backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='kids-bg' x='0' y='0' width='100' height='100' patternUnits='userSpaceOnUse'%3E%3Ccircle cx='20' cy='20' r='15' fill='%23FFD93D' opacity='0.15'/%3E%3Ccircle cx='70' cy='30' r='12' fill='%236BCF7F' opacity='0.1'/%3E%3Ccircle cx='50' cy='70' r='18' fill='%23FF6B9D' opacity='0.1'/%3E%3Ccircle cx='85' cy='80' r='10' fill='%234ECDC4' opacity='0.15'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100' height='100' fill='%23FFF8E7'/%3E%3Crect width='100' height='100' fill='url(%23kids-bg)'/%3E%3C/svg%3E")`,
      backgroundSize: '100px 100px',
      backgroundColor: '#FFF8E7',
      backgroundAttachment: 'fixed'
    }}>
      {/* Animated decorative background elements */}
      <motion.div 
        animate={{ rotate: 360, y: [0, -10, 0] }} 
        transition={{ rotate: { duration: 50, repeat: Infinity, ease: "linear" }, y: { duration: 3, repeat: Infinity, ease: "easeInOut" } }}
        className="absolute -top-20 -left-20 text-primary opacity-20"
      >
        <Star className="w-64 h-64 fill-current" />
      </motion.div>
      <motion.div 
        animate={{ rotate: -360, y: [0, 10, 0] }} 
        transition={{ rotate: { duration: 40, repeat: Infinity, ease: "linear" }, y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 } }}
        className="absolute -bottom-32 -right-32 text-accent opacity-20"
      >
        <Sparkles className="w-96 h-96 fill-current" />
      </motion.div>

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
          <p className="mt-6 text-xl font-bold text-foreground/80">
            Spell words, earn coins, have fun!
          </p>
        </motion.div>

        <motion.form
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          onSubmit={handleSubmit}
          className="bg-white p-8 rounded-3xl shadow-playful-lg border-4 border-foreground"
        >
          <div className="mb-6">
            <label htmlFor="playerName" className="block font-display font-bold text-xl mb-2">
              Start with your name
            </label>
            <input
              id="playerName"
              type="text"
              value={name}
              onChange={handleNameChange}
              placeholder="ENTER NAME"
              className="w-full text-center text-3xl font-display font-bold px-4 py-4 rounded-xl border-3 border-foreground shadow-playful-sm focus:outline-none focus:ring-4 focus:ring-primary/30 uppercase placeholder:text-muted-foreground/50 transition-all"
              autoComplete="off"
            />
            {error && (
              <p className="text-destructive font-bold mt-2 text-center">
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
          >
            {isPending ? "LOADING..." : "START GAME!"}
          </PlayfulButton>
        </motion.form>
      </div>
    </div>
  );
}
