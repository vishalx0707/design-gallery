const avata = { label: "DJI Avata render by zhidao huan", url: "https://www.behance.net/gallery/158024607/DJI-Avata" };
const grispo = { label: "Drone render by Valentin Grispo", url: "https://www.behance.net/gallery/181190389/Portable-Drone-Product-Design-Modeling-and-Renders" };
const leiYang = { label: "Drone render by LEI YANG", url: "https://in.pinterest.com/pin/16325617396555930/" };
const overhead = { label: "Overhead drone reference", url: "https://in.pinterest.com/pin/4362930885162930/" };
const landscape = { label: "Landscape reference", url: "https://in.pinterest.com/pin/81416705760685747/" };
const whiteDrone = { label: "White drone reference", url: "https://in.pinterest.com/pin/52987733114040467/" };
const hands = { label: "Chrome hands reference", url: "https://in.pinterest.com/pin/553098398011721722/" };

const directions = [
  ["flight-signal", "Flight Signal", []],
  ["flight-botanica", "Flight Botanica", [avata]],
  ["acid-flight", "Acid Flight", [leiYang]],
  ["in-the-making", "In the Making", [overhead]],
  ["yellow-frequency", "Yellow Frequency", [avata]],
  ["open-sky", "Open Sky", [avata, landscape]],
  ["soft-focus", "Soft Focus", [avata]],
  ["human-machine", "Human Machine", [avata, hands]],
  ["flight-prints", "Flight Prints", [grispo, landscape]],
  ["pink-flight", "Pink Flight", [grispo]],
  ["form-flight", "Form & Flight", [whiteDrone]],
  ["sky-notes", "Sky Notes", [avata, landscape]],
  ["air-press", "Air Press", [overhead]],
  ["acid-air", "Acid Air", [whiteDrone]],
  ["flight-signals", "Flight Signals", [whiteDrone]],
  ["chrome-lift", "Chrome Lift", [avata, hands]],
];

const variants = [
  ["", "Workshop + Ideathon"],
  ["-workshop", "Workshop"],
  ["-ideathon", "Ideathon"],
];

export const clubPosterSets = directions.map(([slug, title, sourceLinks]) => ({
  title,
  thumbnail: `thumbs/drone-${slug}.webp`,
  works: variants.map(([suffix, category]) => ({
    title,
    category,
    slug: `drone-${slug}${suffix}`,
    image: `posters/drone-${slug}${suffix}.webp`,
    sourceLinks,
  })),
}));
