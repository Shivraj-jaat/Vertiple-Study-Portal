export const siteConfig = {
  brandName: "vertiple.co",
  tagline: "Future-Ready Digital Skills & Creator Economy Platform",
  description:
    "Master high-income digital skills, launch your personal brand, and unlock scalable online income streams with structured mentorship at vertiple.co.",
  logo: "/logo.png",
  contact: {
    email: "support@vertiple.co",
    instagram: {
      handle: "@vertiple.co",
      url: "https://instagram.com/vertiple.co",
    },
    linkedin: {
      label: "vertiple.co",
      url: "https://linkedin.com/company/vertiple-co",
    },
  },
  copyrightYear: 2026,
};

export const navLinks = [
  { label: "About", href: "#how-it-works" },
  { label: "Career Paths", href: "#career-paths" },
  { label: "Mentors", href: "#testimonials" },
  { label: "Contact", href: "#contact" },
];

export const heroData = {
  badge: "India's Next-Gen Digital Skill & Creator Ecosystem",
  headline: "Learn Digital Skills.",
  headlineHighlight: "Build a Life That Pays.",
  subheadline:
    "Stop watching random tutorials. Join structured, mentor-led skill bundles designed to turn beginners into high-earning freelancers, creators, and digital agency owners.",
  primaryCta: {
    label: "Explore Packages",
    href: "#packages",
  },
  secondaryCta: {
    label: "Student Login",
    href: "#login",
  },
  highlights: [
    "Lifetime Course Updates",
    "Weekly Live Mentor Q&A",
    "Verified Skill Certificates",
  ],
  previewCard: {
    title: "Vertiple Creator Workspace",
    subtitle: "Live Skill & Monetization Tracker",
    activeTrack: "AI & Performance Marketing Track",
    completion: 84,
    modulesCompleted: "28 / 32 Modules",
    recentModules: [
      { title: "High-Retention Reels & Premiere Workflow", tag: "Completed", duration: "42 min" },
      { title: "AI Automation & Prompt Systems for Clients", tag: "In Progress", duration: "55 min" },
      { title: "Creator Affiliate Funnel & Conversion Blueprint", tag: "Up Next", duration: "38 min" },
    ],
  },
  floatingStats: [
    {
      id: "learners",
      value: "48,500+",
      label: "Active Learners",
      accent: "indigo",
    },
    {
      id: "rating",
      value: "4.9 / 5",
      label: "Student Rating",
      accent: "amber",
    },
    {
      id: "payouts",
      value: "₹12Cr+",
      label: "Creator Payouts",
      accent: "purple",
    },
  ],
};

export const mediaLogos = [
  { id: "yourstory", name: "YourStory", tagline: "Startup Feature" },
  { id: "inc42", name: "Inc42", tagline: "EdTech Watchlist" },
  { id: "entrepreneur", name: "Entrepreneur", tagline: "Creator Economy" },
  { id: "et-brand", name: "ET BrandEquity", tagline: "Digital Skills" },
  { id: "forbes-india", name: "Forbes India", tagline: "Rising Platforms" },
  { id: "startuptalky", name: "StartupTalky", tagline: "Top Bootcamps" },
];

export const packageCategories = [
  {
    id: "digital-income",
    label: "Digital Income Packages",
    shortDesc: "Skill-first bundles built for freelancers, creators & side-income builders.",
    packages: [
      {
        id: "spark-starter",
        name: "Spark Starter",
        badge: "Best for Beginners",
        popular: false,
        tagline: "Build your digital foundation and land your first freelance gig.",
        price: "₹1,999",
        originalPrice: "₹4,999",
        discount: "60% OFF",
        commissionPercent: 40,
        coursesCount: "6 Core Courses",
        access: "Lifetime Access",
        features: [
          "Canva & Visual Branding Mastery",
          "Social Media Growth Fundamentals",
          "Spoken English & Client Communication",
          "LinkedIn Profile & Freelance Pitching",
          "Vertiple Community Access",
          "Completion Certificate Included",
        ],
        ctaLabel: "Buy Now",
      },
      {
        id: "creator-pro",
        name: "Creator Pro",
        badge: "Most Popular",
        popular: true,
        tagline: "Master high-demand content, editing & monetization skills.",
        price: "₹4,499",
        originalPrice: "₹9,999",
        discount: "55% OFF",
        commissionPercent: 45,
        coursesCount: "14 Practical Courses",
        access: "Lifetime + Live Sessions",
        features: [
          "Everything in Spark Starter",
          "Premiere Pro & Reels Video Editing",
          "Instagram & YouTube Monetization",
          "AI Content Creation & ChatGPT Workflows",
          "Affiliate & Creator Partner Program Access",
          "Weekly Live Doubt-Clearing Sessions",
        ],
        ctaLabel: "Buy Now",
      },
      {
        id: "digital-elite",
        name: "Digital Elite",
        badge: "Career Accelerator",
        popular: false,
        tagline: "Full-stack digital marketing, paid ads & client acquisition suite.",
        price: "₹7,999",
        originalPrice: "₹16,999",
        discount: "53% OFF",
        commissionPercent: 50,
        coursesCount: "22 Advanced Courses",
        access: "Lifetime + Mentorship",
        features: [
          "Everything in Creator Pro",
          "Meta & Google Performance Ads Mastery",
          "WordPress & High-Converting Landing Pages",
          "Copywriting & Sales Funnel Psychology",
          "Portfolio & International Client Closing",
          "Priority Creator Partner Commission Tier",
        ],
        ctaLabel: "Buy Now",
      },
    ],
  },
  {
    id: "business-builder",
    label: "Business Builder Packages",
    shortDesc: "End-to-end systems for agency founders, consultants & digital entrepreneurs.",
    packages: [
      {
        id: "agency-launchpad",
        name: "Agency Launchpad",
        badge: "Solo Founder",
        popular: false,
        tagline: "Package your skills into a structured monthly retainer service.",
        price: "₹11,999",
        originalPrice: "₹24,999",
        discount: "52% OFF",
        commissionPercent: 52,
        coursesCount: "26 Specialized Modules",
        access: "Lifetime + Templates",
        features: [
          "Complete Digital Elite Bundle Included",
          "Service Pricing & Retainer Proposals",
          "Cold Email & LinkedIn Outreach Automation",
          "Client Onboarding & SOP Playbooks",
          "GST, Invoicing & Freelance Finance Basics",
          "Bi-Weekly Agency Review Calls",
        ],
        ctaLabel: "Buy Now",
      },
      {
        id: "growth-accelerator",
        name: "Growth Accelerator",
        badge: "Most Popular",
        popular: true,
        tagline: "Scale with AI automation, funnel engineering & B2B acquisition.",
        price: "₹17,999",
        originalPrice: "₹35,999",
        discount: "50% OFF",
        commissionPercent: 55,
        coursesCount: "34 Industry Modules",
        access: "Lifetime + 1-on-1 Audits",
        features: [
          "Everything in Agency Launchpad",
          "AI Agents & No-Code Workflow Automation",
          "High-Ticket B2B Sales & Closing Scripts",
          "E-Commerce & D2C Growth Marketing",
          "Dedicated Mentor Portfolio & Funnel Audit",
          "Max Partner Commission & Leadership Bonus",
        ],
        ctaLabel: "Buy Now",
      },
      {
        id: "scale-empire",
        name: "Scale Empire",
        badge: "VIP Mastermind",
        popular: false,
        tagline: "Build a multi-person remote agency & personal brand ecosystem.",
        price: "₹29,999",
        originalPrice: "₹59,999",
        discount: "50% OFF",
        commissionPercent: 55,
        coursesCount: "42+ Full Library + VIP",
        access: "Lifetime + Founder Circle",
        features: [
          "All Current & Future Vertiple Courses",
          "Hiring, Delegation & Team Management SOPs",
          "Personal Brand Authority & PR Blueprint",
          "Direct Access to Private Founder Mastermind",
          "Quarterly Live Strategy Bootcamps",
          "Done-For-You Agency Contract & Deck Vault",
        ],
        ctaLabel: "Buy Now",
      },
    ],
  },
];

export const languagesList = [
  { name: "English", native: "English" },
  { name: "Hindi", native: "हिन्दी" },
  { name: "Hinglish", native: "Hinglish" },
  { name: "Marathi", native: "मराठी" },
  { name: "Tamil", native: "தமிழ்" },
  { name: "Telugu", native: "తెలుగు" },
];

export const marqueeSkillsRow1 = [
  { label: "Short-Form Video Editing", icon: "Film" },
  { label: "AI Prompt Engineering", icon: "Bot" },
  { label: "Meta & Google Ads", icon: "Target" },
  { label: "Instagram Growth Systems", icon: "TrendingUp" },
  { label: "UI/UX & Graphic Design", icon: "Palette" },
  { label: "Copywriting & Hooks", icon: "PenTool" },
  { label: "No-Code Automation", icon: "Workflow" },
];

export const marqueeSkillsRow2 = [
  { label: "YouTube Channel Scaling", icon: "PlayCircle" },
  { label: "Affiliate & Creator Funnels", icon: "Share2" },
  { label: "Personal Finance & Investing", icon: "Wallet" },
  { label: "B2B Client Closing", icon: "Briefcase" },
  { label: "Landing Page Design", icon: "Layout" },
  { label: "LinkedIn Personal Branding", icon: "Award" },
  { label: "Podcast & Audio Production", icon: "Mic" },
];

export const howItWorksSteps = [
  {
    step: "01",
    title: "Choose Package",
    description:
      "Pick a Digital Income or Business Builder bundle tailored to your current skill level and earning goals.",
    icon: "Layers",
    accent: "from-indigo-500 to-blue-500",
  },
  {
    step: "02",
    title: "Learn Practical Skills",
    description:
      "Watch bite-sized, project-based lessons in your preferred language and build real portfolio deliverables.",
    icon: "GraduationCap",
    accent: "from-purple-500 to-indigo-500",
  },
  {
    step: "03",
    title: "Join Creator Program",
    description:
      "Unlock the Vertiple Partner Ecosystem with ready-to-use promotional kits, mentorship, and weekly live trainings.",
    icon: "Users",
    accent: "from-rose-500 to-purple-500",
  },
  {
    step: "04",
    title: "Monetize & Earn",
    description:
      "Start earning via freelance retainers, creator partnerships, or your own digital agency with consistent support.",
    icon: "Rocket",
    accent: "from-amber-500 to-orange-500",
  },
];

export const careerPathsData = [
  {
    id: "video-editor",
    title: "Video Editor",
    icon: "Video",
    imageUrl: "/images/careers/video-editor.jpg",
    earningRange: "₹35K – ₹1.5L / mo",
    demandTag: "High Demand",
    description:
      "Master Premiere Pro, After Effects, pacing, sound design, and high-retention storytelling for creators and brands.",
    skills: ["Reels & Shorts", "Color Grading", "Motion Graphics"],
    accentColor: "indigo",
  },
  {
    id: "ai-specialist",
    title: "AI Specialist",
    icon: "Cpu",
    imageUrl: "/images/careers/ai-specialist.jpg",
    earningRange: "₹50K – ₹2.5L / mo",
    demandTag: "Fastest Growing",
    description:
      "Build custom GPT workflows, AI content pipelines, and no-code business automations that save companies 20+ hours weekly.",
    skills: ["Prompt Systems", "Make / Zapier", "AI Content Ops"],
    accentColor: "purple",
  },
  {
    id: "social-media-expert",
    title: "Social Media Expert",
    icon: "Megaphone",
    imageUrl: "/images/careers/social-media-expert.jpg",
    earningRange: "₹30K – ₹1.2L / mo",
    demandTag: "Creator Favorite",
    description:
      "Architect viral content calendars, manage brand handles, analyze retention metrics, and scale organic reach across platforms.",
    skills: ["Content Strategy", "Hook Frameworks", "Brand Growth"],
    accentColor: "rose",
  },
  {
    id: "graphic-designer",
    title: "Graphic Designer",
    icon: "PenTool",
    imageUrl: "/images/careers/graphic-designer.jpg",
    earningRange: "₹25K – ₹1.0L / mo",
    demandTag: "Evergreen Skill",
    description:
      "Design high-CTR YouTube thumbnails, ad creatives, carousel systems, and complete visual brand identities.",
    skills: ["Photoshop & Figma", "Ad Creatives", "Brand Kits"],
    accentColor: "amber",
  },
  {
    id: "digital-agency-owner",
    title: "Digital Agency Owner",
    icon: "Building2",
    imageUrl: "/images/careers/digital-agency-owner.jpg",
    earningRange: "₹1L – ₹5L+ / mo",
    demandTag: "Scalable Model",
    description:
      "Transition from solo freelancer to agency founder using repeatable client acquisition systems, SOPs, and remote teams.",
    skills: ["B2B Outreach", "Retainer Pricing", "Team Systems"],
    accentColor: "emerald",
  },
  {
    id: "financial-literacy",
    title: "Financial Literacy",
    icon: "LineChart",
    imageUrl: "/images/careers/financial-literacy.jpg",
    earningRange: "Wealth & Stability",
    demandTag: "Essential Pillar",
    description:
      "Learn budgeting, tax planning for freelancers, index & mutual fund investing, and smart cash-flow compounding.",
    skills: ["Money Management", "Freelance Taxes", "Smart Investing"],
    accentColor: "sky",
  },
];

export const mentorsData = [
  {
    id: "aarav-mehta",
    name: "Aarav Mehta",
    initials: "AM",
    role: "Performance Marketing & Agency Mentor",
    experience: "8+ Years | Ex-Growth Lead",
    studentsMentored: "18,400+ Students",
    specialty: "Meta Ads, Sales Funnels & Agency Scaling",
    bio: "Scaled 40+ D2C brands and coaches aspiring agency owners to sign predictable monthly retainers.",
    gradient: "from-indigo-500 via-purple-500 to-rose-500",
  },
  {
    id: "ananya-sharma",
    name: "Ananya Sharma",
    initials: "AS",
    role: "Creator Economy & Personal Brand Coach",
    experience: "6+ Years | 320K+ Community",
    studentsMentored: "14,200+ Students",
    specialty: "Short-Form Storytelling & Monetization",
    bio: "Built multiple 6-figure creator funnels from scratch and teaches repeatable content systems.",
    gradient: "from-rose-500 via-pink-500 to-amber-500",
  },
  {
    id: "rohan-kulkarni",
    name: "Rohan Kulkarni",
    initials: "RK",
    role: "AI Automation & No-Code Architect",
    experience: "7+ Years | Tech Educator",
    studentsMentored: "11,800+ Students",
    specialty: "AI Agents, Zapier/Make & Productivity",
    bio: "Helps non-coders build high-value AI automation services for international startups.",
    gradient: "from-cyan-500 via-indigo-500 to-purple-500",
  },
  {
    id: "sneha-iyer",
    name: "Sneha Iyer",
    initials: "SI",
    role: "Creative Direction & Video Production Lead",
    experience: "9+ Years | Studio Founder",
    studentsMentored: "9,600+ Students",
    specialty: "Premiere Pro, Retention Editing & Thumbnails",
    bio: "Directed post-production for top YouTubers and breaks down high-retention editing frame by frame.",
    gradient: "from-amber-500 via-orange-500 to-rose-500",
  },
];

export const studentTestimonials = [
  {
    id: "t1",
    name: "Kabir Verma",
    initials: "KV",
    city: "Jaipur, Rajasthan",
    packageTaken: "Creator Pro",
    outcome: "Earned ₹68,000/mo via Video Editing",
    rating: 5,
    quote:
      "I started from zero in my second year of college. The Premiere Pro and client-pitching modules inside Creator Pro helped me close three recurring YouTube clients within 10 weeks.",
    videoTitle: "How Kabir Went From College Beginner to 3 Retainer Clients",
    videoDuration: "02:14",
    videoUrl: "",
  },
  {
    id: "t2",
    name: "Priya Nair",
    initials: "PN",
    city: "Kochi, Kerala",
    packageTaken: "Growth Accelerator",
    outcome: "Built an AI & Social Media Studio",
    rating: 5,
    quote:
      "Unlike generic courses that leave you confused, vertiple.co gave me exact outreach templates, pricing sheets, and mentor feedback every single week.",
    videoTitle: "Priya's Journey Launching Her Remote Marketing Studio",
    videoDuration: "02:48",
    videoUrl: "",
  },
  {
    id: "t3",
    name: "Devansh Patel",
    initials: "DP",
    city: "Ahmedabad, Gujarat",
    packageTaken: "Digital Elite",
    outcome: "Full-Time Performance Marketer",
    rating: 5,
    quote:
      "The Meta Ads troubleshooting breakdowns and portfolio projects gave me real confidence. I landed a remote agency role and also manage two freelance ad accounts.",
    videoTitle: "Devansh on Mastering Performance Ads With Live Audits",
    videoDuration: "01:56",
    videoUrl: "",
  },
];

export const faqsData = [
  {
    question: "What is vertiple.co and who are these packages built for?",
    answer:
      "vertiple.co is a practical EdTech & creator skill ecosystem built for college students, working professionals, freelancers, and aspiring entrepreneurs who want structured, industry-relevant digital skills paired with real monetization pathways.",
  },
  {
    question: "Do I need any prior technical or coding experience to start?",
    answer:
      "Not at all. Every package starts from absolute fundamentals and walks you step-by-step through tools, real-world projects, and client workflows—no prior background required.",
  },
  {
    question: "What is the difference between Digital Income and Business Builder packages?",
    answer:
      "Digital Income Packages focus on mastering high-demand individual skills (video editing, design, AI content, ads) to earn via freelancing or creator partnerships. Business Builder Packages go further with agency SOPs, B2B outreach, automation systems, and 1-on-1 audits to help you build and scale a business.",
  },
  {
    question: "How does the Vertiple Creator & Affiliate Partner Program work?",
    answer:
      "Once enrolled, eligible learners can join our Creator Partner Program to earn commissions by authentically recommending vertiple.co skill bundles using verified tracking links, promotional assets, and weekly conversion workshops.",
  },
  {
    question: "Are courses available in Hindi and regional languages, and on mobile?",
    answer:
      "Yes! Our dashboard works smoothly across mobile, tablet, and desktop. Core tracks are available in English, Hindi, and Hinglish, with select modules supported in Marathi, Tamil, and Telugu.",
  },
  {
    question: "Will I receive a certificate and lifetime updates after enrolling?",
    answer:
      "Yes. You receive verified completion certificates for every completed track along with lifetime access to future curriculum updates inside your purchased package.",
  },
];

export const initialCourses = [
  {
    id: "course-canva-branding",
    title: "Canva & Visual Brand Identity Mastery",
    description:
      "Design high-converting social carousels, YouTube thumbnails, pitch decks, and complete brand kits from scratch without complex software.",
    thumbnail: "",
    instructor: "Sneha Iyer",
    language: "Hinglish",
    duration: "6h 20m",
    level: "Beginner",
    assignedPackages: [
      "spark-starter",
      "creator-pro",
      "digital-elite",
      "agency-launchpad",
      "growth-accelerator",
      "scale-empire",
    ],
    published: true,
    updatedAt: "2026-12-01",
    modules: [
      {
        id: "mod-cb-1",
        title: "Module 1: Design Psychology & Visual Hierarchy",
        lessons: [
          {
            id: "les-cb-1",
            title: "Color Contrast, Typography Pairing & Grid Systems",
            videoSourceType: "url",
            cloudinaryPublicId: "",
            videoUrl: "",
            duration: "14:30",
            isFreePreview: true,
            resourceLabel: "Typography Pairing Cheat Sheet (PDF)",
            resourceUrl: "https://vertiple.co/resources/typography-sheet.pdf",
          },
          {
            id: "les-cb-2",
            title: "Designing Viral Instagram Carousels Step-by-Step",
            videoSourceType: "url",
            cloudinaryPublicId: "",
            videoUrl: "",
            duration: "22:15",
            isFreePreview: false,
            resourceLabel: "Carousel Template Pack",
            resourceUrl: "",
          },
        ],
      },
      {
        id: "mod-cb-2",
        title: "Module 2: High-CTR Thumbnails & Client Kits",
        lessons: [
          {
            id: "les-cb-3",
            title: "YouTube Thumbnail Composition That Gets Clicks",
            videoSourceType: "url",
            cloudinaryPublicId: "",
            videoUrl: "",
            duration: "19:45",
            isFreePreview: false,
            resourceLabel: "",
            resourceUrl: "",
          },
        ],
      },
    ],
  },
  {
    id: "course-reels-premiere",
    title: "Premiere Pro & High-Retention Reels Editing",
    description:
      "Master fast-paced storytelling, sound design, dynamic captions, motion keyframes, and client delivery workflows for creators and brands.",
    thumbnail: "",
    instructor: "Sneha Iyer",
    language: "Hindi",
    duration: "11h 45m",
    level: "Intermediate",
    assignedPackages: [
      "creator-pro",
      "digital-elite",
      "agency-launchpad",
      "growth-accelerator",
      "scale-empire",
    ],
    published: true,
    updatedAt: "2026-12-03",
    modules: [
      {
        id: "mod-rp-1",
        title: "Module 1: Premiere Pro Workflow & Retention Pacing",
        lessons: [
          {
            id: "les-rp-1",
            title: "Setting Up Proxy Workflows & Keyboard Shortcuts",
            videoSourceType: "url",
            cloudinaryPublicId: "",
            videoUrl: "",
            duration: "16:10",
            isFreePreview: true,
            resourceLabel: "Premiere Shortcut Preset (.kys)",
            resourceUrl: "",
          },
          {
            id: "les-rp-2",
            title: "The 3-Second Visual Hook & J-Cut Sound Design",
            videoSourceType: "url",
            cloudinaryPublicId: "",
            videoUrl: "",
            duration: "24:40",
            isFreePreview: false,
            resourceLabel: "SFX Starter Pack Link",
            resourceUrl: "",
          },
        ],
      },
    ],
  },
  {
    id: "course-meta-ads",
    title: "Meta & Google Performance Ads Blueprint",
    description:
      "Launch profitable acquisition campaigns, structure winning ad creatives, optimize ROAS, and scale D2C & info-product funnels.",
    thumbnail: "",
    instructor: "Aarav Mehta",
    language: "English",
    duration: "14h 10m",
    level: "Intermediate",
    assignedPackages: [
      "digital-elite",
      "agency-launchpad",
      "growth-accelerator",
      "scale-empire",
    ],
    published: true,
    updatedAt: "2026-12-04",
    modules: [
      {
        id: "mod-ma-1",
        title: "Module 1: Meta Ads Basics & Pixel Architecture",
        lessons: [
          {
            id: "les-ma-1",
            title: "Business Manager Setup, CAPI & Event Verification",
            videoSourceType: "url",
            cloudinaryPublicId: "",
            videoUrl: "",
            duration: "21:05",
            isFreePreview: true,
            resourceLabel: "Ad Account Audit Checklist",
            resourceUrl: "",
          },
          {
            id: "les-ma-2",
            title: "Creative Testing Framework: 3x2x2 Method",
            videoSourceType: "url",
            cloudinaryPublicId: "",
            videoUrl: "",
            duration: "28:12",
            isFreePreview: false,
            resourceLabel: "ROAS Calculator Sheet",
            resourceUrl: "",
          },
        ],
      },
    ],
  },
  {
    id: "course-ai-automation",
    title: "AI Agents & No-Code Business Automation",
    description:
      "Build real client-ready AI lead qualification bots, automated CRM pipelines, and content operations using Make, Zapier, and LLM APIs.",
    thumbnail: "",
    instructor: "Rohan Kulkarni",
    language: "Hinglish",
    duration: "9h 50m",
    level: "Advanced",
    assignedPackages: ["growth-accelerator", "scale-empire"],
    published: false,
    updatedAt: "2026-12-05",
    modules: [
      {
        id: "mod-ai-1",
        title: "Module 1: LLM Prompt Architecture & Webhooks",
        lessons: [
          {
            id: "les-ai-1",
            title: "Designing Structured JSON Prompts for Workflows",
            videoSourceType: "url",
            cloudinaryPublicId: "",
            videoUrl: "",
            duration: "18:20",
            isFreePreview: true,
            resourceLabel: "Make.com Blueprint JSON",
            resourceUrl: "",
          },
        ],
      },
    ],
  },
];

export const defaultAdminSettings = {
  storageProvider: "cloudinary",
  defaultPasscodeHint: "vertiple2026",
};

