import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const topics = [
  // Artificial Intelligence
  {
    title: "AI Agents များဆိုသည်မှာ ဘာလဲ",
    description:
      "AI agents များ၏အခြေခံအယူအဆ၊ လုပ်ဆောင်ပုံနှင့် အသုံးချမှုများကို ရှင်းလင်းဖော်ပြခြင်း",
    category: "Artificial Intelligence",
  },
  {
    title: "Neural Networks များ အလုပ်လုပ်ပုံ",
    description:
      "Neural networks များ၏အခြေခံတည်ဆောက်ပုံ၊ training process နှင့် real-world applications",
    category: "Artificial Intelligence",
  },
  {
    title: "AI Ethics နှင့် လူ့အဖွဲ့အစည်းအပေါ် သက်ရောက်မှု",
    description:
      "AI technology များအသုံးပြုရာတွင် ကျင့်ဝတ်ဆိုင်ရာ စဉ်းစားရမည့်အချက်များနှင့် လူမှုရေး သက်ရောက်မှုများ",
    category: "Artificial Intelligence",
  },
  {
    title: "Machine Learning vs Deep Learning ခြားနားချက်",
    description:
      "ML နှင့် DL အကြား ကွာခြားချက်များ၊ သုံးရမည့်အခြေအနေများနှင့် ကန့်သတ်ချက်များ",
    category: "Artificial Intelligence",
  },

  // Generative AI
  {
    title: "ChatGPT နှင့် Large Language Models",
    description:
      "LLMs များ၏အလုပ်လုပ်ပုံ၊ capabilities နှင့် အသုံးချနိုင်သောနည်းလမ်းများ",
    category: "Generative AI",
  },
  {
    title: "AI Image Generation Tools များ",
    description:
      "DALL-E, Midjourney, Stable Diffusion စသည့် AI image generators များ၏ လုပ်ဆောင်ချက်များနှင့် အသုံးချမှု",
    category: "Generative AI",
  },
  {
    title: "Prompt Engineering အခြေခံများ",
    description:
      "AI models များမှ အကောင်းဆုံးရလဒ်ရရှိရန် prompts ရေးသားခြင်းအတတ်ပညာ",
    category: "Generative AI",
  },
  {
    title: "AI ဖြင့် Content Creation",
    description:
      "Blog posts, social media content နှင့် marketing materials များကို AI နှင့်ထုတ်လုပ်ခြင်း",
    category: "Generative AI",
  },
  {
    title: "AI Code Assistants - GitHub Copilot နှင့် အခြားတို့",
    description:
      "Programming လုပ်ရာတွင် AI assistants များ အသုံးပြု၍ productivity မြှင့်တင်ခြင်း",
    category: "Generative AI",
  },

  // Software Development
  {
    title: "Clean Code ရေးသားခြင်း အခြေခံမူများ",
    description:
      "Maintainable, readable နှင့် scalable code များရေးသားရန် အခြေခံမူများ",
    category: "Software Development",
  },
  {
    title: "Version Control နှင့် Git အသုံးပြုပုံ",
    description:
      "Git version control system ကို အသုံးပြု၍ code များကို ထိရောက်စွာ စီမံခန့်ခွဲခြင်း",
    category: "Software Development",
  },
  {
    title: "API Design Best Practices",
    description:
      "RESTful APIs များ design လုပ်ရာတွင် လိုက်နာသင့်သော standards နှင့် best practices",
    category: "Software Development",
  },
  {
    title: "Testing နည်းလမ်းများ - Unit, Integration, E2E",
    description:
      "Software testing ၏ အမျိုးအစားများနှင့် အသုံးပြုရမည့်အချိန်များ",
    category: "Software Development",
  },
  {
    title: "Design Patterns များကို နားလည်ခြင်း",
    description:
      "Software development တွင် အသုံးများသော design patterns များနှင့် သုံးရမည့်အခြေအနေများ",
    category: "Software Development",
  },

  // Web Development
  {
    title: "Modern Web Frameworks - React, Vue, Angular",
    description:
      "လက်ရှိခေတ် web development တွင် အသုံးများသော frameworks များနှင့် ရွေးချယ်ရမည့်နည်းလမ်း",
    category: "Web Development",
  },
  {
    title: "Responsive Web Design အခြေခံများ",
    description:
      "မတူညီသော device များတွင် ကောင်းစွာ display လုပ်နိုင်သော websites များ ဖန်တီးခြင်း",
    category: "Web Development",
  },
  {
    title: "Web Performance Optimization",
    description:
      "Website loading speed နှင့် performance မြှင့်တင်ရန် နည်းလမ်းများ",
    category: "Web Development",
  },
  {
    title: "Progressive Web Apps (PWAs)",
    description:
      "Mobile app အတွေ့အကြုံပေးနိုင်သော web applications များတည်ဆောက်ခြင်း",
    category: "Web Development",
  },

  // Cybersecurity
  {
    title: "Web Security အခြေခံများ - OWASP Top 10",
    description:
      "Web applications များတွင် အဖြစ်များသော security vulnerabilities နှင့် ကာကွယ်ပုံများ",
    category: "Cybersecurity",
  },
  {
    title: "Password Security နှင့် Authentication",
    description:
      "လုံခြုံသော password များအသုံးပြုခြင်းနှင့် modern authentication နည်းလမ်းများ",
    category: "Cybersecurity",
  },
  {
    title: "Phishing Attacks များကို သတိထားခြင်း",
    description:
      "Phishing attempts များကို ခွဲခြားသိရှိခြင်းနှင့် ကာကွယ်ရန်နည်းလမ်းများ",
    category: "Cybersecurity",
  },
  {
    title: "Data Encryption အခြေခံများ",
    description:
      "ကိုယ်ရေးကိုယ်တာအချက်အလက်များကို လုံခြုံစွာထိန်းသိမ်းရန် encryption အသုံးပြုပုံ",
    category: "Cybersecurity",
  },

  // Cloud Computing
  {
    title: "Cloud Computing ဆိုတာ ဘာလဲ",
    description:
      "Cloud computing ၏ အခြေခံအယူအဆများ၊ service models နှင့် အကျိုးကျေးဇူးများ",
    category: "Cloud Computing",
  },
  {
    title: "AWS, Azure, Google Cloud နှိုင်းယှဉ်ချက်",
    description:
      "အဓိက cloud providers များ၏ features, pricing နှင့် ရွေးချယ်ရမည့်နည်းလမ်း",
    category: "Cloud Computing",
  },
  {
    title: "Serverless Architecture များ",
    description:
      "Serverless computing ၏ အားသာချက်များနှင့် အသုံးချနိုင်သော use cases",
    category: "Cloud Computing",
  },

  // Productivity Tools
  {
    title: "Developer Productivity Tools များ",
    description:
      "Software development workflow ကို မြန်ဆန်ထိရောက်စေမည့် tools များ",
    category: "Productivity Tools",
  },
  {
    title: "VS Code Extensions များ",
    description:
      "VS Code editor ကို ပို၍အသုံးဝင်စေမည့် extension များနှင့် setup tips",
    category: "Productivity Tools",
  },
  {
    title: "Project Management Tools - Notion, Trello, Jira",
    description:
      "Team collaboration နှင့် project tracking အတွက် tools များအသုံးပြုပုံ",
    category: "Productivity Tools",
  },

  // Technology Explainers
  {
    title: "Blockchain Technology အခြေခံများ",
    description:
      "Blockchain ၏ အလုပ်လုပ်ပုံ၊ cryptocurrency နှင့် practical applications",
    category: "Technology Explainers",
  },
  {
    title: "5G Technology နှင့် Future of Connectivity",
    description:
      "5G network technology ၏ capabilities နှင့် ပြောင်းလဲသွားမည့်အရာများ",
    category: "Technology Explainers",
  },
  {
    title: "Internet of Things (IoT) များ",
    description:
      "Connected devices များ၏ ecosystem နှင့် smart home, smart city applications",
    category: "Technology Explainers",
  },
];

async function main() {
  console.log("Starting seed...");

  // Check if topics already exist
  const existingTopicsCount = await prisma.topic.count();

  if (existingTopicsCount > 0) {
    console.log(`Database already has ${existingTopicsCount} topics. Skipping seed.`);
    console.log("To reseed, delete existing topics first.");
    return;
  }

  // Create topics
  for (const topic of topics) {
    await prisma.topic.create({
      data: topic,
    });
  }

  console.log(`Seeded ${topics.length} topics successfully!`);
}

main()
  .catch((e) => {
    console.error("Error during seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
