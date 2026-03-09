import { pgTable, serial, text, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  availableLetters: text("available_letters").array().notNull().default([]),
  coins: integer("coins").notNull().default(200),
  level: integer("level").notNull().default(1),
  discoveredWords: text("discovered_words").array().notNull().default([]),
});

export const insertPlayerSchema = createInsertSchema(players).pick({
  name: true,
});

export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type Player = typeof players.$inferSelect;

export const buyLetterSchema = z.object({
  letter: z.string().length(1),
  cost: z.number().int().positive(),
});

export const discoverWordSchema = z.object({
  word: z.string().min(2),
});

export type BuyLetterRequest = z.infer<typeof buyLetterSchema>;
export type DiscoverWordRequest = z.infer<typeof discoverWordSchema>;

export const dictionary = [
  { word: "ACE", definition: "A playing card with a single spot on it.", example: "She played the ace of spades to win the trick." },
  { word: "AGE", definition: "The length of time that a person has lived.", example: "He is ten years of age." },
  { word: "CAT", definition: "A small domesticated carnivorous mammal with soft fur.", example: "The cat chased the mouse." },
  { word: "DOG", definition: "A domesticated carnivorous mammal that typically has a long snout.", example: "The dog barked at the mailman." },
  { word: "PEARL", definition: "A hard, lustrous spherical mass formed within the shell of a pearl oyster.", example: "She wore a beautiful pearl necklace." },
  { word: "GRACE", definition: "Simple elegance or refinement of movement.", example: "She danced with effortless grace." },
  { word: "AIRPORT", definition: "A complex of runways and buildings for the takeoff and landing of aircraft.", example: "We arrived at the airport two hours early." },
  { word: "ART", definition: "The expression or application of human creative skill and imagination.", example: "She enjoys looking at art in the museum." },
  { word: "BAT", definition: "An implement with a handle and a solid surface used for hitting the ball in games.", example: "He hit the baseball with his bat." },
  { word: "BED", definition: "A piece of furniture for sleep or rest.", example: "She went to bed early." },
  { word: "BEE", definition: "A flying insect known for its role in pollination.", example: "The bee buzzed around the flower." },
  { word: "CAR", definition: "A four-wheeled road vehicle that is powered by an engine.", example: "They drove their car to the store." },
  { word: "COW", definition: "A domestic animal kept for milk or meat.", example: "The cow grazed in the field." },
  { word: "CUP", definition: "A small bowl-shaped container for drinking from.", example: "She drank tea from a cup." },
  { word: "DAY", definition: "A period of twenty-four hours.", example: "It was a sunny day." },
  { word: "EAR", definition: "The organ of hearing and balance in humans and other vertebrates.", example: "He whispered in her ear." },
  { word: "EGG", definition: "An oval or round object laid by a female bird.", example: "She ate a boiled egg for breakfast." },
  { word: "EYE", definition: "Each of a pair of globular organs in the head through which people see.", example: "He has blue eyes." },
  { word: "FAN", definition: "An apparatus with rotating blades that creates a current of air for cooling.", example: "She turned on the fan because it was hot." },
  { word: "FAT", definition: "Having a large amount of excess flesh.", example: "The cat was big and fat." },
  { word: "FLY", definition: "Move through the air using wings.", example: "The bird can fly high in the sky." },
  { word: "FUN", definition: "Enjoyment, amusement, or lighthearted pleasure.", example: "We had fun at the park." },
  { word: "GAS", definition: "An airlike fluid substance which expands freely to fill any space available.", example: "The balloon is filled with helium gas." },
  { word: "HAT", definition: "A shaped covering for the head worn for warmth.", example: "He wore a tall hat." },
  { word: "HEN", definition: "A female bird, especially of a domestic fowl.", example: "The hen laid an egg." },
  { word: "ICE", definition: "Frozen water, a brittle, transparent crystalline solid.", example: "She put ice in her drink." },
  { word: "INK", definition: "A colored fluid used for writing, drawing, printing, or duplicating.", example: "The pen ran out of ink." },
  { word: "JAM", definition: "A sweet spread or preserve made from fruit and sugar boiled to a thick consistency.", example: "She spread strawberry jam on her toast." },
  { word: "JAR", definition: "A wide-mouthed, cylindrical container made of glass or pottery.", example: "The cookies are in a glass jar." },
  { word: "JOB", definition: "A paid position of regular employment.", example: "He got a new job at the bank." },
  { word: "KEY", definition: "A small piece of shaped metal with incisions cut to fit the wards of a particular lock.", example: "She used the key to open the door." },
  { word: "LEG", definition: "Each of the limbs on which a person or animal walks and stands.", example: "He injured his leg while running." },
  { word: "LIP", definition: "Either of the two fleshy parts which form the upper and lower edges of the opening of the mouth.", example: "She bit her lip in thought." },
  { word: "LOG", definition: "A part of the trunk or a large branch of a tree that has fallen or been cut off.", example: "He put a log on the fire." },
  { word: "MAN", definition: "An adult human male.", example: "The man walked down the street." },
  { word: "MAP", definition: "A diagrammatic representation of an area of land or sea showing physical features.", example: "We looked at the map to find our way." },
  { word: "NET", definition: "A device made of fibers woven in a grid-like structure.", example: "They caught the fish in a net." },
  { word: "NUT", definition: "A fruit consisting of a hard or tough shell around an edible kernel.", example: "The squirrel buried a nut." },
  { word: "OAK", definition: "A large tree that produces acorns.", example: "There is an old oak tree in the yard." },
  { word: "OWL", definition: "A nocturnal bird of prey with large forward-facing eyes.", example: "The owl hooted in the night." },
  { word: "PAN", definition: "A metal container used for cooking food in.", example: "She cooked the eggs in a frying pan." },
  { word: "PEG", definition: "A short cylindrical piece of wood, metal, or plastic.", example: "He hung his coat on a peg." },
  { word: "PEN", definition: "An instrument for writing or drawing with ink.", example: "She wrote a letter with a pen." },
  { word: "PIG", definition: "An omnivorous domesticated hoofed mammal with sparse bristly hair.", example: "The pig rolled in the mud." },
  { word: "PIN", definition: "A thin piece of metal with a sharp point, used for fastening pieces of cloth or paper together.", example: "She used a pin to hold the fabric." },
  { word: "POT", definition: "A container, typically rounded or cylindrical, used for storage or cooking.", example: "He boiled water in a pot." },
  { word: "RAT", definition: "A rodent that resembles a large mouse.", example: "The cat caught a rat." },
  { word: "RAY", definition: "A line or narrow beam of light or other radiation.", example: "A ray of sunlight shone through the window." },
  { word: "RED", definition: "Of a color at the end of the spectrum next to orange and opposite violet.", example: "She wore a red dress." },
  { word: "RUG", definition: "A floor covering of thick woven material or animal skin.", example: "The dog slept on the rug." },
  { word: "RUN", definition: "Move at a speed faster than a walk.", example: "He likes to run in the morning." },
  { word: "SAD", definition: "Feeling or showing sorrow; unhappy.", example: "She was sad when her dog died." },
  { word: "SEA", definition: "The expanse of salt water that covers most of the earth's surface.", example: "They sailed across the sea." },
  { word: "SUN", definition: "The star around which the earth orbits.", example: "The sun is shining brightly." },
  { word: "TAX", definition: "A compulsory contribution to state revenue.", example: "They had to pay tax on the car." },
  { word: "TEA", definition: "A hot drink made by infusing the dried, crushed leaves of the tea plant in boiling water.", example: "She drank a cup of tea." },
  { word: "TIE", definition: "Attach or fasten with string or similar cord.", example: "He forgot to tie his shoes." },
  { word: "TIN", definition: "A silvery-white metal.", example: "The beans came in a tin can." },
  { word: "TOE", definition: "Any of the five digits at the end of the human foot.", example: "He stubbed his toe on the table." },
  { word: "TOP", definition: "The highest or uppermost point, part, or surface of something.", example: "She climbed to the top of the hill." },
  { word: "TOY", definition: "An object for a child to play with.", example: "He played with his new toy." },
  { word: "TUB", definition: "A wide, open, deep, typically round container used for washing.", example: "She filled the tub with water." },
  { word: "VAN", definition: "A medium-sized motor vehicle for transporting goods.", example: "They loaded the boxes into the van." },
  { word: "VAT", definition: "A large tank or tub used to hold liquid.", example: "The wine was fermented in a vat." },
  { word: "WAR", definition: "A state of armed conflict between different nations or states.", example: "The two countries went to war." },
  { word: "WAX", definition: "A sticky yellowish moldable substance secreted by honeybees.", example: "The candle is made of wax." },
  { word: "WEB", definition: "A network of fine threads constructed by a spider.", example: "The spider spun a web." },
  { word: "ZOO", definition: "An establishment which maintains a collection of wild animals.", example: "We saw the lions at the zoo." },
];
