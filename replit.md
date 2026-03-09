# Word Builder - Educational Word Game for Kids

## Overview
An interactive word-building game designed for children to learn spelling, vocabulary, and pronunciation. Players discover words by arranging letters, earning coins, and leveling up.

## Architecture
- **Frontend**: React + TypeScript + Tailwind CSS + Framer Motion
- **Backend**: Express.js (Node.js)
- **Database**: PostgreSQL via Drizzle ORM
- **Routing**: wouter (frontend), Express (backend)
- **State Management**: TanStack React Query v5

## Key Files
- `shared/schema.ts` - Database schema, Zod validation schemas, and the word dictionary (~700+ words with definitions and examples)
- `server/routes.ts` - API routes for player CRUD, letter purchasing, word discovery
- `server/storage.ts` - Storage interface and implementation
- `client/src/pages/Game.tsx` - Main game page with letter pool, builder, and word collection
- `client/src/pages/Home.tsx` - Landing page with name entry
- `client/src/components/WordCard.tsx` - Word display cards with expand/collapse, TTS playback with live sentence display, emoji illustrations
- `client/src/components/ShopModal.tsx` - Letter shop for purchasing vowels/consonants with smart letter recommendations
- `client/src/lib/word-emojis.ts` - Emoji map for 300+ words used as visual illustrations on word cards
- `client/src/components/LetterTile.tsx` - Interactive letter tile component
- `client/src/components/PlayfulButton.tsx` - Styled button component

## Game Mechanics
- Players start with letters from their name
- Build words by tapping letters into a builder area
- Words validated against a comprehensive dictionary
- Earn 20 coins per word, 50 bonus for 5+ letter words
- Level up every 4 words discovered (100 coin bonus)
- Buy vowels (10 coins) or consonants (20 coins) from the shop
- Word cards show definitions, example sentences with text-to-speech, and emoji illustrations
- TTS displays the sentence being read aloud as visible text on the card
- Locked cards can be tapped to reveal directly
- Smart letter suggestions: when all buildable words are found, suggests which letters to buy to unlock new words
- Shop shows per-letter badges indicating how many new words each letter would unlock

## Running
- `npm run dev` starts both Express backend and Vite frontend on port 5000
