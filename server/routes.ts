import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { dictionary } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post(api.players.createOrGet.path, async (req, res) => {
    try {
      const input = api.players.createOrGet.input.parse(req.body);
      const name = input.name.toLowerCase();
      
      let player = await storage.getPlayerByName(name);
      if (!player) {
        // Start with the uppercase letters of the name
        const letters = name.toUpperCase().replace(/[^A-Z]/g, '').split('');
        player = await storage.createPlayer({ name }, letters);
        return res.status(201).json(player);
      }
      
      res.status(200).json(player);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.players.get.path, async (req, res) => {
    const name = req.params.name.toLowerCase();
    const player = await storage.getPlayerByName(name);
    if (!player) {
      return res.status(404).json({ message: "Player not found" });
    }
    res.status(200).json(player);
  });

  app.post(api.players.buyLetter.path, async (req, res) => {
    try {
      const name = req.params.name.toLowerCase();
      const input = api.players.buyLetter.input.parse(req.body);
      
      const player = await storage.getPlayerByName(name);
      if (!player) {
        return res.status(404).json({ message: "Player not found" });
      }
      
      if (player.coins < input.cost) {
        return res.status(400).json({ message: "Not enough coins" });
      }

      const updatedPlayer = await storage.updatePlayer(player.id, {
        coins: player.coins - input.cost,
        availableLetters: [...player.availableLetters, input.letter.toUpperCase()],
      });
      
      res.status(200).json(updatedPlayer);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.post(api.players.discoverWord.path, async (req, res) => {
    try {
      const name = req.params.name.toLowerCase();
      const input = api.players.discoverWord.input.parse(req.body);
      const word = input.word.toUpperCase();
      
      const player = await storage.getPlayerByName(name);
      if (!player) {
        return res.status(404).json({ message: "Player not found" });
      }

      // Validate against dictionary
      const isValidWord = dictionary.some(d => d.word === word);
      if (!isValidWord) {
        return res.status(400).json({ message: "Word not found in dictionary" });
      }

      if (player.discoveredWords.includes(word)) {
        return res.status(400).json({ message: "Word already discovered" });
      }

      // Check if word can be built from available letters
      const wordLetters = word.split('');
      const availableLetters = [...player.availableLetters];
      let canBuild = true;
      for (const char of wordLetters) {
        const index = availableLetters.indexOf(char);
        if (index === -1) {
          canBuild = false;
          break;
        }
        availableLetters.splice(index, 1);
      }

      if (!canBuild) {
        return res.status(400).json({ message: "Not enough letters to build this word" });
      }

      // Calculate rewards
      let earnedCoins = 20;
      if (word.length >= 5) {
        earnedCoins += 50;
      }
      
      const newDiscoveredWords = [...player.discoveredWords, word];
      let newCoins = player.coins + earnedCoins;
      let newLevel = player.level;
      
      // Level up every 4 words
      if (newDiscoveredWords.length % 4 === 0) {
        newLevel += 1;
        newCoins += 100;
      }

      const updatedPlayer = await storage.updatePlayer(player.id, {
        coins: newCoins,
        level: newLevel,
        discoveredWords: newDiscoveredWords,
      });

      res.status(200).json(updatedPlayer);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  return httpServer;
}
