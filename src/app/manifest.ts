import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: "AKSD School",
    description: "AKSD Residential School, Deoghar, Jharkhand",
    start_url: "/",
    display: "browser",
    background_color: "#f6f7f9",
    theme_color: "#14315c",
    icons: [{ src: "/images/brand/aksd-logo.jpg", sizes: "any", type: "image/jpeg" }],
  };
}
