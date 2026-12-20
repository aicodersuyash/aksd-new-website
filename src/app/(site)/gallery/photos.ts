import type { StaticImageData } from "next/image";
import yoga from "@public/images/campus/aksd-morning-yoga-trikut-pahar-deoghar.jpg";
import ground from "@public/images/campus/aksd-students-playground-trikut-pahar.jpg";
import building from "@public/images/campus/aksd-school-building-and-ground.jpg";
import buses from "@public/images/campus/aksd-school-buses.jpg";
import cricket from "@public/images/campus/aksd-sports-day-cricket.jpg";
import gate from "@public/images/campus/aksd-school-entrance-gate.jpg";
import sunrise from "@public/images/campus/trikut-pahar-sunrise-near-aksd.jpg";
import night from "@public/images/campus/aksd-campus-at-night.jpg";
import assembly from "@public/images/events/aksd-prayer-assembly.jpg";
import yogaDay from "@public/images/events/aksd-international-yoga-day-2024.jpg";
import iday from "@public/images/events/aksd-independence-day-2024.jpg";
import puja from "@public/images/events/aksd-puja-celebration.jpg";

// Phase 5 replaces this list with albums the office uploads from the admin dashboard.
export type Album = string;
export type Photo = { src: StaticImageData | string; alt: string; album: Album; id?: string };
export const albums: Album[] = ["Campus", "Events", "Sports and yoga"];

export const photos: Photo[] = [
  { src: building, alt: "The school building and main ground", album: "Campus" },
  { src: gate, alt: "The school entrance gate", album: "Campus" },
  { src: sunrise, alt: "Sunrise over Trikut Pahar near the school", album: "Campus" },
  { src: night, alt: "The campus lit up at night", album: "Campus" },
  { src: buses, alt: "The three school buses", album: "Campus" },
  { src: assembly, alt: "Students at the morning prayer assembly", album: "Events" },
  { src: iday, alt: "Independence Day celebration, 2024", album: "Events" },
  { src: puja, alt: "Puja celebration at school", album: "Events" },
  { src: yoga, alt: "Morning yoga on the ground with Trikut Pahar behind", album: "Sports and yoga" },
  { src: yogaDay, alt: "International Yoga Day, 2024", album: "Sports and yoga" },
  { src: cricket, alt: "Cricket on sports day", album: "Sports and yoga" },
  { src: ground, alt: "Students playing on the main ground", album: "Sports and yoga" },
];
