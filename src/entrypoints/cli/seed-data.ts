import type { Moscow, QualificationStatus } from "@/modules/research/public";
import type { ProductStatus } from "@/modules/products/public";
import type { WorkflowStage } from "@/modules/projects/public";

export interface SeedSource {
  url: string;
  title: string;
  publisher?: string | null;
}

export interface SeedSpec {
  label: string;
  value: string;
  unit?: string;
  source: SeedSource;
}

export interface SeedReview {
  title: string;
  summary: string;
  observations?: string | null;
  limitations?: string | null;
  source: SeedSource;
}

export interface SeedProduct {
  key: string;
  name: string;
  brand?: string;
  model?: string;
  description?: string;
  sourceUrl: string;
  imageUrl?: string;
  shops?: Array<{ name: string; url: string; price?: string }>;
  wishlist?: boolean;
  targetAmount: string;
  status: ProductStatus;
  specs: SeedSpec[];
  qualifications: Record<string, QualificationStatus>;
  qualificationNotes?: Record<string, string>;
  review: SeedReview;
}

export interface SeedRequirement {
  key: string;
  text: string;
  expectedValue?: string;
  moscow: Moscow;
}

export interface SeedProject {
  title: string;
  description: string;
  budgetAmount: string;
  workflow: WorkflowStage;
  blockerNote?: string;
  coverImageUrl?: string;
  requirements: SeedRequirement[];
  products: SeedProduct[];
}

const rtings = (title: string, url: string): SeedSource => ({
  title,
  url,
  publisher: "RTINGS.com",
});

const homeGrounds = (title: string, url: string): SeedSource => ({
  title,
  url,
  publisher: "Home Grounds",
});

const vacuumWars = (title: string, url: string): SeedSource => ({
  title,
  url,
  publisher: "Vacuum Wars",
});

const wirecutter = (title: string, url: string): SeedSource => ({
  title,
  url,
  publisher: "Wirecutter",
});

const homebuilding = (title: string, url: string): SeedSource => ({
  title,
  url,
  publisher: "Homebuilding & Renovating",
});

export const SEED_PROJECTS: SeedProject[] = [
  {
    title: "65-inch living room TV",
    description:
      "Replacing the 2017 Samsung in the living room. Wall-mounted, about 3 m viewing distance, mostly streaming and a PS5.",
    budgetAmount: "1800",
    workflow: "researching",
    blockerNote: "Wall mount needs to be moved",
    coverImageUrl:
      "https://www.lg.com/content/dam/channel/wcms/uk/2024-promotions/euro-screenfills/oled/c46/65/original/OLED65C44LA_450x450_01.jpg",
    requirements: [
      { key: "size", text: "65-inch screen", expectedValue: "65 inch", moscow: "must" },
      { key: "panel", text: "OLED panel", expectedValue: "OLED", moscow: "must" },
      { key: "refresh", text: "4K at 120Hz", expectedValue: "120Hz", moscow: "must" },
      { key: "hdmi", text: "Four HDMI 2.1 inputs", expectedValue: "4", moscow: "should" },
      { key: "dv", text: "Dolby Vision", expectedValue: "Yes", moscow: "should" },
    ],
    products: [
      {
        key: "lg",
        name: "LG C4 OLED65C46LA",
        brand: "LG",
        model: "OLED65C46LA",
        description: "65-inch OLED, four HDMI 2.1 inputs, WebOS.",
        sourceUrl: "https://www.lg.com/uk/tv-soundbars/oled-evo/oled65c46la/",
        shops: [
          {
            name: "Coolblue",
            url: "https://www.coolblue.nl/product/946215/lg-oled65c46la-2024.html",
            price: "1499",
          },
        ],
        imageUrl:
          "https://www.lg.com/content/dam/channel/wcms/uk/2024-promotions/euro-screenfills/oled/c46/65/original/OLED65C44LA_450x450_01.jpg",
        targetAmount: "1499",
        status: "selected",
        wishlist: true,
        specs: [
          { label: "Screen size", value: "65", unit: "inch", source: rtings("LG C4 OLED Review", "https://www.rtings.com/tv/reviews/lg/c4-oled") },
          { label: "Panel", value: "OLED", source: rtings("LG C4 OLED Review", "https://www.rtings.com/tv/reviews/lg/c4-oled") },
          { label: "Refresh rate", value: "144", unit: "Hz", source: rtings("LG C4 OLED Review", "https://www.rtings.com/tv/reviews/lg/c4-oled") },
          { label: "HDMI 2.1 inputs", value: "4", source: rtings("LG C4 OLED Review", "https://www.rtings.com/tv/reviews/lg/c4-oled") },
          { label: "Dolby Vision", value: "Yes", source: rtings("LG C4 OLED Review", "https://www.rtings.com/tv/reviews/lg/c4-oled") },
        ],
        qualifications: {
          size: "met",
          panel: "met",
          refresh: "met",
          hdmi: "met",
          dv: "met",
        },
        review: {
          title: "LG C4 OLED Review",
          summary:
            "RTINGS calls the C4 a strong all-round OLED with excellent contrast, good color and four HDMI 2.1 inputs.",
          observations: "Tested in a dark room and with console gaming inputs.",
          limitations: "OLED brightness is lower than the brightest mini-LED sets.",
          source: rtings("LG C4 OLED Review", "https://www.rtings.com/tv/reviews/lg/c4-oled"),
        },
      },
      {
        key: "samsung",
        name: "Samsung S90D QE65S90D",
        brand: "Samsung",
        model: "QE65S90D",
        description: "65-inch QD-OLED, four HDMI 2.1 inputs, Tizen.",
        sourceUrl: "https://www.samsung.com/uk/tvs/oled-tv/65-class-oled-s90d-sku-qe65s90datxxu/",
        shops: [
          {
            name: "Coolblue",
            url: "https://www.coolblue.nl/product/947051/samsung-oled-4k-65s90d-2024.html",
            price: "1599",
          },
        ],
        imageUrl:
          "https://i.rtings.com/assets/products/TG0zGSPu/samsung-s90d-s90dd-oled-qd-oled/design-medium.jpg?format=auto",
        targetAmount: "1599",
        status: "shortlisted",
        specs: [
          { label: "Screen size", value: "65", unit: "inch", source: rtings("Samsung S90D OLED Review", "https://www.rtings.com/tv/reviews/samsung/s90d-oled") },
          { label: "Panel", value: "QD-OLED", source: rtings("Samsung S90D OLED Review", "https://www.rtings.com/tv/reviews/samsung/s90d-oled") },
          { label: "Refresh rate", value: "144", unit: "Hz", source: rtings("Samsung S90D OLED Review", "https://www.rtings.com/tv/reviews/samsung/s90d-oled") },
          { label: "HDMI 2.1 inputs", value: "4", source: rtings("Samsung S90D OLED Review", "https://www.rtings.com/tv/reviews/samsung/s90d-oled") },
          { label: "Dolby Vision", value: "No", source: rtings("Samsung S90D OLED Review", "https://www.rtings.com/tv/reviews/samsung/s90d-oled") },
        ],
        qualifications: {
          size: "met",
          panel: "met",
          refresh: "met",
          hdmi: "met",
          dv: "not_met",
        },
        qualificationNotes: { dv: "Samsung uses HDR10+ rather than Dolby Vision." },
        review: {
          title: "Samsung S90D OLED Review",
          summary:
            "RTINGS highlights the S90D's bright QD-OLED picture, wide color volume and four HDMI 2.1 inputs.",
          observations: "QD-OLED color volume and HDR brightness are the main strengths.",
          limitations: "No Dolby Vision support.",
          source: rtings("Samsung S90D OLED Review", "https://www.rtings.com/tv/reviews/samsung/s90d-oled"),
        },
      },
      {
        key: "tcl",
        name: "TCL C855 65C855",
        brand: "TCL",
        model: "65C855",
        description: "65-inch Mini LED, 144Hz, two HDMI 2.1 inputs.",
        sourceUrl: "https://www.tcl.com/eu/en/tvs/c855",
        imageUrl: "https://cdn.mos.cms.futurecdn.net/jWVQviLHwGXt36r6euvbZH-2560-80.jpg",
        targetAmount: "1299",
        status: "rejected",
        specs: [
          { label: "Screen size", value: "65", unit: "inch", source: { title: "TCL C855 review", url: "https://global.techradar.com/nl-be/televisions/tcl-c855-review-nl", publisher: "TechRadar" } },
          { label: "Panel", value: "Mini LED", source: { title: "TCL C855 review", url: "https://global.techradar.com/nl-be/televisions/tcl-c855-review-nl", publisher: "TechRadar" } },
          { label: "Refresh rate", value: "144", unit: "Hz", source: { title: "TCL C855 review", url: "https://global.techradar.com/nl-be/televisions/tcl-c855-review-nl", publisher: "TechRadar" } },
          { label: "HDMI 2.1 inputs", value: "2", source: { title: "TCL C855 review", url: "https://global.techradar.com/nl-be/televisions/tcl-c855-review-nl", publisher: "TechRadar" } },
          { label: "Dolby Vision", value: "Yes", source: { title: "TCL C855 review", url: "https://global.techradar.com/nl-be/televisions/tcl-c855-review-nl", publisher: "TechRadar" } },
        ],
        qualifications: {
          size: "met",
          panel: "not_met",
          refresh: "met",
          hdmi: "partial",
          dv: "met",
        },
        qualificationNotes: {
          panel: "Mini LED, not OLED.",
          hdmi: "Only two of the four HDMI inputs are HDMI 2.1.",
        },
        review: {
          title: "TCL C855 review",
          summary: "TechRadar found the C855 a strong Mini LED value with 4K 144Hz gaming support.",
          observations: "Bright Mini LED picture and good gaming features for the price.",
          limitations: "Only two HDMI 2.1 inputs and no OLED contrast.",
          source: { title: "TCL C855 review", url: "https://global.techradar.com/nl-be/televisions/tcl-c855-review-nl", publisher: "TechRadar" },
        },
      },
    ],
  },
  {
    title: "Espresso machine for two",
    description:
      "Replacing a leaking De'Longhi. Two milk drinks most mornings; no plumbed-in machine.",
    budgetAmount: "1000",
    workflow: "decided",
    coverImageUrl:
      "https://www.homegrounds.co/wp-content/uploads/2023/10/photo-of-profitec-go-black-.jpeg",
    requirements: [
      { key: "portafilter", text: "58mm portafilter", expectedValue: "58mm", moscow: "must" },
      { key: "pid", text: "PID temperature control", expectedValue: "Yes", moscow: "should" },
      { key: "steam", text: "Steam wand", expectedValue: "Yes", moscow: "must" },
      { key: "price", text: "Under €1,000", expectedValue: "€1,000", moscow: "could" },
    ],
    products: [
      {
        key: "profitec",
        name: "Profitec Go",
        brand: "Profitec",
        model: "Go",
        description: "Single-boiler 58mm machine with PID and manual steam.",
        sourceUrl: "https://www.profitec-espresso.com/en/products/go",
        imageUrl:
          "https://www.homegrounds.co/wp-content/uploads/2023/10/photo-of-profitec-go-black-.jpeg",
        targetAmount: "1099",
        status: "selected",
        specs: [
          { label: "Portafilter", value: "58", unit: "mm", source: homeGrounds("Profitec Go Review", "https://www.homegrounds.co/profitec-go-review/") },
          { label: "PID", value: "Yes", source: homeGrounds("Profitec Go Review", "https://www.homegrounds.co/profitec-go-review/") },
          { label: "Steam wand", value: "Manual", source: homeGrounds("Profitec Go Review", "https://www.homegrounds.co/profitec-go-review/") },
          { label: "Boiler", value: "Single boiler", source: homeGrounds("Profitec Go Review", "https://www.homegrounds.co/profitec-go-review/") },
        ],
        qualifications: {
          portafilter: "met",
          pid: "met",
          steam: "met",
          price: "not_met",
        },
        qualificationNotes: { price: "Typical price is just over €1,000." },
        review: {
          title: "Profitec Go Review",
          summary:
            "Home Grounds praises the Go's PID temperature control, 58mm portafilter and compact single-boiler design.",
          observations: "Good temperature stability for its size.",
          limitations: "Manual steaming and one boiler at a time.",
          source: homeGrounds("Profitec Go Review", "https://www.homegrounds.co/profitec-go-review/"),
        },
      },
      {
        key: "gaggia",
        name: "Gaggia Classic Evo Pro",
        brand: "Gaggia",
        model: "Classic Evo Pro",
        description: "58mm single-boiler machine with a 9-bar OPV and manual steam.",
        sourceUrl: "https://www.gaggia.com/en/classic-evo-pro",
        imageUrl:
          "https://www.homegrounds.co/wp-content/uploads/2020/02/gaggia-classic-pro-with-floral-cup.webp",
        targetAmount: "499",
        status: "shortlisted",
        specs: [
          { label: "Portafilter", value: "58", unit: "mm", source: homeGrounds("Gaggia Classic Pro Review", "https://www.homegrounds.co/gaggia-classic-pro-review/") },
          { label: "PID", value: "No", source: homeGrounds("Gaggia Classic Pro Review", "https://www.homegrounds.co/gaggia-classic-pro-review/") },
          { label: "Steam wand", value: "Manual", source: homeGrounds("Gaggia Classic Pro Review", "https://www.homegrounds.co/gaggia-classic-pro-review/") },
          { label: "Boiler", value: "Single boiler", source: homeGrounds("Gaggia Classic Pro Review", "https://www.homegrounds.co/gaggia-classic-pro-review/") },
        ],
        qualifications: {
          portafilter: "met",
          pid: "not_met",
          steam: "met",
          price: "met",
        },
        qualificationNotes: { pid: "The Evo Pro adds a 9-bar OPV but still has no PID." },
        review: {
          title: "Gaggia Classic Pro Review",
          summary:
            "Home Grounds describes the Classic Evo Pro as an updated classic with a 58mm portafilter and 9-bar OPV.",
          observations: "Simple, serviceable and widely supported.",
          limitations: "No PID temperature control.",
          source: homeGrounds("Gaggia Classic Pro Review", "https://www.homegrounds.co/gaggia-classic-pro-review/"),
        },
      },
      {
        key: "sage",
        name: "Sage Bambino Plus",
        brand: "Sage",
        model: "Bambino Plus",
        description: "Compact 54mm machine with automatic milk steaming and a thermocoil.",
        sourceUrl: "https://www.sageappliances.com/uk/en/products/espresso/bes500.html",
        shops: [
          {
            name: "Coolblue",
            url: "https://www.coolblue.nl/product/830655/sage-the-bambino-plus-stainless-steel.html",
            price: "399",
          },
        ],
        imageUrl: "https://www.homegrounds.co/wp-content/uploads/2020/12/Breville-Bambino.jpg",
        targetAmount: "399",
        status: "rejected",
        specs: [
          { label: "Portafilter", value: "54", unit: "mm", source: homeGrounds("Breville Bambino Plus Review", "https://www.homegrounds.co/breville-bambino-plus-review/") },
          { label: "PID", value: "Yes", source: homeGrounds("Breville Bambino Plus Review", "https://www.homegrounds.co/breville-bambino-plus-review/") },
          { label: "Steam wand", value: "Automatic", source: homeGrounds("Breville Bambino Plus Review", "https://www.homegrounds.co/breville-bambino-plus-review/") },
          { label: "Boiler", value: "Thermocoil", source: homeGrounds("Breville Bambino Plus Review", "https://www.homegrounds.co/breville-bambino-plus-review/") },
        ],
        qualifications: {
          portafilter: "not_met",
          pid: "met",
          steam: "met",
          price: "met",
        },
        qualificationNotes: { portafilter: "54mm portafilter uses a smaller basket." },
        review: {
          title: "Breville Bambino Plus Review",
          summary:
            "Home Grounds likes the Bambino Plus's fast heat-up and automatic milk steaming.",
          observations: "Simple workflow and small footprint.",
          limitations: "54mm portafilter limits basket and accessory choice.",
          source: homeGrounds("Breville Bambino Plus Review", "https://www.homegrounds.co/breville-bambino-plus-review/"),
        },
      },
    ],
  },
  {
    title: "Robot vacuum for hardwood and a shedding dog",
    description:
      "Two floors, mostly hardwood, one low-pile rug. Need a dock that empties and mops.",
    budgetAmount: "1200",
    workflow: "researching",
    requirements: [
      { key: "empty", text: "Self-emptying dock", expectedValue: "Yes", moscow: "must" },
      { key: "mop", text: "Mop", expectedValue: "Yes", moscow: "must" },
      { key: "pet", text: "Pet hair", expectedValue: "Yes", moscow: "must" },
      { key: "obstacle", text: "Obstacle avoidance", expectedValue: "Yes", moscow: "should" },
    ],
    products: [
      {
        key: "roborock",
        name: "Roborock S8 MaxV Ultra",
        brand: "Roborock",
        model: "S8 MaxV Ultra",
        description: "10,000Pa robot vacuum and mop with an emptying and refill dock.",
        sourceUrl: "https://us.roborock.com/pages/roborock-s8-maxv-ultra",
        targetAmount: "1199",
        status: "selected",
        specs: [
          { label: "Suction", value: "10000", unit: "Pa", source: vacuumWars("Roborock S8 MaxV Ultra", "https://vacuumwars.com/compare/roborock/roborock_s8_maxv_ultra/") },
          { label: "Self-empty", value: "Yes", source: vacuumWars("Roborock S8 MaxV Ultra", "https://vacuumwars.com/compare/roborock/roborock_s8_maxv_ultra/") },
          { label: "Mop", value: "Vibrating", source: vacuumWars("Roborock S8 MaxV Ultra", "https://vacuumwars.com/compare/roborock/roborock_s8_maxv_ultra/") },
          { label: "Obstacle avoidance", value: "LiDAR and camera", source: vacuumWars("Roborock S8 MaxV Ultra", "https://vacuumwars.com/compare/roborock/roborock_s8_maxv_ultra/") },
        ],
        qualifications: { empty: "met", mop: "met", pet: "met", obstacle: "met" },
        review: {
          title: "Roborock S8 MaxV Ultra review",
          summary: "Vacuum Wars tested the S8 MaxV Ultra on suction, navigation, obstacle avoidance and pet hair.",
          observations: "High suction and a full self-cleaning dock.",
          limitations: "Large dock and high price.",
          source: vacuumWars("Roborock S8 MaxV Ultra", "https://vacuumwars.com/compare/roborock/roborock_s8_maxv_ultra/"),
        },
      },
      {
        key: "dreame",
        name: "Dreame X40 Ultra",
        brand: "Dreame",
        model: "X40 Ultra",
        description: "12,000Pa robot vacuum and mop with an emptying and refill dock.",
        sourceUrl: "https://www.dreame.com/products/x40-ultra",
        targetAmount: "1099",
        status: "shortlisted",
        specs: [
          { label: "Suction", value: "12000", unit: "Pa", source: vacuumWars("Dreame X40 Ultra", "https://vacuumwars.com/compare/dreame/dreame_x40_ultra/") },
          { label: "Self-empty", value: "Yes", source: vacuumWars("Dreame X40 Ultra", "https://vacuumwars.com/compare/dreame/dreame_x40_ultra/") },
          { label: "Mop", value: "Rotating", source: vacuumWars("Dreame X40 Ultra", "https://vacuumwars.com/compare/dreame/dreame_x40_ultra/") },
          { label: "Obstacle avoidance", value: "LiDAR and camera", source: vacuumWars("Dreame X40 Ultra", "https://vacuumwars.com/compare/dreame/dreame_x40_ultra/") },
        ],
        qualifications: { empty: "met", mop: "met", pet: "met", obstacle: "met" },
        review: {
          title: "Dreame X40 Ultra review",
          summary: "Vacuum Wars tested the X40 Ultra's higher suction and rotating mop.",
          observations: "Higher rated suction and rotating mop pads.",
          limitations: "Large dock; needs routine maintenance.",
          source: vacuumWars("Dreame X40 Ultra", "https://vacuumwars.com/compare/dreame/dreame_x40_ultra/"),
        },
      },
      {
        key: "irobot",
        name: "iRobot Roomba Combo j9+",
        brand: "iRobot",
        model: "Roomba Combo j9+",
        description: "Roomba vacuum and retractable mop with a self-emptying dock.",
        sourceUrl: "https://www.irobot.com/en_US/roomba-combo-j9plus-robot-plus-autoempty-dock/C955020.html",
        shops: [
          {
            name: "Coolblue",
            url: "https://www.coolblue.nl/product/937077/irobot-roomba-combo-j9.html",
            price: "999",
          },
        ],
        targetAmount: "999",
        status: "research",
        specs: [
          { label: "Suction", value: "6000", unit: "Pa", source: rtings("iRobot Roomba Combo j9+ Review", "https://www.rtings.com/vacuum/reviews/irobot/roomba-combo-j9-plus") },
          { label: "Self-empty", value: "Yes", source: rtings("iRobot Roomba Combo j9+ Review", "https://www.rtings.com/vacuum/reviews/irobot/roomba-combo-j9-plus") },
          { label: "Mop", value: "Retractable", source: rtings("iRobot Roomba Combo j9+ Review", "https://www.rtings.com/vacuum/reviews/irobot/roomba-combo-j9-plus") },
          { label: "Obstacle avoidance", value: "Camera", source: rtings("iRobot Roomba Combo j9+ Review", "https://www.rtings.com/vacuum/reviews/irobot/roomba-combo-j9-plus") },
        ],
        qualifications: { empty: "met", mop: "met", pet: "met", obstacle: "met" },
        review: {
          title: "iRobot Roomba Combo j9+ Review",
          summary: "RTINGS reviewed the Roomba Combo j9+ as a vacuum and retractable mop with a self-emptying dock.",
          observations: "Good navigation and a retractable mop.",
          limitations: "Lower rated suction than the competition.",
          source: rtings("iRobot Roomba Combo j9+ Review", "https://www.rtings.com/vacuum/reviews/irobot/roomba-combo-j9-plus"),
        },
      },
    ],
  },
  {
    title: "Everyday chef's knife",
    description:
      "One good 20 cm knife for vegetables, herbs and breaking down a chicken. Hand wash only.",
    budgetAmount: "150",
    workflow: "decided",
    requirements: [
      { key: "length", text: "20 cm blade", expectedValue: "200-210 mm", moscow: "must" },
      { key: "steel", text: "Stainless steel", expectedValue: "Stainless", moscow: "must" },
      { key: "price", text: "Under €150", expectedValue: "€150", moscow: "should" },
      { key: "handle", text: "Comfortable handle", expectedValue: "Yes", moscow: "could" },
    ],
    products: [
      {
        key: "victorinox",
        name: "Victorinox Fibrox Pro 8-inch",
        brand: "Victorinox",
        model: "Fibrox Pro 8-inch",
        description: "20 cm stainless chef's knife with a textured Fibrox handle.",
        sourceUrl:
          "https://www.victorinox.com/en/Products/Kitchen/Knives/Chef-s-Knives/Fibrox-Pro-Chef-s-Knife-20-cm/p/5.2063.20",
        targetAmount: "45",
        status: "selected",
        specs: [
          { label: "Blade length", value: "20", unit: "cm", source: wirecutter("The Best Chef's Knives", "https://www.nytimes.com/wirecutter/reviews/best-chef-knife/") },
          { label: "Steel", value: "Stainless steel", source: wirecutter("The Best Chef's Knives", "https://www.nytimes.com/wirecutter/reviews/best-chef-knife/") },
          { label: "Weight", value: "170", unit: "g", source: wirecutter("The Best Chef's Knives", "https://www.nytimes.com/wirecutter/reviews/best-chef-knife/") },
          { label: "Handle", value: "Fibrox", source: wirecutter("The Best Chef's Knives", "https://www.nytimes.com/wirecutter/reviews/best-chef-knife/") },
        ],
        qualifications: { length: "met", steel: "met", price: "met", handle: "met" },
        review: {
          title: "The Best Chef's Knives",
          summary: "Wirecutter recommends the Victorinox Fibrox as the affordable chef's knife to buy.",
          observations: "Light, grippy and cheap enough to use hard.",
          limitations: "Not the sharpest or most refined out of the box.",
          source: wirecutter("The Best Chef's Knives", "https://www.nytimes.com/wirecutter/reviews/best-chef-knife/"),
        },
      },
      {
        key: "wusthof",
        name: "Wüsthof Classic Ikon 8-inch",
        brand: "Wüsthof",
        model: "Classic Ikon 8-inch",
        description: "20 cm forged German chef's knife with a riveted POM handle.",
        sourceUrl:
          "https://www.wusthof.com/en-ie/products/classic-chefs-knife-20-cm-8-inch",
        targetAmount: "159",
        status: "shortlisted",
        specs: [
          { label: "Blade length", value: "20", unit: "cm", source: wirecutter("The Best Chef's Knives", "https://www.nytimes.com/wirecutter/reviews/best-chef-knife/") },
          { label: "Steel", value: "X50CrMoV15", source: wirecutter("The Best Chef's Knives", "https://www.nytimes.com/wirecutter/reviews/best-chef-knife/") },
          { label: "Weight", value: "268", unit: "g", source: wirecutter("The Best Chef's Knives", "https://www.nytimes.com/wirecutter/reviews/best-chef-knife/") },
          { label: "Handle", value: "POM", source: wirecutter("The Best Chef's Knives", "https://www.nytimes.com/wirecutter/reviews/best-chef-knife/") },
        ],
        qualifications: { length: "met", steel: "met", price: "not_met", handle: "met" },
        qualificationNotes: { price: "Typical price is just over €150." },
        review: {
          title: "The Best Chef's Knives",
          summary: "Wirecutter likes the Wüsthof Classic Ikon as the classic German chef's knife pick.",
          observations: "Solid, weighty and comfortable in hand.",
          limitations: "Heavier and more expensive than the Victorinox.",
          source: wirecutter("The Best Chef's Knives", "https://www.nytimes.com/wirecutter/reviews/best-chef-knife/"),
        },
      },
      {
        key: "tojiro",
        name: "Tojiro DP 210mm Gyuto",
        brand: "Tojiro",
        model: "DP 210mm",
        description: "210 mm VG10 chef's knife with a Japanese-style handle.",
        sourceUrl: "https://www.tojiro-japan.com/",
        targetAmount: "110",
        status: "research",
        specs: [
          { label: "Blade length", value: "210", unit: "mm", source: wirecutter("The Best Chef's Knives", "https://www.nytimes.com/wirecutter/reviews/best-chef-knife/") },
          { label: "Steel", value: "VG10", source: wirecutter("The Best Chef's Knives", "https://www.nytimes.com/wirecutter/reviews/best-chef-knife/") },
          { label: "Weight", value: "160", unit: "g", source: wirecutter("The Best Chef's Knives", "https://www.nytimes.com/wirecutter/reviews/best-chef-knife/") },
          { label: "Handle", value: "18-8 stainless", source: wirecutter("The Best Chef's Knives", "https://www.nytimes.com/wirecutter/reviews/best-chef-knife/") },
        ],
        qualifications: { length: "met", steel: "met", price: "met", handle: "met" },
        review: {
          title: "The Best Chef's Knives",
          summary: "Wirecutter recommends the Tojiro DP as an affordable Japanese chef's knife.",
          observations: "Thin blade and VG10 edge.",
          limitations: "Japanese-style handle and more maintenance than the Victorinox.",
          source: wirecutter("The Best Chef's Knives", "https://www.nytimes.com/wirecutter/reviews/best-chef-knife/"),
        },
      },
    ],
  },
  {
    title: "Living room walls in washable matt white",
    description:
      "Two coats over old magnolia. Need a scrubbable matt for the hallway corner and a south-facing wall.",
    budgetAmount: "250",
    workflow: "decided",
    coverImageUrl: "https://cdn.mos.cms.futurecdn.net/ATc96qsJhnBezgRTeSHrSd-2560-80.jpg",
    requirements: [
      { key: "finish", text: "Matt finish", expectedValue: "Matt", moscow: "must" },
      { key: "wash", text: "Washable or scrubbable", expectedValue: "Yes", moscow: "must" },
      { key: "voc", text: "Low VOC", expectedValue: "Low", moscow: "should" },
      { key: "coverage", text: "Coverage at least 14 m²/L", expectedValue: "14 m²/L", moscow: "could" },
    ],
    products: [
      {
        key: "dulux",
        name: "Dulux Trade Diamond Matt",
        brand: "Dulux",
        model: "Trade Diamond Matt",
        description: "Scrubbable matt emulsion for high-traffic interior walls.",
        sourceUrl: "https://www.dulux.co.uk/en/products/dulux-trade-diamond-matt",
        targetAmount: "95",
        status: "selected",
        specs: [
          { label: "Finish", value: "Matt", source: homebuilding("Washable paint: Best buys", "https://www.homebuilding.co.uk/buying-guides/washable-paint") },
          { label: "Washability", value: "Scrubbable", source: homebuilding("Washable paint: Best buys", "https://www.homebuilding.co.uk/buying-guides/washable-paint") },
          { label: "Coverage", value: "16", unit: "m²/L", source: homebuilding("Washable paint: Best buys", "https://www.homebuilding.co.uk/buying-guides/washable-paint") },
          { label: "VOC", value: "Low", source: homebuilding("Washable paint: Best buys", "https://www.homebuilding.co.uk/buying-guides/washable-paint") },
        ],
        qualifications: { finish: "met", wash: "met", voc: "met", coverage: "met" },
        review: {
          title: "Washable paint: Best buys",
          summary: "Homebuilding recommends Dulux Trade Diamond Matt as a durable scrubbable matt.",
          observations: "Scrubbable finish and good coverage.",
          limitations: "Trade range; check tinting and base.",
          source: homebuilding("Washable paint: Best buys", "https://www.homebuilding.co.uk/buying-guides/washable-paint"),
        },
      },
      {
        key: "littlegreene",
        name: "Little Greene Absolute Matt",
        brand: "Little Greene",
        model: "Absolute Matt",
        description: "Water-based matt emulsion with a wipeable finish.",
        sourceUrl: "https://www.littlegreene.com/absolute-matt",
        targetAmount: "85",
        status: "shortlisted",
        specs: [
          { label: "Finish", value: "Matt", source: homebuilding("Washable paint: Best buys", "https://www.homebuilding.co.uk/buying-guides/washable-paint") },
          { label: "Washability", value: "Wipeable", source: homebuilding("Washable paint: Best buys", "https://www.homebuilding.co.uk/buying-guides/washable-paint") },
          { label: "Coverage", value: "14-16", unit: "m²/L", source: homebuilding("Washable paint: Best buys", "https://www.homebuilding.co.uk/buying-guides/washable-paint") },
          { label: "VOC", value: "Minimal", source: homebuilding("Washable paint: Best buys", "https://www.homebuilding.co.uk/buying-guides/washable-paint") },
        ],
        qualifications: { finish: "met", wash: "partial", voc: "met", coverage: "met" },
        qualificationNotes: { wash: "Wipeable, but not rated scrubbable." },
        review: {
          title: "Washable paint: Best buys",
          summary: "Homebuilding lists Little Greene Absolute Matt as a matt paint with a wipeable finish.",
          observations: "Wipeable and low odour.",
          limitations: "Not in the highest scrub-resistant class.",
          source: homebuilding("Washable paint: Best buys", "https://www.homebuilding.co.uk/buying-guides/washable-paint"),
        },
      },
      {
        key: "farrow",
        name: "Farrow & Ball Estate Emulsion",
        brand: "Farrow & Ball",
        model: "Estate Emulsion",
        description: "Chalky matt emulsion with the classic Farrow & Ball finish.",
        sourceUrl: "https://www.farrow-ball.com/estate-emulsion",
        targetAmount: "110",
        status: "rejected",
        specs: [
          { label: "Finish", value: "Matt", source: homebuilding("Washable paint: Best buys", "https://www.homebuilding.co.uk/buying-guides/washable-paint") },
          { label: "Washability", value: "Not washable", source: homebuilding("Washable paint: Best buys", "https://www.homebuilding.co.uk/buying-guides/washable-paint") },
          { label: "Coverage", value: "12-14", unit: "m²/L", source: homebuilding("Washable paint: Best buys", "https://www.homebuilding.co.uk/buying-guides/washable-paint") },
          { label: "VOC", value: "Trace", source: homebuilding("Washable paint: Best buys", "https://www.homebuilding.co.uk/buying-guides/washable-paint") },
        ],
        qualifications: { finish: "met", wash: "not_met", voc: "met", coverage: "partial" },
        qualificationNotes: { wash: "Estate Emulsion is not washable.", coverage: "12-14 m²/L." },
        review: {
          title: "Washable paint: Best buys",
          summary: "Farrow & Ball Estate Emulsion is a chalky matt, but it is not washable.",
          observations: "Deep matt look and strong colour.",
          limitations: "Not suitable for scuff-heavy areas if washability is required.",
          source: homebuilding("Washable paint: Best buys", "https://www.homebuilding.co.uk/buying-guides/washable-paint"),
        },
      },
    ],
  },
];
