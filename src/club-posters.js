const grispo = { label: "Drone render by Valentin Grispo", url: "https://www.behance.net/gallery/181190389/Portable-Drone-Product-Design-Modeling-and-Renders" };
const overhead = { label: "Overhead drone reference", url: "https://in.pinterest.com/pin/4362930885162930/" };
const landscape = { label: "Landscape reference", url: "https://in.pinterest.com/pin/81416705760685747/" };
const whiteDrone = { label: "White drone reference", url: "https://in.pinterest.com/pin/52987733114040467/" };

// These IDs follow the reference gallery's numbered direction order. The gaps
// are intentional: directions 04 and 08 are excluded from the club collection.
const directions = [
  {
    referenceId: "01",
    slug: "flight-prints",
    title: "Flight Prints",
    lead: "Blue drone blueprint",
    description: "A blue technical drone illustration anchors a restrained cream and cobalt workshop poster, with a red date accent.",
    sourceLinks: [grispo, landscape],
  },
  {
    referenceId: "02",
    slug: "pink-flight",
    title: "Pink Flight",
    lead: "Pink burst with drone render",
    description: "A pink spiked burst frames a central drone render against a black field, with large white and pink type.",
    sourceLinks: [grispo],
  },
  {
    referenceId: "03",
    slug: "form-flight",
    title: "Form & Flight",
    lead: "White drone on warm paper",
    description: "Editorial serif typography and a small white drone render sit on a warm paper background with orange details.",
    sourceLinks: [whiteDrone],
  },
  {
    referenceId: "05",
    slug: "air-press",
    title: "Air Press",
    lead: "Black-and-white overhead drone",
    description: "A newspaper-like composition pairs a bold black headline and red accents with a monochrome overhead drone image.",
    sourceLinks: [overhead],
  },
  {
    referenceId: "06",
    slug: "acid-air",
    title: "Acid Air",
    lead: "Acid-green drone image",
    description: "An acid-green title and grainy green drone image glow against a near-black field.",
    sourceLinks: [whiteDrone],
  },
  {
    referenceId: "07",
    slug: "flight-signals",
    title: "Flight Signals",
    lead: "Pale overhead drone image",
    description: "Blue workshop lettering and orange date details frame a pale, circular overhead drone image on a light ground.",
    sourceLinks: [whiteDrone],
  },
];

const variants = [
  ["", "Workshop + Ideathon"],
  ["-workshop", "Workshop"],
  ["-ideathon", "Ideathon"],
];

export const clubPosterSets = directions.map(({ referenceId, slug, title, lead, description, sourceLinks }) => ({
  referenceId,
  title,
  lead,
  thumbnail: `thumbs/drone-${slug}.webp`,
  works: variants.map(([suffix, category]) => ({
    title,
    category,
    slug: `drone-${slug}${suffix}`,
    image: `posters/drone-${slug}${suffix}.webp`,
    thumbnail: `thumbs/drone-${slug}${suffix}.webp`,
    copy: description,
    sourceLinks,
  })),
}));
