import "server-only";
import type { Guide, GuideStep } from "@/lib/ideas";

// Full step-by-step plans, one per idea id. Every plan works fully online, from any country,
// and you never hold stock or ship anything yourself.
// Each plan: phases of steps (with time, sites and copy-paste scripts), how it makes money,
// and mistakes to avoid. Text in `d` and `mistakes` may use <b> only.
// Tone: the idea can sound exciting, but the plan is honest. It takes setup work, most
// first months earn little, and nothing here is guaranteed.

type Link = [string, string];
const L = {
  canva: ["Canva", "https://www.canva.com"] as Link,
  capcut: ["CapCut", "https://www.capcut.com"] as Link,
  carrd: ["Carrd", "https://carrd.co"] as Link,
  docs: ["Google Docs", "https://docs.google.com"] as Link,
  sheets: ["Google Sheets", "https://sheets.google.com"] as Link,
  tiktok: ["TikTok", "https://www.tiktok.com"] as Link,
  youtube: ["YouTube", "https://www.youtube.com"] as Link,
  ig: ["Instagram", "https://www.instagram.com"] as Link,
  reddit: ["Reddit", "https://www.reddit.com"] as Link,
  etsy: ["Etsy", "https://www.etsy.com"] as Link,
  etsySell: ["Etsy seller sign-up", "https://www.etsy.com/sell"] as Link,
  gumroad: ["Gumroad", "https://gumroad.com"] as Link,
  payhip: ["Payhip", "https://payhip.com"] as Link,
  pinterest: ["Pinterest", "https://www.pinterest.com"] as Link,
  pinBiz: ["Pinterest Business", "https://business.pinterest.com"] as Link,
  kdp: ["Amazon KDP", "https://kdp.amazon.com"] as Link,
  amazon: ["Amazon", "https://www.amazon.com"] as Link,
  notion: ["Notion", "https://www.notion.so"] as Link,
  stripe: ["Stripe payment links", "https://stripe.com/payments/payment-links"] as Link,
  linktree: ["Linktree", "https://linktr.ee"] as Link,
  pexels: ["Pexels (free clips)", "https://www.pexels.com/videos/"] as Link,
  audacity: ["Audacity (free)", "https://www.audacityteam.org"] as Link,
  chatgpt: ["ChatGPT", "https://chatgpt.com"] as Link,
  claude: ["Claude", "https://claude.ai"] as Link,
  softr: ["Softr", "https://www.softr.io"] as Link,
  glide: ["Glide", "https://www.glideapps.com"] as Link,
  netlify: ["Netlify", "https://www.netlify.com"] as Link,
  figma: ["Figma", "https://www.figma.com"] as Link,
  associates: ["Amazon Associates", "https://affiliate-program.amazon.com"] as Link,
};

/** The two steps every plan ends with. */
function getPaid(how: string): GuideStep[] {
  return [
    { t: "Get paid", d: how },
    {
      t: "Track every dollar",
      d: "Keep a simple sheet: date, what sold, amount, platform fees and anything you spent (ads, domain, tools). If this turns into regular income, you'll likely need to report it at tax time wherever you live.",
      go: [L.sheets],
    },
  ];
}
const UNDER18 = "If you're under 18, most of these platforms need a parent or guardian to own the account and the payouts.";
const ETSY_FEES = "Etsy charges <b>$0.20 per listing</b> plus a cut of each sale, and new shops in some countries pay a <b>one-time setup fee</b>. Gumroad and Payhip are free to start and take a cut only when you sell.";

export const GUIDES: Record<string, Guide> = {
  /* ======================= DIGITAL PRODUCTS ======================= */

  templates: {
    phases: [
      { when: "Right now", sub: "Find a niche that sells", steps: [
        { t: "Research what's already selling", min: "20 min",
          d: "On Etsy, search <b>\"Canva template instagram\", \"wedding menu template\", \"realtor flyer\"</b>. Open the best-sellers and look at review counts. Lots of reviews = people buy this.", go: [L.etsy] },
        { t: "Pick one narrow niche", min: "5 min", d: "Narrow wins: \"<b>Instagram story templates for nail techs</b>\" beats \"social media templates\"." },
      ] },
      { when: "Today", sub: "Make your first set", steps: [
        { t: "Design 3 templates in one style", min: "2 hrs",
          d: "Make 3 matching templates with <b>the same fonts and colours</b>. Use only free elements or ones you're allowed to resell, and don't copy someone else's design.", go: [L.canva] },
        { t: "Make the template link", min: "10 min",
          d: "In Canva: <b>Share → More → Template link</b>. Buyers get their own copy to edit. Put the link in a one-page PDF that says \"Click here to open your template\". That PDF is what the buyer downloads." },
        { t: "Make 3 listing images", min: "30 min", d: "Show the templates on a phone mockup, a \"what's included\" image, and one being edited. These images do the selling." },
      ] },
      { when: "This week", sub: "List it and let it run", steps: [
        { t: "List it", min: "30 min",
          d: `${ETSY_FEES} Use a title with the words buyers type: \"Nail Tech Instagram Story Templates, Editable in Canva\".`,
          go: [L.etsySell, L.gumroad] },
        { t: "Post a 15-second preview video", min: "20 min",
          d: "Screen-record yourself editing one template. Post it on TikTok and Pinterest with a link to the shop. Pins keep sending people for months.", go: [L.pinterest, L.tiktok] },
        { t: "Add one new set a week", d: "Shops with more listings get found more. Same niche, new designs. This is the part that makes it feel automatic later." },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Etsy and Gumroad deliver the file and pay out to your bank or PayPal on a schedule. ${UNDER18}`) },
    ],
    pricing: [["Single template", "One design", "$3–$6"], ["Set", "10–20 matching templates", "$10–$20"], ["Bundle", "Several sets together", "$20–$40"]],
    pricenote: "This is slow money. Expect your first sale in weeks, not days. It grows as you add listings.",
    mistakes: [
      "<b>Going too broad.</b> \"Instagram templates\" has thousands of shops. Pick a specific buyer.",
      "<b>Using elements you can't resell.</b> Check the licence, and never copy another seller.",
      "<b>Weak listing photos.</b> On Etsy, the first image is the whole ad.",
      "<b>Giving up after week one.</b> Most shops make $0 at first.",
    ],
  },

  notion: {
    phases: [
      { when: "Right now", sub: "Pick the job", steps: [
        { t: "See what people already buy", min: "15 min",
          d: "Browse <b>Notion's template gallery</b> and search Gumroad and Etsy for \"Notion template\". Note which ones have reviews and what job they do (study planner, habit tracker, content calendar, budget).", go: [["Notion templates", "https://www.notion.so/templates"], L.gumroad] },
        { t: "Pick one person and one job", min: "10 min",
          d: "\"<b>Exam revision planner for university students</b>\" or \"<b>Content calendar for small TikTok creators</b>\". The narrower, the easier it is to sell." },
      ] },
      { when: "Today", sub: "Build it", steps: [
        { t: "Build the template", min: "1–2 hrs",
          d: "Make a free Notion account and build it: a home page, 2 to 4 linked databases, and <b>example entries</b> so it doesn't look empty. Add a short \"Start here\" section explaining how to use it.", go: [L.notion] },
        { t: "Make the duplicate link", min: "5 min",
          d: "Click <b>Share → Publish</b>, then turn on <b>\"Allow duplicate as template\"</b>. Anyone with the link can copy it into their own Notion. You'll put this link behind the paywall." },
        { t: "Record a 30-second walkthrough", min: "15 min", d: "Screen-record yourself clicking through it. This video sells it better than any description." },
      ] },
      { when: "This week", sub: "List it", steps: [
        { t: "List it on Gumroad", min: "20 min",
          d: "Create a digital product, paste the duplicate link into the content area, add 3 screenshots and your video. Gumroad is free to start and takes a cut per sale. You can also submit it to Notion's own template gallery.", go: [L.gumroad] },
        { t: "Post where your buyers hang out", min: "20 min",
          d: "Post the walkthrough on TikTok, Pinterest and relevant Reddit communities (read each sub's rules on self-promotion first). Offer a <b>free lite version</b> to collect emails.", go: [L.tiktok, L.reddit] },
        { t: "Make a second template for the same buyer", d: "Then bundle the two. Bundles raise your average sale." },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Gumroad sends the link automatically and pays out to your bank or PayPal on a schedule. ${UNDER18}`) },
    ],
    pricing: [["Lite", "Free version for emails", "$0"], ["Full template", "The complete system", "$9–$19"], ["Bundle", "2–3 templates for one buyer", "$25–$39"]],
    pricenote: "Free versions are how most Notion sellers get found. The paid version adds the parts people want after trying it.",
    mistakes: [
      "<b>An empty template.</b> Fill it with example entries so buyers see how it works.",
      "<b>No instructions.</b> A short \"Start here\" page cuts refunds and questions.",
      "<b>Making it for everyone.</b> \"Life planner\" is crowded. \"Planner for nursing students\" isn't.",
      "<b>Never posting about it.</b> Gumroad doesn't bring buyers to you. Your videos do.",
    ],
  },

  planners: {
    phases: [
      { when: "Right now", sub: "Find your planner niche", steps: [
        { t: "Search Etsy for planner niches", min: "20 min",
          d: "Search \"<b>printable planner</b>\" plus a word: ADHD, nurse, teacher, budget, wedding, fitness, homeschool. Look for listings with lots of reviews <b>and</b> fewer than a few thousand results.", go: [L.etsy] },
        { t: "Write down what buyers praise and complain about", min: "10 min", d: "Read the reviews of the top 3. Complaints like \"wish it had a monthly view\" are your design brief." },
      ] },
      { when: "Today", sub: "Design the pages", steps: [
        { t: "Design 5 to 10 pages", min: "2 hrs",
          d: "In Canva, start from a <b>US Letter or A4</b> page. Make a cover, weekly view, daily view, a tracker and a notes page, all in <b>one font pair and one colour palette</b>.", go: [L.canva] },
        { t: "Export a print-ready PDF", min: "10 min", d: "Download as <b>PDF Print</b>. Print one page at home or check it at 100% zoom to make sure nothing is cut off at the edges." },
        { t: "Make 5 mockup images", min: "30 min", d: "Show the planner on a desk, the page list, a close-up, and \"instant download\" in big text. Canva has free mockup frames." },
      ] },
      { when: "This week", sub: "List it", steps: [
        { t: "Open your shop and list it", min: "30 min",
          d: `${ETSY_FEES} Upload the PDF as a digital file so Etsy sends it automatically. Use all 13 tags with phrases buyers search.`, go: [L.etsySell] },
        { t: "Make a size or colour variation", d: "A second colour version is a new listing with almost no extra work. More listings = more chances to be found." },
        { t: "Pin every listing", d: "Make 3 tall pins per planner linking to the listing. Pinterest is where planner buyers browse.", go: [L.pinterest] },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Etsy delivers the file and deposits sales to your bank on a schedule. ${UNDER18}`) },
    ],
    pricing: [["Single page set", "One tracker or weekly page", "$2–$4"], ["Full planner", "20–50 pages", "$6–$12"], ["Bundle", "Planner + matching trackers", "$12–$20"]],
    pricenote: "Low prices are normal here. Volume of listings, not price, is what grows this.",
    mistakes: [
      "<b>Copying a best-seller.</b> Use them for research only. Copying gets your shop shut down.",
      "<b>Pages that print badly.</b> Leave margins and test one page.",
      "<b>Generic titles.</b> \"Planner\" won't be found. \"ADHD Daily Planner Printable\" will.",
      "<b>One listing, then waiting.</b> Shops that list weekly get found; shops with 1 listing don't.",
    ],
  },

  sheets: {
    phases: [
      { when: "Right now", sub: "Pick a sheet people want", steps: [
        { t: "Find trackers that sell", min: "15 min",
          d: "Search Etsy for \"<b>Google Sheets budget</b>\", \"<b>habit tracker spreadsheet</b>\", \"<b>small business bookkeeping sheet</b>\". Note the features in the ones with hundreds of reviews.", go: [L.etsy] },
        { t: "Pick one", min: "5 min", d: "Choose a sheet you'd actually use. You'll test it better." },
      ] },
      { when: "Today", sub: "Build it", steps: [
        { t: "Build the sheet", min: "1–2 hrs",
          d: "Make an <b>input tab</b> (where buyers type), a <b>dashboard tab</b> (charts and totals that update by themselves) and a <b>how-to tab</b>. Protect the formula cells so buyers can't break them (Data → Protect sheets and ranges).", go: [L.sheets] },
        { t: "Test it like a buyer", min: "20 min", d: "Delete your test data, type in fresh numbers, and check every total. One broken formula means refunds." },
        { t: "Make a \"make a copy\" link", min: "5 min",
          d: "Share the file as \"anyone with the link can view\", then change the end of the link from <b>/edit</b> to <b>/copy</b>. Buyers who click it get their own copy." },
      ] },
      { when: "This week", sub: "List and promote", steps: [
        { t: "List it", min: "30 min",
          d: `Put the copy link in a one-page PDF and sell that PDF. ${ETSY_FEES}`, go: [L.gumroad, L.etsySell] },
        { t: "Make a 15-second demo video", d: "Type a number and show the chart move. That moment sells spreadsheets. Post it on TikTok and Pinterest.", go: [L.tiktok, L.pinterest] },
        { t: "Add an Excel version later", d: "Some buyers only use Excel. Offering both widens your market." },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`The platform sends the file and pays out on a schedule. ${UNDER18}`) },
    ],
    pricing: [["Simple tracker", "One job, one dashboard", "$5–$9"], ["Full system", "Budget + savings + debt", "$12–$25"], ["Business sheet", "Bookkeeping for a small business", "$19–$39"]],
    pricenote: "Business sheets sell for more because they save business owners time and money.",
    mistakes: [
      "<b>Unprotected formulas.</b> Buyers will type over them, then ask for a refund.",
      "<b>No instructions.</b> A how-to tab saves you from answering the same message 50 times.",
      "<b>Sharing the original file.</b> Always sell a /copy link, never edit access.",
      "<b>Ugly design.</b> Clean colours and a good dashboard are what people pay for.",
    ],
  },

  presets: {
    phases: [
      { when: "Right now", sub: "Pick your look", steps: [
        { t: "Pick one style", min: "10 min",
          d: "Look at what's trending on Instagram and Pinterest: <b>warm film, clean white, moody dark, golden hour</b>. Pick one look and one audience (travel, food, pets, fashion).", go: [L.pinterest, L.ig] },
        { t: "Get Lightroom mobile", min: "10 min", d: "The free <b>Lightroom</b> app on your phone can make and save presets.", go: [["Lightroom", "https://lightroom.adobe.com"]] },
      ] },
      { when: "Today", sub: "Make the presets", steps: [
        { t: "Edit 10 photos in the same style", min: "1 hr",
          d: "Use your own photos or free ones from Pexels or Unsplash. Adjust light, colour and grain until they look like one set. Use photos with <b>different lighting</b> so your presets work on more pictures.", go: [["Unsplash", "https://unsplash.com"]] },
        { t: "Save 5 presets", min: "15 min",
          d: "Save each look as a preset. Then export <b>one edited photo per preset as a DNG file</b>. Mobile buyers open the DNG in Lightroom and save it as a preset, so that's what you'll sell." },
        { t: "Make before/after images", min: "30 min", d: "Split images, half before and half after. These are your ads and listing photos.", go: [L.canva] },
      ] },
      { when: "This week", sub: "Sell it", steps: [
        { t: "List a 5-preset pack", min: "20 min",
          d: "Zip the DNG files plus a one-page PDF on how to install them. List it on Gumroad, Payhip or Etsy.", go: [L.gumroad, L.payhip, L.etsySell] },
        { t: "Post before/after videos", d: "A 7-second swipe from before to after works well on TikTok and Reels. Put the link in your bio.", go: [L.tiktok, L.ig] },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`The platform delivers the zip file and pays out on a schedule. ${UNDER18}`) },
    ],
    pricing: [["Single preset", "One look", "$2–$5"], ["Pack", "5 presets + install guide", "$8–$15"], ["Bundle", "3 packs", "$20–$30"]],
    pricenote: "Mobile + desktop versions in one pack can be priced higher.",
    mistakes: [
      "<b>Presets that only work on one photo.</b> Test them on 10 different photos.",
      "<b>Using photos you don't own in ads.</b> Use your own or free-licence photos.",
      "<b>No install guide.</b> Half of all buyers don't know how to add presets.",
      "<b>Too many styles at once.</b> One clear look builds a brand.",
    ],
  },

  ebook: {
    phases: [
      { when: "Right now", sub: "Pick a problem", steps: [
        { t: "Pick one problem you can solve", min: "15 min",
          d: "Something you know from real life: <b>a study method that worked, budgeting on a part-time job, getting into a sport, a game strategy, cooking cheap</b>. Specific beats broad." },
        { t: "Check Amazon for demand", min: "10 min", d: "Search your topic in the Kindle store. Books with reviews mean people buy it. If the top ones are bad or old, that's your opening.", go: [L.amazon] },
      ] },
      { when: "Today", sub: "Start writing", steps: [
        { t: "Outline 7 short chapters", min: "20 min",
          d: "Each chapter answers one question. Aim for <b>8,000 to 15,000 words</b> total. Short guides sell fine.", go: [L.docs] },
        { t: "Write chapter 1", min: "1 hr", d: "Write it in your own words. You can use AI to help outline or fix grammar, but <b>Amazon asks you to disclose AI-generated text</b>, and readers can tell." },
        { t: "Make a cover", min: "30 min", d: "Use the Kindle cover size in Canva. Big readable title, simple image. It must look good as a tiny thumbnail.", go: [L.canva] },
      ] },
      { when: "This week", sub: "Publish", steps: [
        { t: "Finish and proofread", d: "One chapter a day. Read it out loud once. Ask a friend to read it." },
        { t: "Upload to Amazon KDP", min: "45 min",
          d: "KDP is free and <b>18+</b>. Upload your document and cover, write a description and pick 7 keywords. Price between <b>$2.99 and $9.99</b> to get the 70% royalty option.", go: [L.kdp] },
        { t: "Also sell the PDF on Gumroad", d: "You keep more per sale and can link it from TikTok. Check KDP Select rules first: it requires the ebook to be exclusive to Amazon.", go: [L.gumroad] },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Amazon pays royalties monthly, about 60 days after the end of the month a sale happens. ${UNDER18}`) },
    ],
    pricing: [["Kindle ebook", "70% royalty band", "$2.99–$9.99"], ["PDF on Gumroad", "Direct sale", "$7–$15"], ["Paperback", "Printed by Amazon on order", "$9.99–$14.99"]],
    pricenote: "A paperback version is free to add on KDP. Amazon prints and ships it when someone orders.",
    mistakes: [
      "<b>Publishing raw AI text.</b> It reads badly, gets bad reviews and must be disclosed.",
      "<b>A homemade-looking cover.</b> People really do judge a book by it.",
      "<b>Writing for everyone.</b> \"Budgeting\" is huge. \"Budgeting on a student job\" can sell.",
      "<b>No one knows it exists.</b> Post tips from the book on TikTok with the link in bio.",
    ],
  },

  course: {
    phases: [
      { when: "Right now", sub: "Pick the skill", steps: [
        { t: "List skills people ask you about", min: "10 min",
          d: "Editing in CapCut, a game, a language, Excel, drawing, makeup, fitness basics, getting good grades in one subject. <b>Pick the one people already ask you for help with.</b>" },
        { t: "Pick one result", min: "10 min", d: "A course sells a result: \"<b>Edit your first viral-style TikTok in 1 hour</b>\", not \"Learn video editing\"." },
      ] },
      { when: "Today", sub: "Record lesson 1", steps: [
        { t: "Outline 5 short lessons", min: "20 min", d: "5 to 10 minutes each. Each lesson ends with the student doing one thing.", go: [L.docs] },
        { t: "Record lesson 1", min: "45 min",
          d: "Use your phone or a free screen recorder. Good sound matters more than good video: record somewhere quiet.", go: [["Loom", "https://www.loom.com"], L.capcut] },
      ] },
      { when: "This week", sub: "Put it up for sale", steps: [
        { t: "Upload to a course platform", min: "45 min",
          d: "Gumroad and Payhip both host courses on free plans and take a cut of each sale.", go: [L.gumroad, L.payhip] },
        { t: "Pre-sell before you finish", d: "Post lesson 1 for free on TikTok or YouTube and say the full course is coming. If people buy early, finish it. If nobody does, you've saved yourself weeks." },
        { t: "Collect reviews", d: "Give the first 5 buyers a discount in exchange for an honest review. Put their results on the sales page." },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`The platform takes the payment and gives buyers access. Payouts go to your bank or PayPal on a schedule. ${UNDER18}`) },
    ],
    pricing: [["Mini course", "5 lessons, one result", "$15–$29"], ["Full course", "15+ lessons + worksheets", "$49–$99"], ["With feedback", "Course + you review their work once", "$99–$149"]],
    pricenote: "Start with a mini course. It's faster to make and easier to sell.",
    mistakes: [
      "<b>Recording everything before anyone buys.</b> Pre-sell first.",
      "<b>Bad audio.</b> People forgive a shaky camera, not echo.",
      "<b>Promising income or results you can't control.</b> Promise skills, not money.",
      "<b>Lessons that are too long.</b> Short lessons get finished, and finished students leave reviews.",
    ],
  },

  prompts: {
    phases: [
      { when: "Right now", sub: "Pick the job", steps: [
        { t: "Pick one job people use AI for", min: "10 min",
          d: "Narrow and useful: <b>Etsy listing descriptions, real estate captions, study flashcards, YouTube scripts, cold emails for freelancers</b>." },
        { t: "Write and test 5 prompts", min: "20 min",
          d: "Write a prompt, run it, fix it until the result is actually good. Keep the ones that work every time.", go: [L.chatgpt, L.claude] },
      ] },
      { when: "Today", sub: "Build the pack", steps: [
        { t: "Get to 20 to 30 tested prompts", min: "1 hr", d: "Each one with a <b>[fill in the blank]</b> part and an example of the output it gives." },
        { t: "Put it in a clean format", min: "30 min", d: "A Notion page or a nicely designed PDF in Canva. Group prompts by task.", go: [L.notion, L.canva] },
      ] },
      { when: "This week", sub: "Sell it", steps: [
        { t: "List it on Gumroad", min: "20 min", d: "Free to list. Show 2 prompts free in the description so people see the quality.", go: [L.gumroad] },
        { t: "Post before/after results", d: "Show a bad AI answer vs the answer your prompt gets. Post it on TikTok, X and in communities for your buyer (read the rules first).", go: [L.tiktok, L.reddit] },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Gumroad delivers the pack and pays out on a schedule. ${UNDER18}`) },
    ],
    pricing: [["Mini pack", "10 prompts, one task", "$5"], ["Full pack", "30 prompts + examples", "$9–$19"], ["Bundle", "3 packs for one profession", "$25–$39"]],
    pricenote: "Packs for a specific profession sell for more than general ones.",
    mistakes: [
      "<b>Untested prompts.</b> One bad result in a buyer's hands means a refund.",
      "<b>\"10,000 prompts\" packs.</b> Buyers know those are junk.",
      "<b>Copying other people's packs.</b> Write your own.",
      "<b>Not showing results.</b> The output sells the pack, not the prompt.",
    ],
  },

  wallart: {
    phases: [
      { when: "Right now", sub: "Spot what's selling", steps: [
        { t: "Find a trending style", min: "20 min",
          d: "Search Etsy for \"<b>printable wall art</b>\" and sort by best-selling ideas: abstract shapes, retro posters, line art, quotes, kids' room prints, kitchen prints. Pick one style and one room.", go: [L.etsy, L.pinterest] },
      ] },
      { when: "Today", sub: "Design a set", steps: [
        { t: "Design a set of 3 prints", min: "1 hr",
          d: "Sets of 3 sell better than singles. Same colours, same style. Use only elements with a licence that allows selling, and don't copy artists.", go: [L.canva] },
        { t: "Export in 5 print sizes", min: "20 min",
          d: "Buyers print at home or at a print shop. Export high-resolution files in the common ratios: <b>2:3, 3:4, 4:5, 11x14 and A-series (ISO)</b>." },
        { t: "Make room mockups", min: "20 min", d: "Show your prints on a wall above a sofa or bed. Canva has free frame mockups." },
      ] },
      { when: "This week", sub: "List and pin", steps: [
        { t: "List it", min: "30 min", d: `${ETSY_FEES} Say clearly \"<b>digital download, no physical item shipped</b>\" so nobody expects a poster in the mail.`, go: [L.etsySell] },
        { t: "Pin it", d: "Make 3 pins per set. Wall art is one of the biggest things people save on Pinterest.", go: [L.pinterest] },
        { t: "Add 2 new sets a week", d: "Wall art sells on volume. Keep the same style so your shop looks like a brand." },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Etsy delivers the files and deposits sales on a schedule. ${UNDER18}`) },
    ],
    pricing: [["Single print", "One design, all sizes", "$3–$5"], ["Set of 3", "Matching prints", "$7–$12"], ["Gallery bundle", "6–9 prints", "$15–$20"]],
    pricenote: "Low price, zero delivery cost. Every sale after the first is profit, minus fees.",
    mistakes: [
      "<b>Low-resolution files.</b> They print blurry and get 1-star reviews.",
      "<b>Not saying it's digital.</b> Some buyers expect a poster. Say it in the title and first photo.",
      "<b>Copying famous artists or brands.</b> It's infringement and gets listings removed.",
      "<b>Random styles.</b> A shop with one look sells better than a mix.",
    ],
  },

  tpt: {
    phases: [
      { when: "Right now", sub: "Pick your corner", steps: [
        { t: "Pick a grade and a topic", min: "15 min",
          d: "Browse Teachers Pay Teachers best-sellers for one grade. Pick a topic you understand well: <b>fractions for grade 4, French verbs, reading comprehension, science vocab</b>.", go: [["Teachers Pay Teachers", "https://www.teacherspayteachers.com"]] },
        { t: "Read what teachers want", min: "10 min", d: "Read reviews on top products. Teachers love <b>no-prep, print-and-go</b> and answer keys." },
      ] },
      { when: "Today", sub: "Make your first pack", steps: [
        { t: "Make a 5-page worksheet pack", min: "2 hrs",
          d: "Clear instructions, a cover page, the worksheets, and an <b>answer key</b>. Use fonts and clip art you're allowed to use commercially.", go: [L.canva, ["Google Slides", "https://slides.google.com"]] },
        { t: "Make a free 1-page sample", min: "20 min", d: "Free products get downloads, reviews and followers, which help your paid ones show up." },
      ] },
      { when: "This week", sub: "Open your store", steps: [
        { t: "Sign up as a seller", min: "20 min", d: "The <b>Basic</b> seller plan is free but keeps a smaller share of each sale; Premium costs a yearly fee and pays more. Sellers must be <b>18+</b>." },
        { t: "Upload with a preview", min: "30 min", d: "Add a preview PDF showing 2 to 3 pages, a good title (grade + topic + type) and the right tags." },
        { t: "Make one new resource a week", d: "TpT stores grow slowly but last. Resources can sell for years every back-to-school season." },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid("TpT pays out monthly to PayPal or your bank once you pass the minimum.") },
    ],
    pricing: [["Freebie", "1-page sample", "$0"], ["Worksheet pack", "5–10 pages + key", "$3–$6"], ["Unit bundle", "A full topic", "$10–$25"]],
    pricenote: "Back-to-school (August–September) and January are the busiest months.",
    mistakes: [
      "<b>No answer key.</b> Teachers will leave a bad review.",
      "<b>Using clip art without a commercial licence.</b> Check the terms for every image.",
      "<b>Mistakes in the content.</b> Teachers find every typo. Check twice.",
      "<b>No free product.</b> Freebies are how new stores get found.",
    ],
  },

  beats: {
    phases: [
      { when: "Right now", sub: "Pick your best work", steps: [
        { t: "Pick your 5 best beats", min: "20 min",
          d: "Only beats that are <b>finished and mixed</b>. Only use samples you're allowed to use; uncleared samples can get your beats taken down.", go: [["BandLab (free)", "https://www.bandlab.com"]] },
      ] },
      { when: "Today", sub: "Upload", steps: [
        { t: "Set up a beat store", min: "45 min",
          d: "BeatStars lets you license the same beat to many artists. Set a <b>basic lease</b> (MP3), a <b>premium lease</b> (WAV) and an <b>exclusive</b> price. The free plan has upload limits.", go: [["BeatStars", "https://www.beatstars.com"]] },
        { t: "Tag and title them well", min: "20 min", d: "Use the words artists search: genre, mood, \"type beat\" and BPM." },
      ] },
      { when: "This week", sub: "Get heard", steps: [
        { t: "Post 15-second previews", d: "TikTok, Instagram and YouTube Shorts. Show the beat playing with a visual.", go: [L.tiktok, L.youtube] },
        { t: "Message artists who'd fit", d: "Find small artists in your style and send one beat, not a whole list.",
          script: "Yo [name], your track [song] goes hard. I made a beat I think fits your sound: [link]. Free to try. If you want to record on it, leases are on my page. No pressure!" },
        { t: "Upload new beats every week", d: "Your catalogue is the business. Every beat is another thing that can sell while you sleep, once people find you." },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`BeatStars pays out to PayPal or your bank. ${UNDER18}`) },
    ],
    pricing: [["Basic lease", "MP3, limited streams", "$20–$40"], ["Premium lease", "WAV + stems", "$50–$100"], ["Exclusive", "Full rights", "$200+"]],
    pricenote: "It usually takes many uploads before the first sale. Post consistently.",
    mistakes: [
      "<b>Uncleared samples.</b> They get beats taken down and cause disputes.",
      "<b>Unmixed beats.</b> Artists pass on beats that sound unfinished.",
      "<b>No tags.</b> Artists find beats by searching.",
      "<b>Spamming links.</b> One fitting beat per artist works better.",
    ],
  },

  resumetpl: {
    phases: [
      { when: "Right now", sub: "Pick who it's for", steps: [
        { t: "Pick a job type", min: "15 min",
          d: "Search Etsy for \"<b>resume template</b>\" plus a job: nurse, teacher, first job, software, student. Pick one where the top listings look dated.", go: [L.etsy] },
      ] },
      { when: "Today", sub: "Design it", steps: [
        { t: "Design a 1-page resume and cover letter", min: "1–2 hrs",
          d: "Clean, easy to read, and <b>friendly to job-site scanners</b>: real text (not images), standard headings, no tables for key info. Fill it with realistic example content.", go: [L.canva, L.docs] },
        { t: "Make copy links", min: "10 min",
          d: "Canva: <b>Share → More → Template link</b>. Google Docs: share as view-only and change <b>/edit</b> to <b>/copy</b> in the link. Offer both if you can." },
        { t: "Make listing images", min: "20 min", d: "Show the full page, a close-up, \"what's included\" and \"edit in Canva or Google Docs\"." },
      ] },
      { when: "This week", sub: "List it", steps: [
        { t: "List it", min: "30 min", d: `${ETSY_FEES}`, go: [L.etsySell, L.gumroad] },
        { t: "Post a \"resume glow-up\" video", d: "Before/after of a messy resume turned clean in your template. Post on TikTok and LinkedIn.", go: [L.tiktok, ["LinkedIn", "https://www.linkedin.com"]] },
        { t: "Make 3 more designs", d: "Same buyer, different styles: modern, simple, bold." },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`The platform delivers the file and pays out on a schedule. ${UNDER18}`) },
    ],
    pricing: [["Resume", "1-page template", "$5–$9"], ["Resume + letter", "Matching cover letter", "$8–$14"], ["Career bundle", "Resume, letter, references page", "$12–$20"]],
    pricenote: "Back-to-school and January (new-year job hunting) are the busy seasons.",
    mistakes: [
      "<b>Fancy layouts scanners can't read.</b> Pretty but unreadable resumes get rejected.",
      "<b>Copying another seller's design.</b> It's easy to spot and gets reported.",
      "<b>No example text.</b> Buyers want to see how to fill it in.",
      "<b>Image-only files.</b> Buyers must be able to edit the text.",
    ],
  },

  /* ======================= CONTENT ======================= */

  faceless: {
    phases: [
      { when: "Right now", sub: "Pick your page", steps: [
        { t: "Choose one niche", min: "10 min",
          d: "Pick something people save and share: <b>money tips, study hacks, AI tools, gaming clips you made, motivational quotes, phone tricks</b>. One niche only, so TikTok knows who to show it to." },
        { t: "Set up the account", min: "10 min",
          d: "New account with a clear name and bio that says what people get (\"Daily AI tools that save you hours\"). Switch to a <b>Business or Creator account</b> to see stats.", go: [L.tiktok] },
      ] },
      { when: "Today", sub: "Post your first 3", steps: [
        { t: "Make 3 videos without your face", min: "45 min",
          d: "Use <b>screen recordings, text on screen, stock clips or slideshows</b> with a voiceover or trending sound. Only use clips and music you're allowed to use. CapCut has free stock footage and sounds.", go: [L.capcut, L.pexels] },
        { t: "Hook in the first second", min: "10 min",
          d: "Start with the payoff: <b>\"This free app writes your essay outline in 10 seconds.\"</b> Then show it." },
      ] },
      { when: "This week", sub: "Grow it", steps: [
        { t: "Post 1 to 3 times a day", d: "Same times every day. Keep what gets views and drop what doesn't. Check your stats every 3 days." },
        { t: "Add a way to earn", d: "Once you get steady views, add <b>affiliate links</b> for apps and online tools you actually use, or your own digital product. Put them in a free link-in-bio page. Say clearly that it's an affiliate link.", go: [L.linktree] },
        { t: "Sell shoutouts", d: "At a few thousand followers, other pages and small apps will pay for a mention. DM pages in your niche with your stats.",
          script: "Hey! I run [page], a [niche] page with [X] followers and about [Y] views per video. I do paid shoutouts for apps and pages that fit my audience: $[price] for one video. Want me to send examples?" },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Affiliate programs pay out monthly to PayPal or your bank. For shoutouts, ask for payment <b>before</b> you post. ${UNDER18}`) },
    ],
    pricing: [["Affiliate link", "Per sale or sign-up", "$1–$50"], ["Shoutout", "One post or story", "$10–$50 to start"], ["Creator Rewards", "18+, 10k followers", "Varies"]],
    pricenote: "Shoutout prices go up with your average views, not your follower count.",
    mistakes: [
      "<b>Switching niches.</b> Pick one and stick to it for 30 days.",
      "<b>Using clips you don't own.</b> Reposting other people's videos gets pages banned.",
      "<b>Hiding affiliate links.</b> Always say when you earn from a link.",
      "<b>Quitting at day 10.</b> Most pages take weeks before one video takes off.",
    ],
  },

  ytfaceless: {
    phases: [
      { when: "Right now", sub: "Pick a topic with legs", steps: [
        { t: "Pick a topic for 50 videos", min: "15 min",
          d: "Good faceless topics: <b>explainers (history, science, money), tutorials (apps, games, Excel), top-10 lists, story narration, study-with-me</b>. If you can't list 20 video ideas in 10 minutes, pick another topic." },
        { t: "Study 3 channels in that topic", min: "15 min", d: "Look at their most-viewed videos. Note the titles and thumbnails. Don't copy them; learn what people click.", go: [L.youtube] },
      ] },
      { when: "Today", sub: "Make video 1", steps: [
        { t: "Write a script", min: "30 min", d: "Open with the payoff in the first 10 seconds. Aim for <b>5 to 8 minutes</b>. Write it yourself; AI can help outline.", go: [L.docs] },
        { t: "Record your voice and footage", min: "1 hr",
          d: "Record the voiceover on your phone in a quiet room. Add screen recordings, slides, or free stock clips. <b>Reused clips from other channels won't get you paid</b>: YouTube rejects \"reused content\".", go: [L.capcut, L.pexels, L.audacity] },
        { t: "Make a thumbnail and title", min: "20 min", d: "3 words or fewer on the thumbnail, big and bright. Title = the promise of the video.", go: [L.canva] },
      ] },
      { when: "This week", sub: "Build the library", steps: [
        { t: "Upload 2 to 3 videos a week", d: "Every video you upload can get found in search for years. That's what makes it feel like it runs by itself later." },
        { t: "Post Shorts from each video", d: "Cut 2 to 3 short clips per long video. Shorts bring new subscribers fast." },
        { t: "Add affiliate links early", d: "You don't need ad money to start earning. Link the tools you show in your description and say they're affiliate links." },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Once you join the YouTube Partner Program, AdSense pays you monthly. Affiliate programs pay separately. ${UNDER18}`) },
    ],
    pricing: [["Affiliate links", "Tools in your description", "$1–$50 per sale"], ["Ad revenue", "After 1,000 subs + 4,000 hours", "Varies a lot by topic"], ["Sponsors", "A mention in one video", "$50+ once you have views"]],
    pricenote: "Money and tech topics pay far more per view than gaming or entertainment.",
    mistakes: [
      "<b>Reuploading other people's clips.</b> No monetisation, and possible strikes.",
      "<b>AI voice + AI script with no effort.</b> YouTube and viewers both reject it.",
      "<b>Giving up at video 10.</b> Most channels need 30 to 50 videos before one takes off.",
      "<b>Bad audio.</b> People click away from echo in the first 5 seconds.",
    ],
  },

  newsletter: {
    phases: [
      { when: "Right now", sub: "Pick your topic", steps: [
        { t: "Pick a narrow topic", min: "15 min",
          d: "Something you'd happily read about every week: <b>AI tools for students, cheap travel deals from your city, new indie games, sneaker drops, side hustle news</b>. Narrow topics grow faster and sponsors pay more for them." },
        { t: "Name it", min: "10 min", d: "Short and clear: \"<b>The Weekly Drop</b>\", \"<b>AI for Class</b>\"." },
      ] },
      { when: "Today", sub: "Launch it", steps: [
        { t: "Set up a free newsletter", min: "20 min",
          d: "beehiiv and Substack are free to start. beehiiv has a built-in ad network once you grow; Substack lets you charge for subscriptions.", go: [["beehiiv", "https://www.beehiiv.com"], ["Substack", "https://substack.com"]] },
        { t: "Write issue #1", min: "1 hr", d: "Same format every week: <b>3 to 5 short items</b>, each with one line of why it matters. Readable in 3 minutes." },
      ] },
      { when: "This week", sub: "Get readers", steps: [
        { t: "Share it in 3 places", d: "TikTok tips with \"I send these every week, link in bio\", relevant Reddit and Discord communities (check their rules), and friends who'd care.", go: [L.tiktok, L.reddit] },
        { t: "Send every week, same day", d: "Consistency is what builds the list. Missing weeks kills it." },
        { t: "Pitch your first sponsor at ~1,000 readers", d: "Small brands and apps in your niche will pay for a short ad. Share your open rate, it matters more than list size.",
          script: "Hi [name], I run [newsletter], a weekly email about [topic] read by [X] people ([Y]% open rate). Your [product] is a great fit for my readers. I offer one sponsored spot per issue for $[price]. Want me to send the details?" },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Sponsors pay you directly (invoice before the issue goes out). beehiiv and Substack pay platform earnings monthly. ${UNDER18}`) },
    ],
    pricing: [["Affiliate links", "Tools you mention", "Per sale"], ["Sponsor spot", "One ad in one issue", "$25–$100 per 1,000 readers"], ["Paid tier", "Bonus issues for subscribers", "$3–$8/month"]],
    pricenote: "Sponsor rates depend on how many people open your emails, not just how many signed up.",
    mistakes: [
      "<b>A topic that's too broad.</b> \"Tech news\" competes with giant newsletters.",
      "<b>Buying email lists.</b> It's against the rules and wrecks your delivery.",
      "<b>Skipping weeks.</b> Readers forget you and unsubscribe.",
      "<b>Hiding sponsored content.</b> Always label ads as sponsored.",
    ],
  },

  affblog: {
    phases: [
      { when: "Right now", sub: "Pick your niche", steps: [
        { t: "Pick a niche with products to review", min: "20 min",
          d: "You need products people compare before buying: <b>desk setups, study gadgets, beginner cameras, gaming accessories, home office, pet tech</b>. Pick something you know or love." },
        { t: "Find 10 \"best X for Y\" searches", min: "10 min", d: "Type \"best [product] for\" into Google and note the suggestions. Each is a future post: \"best headphones for studying\"." },
      ] },
      { when: "Today", sub: "Set up the site", steps: [
        { t: "Buy a domain and set up the site", min: "1 hr",
          d: "A domain costs about $12 a year. A free WordPress.com site or a simple builder works to start; you can move later.", go: [["WordPress.com", "https://wordpress.com"], L.carrd] },
        { t: "Write your first post", min: "1–2 hrs",
          d: "\"Best X for Y\": compare 3 to 5 products honestly, with who each is for and real pros and cons. <b>Only recommend things you'd actually tell a friend to buy.</b>" },
      ] },
      { when: "This week", sub: "Join programs and publish", steps: [
        { t: "Join affiliate programs", min: "30 min",
          d: "Amazon Associates is the easiest (it needs 3 sales within 180 days or the account closes). Many brands have their own programs on Impact or ShareASale. Most are <b>18+</b>.", go: [L.associates, ["Impact", "https://impact.com"]] },
        { t: "Add a disclosure", d: "Put \"I may earn a commission from links on this page\" at the top of every post. It's required." },
        { t: "Publish 2 posts a week", d: "Google takes months to trust a new site. Sites with 30+ helpful posts start getting steady traffic, and old posts keep earning." },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Affiliate programs pay monthly, usually 60 days after the sale, to your bank or PayPal. ${UNDER18}`) },
    ],
    pricing: [["Amazon link", "Commission per sale", "1–10% of the price"], ["Brand program", "Per sale or sign-up", "$5–$100"], ["Display ads", "Once you have traffic", "Per 1,000 visitors"]],
    pricenote: "Software and service programs often pay much more per sale than physical products.",
    mistakes: [
      "<b>Fake reviews.</b> Readers and Google both punish them.",
      "<b>No disclosure.</b> It's required by law in many places and by every program.",
      "<b>Pure AI posts.</b> Google ranks helpful, first-hand content.",
      "<b>Expecting traffic in month one.</b> Plan for 3 to 6 months.",
    ],
  },

  pinaff: {
    phases: [
      { when: "Right now", sub: "Set up", steps: [
        { t: "Make a Pinterest business account", min: "10 min", d: "Free. It gives you stats and lets you claim a website later.", go: [L.pinBiz] },
        { t: "Pick a niche people shop on Pinterest", min: "10 min", d: "<b>Home decor, fashion, beauty, kitchen gadgets, kids' rooms, desk setups</b>. These are what people save and buy." },
        { t: "Join an affiliate program", min: "10 min",
          d: "Start with a program that allows Pinterest links. Some don't allow direct links, so read each program's rules. Most need you to be <b>18+</b>.", go: [L.associates, ["Etsy affiliates (Awin)", "https://www.etsy.com/affiliates"]] },
      ] },
      { when: "Today", sub: "Make your first pins", steps: [
        { t: "Design 5 tall pins", min: "45 min", d: "<b>1000 × 1500 px</b>. A clear product image (use the brand's official images where allowed) and a short title like \"5 Desk Gadgets Under $30\".", go: [L.canva] },
        { t: "Write keyword titles", min: "15 min", d: "Pinterest works like a search engine. Use the words people type: \"small bedroom ideas\", \"aesthetic desk setup\"." },
      ] },
      { when: "This week", sub: "Build the machine", steps: [
        { t: "Post 3 to 5 pins a day", d: "Schedule them all at once with Pinterest's free scheduler. Pins can keep getting clicks for months." },
        { t: "Add a disclosure", d: "Add \"#affiliate\" or \"I earn from qualifying purchases\" to each pin description." },
        { t: "Double down on winners", d: "After 3 weeks, check which pins get clicks. Make 5 new designs of the winners." },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Affiliate programs pay monthly to your bank or PayPal. ${UNDER18}`) },
    ],
    pricing: [["Product link", "Commission per sale", "1–10%"], ["Digital product link", "Higher commissions", "20–50%"], ["Your own product", "Link your own templates", "100% minus fees"]],
    pricenote: "Pinterest is a slow build. Most accounts see real traffic after 2 to 3 months of daily pins.",
    mistakes: [
      "<b>Breaking program rules.</b> Some don't allow direct links on Pinterest.",
      "<b>No disclosure.</b> Always say it's an affiliate link.",
      "<b>Square images.</b> Tall pins get far more space in the feed.",
      "<b>Stopping after a week.</b> Pinterest rewards accounts that pin daily for months.",
    ],
  },

  community: {
    phases: [
      { when: "Right now", sub: "Pick your people", steps: [
        { t: "Pick a group you already belong to", min: "15 min",
          d: "People pay to be around others like them: <b>beginner investors, students studying for one exam, a game's ranked players, new runners, Etsy sellers</b>. You need to know the topic." },
        { t: "Decide what members get", min: "10 min", d: "One clear reason to join: <b>weekly challenges, daily tips, accountability check-ins, feedback on work</b>." },
      ] },
      { when: "Today", sub: "Set it up", steps: [
        { t: "Set up a free Discord or Whop", min: "30 min",
          d: "Discord is free; you can add paid roles later. Whop is free to start and handles payments for you for a small cut.", go: [["Discord", "https://discord.com"], ["Whop", "https://whop.com"]] },
        { t: "Create 4 channels", min: "15 min", d: "<b>#start-here, #wins, #weekly-challenge, #questions</b>. Fewer channels keep it from feeling empty." },
        { t: "Invite 10 people for free", min: "15 min", d: "Friends, people who comment on your posts, people in public groups who ask good questions.",
          script: "Hey! I'm starting a small group for [people] to [goal]. Weekly challenges and check-ins, totally free for the first members. Want an invite?" },
      ] },
      { when: "This week", sub: "Make it worth paying for", steps: [
        { t: "Show up every day", d: "Post one prompt or tip a day and reply to everyone. The first members only stay if it's active." },
        { t: "Add a paid tier after a few weeks", d: "Keep a free area and add a paid one with the best stuff. Founding members can get a lower price for life." },
        { t: "Collect wins", d: "Screenshot member wins (with permission). That's your best advertising." },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Whop or Discord pays out monthly. ${UNDER18}`) },
    ],
    pricing: [["Free tier", "Public channels", "$0"], ["Member", "Challenges + private channels", "$5–$15/month"], ["Founding member", "Lifetime price lock", "$3–$9/month"]],
    pricenote: "50 members at $10 a month is $500 a month, but getting to 50 paying members takes most people months.",
    mistakes: [
      "<b>Charging on day one.</b> Prove value for free first.",
      "<b>Too many channels.</b> 20 empty channels feel dead.",
      "<b>Disappearing.</b> A community without its host fades fast.",
      "<b>Promising income.</b> Never promise members they'll make money.",
    ],
  },

  podcast: {
    phases: [
      { when: "Right now", sub: "Pick the show", steps: [
        { t: "Pick a narrow topic", min: "15 min",
          d: "A topic you could talk about for 50 episodes: <b>one game, one sports team, true stories from history, money for students, anime reviews</b>. No face needed." },
        { t: "Plan 5 episode titles", min: "10 min", d: "Titles people would search: \"<b>Is [game] worth playing in 2026?</b>\"." },
      ] },
      { when: "Today", sub: "Record episode 1", steps: [
        { t: "Record on your phone", min: "45 min",
          d: "A quiet room with soft things around you (a closet works). Hold the phone a hand's width from your mouth. Aim for <b>15 to 30 minutes</b>.", go: [L.audacity] },
        { t: "Make cover art", min: "20 min", d: "Square, 3000 × 3000 px, show name readable at a tiny size.", go: [L.canva] },
        { t: "Upload for free", min: "15 min", d: "Spotify for Creators hosts podcasts free and sends your show to other apps too.", go: [["Spotify for Creators", "https://creators.spotify.com"]] },
      ] },
      { when: "This week", sub: "Grow it", steps: [
        { t: "Post clips", d: "Cut 3 short clips per episode for TikTok and Shorts with captions. That's where new listeners come from.", go: [L.capcut, L.tiktok] },
        { t: "Release on the same day every week", d: "Old episodes keep getting found as your library grows." },
        { t: "Pitch sponsors at a few hundred downloads per episode",
          script: "Hi [name], I host [show], a weekly podcast about [topic] with about [X] downloads per episode. My listeners are [who]. I'd love to read a short ad for [product]. Here are my stats: [link]. Interested?" },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Sponsors pay you directly. Platform payouts go to your bank monthly once you qualify. ${UNDER18}`) },
    ],
    pricing: [["Affiliate code", "Listeners use your link", "Per sale"], ["Sponsor read", "60-second ad", "$15–$25 per 1,000 downloads"], ["Listener support", "Paid bonus episodes", "$3–$5/month"]],
    pricenote: "Most podcasts earn little in year one. Clips on TikTok are how small shows grow.",
    mistakes: [
      "<b>Stopping before episode 10.</b> That's where most podcasts die.",
      "<b>Echo.</b> Record in a small room with soft things around you.",
      "<b>Using music you don't own.</b> Use free-licence music only.",
      "<b>A topic that's too broad.</b> Narrow shows get found.",
    ],
  },

  /* ======================= ONLINE STORES ======================= */

  pod: {
    phases: [
      { when: "Right now", sub: "Pick your fans", steps: [
        { t: "Pick a niche with proud or funny fans", min: "15 min",
          d: "People buy shirts that say who they are: <b>nurses, teachers, gamers, dog breeds, fishing, gym, a specific hobby</b>. Search Etsy for \"[niche] shirt\" and look at best-sellers.", go: [L.etsy] },
        { t: "Avoid anything trademarked", min: "5 min", d: "No team names, brands, characters, song lyrics or celebrity names. Those get removed and can get you sued." },
      ] },
      { when: "Today", sub: "Design and connect", steps: [
        { t: "Design 5 text-based shirts", min: "1 hr",
          d: "Text designs are easiest and sell well. Transparent PNG, <b>4500 × 5400 px</b>. Check the fonts allow commercial use.", go: [L.canva] },
        { t: "Connect Printify to Etsy", min: "30 min",
          d: `Printify is free. When an order comes in, they print and ship it. ${ETSY_FEES}`, go: [["Printify", "https://printify.com"], L.etsySell] },
        { t: "Pick a print provider and price", min: "15 min", d: "Choose a provider with good reviews close to your buyers. Price so you make <b>$5 to $10</b> per shirt after costs and fees." },
      ] },
      { when: "This week", sub: "Publish and promote", steps: [
        { t: "Publish with mockups", min: "30 min", d: "Use Printify's mockups. Lifestyle mockups (worn by someone) sell better than flat ones." },
        { t: "Order one sample", d: "Optional but smart: order one shirt to check quality before customers do." },
        { t: "Add designs every week", d: "Print-on-demand is a numbers game. Shops with 50+ designs get found much more often." },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Printify charges your card for each order when it comes in, and Etsy pays you the sale. Keep a small buffer so the first orders don't catch you short. ${UNDER18}`) },
    ],
    pricing: [["T-shirt", "Your profit after costs", "$5–$10"], ["Hoodie", "Your profit after costs", "$10–$15"], ["Mug or tote", "Your profit after costs", "$4–$8"]],
    pricenote: "Price by the profit you want, not by the cheapest shop you see.",
    mistakes: [
      "<b>Trademarks.</b> The fastest way to get your shop closed.",
      "<b>Pricing too low.</b> Fees add up. Check your profit per sale.",
      "<b>Ignoring customer messages.</b> You don't ship it, but you're still the shop.",
      "<b>5 designs, then waiting.</b> Volume matters here.",
    ],
  },

  redbubble: {
    phases: [
      { when: "Right now", sub: "Get set up", steps: [
        { t: "Make an artist account", min: "10 min",
          d: "Redbubble and TeePublic are free to join. They handle the printing, shipping, customer service and returns. Some sites deduct an account fee from earnings on their basic tier, so read the current terms.", go: [["Redbubble", "https://www.redbubble.com"], ["TeePublic", "https://www.teepublic.com"]] },
        { t: "See what sells", min: "15 min", d: "Browse trending stickers and shirts. Niche jokes and hobby designs sell; generic quotes don't." },
      ] },
      { when: "Today", sub: "Upload your first 5", steps: [
        { t: "Design 5 sticker designs", min: "1 hr", d: "Bold, simple, readable small. Transparent PNG, high resolution.", go: [L.canva] },
        { t: "Upload with good tags", min: "20 min", d: "Title and tags are how people find you. Use the exact words a fan would search: \"<b>funny nurse sticker</b>\", \"<b>cat mom gift</b>\"." },
      ] },
      { when: "This week", sub: "Build your catalogue", steps: [
        { t: "Upload 5 new designs a week", d: "Each design goes on dozens of products automatically. Your catalogue is the business." },
        { t: "Share your best ones", d: "Post your designs on Pinterest and TikTok with a link to your shop.", go: [L.pinterest, L.tiktok] },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`The site pays your share monthly to PayPal or your bank. ${UNDER18}`) },
    ],
    pricing: [["Sticker", "Your cut per sale", "$0.30–$1"], ["T-shirt", "Your cut per sale", "$2–$4"], ["Raised margin", "You set a higher margin", "Fewer sales, more each"]],
    pricenote: "Small cuts add up only with lots of designs. Think 100+ uploads.",
    mistakes: [
      "<b>Fan art and trademarks.</b> They get removed and can close your account.",
      "<b>Lazy tags.</b> Untagged designs are invisible.",
      "<b>Expecting fast money.</b> It's a slow, catalogue-building game.",
      "<b>Designs that don't read small.</b> Stickers are tiny on screen.",
    ],
  },

  kdp: {
    phases: [
      { when: "Right now", sub: "Find a specific journal", steps: [
        { t: "Find a specific journal idea", min: "20 min",
          d: "Search Amazon for \"<b>log book</b>\" and \"<b>journal for</b>\": fishing log, reading journal for kids, plant care tracker, D&D campaign notebook, gratitude journal for teens. Look for ones with reviews but weak covers.", go: [L.amazon] },
      ] },
      { when: "Today", sub: "Make the book", steps: [
        { t: "Design the inside pages", min: "1 hr",
          d: "Make 1 to 3 page layouts and repeat them to <b>100 to 120 pages</b>. Use KDP's trim size (6 × 9 in is common) with margins. Export one PDF.", go: [L.canva, ["KDP templates", "https://kdp.amazon.com/cover-templates"]] },
        { t: "Make the cover", min: "45 min", d: "Download KDP's cover template for your page count. The cover must look good as a tiny thumbnail." },
        { t: "Upload to Amazon KDP", min: "30 min",
          d: "Free to publish, <b>18+</b>. Amazon prints each copy when someone orders and ships it. You get a royalty (about 60% of the price minus printing cost). Low-content books can skip the ISBN or use a free one.", go: [L.kdp] },
      ] },
      { when: "This week", sub: "Grow the shelf", steps: [
        { t: "Use all 7 keyword slots", d: "Phrases buyers type: \"fishing log book for kids\", \"gift for fisherman\"." },
        { t: "Make 3 variations", d: "Same inside, new cover and audience (\"for kids\", \"for women\", \"for teens\"). Each is a new listing." },
        { t: "Order an author copy", d: "Check the print quality yourself at printing cost." },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Amazon pays royalties monthly, about 60 days after the end of the month a sale happens. ${UNDER18}`) },
    ],
    pricing: [["Simple log book", "100 pages", "$6.99–$8.99"], ["Themed journal", "Prompts + design", "$8.99–$12.99"], ["Your royalty", "Per copy", "$1.50–$4"]],
    pricenote: "Royalty is about 60% of the price minus Amazon's printing cost.",
    mistakes: [
      "<b>Trademarked words in titles.</b> Amazon removes them.",
      "<b>Copying covers.</b> Gets books blocked.",
      "<b>Generic journals.</b> \"Notebook\" is hopeless. \"Fishing log for kids\" can sell.",
      "<b>Not disclosing AI art.</b> KDP asks you to tell them.",
    ],
  },

  coloring: {
    phases: [
      { when: "Right now", sub: "Pick a theme", steps: [
        { t: "Pick a theme people love", min: "20 min",
          d: "Search Amazon for \"<b>coloring book</b>\" plus a theme: cute animals, cozy rooms, dinosaurs for kids, cars, mandalas, food. Look for themes with lots of reviews but few great books.", go: [L.amazon] },
        { t: "Pick an age", min: "5 min", d: "Kids want thick lines and simple shapes. Adults want detail. Don't mix them in one book." },
      ] },
      { when: "Today", sub: "Make the pages", steps: [
        { t: "Draw or design 10 pages", min: "2–3 hrs",
          d: "Draw them yourself in a free drawing app or Canva. Clean black lines on white. If you use AI images, <b>Amazon requires you to disclose it</b> and many buyers leave bad reviews.", go: [L.canva, ["Krita (free)", "https://krita.org"]] },
        { t: "Plan for 30 to 50 pages", min: "10 min", d: "Most coloring books have 30 to 50 designs, printed on one side only." },
      ] },
      { when: "This week", sub: "Publish", steps: [
        { t: "Finish the pages", d: "5 to 10 a day. Keep the style the same throughout." },
        { t: "Make the cover and upload", min: "1 hr", d: "Bright, coloured-in version of your best page on the cover. KDP is free and <b>18+</b>.", go: [L.kdp] },
        { t: "Post coloring videos", d: "Time-lapse videos of someone colouring your pages do well on TikTok and Pinterest.", go: [L.tiktok, L.pinterest] },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Amazon pays royalties monthly, about 60 days after the end of the month a sale happens. ${UNDER18}`) },
    ],
    pricing: [["Kids' book", "30 pages", "$6.99–$8.99"], ["Adult book", "40–50 detailed pages", "$8.99–$12.99"], ["Your royalty", "Per copy", "$1.50–$4"]],
    pricenote: "A series (\"Cozy Rooms 1, 2, 3\") helps buyers come back for more.",
    mistakes: [
      "<b>Characters you don't own.</b> No cartoon or game characters.",
      "<b>Mixing kid and adult pages.</b> Pick one age.",
      "<b>Messy lines.</b> Gaps in lines make colouring frustrating.",
      "<b>Hiding AI use.</b> Disclose it to Amazon.",
    ],
  },

  dropship: {
    phases: [
      { when: "Right now", sub: "Pick one product", steps: [
        { t: "Find a product that solves a problem", min: "20 min",
          d: "Look on TikTok for \"<b>TikTok made me buy it</b>\" videos and in supplier apps for trending items. Good products: <b>solve a clear problem, are hard to find in stores, cost under $15 to source and sell for $25+</b>.", go: [L.tiktok, ["TikTok Creative Center", "https://ads.tiktok.com/business/creativecenter"]] },
        { t: "Check it's safe and legal", min: "10 min", d: "Skip anything branded, fake, medical, for babies, or electrical without safety certification. Those are the ones that get stores in trouble." },
      ] },
      { when: "Today", sub: "Set up the store", steps: [
        { t: "Start a Shopify trial", min: "45 min",
          d: "Shopify usually offers a short free trial and a cheap first months offer, then a monthly plan. You must be <b>18+</b>. Use a free theme.", go: [["Shopify", "https://www.shopify.com"]] },
        { t: "Connect a supplier app", min: "30 min",
          d: "Apps like DSers or Zendrop send orders to the supplier, who ships straight to your customer. <b>You never hold stock.</b> Order a sample for yourself to check quality.", go: [["DSers", "https://www.dsers.com"], ["Zendrop", "https://www.zendrop.com"]] },
        { t: "Write honest shipping times", min: "15 min", d: "If shipping takes 7 to 15 days, say so on the product page. Hiding it leads to chargebacks and complaints." },
      ] },
      { when: "This week", sub: "Test it cheaply", steps: [
        { t: "Make 3 short videos about the product", d: "Show the problem, then the product fixing it. Post them free on TikTok and Reels before you spend on ads.", go: [L.capcut, L.tiktok] },
        { t: "Set a test budget and a stop rule", d: "If you run ads, decide upfront: for example <b>$20 to $50 max, and stop if there are no sales</b>. Most products fail; that's normal. Test a new one instead of spending more." },
        { t: "Answer every customer fast", d: "You're the shop. Refunds, delays and questions are your job." },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid("Shopify pays out to your bank a few days after each sale. You pay the supplier for each order, so keep money aside for that.") },
    ],
    pricing: [["Product cost", "What you pay the supplier", "$5–$15"], ["Sale price", "What the customer pays", "$25–$40"], ["Your profit", "After product, fees and ads", "Often $0–$10 per order"]],
    pricenote: "Ads can eat all the profit. Track cost per sale from day one.",
    mistakes: [
      "<b>Spending big on ads before a single sale.</b> Test small and stop fast.",
      "<b>Selling fakes or branded items.</b> That's counterfeiting.",
      "<b>Hiding long shipping times.</b> It causes chargebacks and can close your payment account.",
      "<b>Thinking it's hands-off.</b> Customer service is all yours.",
    ],
  },

  /* ======================= APPS AND AI ======================= */

  microsaas: {
    phases: [
      { when: "Right now", sub: "Find a real problem", steps: [
        { t: "Find a problem people complain about", min: "20 min",
          d: "Search Reddit and Facebook groups for \"<b>is there a tool that</b>\" or \"<b>I hate having to</b>\" in a niche you know (Etsy sellers, tutors, gym coaches, streamers). Write down 5 problems.", go: [L.reddit] },
        { t: "Pick the simplest one", min: "10 min", d: "One job only: \"turn my class schedule into a calendar\", \"track which clients paid\". <b>Simple tools get finished.</b>" },
      ] },
      { when: "Today", sub: "Build version 1", steps: [
        { t: "Sketch it on paper", min: "15 min", d: "3 screens maximum. What goes in, what comes out." },
        { t: "Build it with no-code", min: "1–2 hrs",
          d: "Softr and Glide turn a Google Sheet into an app on free plans. Add a login and one main screen.", go: [L.softr, L.glide, L.sheets] },
      ] },
      { when: "This week", sub: "Get it in front of people", steps: [
        { t: "Show it to 10 people with the problem", d: "Go back to the threads where people complained.",
          script: "Hey, I saw your post about [problem]. I built a small tool that does [what it does]. It's free while I test it. Want to try it and tell me what's missing?" },
        { t: "Add payments once people use it", d: "Stripe payment links let you charge without writing code. Charge a small monthly price.", go: [L.stripe] },
        { t: "Fix what users ask for", d: "The first 10 users tell you what people will pay for." },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Stripe pays out to your bank on a rolling schedule. Stripe accounts need an adult owner. ${UNDER18}`) },
    ],
    pricing: [["Free plan", "Limited use", "$0"], ["Basic", "The main job, unlimited", "$5–$10/month"], ["Pro", "Extra features", "$15–$29/month"]],
    pricenote: "Monthly subscriptions add up: 30 users at $9 a month is $270 a month. Getting 30 users is the hard part.",
    mistakes: [
      "<b>Building for months in secret.</b> Show it to users in week one.",
      "<b>Too many features.</b> One job, done well.",
      "<b>No payment option.</b> Free users tell you nothing about what people will pay for.",
      "<b>Copying a big app.</b> Pick a small niche they ignore.",
    ],
  },

  aiapp: {
    phases: [
      { when: "Right now", sub: "Pick the job", steps: [
        { t: "Pick one job for the AI", min: "15 min",
          d: "Narrow and repetitive: <b>Etsy titles from a photo, lecture notes into flashcards, product descriptions for Shopify, cover letters for one industry</b>." },
        { t: "Test the prompt by hand", min: "15 min", d: "Run it in ChatGPT or Claude 10 times. If the result isn't good by hand, an app won't fix it.", go: [L.chatgpt, L.claude] },
      ] },
      { when: "Today", sub: "Build it", steps: [
        { t: "Build the app with an AI app builder", min: "1–2 hrs",
          d: "Tools like Lovable, Bolt or Replit build a working app from a description. Ask for: <b>a text box, a button, the AI result, and a login</b>.", go: [["Lovable", "https://lovable.dev"], ["Bolt", "https://bolt.new"], ["Replit", "https://replit.com"]] },
        { t: "Connect an AI API", min: "30 min",
          d: "You pay per request, often fractions of a cent. Put <b>$5 to $10</b> of credit on and set a spending limit so a bug can't run up a bill.", go: [["Anthropic API", "https://console.anthropic.com"], ["OpenAI API", "https://platform.openai.com"]] },
      ] },
      { when: "This week", sub: "Launch it", steps: [
        { t: "Share it in a group that needs it", d: "Etsy seller groups, student forums, Shopify communities. Read the rules first.",
          script: "I built a free tool that [does the job] in 10 seconds: [link]. You get 5 free uses. Would love feedback on what to add." },
        { t: "Charge per use or monthly", d: "Give 5 free uses, then charge with Stripe. Make sure each paying user earns you more than their AI cost.", go: [L.stripe] },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Stripe pays out to your bank. Stripe accounts need an adult owner. ${UNDER18}`) },
    ],
    pricing: [["Free uses", "5 to try", "$0"], ["Credit pack", "100 uses", "$5–$10"], ["Unlimited", "Monthly plan", "$9–$19/month"]],
    pricenote: "Check your AI cost per use and price at least 5 times higher.",
    mistakes: [
      "<b>No spending limit on the API.</b> Set one on day one.",
      "<b>Charging less than the AI costs.</b> Do the math first.",
      "<b>Pasting your API key into the app's code where users can see it.</b> Keep keys on the server side.",
      "<b>A general chatbot.</b> ChatGPT already exists. Do one job.",
    ],
  },

  chromeext: {
    phases: [
      { when: "Right now", sub: "Pick the annoyance", steps: [
        { t: "Pick an annoying task in the browser", min: "15 min",
          d: "Things people do 20 times a day: <b>copying data from pages, hiding distracting parts of sites, timing study sessions, saving tabs, word counts</b>. Check the Chrome Web Store for what exists and read 1-star reviews of competitors.", go: [["Chrome Web Store", "https://chromewebstore.google.com"]] },
      ] },
      { when: "Today", sub: "Build it", steps: [
        { t: "Ask an AI to write the extension", min: "1 hr",
          d: "Describe exactly what it should do and ask for a <b>Manifest V3 Chrome extension</b> with all the files. Ask it to explain each file.", go: [L.claude, L.chatgpt] },
        { t: "Test it on your own computer", min: "30 min", d: "Go to <b>chrome://extensions</b>, turn on Developer mode, click \"Load unpacked\" and pick the folder. Use it for a day." },
      ] },
      { when: "This week", sub: "Publish", steps: [
        { t: "Publish to the Chrome Web Store", min: "45 min",
          d: "Pay the one-time <b>$5 developer fee</b>, upload a zip, screenshots and a clear description. Google reviews it before it goes live. Ask only for the permissions you really need.", go: [["Developer dashboard", "https://chrome.google.com/webstore/devconsole"]] },
        { t: "Add a paid upgrade", d: "Google doesn't handle payments. Services like ExtensionPay or Stripe let you add a paid tier.", go: [["ExtensionPay", "https://extensionpay.com"], L.stripe] },
        { t: "Post a 15-second demo", d: "Show the before and after. Post on TikTok, Reddit (check rules) and Product Hunt.", go: [["Product Hunt", "https://www.producthunt.com"]] },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Payments come through Stripe or your payment service to your bank. They need an adult owner. ${UNDER18}`) },
    ],
    pricing: [["Free version", "Core feature", "$0"], ["Pro one-time", "Extra features forever", "$5–$15"], ["Pro monthly", "Ongoing features", "$2–$5/month"]],
    pricenote: "Most extensions are free with a paid upgrade. Free users bring reviews that bring more users.",
    mistakes: [
      "<b>Asking for too many permissions.</b> It scares users and slows review.",
      "<b>Collecting data you don't need.</b> It can get you removed. Say what you collect.",
      "<b>Not testing.</b> One broken update leads to a wave of 1-star reviews.",
      "<b>Code you don't understand.</b> Ask the AI to explain it so you can fix bugs.",
    ],
  },

  toolsite: {
    phases: [
      { when: "Right now", sub: "Find a tool people search for", steps: [
        { t: "Find a calculator or generator people search for", min: "20 min",
          d: "Type into Google: \"<b>[thing] calculator</b>\" or \"<b>[thing] generator</b>\" and look at the suggestions: GPA, tip split, paint, Minecraft names, sleep cycle, freelance rate. Pick one where the top sites look old or are covered in pop-ups." },
      ] },
      { when: "Today", sub: "Build it", steps: [
        { t: "Build the tool", min: "1 hr",
          d: "Ask an AI to write <b>one HTML page</b> with the tool working, or use a no-code builder. Add a short explanation below the tool: people search, Google reads it.", go: [L.claude, L.chatgpt] },
        { t: "Put it online", min: "30 min",
          d: "Netlify hosts simple sites free. Buy a domain (about $12 a year) so it looks trustworthy.", go: [L.netlify] },
      ] },
      { when: "This week", sub: "Grow it", steps: [
        { t: "Add 3 more tools on the same topic", d: "A GPA site can add a grade calculator and a final-exam calculator. Each is another page that can rank." },
        { t: "Share it where people need it", d: "Answer real questions on Reddit or forums with a link when it actually helps (check rules)." },
        { t: "Apply for ads once you have traffic", d: "Google AdSense needs you to be <b>18+</b> and have real content. Ads pay per visit, so this only makes real money with thousands of visitors.", go: [["Google AdSense", "https://adsense.google.com"]] },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`AdSense pays monthly once you pass the payment minimum. ${UNDER18}`) },
    ],
    pricing: [["Display ads", "Per 1,000 visitors", "$2–$20"], ["Affiliate link", "A related tool or product", "Per sale"], ["Pro version", "Saves results, no ads", "$2–$5/month"]],
    pricenote: "Ad money is small per visitor. 10,000 visits a month might earn tens of dollars, depending on the topic.",
    mistakes: [
      "<b>A tool with no explanation text.</b> Google can't tell what the page is for.",
      "<b>Covering it in ads.</b> Visitors leave and Google ranks it lower.",
      "<b>Giving up in month one.</b> Search traffic takes months.",
      "<b>Wrong results.</b> Test the math with real examples.",
    ],
  },

  directory: {
    phases: [
      { when: "Right now", sub: "Pick a niche", steps: [
        { t: "Pick a niche with lots of options", min: "15 min",
          d: "People search lists: <b>AI tools for teachers, free study apps, online Etsy tools, vegan snack brands that ship, remote jobs for students</b>. Pick something you understand." },
        { t: "Start a spreadsheet", min: "15 min", d: "Columns: name, link, one-line description, category, price, logo link.", go: [L.sheets] },
      ] },
      { when: "Today", sub: "Fill it and build it", steps: [
        { t: "List 30 entries", min: "1 hr", d: "Write your own one-line description for each. That's what makes your site more useful than a Google search." },
        { t: "Turn it into a site", min: "1 hr", d: "Softr turns a spreadsheet into a searchable directory on a free plan. Add a domain (about $12 a year) when you're ready.", go: [L.softr, L.carrd] },
      ] },
      { when: "This week", sub: "Make it valuable", steps: [
        { t: "Add 10 entries a day", d: "Directories become useful at 100+ entries. Add filters (free, paid, category)." },
        { t: "Add affiliate links where they exist", d: "Many tools and brands have affiliate programs. Disclose them on the site." },
        { t: "Offer featured spots", d: "Once you have visitors, businesses will pay to be at the top.",
          script: "Hi [name], [your product] is listed on [directory], a list of [niche] used by [X] visitors a month. We have a few featured spots at the top of the [category] page for $[price]/month. Want one?" },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`Charge featured spots with Stripe payment links. Affiliate programs pay monthly. ${UNDER18}`) },
    ],
    pricing: [["Free listing", "Basic entry", "$0"], ["Featured", "Top of a category", "$10–$50/month"], ["Affiliate", "Commission on sign-ups", "Per sale"]],
    pricenote: "Nobody pays to be featured on an empty site. Build traffic first.",
    mistakes: [
      "<b>Copying another directory.</b> Write your own descriptions.",
      "<b>Charging before you have visitors.</b> Get traffic first.",
      "<b>Dead links.</b> Check entries monthly.",
      "<b>Too broad.</b> \"All AI tools\" is taken. \"AI tools for teachers\" isn't.",
    ],
  },

  framer: {
    phases: [
      { when: "Right now", sub: "Study the market", steps: [
        { t: "Look at the best-selling templates", min: "20 min",
          d: "Browse the Framer marketplace and note which types sell: <b>portfolios, SaaS landing pages, agency sites, restaurant pages</b>. Check what's missing.", go: [["Framer Marketplace", "https://www.framer.com/marketplace/"]] },
        { t: "Pick a business type to design for", min: "10 min", d: "Specific wins: \"<b>template for personal trainers</b>\" over \"business template\"." },
      ] },
      { when: "Today", sub: "Design it", steps: [
        { t: "Plan 3 pages", min: "20 min", d: "Home, about/services, contact. Sketch the layout first.", go: [L.figma] },
        { t: "Build it in Framer", min: "2 hrs",
          d: "Framer is free to start. Make it <b>responsive</b> (works on phone and desktop), use placeholder text and free-licence images, and keep styles consistent so buyers can edit easily.", go: [["Framer", "https://www.framer.com"]] },
      ] },
      { when: "This week", sub: "Submit and sell", steps: [
        { t: "Polish and submit", d: "Apply to become a marketplace creator and submit your template. Framer reviews it before it goes live, and they reject sloppy work." },
        { t: "Show it off", d: "Post a scroll-through video on X, TikTok and Dribbble. Designers buy from designers they follow.", go: [["Dribbble", "https://dribbble.com"]] },
        { t: "Make template #2", d: "Each approved template is another product that can sell every day without you." },
      ] },
      { when: "Get paid", sub: "Money in", steps: getPaid(`The marketplace pays your share on a schedule. ${UNDER18}`) },
    ],
    pricing: [["Free template", "Builds your name", "$0"], ["Standard", "3–5 page site", "$29–$59"], ["Premium", "Full site with CMS", "$79–$149"]],
    pricenote: "A free template first is a common way to get noticed before your paid ones.",
    mistakes: [
      "<b>Not testing on mobile.</b> Most visitors are on phones.",
      "<b>Messy layers and styles.</b> Buyers need to edit it easily.",
      "<b>Copying popular templates.</b> It'll be rejected.",
      "<b>Images you can't share.</b> Use free-licence images only.",
    ],
  },
};
