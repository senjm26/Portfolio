// Project content. Category is a free-form label - a future non-CAD project
// (software, research, writing, etc.) just needs a new categoryLabel, no
// component changes required.
//
// "parts" = physical/assembly components (drives the "N PARTS" chip and the
// parts-gallery section - only shows when parts.length > 1).
// "images" = supplementary visuals (renders, plots, drawings) that do NOT
// count toward the parts chip.
//
// Projects with category "manufacturing" are listed first, under their own
// heading. "featured" gives a project the wide card at the top; "highlights" are
// its headline numbers, shown in place of a photo until there is one.

export interface ProjectPart {
  label: string;
  image?: string;
  modelPath?: string;
}

export interface Project {
  id: string;
  title: string;
  category: string;
  categoryLabel: string;
  tools: string[];
  partType: string;
  timeframe?: string;
  renderImage?: string;
  description: string[];
  modelPath?: string;
  explodedModelPath?: string;
  cameraMargin?: number; // tighter/looser camera framing for the 3D viewer (default 1.2)
  images?: string[];
  drawingImages?: string[];
  parts?: ProjectPart[];
  featured?: boolean;
  highlights?: { value: string; label: string }[];
  page?: string; // a standalone page with more on the project, e.g. an interactive demo
  imageAlt?: string; // describes renderImage; defaults to the title
  imageCover?: string; // fill the card with the photo, cropped around this CSS object-position
}

export const projects: Project[] = [
  {
    id: "time-study-calculators",
    title: "Time Studies & Job Time Calculators",
    category: "manufacturing",
    categoryLabel: "Manufacturing",
    tools: ["Time Studies", "Lean Manufacturing", "Copilot AI Builder"],
    partType: "Process Improvement",
    timeframe: "Summer 2026, Cleaveland/Price",
    featured: true,
    page: "/projects/press-brake-calculator",
    highlights: [
      { value: "180+", label: "Time studies run" },
      { value: "30+", label: "Operators timed" },
      { value: "2", label: "Job time calculators built" },
      { value: "2", label: "AI agents built" },
    ],
    description: [
      "As a production engineering intern at Cleaveland/Price, I ran 180+ time studies across press brakes, saws, CNC mills, CNC lathes, and cabinet assembly, timing 30+ operators and breaking each job into setup, per-part run time, and cleanup.",
      "I audited standard job times against actual times to flag discrepancies, then built two job time calculators that estimate production time from part characteristics and process parameters. They replaced judgment-based estimates to support more reliable routing and quoting.",
      "To make the data usable, I built two AI agents in Microsoft Copilot AI Builder that merge individual time-study files into one dataset and trend job time against material and thickness. The shop-floor findings also fed facility planning for a new building and floor layout.",
    ],
  },
  {
    id: "trail-bridge",
    title: "Eagle Scout Trail Bridge",
    category: "manufacturing",
    categoryLabel: "Build & Leadership",
    tools: ["Design & Build", "Project Management", "Crew Leadership"],
    partType: "Structure",
    timeframe: "2025",
    renderImage: "/images/bridge.jpeg",
    imageAlt: "Jay Sen in Scout uniform standing on the finished trail bridge in Boyce Park",
    imageCover: "50% 45%",
    highlights: [
      { value: "10 × 3 ft", label: "Trail bridge built" },
      { value: "Lead", label: "Planned the build and led the crew" },
      { value: "3", label: "Trail user groups: hikers, bikers, riders" },
    ],
    description: [
      "For my Eagle Scout project I designed and built a 10 × 3 ft trail bridge in Boyce Park, Monroeville, PA, used by hikers, mountain bikers, and horse riders.",
      "I ran it from design through build: planning the bridge and the materials, then organizing and leading the volunteer crew that built it.",
      "The bridge is in use today, and the project was featured in the Allegheny County Parks Foundation's June 2025 newsletter.",
    ],
  },
  {
    id: "machined-lightsaber",
    title: "Machined Lightsaber Replica",
    category: "manufacturing",
    categoryLabel: "Manufacturing",
    tools: ["Manual Machining", "CNC Machining"],
    partType: "Single Part",
    renderImage: "/images/lightsaber.jpeg",
    description: [
      "A machined replica of a lightsaber hilt from Star Wars, built in an engineering processes class.",
      "The pictured piece was manually machined; a second copy was produced on a CNC. Emphasis on tolerances, surface finish, and mastery of manufacturing technique.",
    ],
  },
  {
    id: "silent-float",
    title: "Toilet Fill Valve",
    category: "cad-assembly",
    categoryLabel: "CAD Assembly",
    tools: ["Siemens NX"],
    partType: "Assembly",
    renderImage: "/images/render-silent-float.png",
    description: [
      "A recreation of a toilet fill valve assembly in Siemens NX.",
      "Built to demonstrate modeling technique, assembly creation, and part-to-part relationships.",
    ],
    modelPath: "/models/silent_float_assy1.glb",
    cameraMargin: 0.75,
    drawingImages: [
      "/drawings/silent_float_assy_dwg_p1.png",
      "/drawings/silent_float_assy_dwg_p2.png",
      "/drawings/silent_float_assy_dwg_p3.png",
      "/drawings/silent_float_assy_dwg_p4.png",
      "/drawings/silent_float_assy_dwg_p5.png",
      "/drawings/silent_float_assy_dwg_p6.png",
      "/drawings/silent_float_assy_dwg_p7.png",
      "/drawings/silent_float_assy_dwg_p8.png",
    ],
  },
  {
    id: "box",
    title: "FSAE Check-In Box",
    category: "cad-assembly",
    categoryLabel: "CAD Assembly",
    tools: ["SolidWorks"],
    partType: "Enclosure Assembly",
    timeframe: "2025",
    renderImage: "/images/render-box.png",
    description: [
      "A custom enclosure designed in SolidWorks for an ID check-in system at Rensselaer Motorsport.",
      "Houses a breadboard, three LEDs, and an ID reader. Designed for easy storage and removal of components and quick iteration on design changes.",
    ],
    modelPath: "/models/box_assy1.glb",
  },
  {
    id: "truss-analysis",
    title: "Truss Structural Analysis",
    category: "structural-analysis",
    categoryLabel: "Structural Analysis",
    tools: ["SolidWorks Simulation"],
    partType: "Structural Study",
    timeframe: "2025",
    renderImage: "/images/truss1.png",
    description: [
      "A structural optimization study on a rear wing truss using SolidWorks Simulation.",
      "Increased factor of safety by 1.4 through geometry refinement and stress redistribution, aiding aero development for Rensselaer Motorsport's '25–'26 car.",
    ],
    images: ["/images/truss1.png", "/images/truss1.1.png"],
  },
  {
    id: "multi-element-wing",
    title: "Multi-Element Wing Aero Package",
    category: "aerodynamics",
    categoryLabel: "Aerodynamics",
    tools: ["SolidWorks", "Star-CCM+", "Simcenter HEEDS"],
    partType: "Aero Package",
    timeframe: "2025–Present",
    description: [
      "Leading a 5-person aerodynamics sub-team at Rensselaer Motorsport (FSAE) to design and optimize a multi-element front/rear wing for the team's upcoming car.",
      "Scope spans CFD-driven element shaping and optimization, structural integration with the rear wing truss, and manufacturing of the carbon fiber aero components.",
    ],
  },

  // -- Add new projects below. Copy the shape below, then edit. --
  // {
  //   id: "unique-slug",
  //   title: "Project Title",
  //   category: "cad-assembly",
  //   categoryLabel: "CAD Assembly",
  //   tools: ["Software / Process"],
  //   partType: "Assembly",
  //   timeframe: "2026",
  //   renderImage: "/images/your-render.jpg",
  //   description: ["First paragraph.", "Second paragraph."],
  //   modelPath: "/models/your-model.glb",
  //   images: ["/images/extra-1.png"],
  //   drawingImages: [],
  //   parts: [{ label: "Bracket", image: "/images/bracket.png" }],
  // },
];
