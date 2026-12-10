export interface MinecraftPlan {
  id: string;
  name: string;
  priceInr: number;
  priceLabel: string;
  ram: string;
  cpu: string;
  storage: string;
  ddos: string;
  badge?: string;
  highlighted?: boolean;
  features: string[];
  ctaLabel: string;
}

export const MINECRAFT_PLANS: MinecraftPlan[] = [
  {
    id: 'silver',
    name: 'Silver Plan',
    priceInr: 199,
    priceLabel: '₹199/mo',
    ram: '4 GB RAM',
    cpu: 'Intel® Core™ i7',
    storage: 'NVMe SSD',
    ddos: 'DDoS Protection',
    features: [
      '4 GB DDR4/DDR5 RAM',
      'Intel® Core™ i7 High-Clock',
      'Enterprise NVMe SSD',
      'Always-On DDoS Protection',
      'Java & Bedrock Support',
    ],
    ctaLabel: 'Order via Discord',
  },
  {
    id: 'gold',
    name: 'Gold Plan',
    priceInr: 299,
    priceLabel: '₹299/mo',
    ram: '6 GB RAM',
    cpu: 'Intel® Core™ i7',
    storage: 'NVMe SSD',
    ddos: 'DDoS Protection',
    badge: 'Best Value',
    features: [
      '6 GB RAM',
      'Intel® Core™ i7 High-Clock',
      'Enterprise NVMe SSD',
      'Always-On DDoS Protection',
      'Free Plugin & GeyserMC Setup',
    ],
    ctaLabel: 'Order via Discord',
  },
  {
    id: 'diamond',
    name: 'Diamond Plan',
    priceInr: 399,
    priceLabel: '₹399/mo',
    ram: '8 GB RAM',
    cpu: 'Intel® Core™ i7 Priority',
    storage: 'NVMe SSD',
    ddos: 'Advanced DDoS Shield',
    features: [
      '8 GB RAM',
      'Intel® Core™ i7 Priority',
      'Enterprise NVMe SSD',
      'Advanced Layer 4/7 DDoS Shield',
      'Free World Migration',
    ],
    ctaLabel: 'Order via Discord',
  },
  {
    id: 'netherite',
    name: 'Netherite Plan',
    priceInr: 599,
    priceLabel: '₹599/mo',
    ram: '12 GB RAM',
    cpu: 'Intel® Core™ i7 High-Clock',
    storage: 'NVMe SSD',
    ddos: 'Advanced DDoS Shield',
    badge: 'Most Popular',
    highlighted: true,
    features: [
      '12 GB RAM',
      'Intel® Core™ i7 High-Clock',
      'Enterprise NVMe SSD',
      'Advanced Layer 4/7 DDoS Shield',
      'Heavy Modpack & SMP Ready',
    ],
    ctaLabel: 'Order via Discord',
  },
  {
    id: 'custom',
    name: 'Custom / Network',
    priceInr: 799,
    priceLabel: '₹799+/mo',
    ram: '16 GB+ RAM',
    cpu: 'Intel® Core™ i7 Dedicated',
    storage: 'NVMe SSD',
    ddos: 'Enterprise DDoS Shield',
    features: [
      '16 GB+ Scalable RAM',
      'BungeeCord / Velocity Network',
      'Enterprise NVMe SSD Array',
      'Priority 1-on-1 Support',
      'Custom Node & Port Allocation',
    ],
    ctaLabel: 'Contact on Discord',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How do I pay in INR using UPI, GPay, PhonePe, or Paytm?',
    answer:
      'Click "Order via Discord" on any Minecraft plan to copy your plan summary and open a ticket in our official Discord server (discord.gg/apexhost). Our billing team accepts instant INR payments via GPay, PhonePe, Paytm, and all UPI apps with rapid server activation.',
  },
  {
    question: 'Does Apex Host support Java & Bedrock Cross-Play (GeyserMC)?',
    answer:
      'Yes! Every Minecraft plan supports Java Edition, Bedrock Edition, and seamless Cross-Play via GeyserMC + Floodgate. Our Gold Plan and above also include free plugin and GeyserMC setup.',
  },
  {
    question: 'What hardware powers Apex Host Minecraft servers?',
    answer:
      'All Minecraft nodes run on high-frequency Intel® Core™ i7 processors paired with enterprise NVMe SSDs and Always-On Layer 4/7 DDoS protection, engineered for a consistent 20.0 TPS and ultra-low ping across India and Asia.',
  },
  {
    question: 'What is your refund policy?',
    answer:
      'We offer a 24-hour hardware and downtime refund policy. If you experience verified hardware issues or unscheduled downtime within your first 24 hours that our team cannot resolve, you are eligible for a full refund.',
  },
  {
    question: 'When will VPS, Web Hosting, and Discord Bot Hosting be available?',
    answer:
      'KVM NVMe Cloud VPS, NVMe cPanel Web Hosting, 24/7 Node.js & Python Discord Bot Hosting, and Dedicated Game Servers are currently in final infrastructure testing and marked as Coming Soon. Join our Discord for launch announcements.',
  },
];
