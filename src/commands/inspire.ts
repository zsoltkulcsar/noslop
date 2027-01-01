export type InspireCategory = "motion" | "landing" | "sections" | "commerce" | "typography" | "mood";

export interface InspirationResource {
  name: string;
  url: string;
  category: InspireCategory;
  bestFor: string;
  whatToStudy: string;
}

export const CURATED_INSPIRATION: InspirationResource[] = [
  {
    name: "Godly",
    url: "https://godly.website/",
    category: "motion",
    bestFor: "High-craft web animation, editorial launches, luxury hospitality, creative studios",
    whatToStudy: "Scroll choreography, bold hero framing, and smooth section transitions",
  },
  {
    name: "Awwwards",
    url: "https://www.awwwards.com/",
    category: "motion",
    bestFor: "Award-level art direction and interactive storytelling",
    whatToStudy: "Signature interactive centerpieces, typography scale, and atmospheric photography",
  },
  {
    name: "Hover States",
    url: "https://www.hoverstat.es/",
    category: "motion",
    bestFor: "Tactile micro-interactions and non-template web UI",
    whatToStudy: "Unusual hover mechanics, cursor feedback, and editorial grids",
  },
  {
    name: "Codrops",
    url: "https://tympanus.net/codrops/",
    category: "motion",
    bestFor: "Lightweight scroll reveals, image waves, and creative front-end craft",
    whatToStudy: "Practical CSS/JS motion recipes you can adapt without heavy frameworks",
  },
  {
    name: "CSS Design Awards",
    url: "https://www.cssdesignawards.com/",
    category: "motion",
    bestFor: "Balanced UI, UX, and innovation across commercial sites",
    whatToStudy: "How real businesses blend conversion clarity with high-craft polish",
  },
  {
    name: "Minimal Gallery",
    url: "https://minimal.gallery/",
    category: "landing",
    bestFor: "Calm, spacious, high-restraint brand and clinic/studio websites",
    whatToStudy: "Relief zones (whitespace), calm tonal surface shifts, and uncluttered navigation",
  },
  {
    name: "Site of Sites",
    url: "https://www.siteofsites.co/",
    category: "landing",
    bestFor: "Curated contemporary websites across hospitality, wellness, and SaaS",
    whatToStudy: "Distinct brand worlds that avoid default AI templates",
  },
  {
    name: "Land-book",
    url: "https://land-book.com/",
    category: "landing",
    bestFor: "Real-world conversion-focused landing pages across industries",
    whatToStudy: "Above-the-fold clarity, pricing/offer presentation, and practical trust sections",
  },
  {
    name: "Maxi Best Of",
    url: "https://maxibestof.one/",
    category: "landing",
    bestFor: "Editorial typography, strong photography pairings, and independent brands",
    whatToStudy: "How serif + sans pairings and strong image crops create instant character",
  },
  {
    name: "One Page Love",
    url: "https://onepagelove.com/",
    category: "landing",
    bestFor: "Single-page local businesses, hotels, restaurants, and studios",
    whatToStudy: "Complete 5-to-7 band narrative flow from desire to booking",
  },
  {
    name: "Curated Design",
    url: "https://www.curated.design/",
    category: "landing",
    bestFor: "Modern software, consumer brands, and polished business homepages",
    whatToStudy: "Section pacing, card vs. open-canvas balance, and crisp CTA contrast",
  },
  {
    name: "Unsection",
    url: "https://www.unsection.com/",
    category: "sections",
    bestFor: "Individual section layouts (heroes, features, FAQs, footers, booking bars)",
    whatToStudy: "Breaking monotony by mixing section architectures instead of repeating one grid",
  },
  {
    name: "Landing Folio",
    url: "https://www.landingfolio.com/",
    category: "sections",
    bestFor: "Component-level section inspiration filtered by section job",
    whatToStudy: "Practical headers, pricing tables, comparison strips, and booking flows",
  },
  {
    name: "Lapa Ninja",
    url: "https://www.lapa.ninja/",
    category: "sections",
    bestFor: "Full-page vertical scroll scans of real commercial landing pages",
    whatToStudy: "Full-page visual rhythm and contrast between consecutive sections",
  },
  {
    name: "Commerce Cream",
    url: "https://commercecream.com/",
    category: "commerce",
    bestFor: "Boutique e-commerce, food & drink, physical craft, and lifestyle hospitality",
    whatToStudy: "Tactile product/room photography, warm palettes, and frictionless booking/cart UI",
  },
  {
    name: "Ecomm Design",
    url: "https://ecomm.design/",
    category: "commerce",
    bestFor: "High-converting physical goods and direct-to-consumer brands",
    whatToStudy: "Offer framing, gallery hierarchy, and trust details without fake hype",
  },
  {
    name: "Fonts In Use",
    url: "https://fontsinuse.com/",
    category: "typography",
    bestFor: "Real-world typeface pairings across hospitality, editorial, and signage",
    whatToStudy: "Type psychology, optical kerning, and display-to-body contrast ratios",
  },
  {
    name: "Fontshare",
    url: "https://www.fontshare.com/",
    category: "typography",
    bestFor: "Free commercial-safe foundry typefaces beyond overused defaults",
    whatToStudy: "Expressive display & humanist sans families (Satoshi, Cabinet Grotesk, Boska, Sentient)",
  },
  {
    name: "Fontbrief",
    url: "https://www.fontbrief.com/fontbrief",
    category: "typography",
    bestFor: "Choosing fonts by emotional attributes (warm vs. clinical, friendly vs. bold)",
    whatToStudy: "Aligning font shape psychology directly to the customer's emotional world",
  },
  {
    name: "Palitra",
    url: "https://palitra.app/",
    category: "typography",
    bestFor: "Searching real-world color palettes by visual mood and contrast",
    whatToStudy: "Harmonic surface + ink + single accent relationships grounded in photography",
  },
  {
    name: "Cosmos",
    url: "https://cosmos.so/",
    category: "mood",
    bestFor: "Curated visual mood-boarding, lighting references, and spatial atmosphere",
    whatToStudy: "Defining 1 cohesive 'Favorite Frame' lighting & texture world before coding",
  },
  {
    name: "Savee",
    url: "https://savee.it/",
    category: "mood",
    bestFor: "Editorial art direction, architectural photography, and tactile palettes",
    whatToStudy: "Warm human scenes, organic framing, and color-derived surfaces",
  },
];

export interface InspireCommandOptions {
  category?: string;
  json?: boolean;
}

const VALID_CATEGORIES = new Set<InspireCategory>([
  "motion",
  "landing",
  "sections",
  "commerce",
  "typography",
  "mood",
]);

export function listInspiration(category?: string): InspirationResource[] {
  if (!category || category.toLowerCase() === "all") {
    return CURATED_INSPIRATION;
  }
  const norm = category.toLowerCase() as InspireCategory;
  if (!VALID_CATEGORIES.has(norm)) {
    throw new Error(
      `Unknown --category '${category}'. Choose one of: all, motion, landing, sections, commerce, typography, mood`
    );
  }
  return CURATED_INSPIRATION.filter((r) => r.category === norm);
}

export function runInspireCommand(options: InspireCommandOptions = {}): InspirationResource[] {
  const items = listInspiration(options.category);
  if (options.json) {
    console.log(JSON.stringify(items, null, 2));
    return items;
  }
  console.log("\nCurated Web Design Inspiration Directory (`noslop inspire`):\n");
  console.log("  Look where generic templates don't — blend traits from 2–3 references instead of cloning one.\n");
  for (const item of items) {
    console.log(`  [${item.category.padEnd(10)}] ${item.name.padEnd(18)} ${item.url}`);
    console.log(`               Best for: ${item.bestFor}`);
    console.log(`               Study:    ${item.whatToStudy}`);
  }
  console.log("");
  return items;
}
