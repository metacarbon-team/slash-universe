// Slash's brand, as data: its colors, its type and its logo's rules. The brand kit's pages are
// drawn from it. Taken from Slash's brand guidelines deck, which may be out of date in places;
// where the deck contradicts itself, the note on the entry says so. Samples are the deck's own text.

export type BrandColor = {
  id: string;
  name: string;
  hex: string;
  rgb: [number, number, number];
  /** What it stands for, like "Transparency and Clarity", or the value it carries, like "Think bigger". */
  role: string;
  description: string;
  /** For a secondary color, the value it carries, in a sentence. */
  value?: string;
};

export type ColorGroup = { id: string; name: string; description: string; colors: BrandColor[] };

export const COLOR_GROUPS: ColorGroup[] = [
  {
    id: "primary",
    name: "Primary colors",
    description: "Bold colors for the main layouts and the structure of pages, for a professional and minimal brand.",
    colors: [
      {
        id: "white",
        name: "White",
        hex: "#FFFFFF",
        rgb: [255, 255, 255],
        role: "Transparency and clarity",
        description:
          "Transparency, clarity and simplicity, the values that build trust in digital banking. It keeps layouts clean, minimal and modern, so people can focus, and it signals confidence and precision.",
      },
      {
        id: "off-black",
        name: "Off-black",
        hex: "#040406",
        rgb: [4, 4, 6],
        role: "Structure and depth",
        description:
          "A deep, near-black canvas that anchors Slash's digital space. It keeps the look polished and next-gen, lets content and controls stand out clearly, and conveys solidity and refined elegance.",
      },
    ],
  },
  {
    id: "secondary",
    name: "Secondary colors",
    description:
      "Gold, silver and carbon, from the three classic tiers of bank cards. They run through the website for a refined identity, and set hierarchy and emphasis.",
    colors: [
      {
        id: "gold",
        name: "Gold",
        hex: "#C8A66A",
        rgb: [200, 166, 106],
        role: "Think bigger",
        value: "We’re playing to win. No idea is too big, no competitor is too formidable.",
        description:
          "Prestige and exclusivity. Gold highlights key elements, from type to decorative accents, adding warmth, sophistication and a sense of premium quality and trust.",
      },
      {
        id: "silver",
        name: "Silver",
        hex: "#A8A9AD",
        rgb: [168, 169, 173],
        role: "Care for the customer",
        value: "Building a great product and company requires appreciation for the businesses we serve.",
        description:
          "Between neutral and elegant, silver adds a sleek, modern touch. It grounds a composition, giving contrast and refinement without overpowering it.",
      },
      {
        id: "carbon",
        name: "Carbon",
        hex: "#1F2128",
        rgb: [31, 33, 40],
        role: "Be an owner",
        value: "We take responsibility for our work, owning projects and driving progress with accountability.",
        description:
          "Dark and bold, carbon is the foundation for depth and contrast. It helps readability and lets gold and silver stand out as much as they can.",
      },
    ],
  },
  {
    id: "tertiary",
    name: "Tertiary colors",
    description: "Extra interest and clarity: they highlight specific elements, bringing warmth, vibrancy and contrast where it matters.",
    colors: [
      {
        id: "copper-sand",
        name: "Copper sand",
        hex: "#CC9166",
        rgb: [204, 145, 102],
        role: "Blog tags",
        description: "A warm golden brown for blog tags. It guides attention with subtle elegance, without overpowering the content.",
      },
      {
        id: "fresh-mint",
        name: "Fresh mint",
        hex: "#1EBD71",
        rgb: [30, 189, 113],
        role: "Accents in illustrations",
        description: "A lively green for accents in illustrations. It draws attention to key details, like pricing, without overwhelming the page.",
      },
    ],
  },
];

/** The background accent gradient, behind typographic sections like a call to action, with noise on top. */
export const BACKGROUND_GRADIENT = {
  description:
    "Gives typographic sections depth and contrast, like a call to action, so the text stands out. A noise texture goes on top, to match the backgrounds and illustration cards.",
  from: { name: "Urban stone", hex: "#1C1D22", rgb: [28, 29, 34] as [number, number, number] },
  to: { name: "Slate taupe", hex: "#2E2A26", rgb: [46, 42, 38] as [number, number, number] },
  /** The deck's text gives a different end than its swatch. */
  note: "The deck's swatches run from urban stone to slate taupe, but its text says the gradient ends at #6F6F73. The swatches are shown here.",
};

export type TypeStyle = {
  name: string;
  /** Each size the style comes in. */
  sizes: Array<{ size: number; lineHeight: string; tracking: string; weight: string }>;
  sample: string;
};

export const DISPLAY = {
  family: "IvyPresto Display",
  description:
    "For headlines, and to emphasize key points in text, like testimonials. It pairs with the logo. Slightly wider letter spacing makes it airy and easy to read, and its high contrast and sharp details add sophistication. Set key words in italic for contrast and rhythm.",
  styles: [
    { name: "H1 headline", sizes: [{ size: 88, lineHeight: "112.5%", tracking: "1%", weight: "Regular, italic" }], sample: "Apply in less than 10 minutes today" },
    { name: "H2 headline", sizes: [{ size: 72, lineHeight: "112.5%", tracking: "1%", weight: "Regular, italic" }], sample: "Coupled with intelligent tools" },
    { name: "H3 headline", sizes: [{ size: 64, lineHeight: "112.5%", tracking: "1%", weight: "Regular, italic" }], sample: "Think bigger" },
    { name: "H4 headline", sizes: [{ size: 52, lineHeight: "112.5%", tracking: "1%", weight: "Regular, italic" }], sample: "Care for the customer" },
  ] satisfies TypeStyle[],
};

export const TEXT = {
  family: "Inter",
  description:
    "For body text, and in graphics and illustrations, where its plain, functional character keeps the focus on the visuals. Letter spacing is tightened for a compact, balanced look: by 2% for body text and up to 4% for larger text.",
  styles: [
    {
      name: "Metric",
      sizes: [
        { size: 52, lineHeight: "112.5%", tracking: "-2%", weight: "Medium" },
        { size: 48, lineHeight: "100%", tracking: "-2%", weight: "Medium" },
      ],
      sample: "$128,504.67",
    },
    { name: "Quote", sizes: [{ size: 32, lineHeight: "137.5%", tracking: "-4%", weight: "Regular" }], sample: "We’re playing to win. No idea is too big, no competitor is too formidable." },
    {
      name: "Subtitle",
      sizes: [
        { size: 24, lineHeight: "125%", tracking: "-4%", weight: "Medium" },
        { size: 24, lineHeight: "137.5%", tracking: "-4%", weight: "Medium" },
        { size: 20, lineHeight: "137.5%", tracking: "-2%", weight: "Medium" },
        { size: 20, lineHeight: "100%", tracking: "-4%", weight: "Medium" },
        { size: 18, lineHeight: "137.5%", tracking: "-2%", weight: "Semi bold" },
      ],
      sample: "Manage your finances seamlessly across all your entities.",
    },
    {
      name: "Body",
      sizes: [
        { size: 20, lineHeight: "137.5%", tracking: "-2%", weight: "Regular" },
        { size: 18, lineHeight: "137.5%", tracking: "-2%", weight: "Medium, light" },
      ],
      sample: "Every Slash account comes with read and write API access. Your account is yours to automate.",
    },
    { name: "Caption", sizes: [{ size: 16, lineHeight: "137.5%", tracking: "-2%", weight: "Medium, regular" }], sample: "Balance: $128,504.67" },
    { name: "Pricing points", sizes: [{ size: 15, lineHeight: "137.5%", tracking: "-2%", weight: "Regular" }], sample: "+ 5.7%" },
    { name: "Button text", sizes: [{ size: 14, lineHeight: "100%", tracking: "-2%", weight: "Semi bold, regular" }], sample: "Contact sales" },
    { name: "Info text", sizes: [{ size: 14, lineHeight: "137.5%", tracking: "-2%", weight: "Regular" }], sample: "Join over 1,000+ businesses already using Slash." },
  ] satisfies TypeStyle[],
};

/** CSS for a weight name, like "Semi bold": the first one listed. */
export function cssWeight(weight: string) {
  const first = weight.split(",")[0].trim().toLowerCase();
  return ({ light: 300, regular: 400, medium: 500, "semi bold": 600 } as Record<string, number>)[first] ?? 400;
}
