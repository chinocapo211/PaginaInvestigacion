import { IBM_Plex_Sans, Inter, Outfit, Source_Sans_3, Source_Serif_4 } from "next/font/google";

// Las tres combinaciones de letra de "Apariencia". El navegador baja solo las que se usan.
const outfit = Outfit({ subsets: ["latin"], variable: "--f-outfit" });
const inter = Inter({ subsets: ["latin"], variable: "--f-inter" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], variable: "--f-source-serif", preload: false });
const sourceSans = Source_Sans_3({ subsets: ["latin"], variable: "--f-source-sans", preload: false });
const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--f-plex", preload: false });

export const clasesFuentes = [outfit, inter, sourceSerif, sourceSans, plex].map((f) => f.variable).join(" ");
