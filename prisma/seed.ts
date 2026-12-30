import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create sample topics
  const topics = [
    {
      title: 'AI Agents များဆိုတာဘာလဲ',
      description: 'AI Agents များ၏ အခြေခံအကြောင်းအရာနှင့် လုပ်ဆောင်ပုံ',
      category: 'Artificial Intelligence',
    },
    {
      title: 'Generative AI ၏ အနာဂတ်',
      description: 'Generative AI နည်းပညာများ၏ အနာဂတ်လမ်းကြောင်း',
      category: 'Generative AI',
    },
    {
      title: 'Web Development Trends 2024',
      description: 'အသစ်ထွက်ရှိသော Web Development နည်းပညာများ',
      category: 'Web Development',
    },
    {
      title: 'Cybersecurity အခြေခံများ',
      description: 'Cybersecurity နှင့်ပတ်သက်သော အခြေခံအသိပညာများ',
      category: 'Cybersecurity',
    },
    {
      title: 'Cloud Computing ၏ အကျိုးကျေးဇူးများ',
      description: 'Cloud Computing သုံးစွဲခြင်း၏ အကျိုးကျေးဇူးများ',
      category: 'Cloud Computing',
    },
  ];

  for (const topic of topics) {
    await prisma.topic.create({
      data: topic,
    });
  }

  console.log('Seeded 5 topics successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
