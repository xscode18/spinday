import "server-only";
// Idea catalogue: set-it-up-once online businesses (digital products, content, print-on-demand stores, small apps).
// Every idea can be set up fully online with a phone or a computer. You never hold stock or ship anything yourself.
// Server-only so the plans are only sent to people who land on them.
// time: how long today's first steps take (1 = under 30 min, 2 = 1–2 hrs, 3 = most of the day).
// budget: 0 = free to start, 20 = up to $20 to start.

export type Kind = "products" | "content" | "store" | "apps";
export type Level = "Easy" | "Medium";

export interface Idea {
  id: string;
  name: string;
  /** The same idea in plain words, shown under the title once it lands. */
  plain: string;
  how: string;
  real: string;
  time: 1 | 2 | 3;
  budget: 0 | 20;
  kind: Kind;
  earn: string;
  /** Later-stage monthly range some people reach, and after how long. Our own cautious estimate, never a promise. */
  later: string;
  laterWhen: string;
  cost: string;
  diff: Level;
  /** Short fallback plan, used only if an idea has no entry in guides.ts. */
  steps: string[];
  tools: string[];
}

export interface GuideStep {
  t: string;
  min?: string;
  /** Trusted HTML (only <b>) written by us. */
  d?: string;
  go?: [string, string][];
  script?: string;
}

export interface Guide {
  phases: { when: string; sub: string; steps: GuideStep[] }[];
  pricing: [string, string, string][];
  pricenote: string;
  /** Trusted HTML (only <b>) written by us. */
  mistakes: string[];
}

type Row = [string, string, string, string, Idea["time"], Idea["budget"], Kind, string, string, Level, string[], string[]];
const ROWS: Row[] = [
  // ---------- Digital products: make it once, sell it again and again ----------
  ["templates", "Sell Canva templates on Etsy", "Buyers pay per download on Etsy or Gumroad. You make the template once and every sale after that is delivered automatically.", "Most new shops make $0 in the first weeks. Sales usually come after 20+ listings and a few months of Etsy search picking you up. Etsy is 18+ (or a parent's account).", 3, 0, "products", "$0–$50 first month", "$0.20 per Etsy listing, or free on Gumroad", "Medium",
    ["Find a best-selling niche", "Design 3 templates in one style", "List them with clear titles", "Post a 15-second preview video"], ["Canva", "Etsy or Gumroad"]],
  ["notion", "Sell Notion templates", "People pay once to duplicate your Notion template. Gumroad delivers it for you, day or night.", "There are thousands of free Notion templates, so yours needs one clear job (\"student exam planner\", \"content calendar for TikTokers\"). Expect slow sales until you post about it.", 2, 0, "products", "$0–$60 first month", "$0", "Easy",
    ["Pick one job a template could do", "Build it in Notion", "List it on Gumroad", "Post a screen recording of it"], ["Notion", "Gumroad"]],
  ["planners", "Sell printable planners on Etsy", "Buyers pay per PDF download and print it at home. Etsy sends the file automatically.", "It's a crowded category. A tight niche (\"ADHD weekly planner\", \"nurse shift planner\") is the only way to get seen. Etsy is 18+.", 3, 20, "products", "$0–$50 first month", "$0.20 per listing", "Easy",
    ["Search Etsy for a planner niche with reviews", "Design 5 pages in Canva", "Export a print-ready PDF", "List it with 5 mockup images"], ["Canva", "Etsy"]],
  ["sheets", "Sell Google Sheets templates", "People pay once for a ready-made budget tracker, habit tracker or business sheet. They get a copy link the moment they pay.", "Your sheet has to actually work and look clean. One broken formula means refunds and bad reviews.", 2, 0, "products", "$0–$75 first month", "$0", "Medium",
    ["Pick a tracker people search for", "Build it with clean formulas", "Make a \"make a copy\" link", "List it on Etsy or Gumroad"], ["Google Sheets", "Gumroad"]],
  ["presets", "Sell photo filter presets", "Buyers pay per pack of Lightroom presets (one-tap photo filters). Delivered as a download.", "Presets sell on looks and trust. You need before/after examples that make people stop scrolling.", 2, 0, "products", "$0–$50 first month", "$0 (free Lightroom mobile)", "Easy",
    ["Edit 10 photos in one style", "Save the edits as presets", "Make before/after images", "List a 5-preset pack"], ["Lightroom mobile", "Gumroad"]],
  ["ebook", "Write a short ebook and sell it", "Readers pay per copy on Amazon Kindle or Gumroad. Amazon pays royalties every month for the copies sold.", "Most first ebooks sell a handful of copies. A short, very specific guide (\"Meal prep for night-shift nurses\") sells better than a big general one. AI-only books get flagged, so write it yourself. KDP is 18+.", 3, 0, "products", "$0–$50 first month", "$0", "Medium",
    ["Pick one problem you know well", "Outline 7 short chapters", "Write the first chapter today", "Make a cover in Canva"], ["Google Docs", "Amazon KDP"]],
  ["course", "Turn a skill into an online course", "Students pay once to watch your recorded lessons. The platform hosts the videos and takes the payment.", "Recording is the easy part. Getting buyers is the hard part, so build a small audience posting free tips at the same time.", 3, 0, "products", "$0–$100 first month", "$0 (free plans take a cut)", "Medium",
    ["Pick a skill people ask you about", "Outline 5 short lessons", "Record lesson 1 on your phone or screen", "Put it up on a free course platform"], ["Gumroad or Payhip", "Loom"]],
  ["prompts", "Sell AI prompt packs", "Buyers pay per pack of tested AI prompts for a specific job (like \"50 prompts for Etsy listings\").", "Anyone can write prompts, so you're selling time saved. Packs for a specific job sell; \"1,000 ChatGPT prompts\" packs don't.", 1, 0, "products", "$0–$40 first month", "$0", "Easy",
    ["Pick one job people use AI for", "Write and test 20 prompts", "Put them in a clean PDF or Notion page", "List it on Gumroad"], ["ChatGPT or Claude", "Gumroad"]],
  ["wallart", "Sell digital wall art printables", "Buyers download your art and print it at home. Etsy delivers the file every time someone buys.", "Wall art is huge on Etsy, so trends and niches matter. Check what's selling this month before you design anything. Etsy is 18+.", 2, 20, "products", "$0–$40 first month", "$0.20 per listing", "Easy",
    ["Spot a trending art style on Etsy", "Design a set of 3 prints", "Export in 5 print sizes", "List with room mockups"], ["Canva", "Etsy"]],
  ["tpt", "Sell worksheets on Teachers Pay Teachers", "Teachers and parents pay per download for worksheets, games and lesson packs. TpT delivers the file.", "The free basic seller plan keeps a smaller share of each sale. Your first products are your shop window, so make them really good. TpT sellers must be 18+.", 3, 0, "products", "$0–$40 first month", "$0", "Medium",
    ["Pick a grade and a topic", "Make a 5-page worksheet pack", "Make a free sample too", "Upload both to TpT"], ["Canva or Google Slides", "Teachers Pay Teachers"]],
  ["beats", "Sell beat licences online", "Rappers and singers pay to license your beats on beat-selling sites. One beat can be licensed again and again.", "Only for people who already make music. It takes many uploads before the first sale.", 3, 0, "products", "$0–$100 first month", "$0", "Medium",
    ["Pick your 5 best beats", "Tag and upload them", "Post 15-second previews", "Upload new beats every week"], ["BeatStars", "YouTube"]],
  ["resumetpl", "Sell resume templates", "Job seekers pay per download for a clean resume template they edit in Word, Google Docs or Canva.", "Lots of competition. A clear audience (\"resume for nurses\", \"first job resume for teens\") gets you found.", 2, 0, "products", "$0–$40 first month", "$0", "Easy",
    ["Pick a job type to design for", "Design a 1-page template plus cover letter", "Make a share link buyers can copy", "List it on Etsy or Gumroad"], ["Canva", "Etsy or Gumroad"]],

  // ---------- Content: build an audience once, it pays in ads, sponsors and links ----------
  ["faceless", "Start a faceless TikTok page", "Pick a niche and post short videos without showing your face. Money comes from affiliate links, your own digital product and paid shoutouts as the page grows.", "Most pages earn nothing for the first month or two, and you need 1 to 3 posts a day. TikTok's own payouts need 10,000 followers and you must be 18+.", 1, 0, "content", "$0–$100 first month", "$0", "Easy",
    ["Pick one niche", "Make 3 videos from screen recordings or stock clips", "Post daily at the same times", "Add an affiliate link once you have viewers"], ["CapCut", "TikTok"]],
  ["ytfaceless", "Launch a faceless YouTube channel", "YouTube pays you a share of the ads on your videos once you qualify, and good videos keep earning for years.", "Ad money needs 1,000 subscribers plus 4,000 watch hours (or 10 million Shorts views). That usually takes months. Reused clips don't qualify, so make your own. You must be 18+ or use a parent's AdSense.", 2, 0, "content", "$0 first month (ads come later)", "$0", "Medium",
    ["Pick a topic you can make 50 videos about", "Write a script for video 1", "Record a voiceover and screen footage", "Upload with a strong title and thumbnail"], ["YouTube", "CapCut"]],
  ["newsletter", "Start a niche email newsletter", "Once you have readers, brands pay to put ads in your emails, and you earn from affiliate links and paid subscriptions.", "Sponsors want at least 1,000 readers, which takes months of weekly emails. Picking a narrow topic is what makes it grow.", 2, 0, "content", "$0 first month", "$0 (free up to a few thousand readers)", "Medium",
    ["Pick a narrow topic", "Set up a free newsletter", "Write issue #1", "Share it in 3 places your readers hang out"], ["beehiiv or Substack", "Canva"]],
  ["affblog", "Build an affiliate review website", "You write honest \"best X for Y\" reviews, and stores pay a commission when readers buy through your links.", "Google takes 3 to 6 months to send real traffic to a new site. Amazon's affiliate program closes your account if you get no sales within 180 days.", 3, 20, "content", "$0 first month", "~$12/year for a domain", "Medium",
    ["Pick a niche with products to review", "Buy a domain and set up a free site", "Write your first \"best X for Y\" post", "Join affiliate programs"], ["WordPress or Carrd", "Amazon Associates"]],
  ["pinaff", "Post Pinterest pins with affiliate links", "You design pins that link to products, and earn a commission when someone buys. Pins can send clicks for months after you post them.", "Pinterest is slow to build, usually 2 to 3 months before traffic grows. Some programs don't allow direct links, so read their rules.", 1, 0, "content", "$0–$30 first month", "$0", "Easy",
    ["Make a free Pinterest business account", "Join an affiliate program", "Design 5 pins in Canva", "Post 3 to 5 pins a day"], ["Pinterest", "Canva"]],
  ["community", "Start a paid online community", "Members pay monthly to join your private group for tips, accountability or a shared hobby.", "Nobody pays to join an empty room. Run it free first, then charge once people are getting real value.", 2, 0, "content", "$0–$100 first month", "$0 (the platform takes a cut)", "Medium",
    ["Pick a group you belong to", "Set up a free Discord or Whop", "Invite 10 people for free", "Add a paid tier after a few weeks"], ["Discord", "Whop"]],
  ["podcast", "Start a niche podcast", "Once you have listeners, sponsors pay per episode, and platforms share ad money. Old episodes keep getting played.", "Most podcasts stop before episode 10. Sponsors usually want a few hundred downloads per episode, so plan for a long game.", 2, 0, "content", "$0 first month", "$0 (phone mic is fine)", "Medium",
    ["Pick a narrow topic", "Plan 5 episode titles", "Record episode 1 on your phone", "Upload it free on Spotify for Creators"], ["Spotify for Creators", "Audacity"]],

  // ---------- Online stores: someone else makes and ships it ----------
  ["pod", "Sell print-on-demand shirts on Etsy", "You upload designs. When someone orders, a print company makes the shirt and ships it, and you keep the difference.", "You never touch a shirt, but you handle customer messages and the odd misprint. Profit per shirt is often $5 to $10. Etsy is 18+.", 2, 20, "store", "$0–$50 first month", "Etsy listing fees; each shirt is paid for when it sells", "Medium",
    ["Pick a niche with funny or proud fans", "Design 5 text-based shirts", "Connect Printify to Etsy", "Publish with mockups"], ["Printify", "Etsy"]],
  ["redbubble", "Upload designs to print-on-demand sites", "Sites like Redbubble print your designs on stickers, shirts and phone cases and ship them. You get a cut of each sale.", "The upload-and-forget dream is real, but the cut per sale is small, often $1 to $4. You need lots of designs.", 1, 0, "store", "$0–$20 first month", "$0", "Easy",
    ["Make an account on Redbubble", "Design 5 sticker designs", "Upload with good tags", "Add 5 new designs a week"], ["Redbubble", "Canva"]],
  ["kdp", "Publish journals and logbooks on Amazon", "Amazon prints each book when someone orders it and ships it. You get a royalty on every copy.", "Simple journals are crowded. Specific ones (\"Fishing log for kids\", \"Plant care journal\") sell better. Amazon checks designs, and KDP is 18+.", 2, 0, "store", "$0–$30 first month", "$0", "Easy",
    ["Find a specific journal idea on Amazon", "Design the inside pages", "Make a cover in Canva", "Upload it to Amazon KDP"], ["Amazon KDP", "Canva"]],
  ["coloring", "Publish a coloring book on Amazon", "Amazon prints and ships every copy. You earn a royalty each time it sells.", "You need to draw or design the pages yourself. AI images must be disclosed to Amazon and many buyers dislike them. KDP is 18+.", 3, 0, "store", "$0–$30 first month", "$0", "Medium",
    ["Pick a theme kids or adults love", "Draw or design 10 pages", "Make the cover", "Upload to KDP as a paperback"], ["Amazon KDP", "Canva or Procreate"]],
  ["dropship", "Start a dropshipping store", "You sell products online and a supplier ships them straight to the buyer. You never hold stock.", "Most stores fail. Ads cost money before you sell anything, shipping can be slow, and you handle every complaint. Test with a small budget and stop if it doesn't sell. Shopify is 18+.", 3, 20, "store", "$0–$100 first month", "Store plan trial, then monthly; ads extra", "Medium",
    ["Pick one product that solves a problem", "Start a Shopify trial", "Connect a supplier app", "Make 3 short videos about the product"], ["Shopify", "DSers or similar"]],

  // ---------- Apps and AI: build a little tool, charge for it ----------
  ["microsaas", "Build a tiny app people pay for", "Users pay a monthly subscription for a small tool that does one job well. You build it with no-code tools.", "Building it is the fun part. Most tiny apps die because nobody hears about them. Find people with the problem before you build.", 2, 0, "apps", "$0 first month", "$0 on free plans", "Medium",
    ["Find a problem people complain about", "Sketch the simplest fix", "Build a first version with no-code", "Show it to 10 people who have the problem"], ["Softr or Glide", "Stripe"]],
  ["aiapp", "Build a simple AI tool", "People pay per use or monthly for a tool that uses AI to do one job, like writing product titles or summarising lectures.", "AI usage costs you money per request, so charge more than it costs. Big apps copy good ideas fast, so pick a narrow audience.", 3, 20, "apps", "$0 first month", "$5–$20 in AI credits", "Medium",
    ["Pick one job for the AI", "Write and test the prompt", "Build the app with an AI app builder", "Share it in a group that needs it"], ["AI app builder", "Stripe"]],
  ["chromeext", "Make a Chrome extension", "People pay once or monthly for a browser add-on that saves them time.", "Google charges a one-time $5 fee to publish. You can build simple ones with AI help, but test them properly before you charge.", 3, 20, "apps", "$0 first month", "$5 one-time fee", "Medium",
    ["Pick an annoying task in the browser", "Ask an AI to help write the extension", "Test it on your own computer", "Publish it to the Chrome Web Store"], ["Chrome", "ChatGPT or Claude"]],
  ["toolsite", "Launch a free tool website with ads", "You build a free calculator or generator site, and ads pay you per visitor once traffic grows.", "Ads pay little per visitor, so you need lots of them. Google search traffic takes months to build. Ad networks need you to be 18+.", 2, 20, "apps", "$0 first month", "~$12/year for a domain", "Medium",
    ["Find a calculator people search for", "Build it with an AI helper or no-code", "Put it on a free host", "Apply for ads once you get traffic"], ["Carrd or Netlify", "Google AdSense"]],
  ["directory", "Build a niche directory website", "Businesses pay to be featured on your list (like \"vegan bakeries\" or \"AI tools for teachers\"), and you can add affiliate links too.", "A directory only has value once it's full and gets visitors. Plan to add listings for a few weeks before you charge anyone.", 3, 20, "apps", "$0 first month", "~$12/year for a domain", "Medium",
    ["Pick a niche with lots of small businesses or tools", "List 30 entries in a spreadsheet", "Turn it into a site with no-code", "Offer paid featured spots"], ["Google Sheets", "Softr or Carrd"]],
  ["framer", "Sell website templates", "Designers and small businesses pay per template on marketplaces like Framer. Every sale after the first is automatic.", "The marketplace reviews your template before it goes live, and they reject sloppy ones. You need a good eye for design.", 3, 0, "apps", "$0–$50 first month", "$0", "Medium",
    ["Look at the best-selling templates", "Pick a business type to design for", "Build a 3-page template", "Submit it to the marketplace"], ["Framer", "Figma"]],
];

/**
 * "Where this can go": a cautious monthly range for people who keep at it, shown
 * next to the first-month number so a $0 start doesn't read as a dead end.
 * These are our own conservative estimates. Always shown with "most earn less".
 */
const LATER: Record<string, [string, string]> = {
  templates: ["$100–$1,000", "6 to 12 months"],
  notion: ["$100–$1,000", "6 to 12 months"],
  planners: ["$100–$800", "6 to 12 months"],
  sheets: ["$100–$1,000", "6 to 12 months"],
  presets: ["$50–$500", "6 to 12 months"],
  ebook: ["$50–$500", "6 to 12 months"],
  course: ["$200–$2,000", "6 to 12 months"],
  prompts: ["$50–$300", "6 to 12 months"],
  wallart: ["$100–$800", "6 to 12 months"],
  tpt: ["$100–$1,000", "about a year"],
  beats: ["$100–$1,000", "about a year"],
  resumetpl: ["$100–$800", "6 to 12 months"],
  faceless: ["$100–$1,500", "6 to 12 months"],
  ytfaceless: ["$100–$2,000", "12 to 18 months"],
  newsletter: ["$200–$2,000", "about a year"],
  affblog: ["$100–$1,500", "12 to 18 months"],
  pinaff: ["$50–$500", "6 to 12 months"],
  community: ["$200–$2,000", "6 to 12 months"],
  podcast: ["$50–$500", "about a year"],
  pod: ["$100–$1,000", "6 to 12 months"],
  redbubble: ["$20–$200", "6 to 12 months"],
  kdp: ["$50–$500", "6 to 12 months"],
  coloring: ["$50–$500", "6 to 12 months"],
  dropship: ["$100–$1,500", "6 to 12 months"],
  microsaas: ["$100–$2,000", "about a year"],
  aiapp: ["$100–$1,500", "about a year"],
  chromeext: ["$50–$1,000", "about a year"],
  toolsite: ["$50–$1,000", "about a year"],
  directory: ["$100–$1,500", "about a year"],
  framer: ["$200–$2,000", "6 to 12 months"],
};


/**
 * Titles as they appear on the reel: dressed up in business jargon so they sound like a real venture.
 * The plain name stays in ROWS and is shown under the title once the idea lands, and the plan and the
 * numbers underneath stay exactly as honest as before. No title may promise or imply earnings.
 */
const TITLES: Record<string, string> = {
  templates: "Productize Design Assets on Etsy",
  notion: "Ship a Notion Workspace Product Line",
  planners: "Launch a Print-at-Home Planner Brand",
  sheets: "Monetize Spreadsheet Automation Systems",
  presets: "License a Signature Photo Preset Suite",
  ebook: "Publish a Micro-Ebook Knowledge Product",
  course: "Package Your Expertise into a Digital Course",
  prompts: "Engineer Premium AI Prompt Libraries",
  wallart: "Run a Digital Wall Art Micro-Brand",
  tpt: "Scale an EdTech Resource Storefront",
  beats: "License Your Beats as Royalty Assets",
  resumetpl: "Launch a Career-Branding Template Studio",
  faceless: "Deploy a Faceless TikTok Content Engine",
  ytfaceless: "Build a Faceless YouTube Media Asset",
  newsletter: "Grow a Sponsor-Backed Niche Newsletter",
  affblog: "Build an SEO Affiliate Authority Site",
  pinaff: "Run a Pinterest Affiliate Traffic Funnel",
  community: "Launch a Paid Membership Community",
  podcast: "Launch a Niche Podcast Media Brand",
  pod: "Launch a Print-on-Demand Apparel Label",
  redbubble: "Syndicate Designs Across POD Marketplaces",
  kdp: "Publish Low-Content Books on Amazon KDP",
  coloring: "Launch a Coloring Book Imprint on Amazon",
  dropship: "Launch a Zero-Inventory Ecommerce Brand",
  microsaas: "Launch a Micro-SaaS with Recurring Billing",
  aiapp: "Ship an AI-Powered Micro-Tool",
  chromeext: "Build a Monetized Chrome Extension",
  toolsite: "Launch an Ad-Monetized Utility Site",
  directory: "Build a Monetized Niche Directory",
  framer: "Sell Premium No-Code Website Templates",
};

export const IDEAS: Idea[] = ROWS.map(([id, name, how, real, time, budget, kind, earn, cost, diff, steps, tools]) => ({
  id, name: TITLES[id] ?? name, plain: name, how, real, time, budget, kind, earn, cost, diff, steps, tools,
  later: LATER[id]?.[0] ?? "", laterWhen: LATER[id]?.[1] ?? "",
}));

// Full plans for every idea live in guides.ts.
