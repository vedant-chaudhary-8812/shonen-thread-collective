import naruto1 from "@/assets/d-naruto-1.jpg";
import naruto2 from "@/assets/d-naruto-2.jpg";
import naruto3 from "@/assets/d-naruto-3.jpg";
import dragonball1 from "@/assets/d-dragonball-1.jpg";
import dragonball2 from "@/assets/d-dragonball-2.jpg";
import dragonball3 from "@/assets/d-dragonball-3.jpg";
import onepiece1 from "@/assets/d-onepiece-1.jpg";
import onepiece2 from "@/assets/d-onepiece-2.jpg";
import onepiece3 from "@/assets/d-onepiece-3.jpg";
import jjk1 from "@/assets/d-jjk-1.jpg";
import jjk2 from "@/assets/d-jjk-2.jpg";
import jjk3 from "@/assets/d-jjk-3.jpg";
import demonslayer1 from "@/assets/d-demonslayer-1.jpg";
import demonslayer2 from "@/assets/d-demonslayer-2.jpg";
import demonslayer3 from "@/assets/d-demonslayer-3.jpg";

// Designs 4–9 are looked up by file name so a missing image file skips that design
// instead of breaking the build. Drop the file into src/assets and it appears.
const DESIGN_FILES = import.meta.glob<string>("../assets/*-design-*.jpg", {
  eager: true,
  import: "default",
});
const asset = (file: string): string | undefined => DESIGN_FILES[`../assets/${file}`];

export interface CatalogDesign {
  name: string;
  image: string;
  /** Stable position, used in product IDs. */ index: number;
}
const DESIGNS: Record<string, { name: string; image: string | undefined }[]> = {
  naruto: [
    { name: "Orange Ninja", image: naruto1 },
    { name: "Rival Lightning", image: naruto2 },
    { name: "Ninja Awakening", image: naruto3 },
    { name: "Masked Lightning", image: asset("naruto-design-4.jpg") },
    { name: "Crimson Crows", image: asset("naruto-design-5.jpg") },
    { name: "Sand Guardian", image: asset("naruto-design-6.jpg") },
    { name: "Nine-Tailed Spirit", image: asset("naruto-design-7.jpg") },
    { name: "Red Cloud", image: asset("naruto-design-8.jpg") },
    { name: "Hidden Leaf", image: asset("naruto-design-9.jpg") },
  ],
  "dragon-ball": [
    { name: "Golden Warrior", image: dragonball1 },
    { name: "Cosmic Battle", image: dragonball2 },
    { name: "Saiyan Power", image: dragonball3 },
    { name: "Saiyan Prince", image: asset("dragonball-design-4.jpg") },
    { name: "Green Guardian", image: asset("dragonball-design-5.jpg") },
    { name: "Cosmic Destroyer", image: asset("dragonball-design-6.jpg") },
    { name: "Golden Villain", image: asset("dragonball-design-7.jpg") },
    { name: "Wish Dragon", image: asset("dragonball-design-8.jpg") },
    { name: "Fusion Clash", image: asset("dragonball-design-9.jpg") },
  ],
  "one-piece": [
    { name: "Straw Hat Captain", image: onepiece1 },
    { name: "Three Sword Warrior", image: onepiece2 },
    { name: "Pirate Adventure", image: onepiece3 },
    { name: "Flame Kick", image: asset("onepiece-design-4.jpg") },
    { name: "Storm Navigator", image: asset("onepiece-design-5.jpg") },
    { name: "Pirate Doctor", image: asset("onepiece-design-6.jpg") },
    { name: "Blooming Scholar", image: asset("onepiece-design-7.jpg") },
    { name: "Fire Captain", image: asset("onepiece-design-8.jpg") },
    { name: "Straw Hat Emblem", image: asset("onepiece-design-9.jpg") },
  ],
  "jujutsu-kaisen": [
    { name: "Infinity Sorcerer", image: jjk1 },
    { name: "Curse King", image: jjk2 },
    { name: "Student Fighter", image: jjk3 },
    { name: "Shadow Wolves", image: asset("jjk-design-4.jpg") },
    { name: "Hammer Curse", image: asset("jjk-design-5.jpg") },
    { name: "Ratio Sorcerer", image: asset("jjk-design-6.jpg") },
    { name: "Cursed Weapons", image: asset("jjk-design-7.jpg") },
    { name: "Awakened Sorcerer", image: asset("jjk-design-8.jpg") },
    { name: "Infinity Eye", image: asset("jjk-design-9.jpg") },
  ],
  "demon-slayer": [
    { name: "Water Blade", image: demonslayer1 },
    { name: "Demon Awakening", image: demonslayer2 },
    { name: "Slayer Battle", image: demonslayer3 },
    { name: "Beast Blades", image: asset("demonslayer-design-4.jpg") },
    { name: "Thunder Strike", image: asset("demonslayer-design-5.jpg") },
    { name: "Flame Guardian", image: asset("demonslayer-design-6.jpg") },
    { name: "Butterfly Blade", image: asset("demonslayer-design-7.jpg") },
    { name: "Water Guardian", image: asset("demonslayer-design-8.jpg") },
    { name: "Blossom Demon", image: asset("demonslayer-design-9.jpg") },
  ],
};

/** Extra designs per collection (index 1–9), leaving out any whose image file is missing. */
export const EXTRA_DESIGNS: Record<string, CatalogDesign[]> = Object.fromEntries(
  Object.entries(DESIGNS).map(([slug, list]) => [
    slug,
    list.flatMap((d, i) => (d.image ? [{ name: d.name, image: d.image, index: i + 1 }] : [])),
  ]),
);
