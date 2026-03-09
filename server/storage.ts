import { db } from "./db";
import { players, type InsertPlayer, type Player } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getPlayerByName(name: string): Promise<Player | undefined>;
  createPlayer(player: InsertPlayer, availableLetters: string[]): Promise<Player>;
  updatePlayer(id: number, updates: Partial<Player>): Promise<Player>;
}

export class DatabaseStorage implements IStorage {
  async getPlayerByName(name: string): Promise<Player | undefined> {
    const [player] = await db.select().from(players).where(eq(players.name, name));
    return player;
  }

  async createPlayer(insertPlayer: InsertPlayer, availableLetters: string[]): Promise<Player> {
    const [player] = await db
      .insert(players)
      .values({
        ...insertPlayer,
        availableLetters,
      })
      .returning();
    return player;
  }

  async updatePlayer(id: number, updates: Partial<Player>): Promise<Player> {
    const [updated] = await db
      .update(players)
      .set(updates)
      .where(eq(players.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
