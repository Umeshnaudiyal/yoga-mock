export type CoursePackCategory = string;

export interface CoursePackItem {
  id: string;
  name: string;
  slug: string;
  shortLabel: string;
  order: number;
}

export interface OnlineCourseCurriculumItem {
  step: string;
  title: string;
  details: string;
}

export interface OnlineCourse {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  summary: string;
  description: string;
  packCategory: CoursePackCategory;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  format: string;
  durationLabel: string;
  scheduleLabel: string;
  currency: 'INR' | 'USD';
  price: number;
  originalPrice: number;
  discountPercent: number;
  thumbnail: string;
  instructorName: string;
  highlights: string[];
  curriculum: OnlineCourseCurriculumItem[];
  isTrending: boolean;
  isFeatured: boolean;
  showPriceDropAnimation?: boolean;
  offerBadgeText?: string;
  status: 'published' | 'draft';
  sortOrder: number;
  seoTitle: string;
  seoDescription: string;
  createdAt?: string;
  updatedAt?: string;
}

export const DEFAULT_COURSE_PACKS: CoursePackItem[] = [
  { id: 'pack-monthly', name: 'Monthly Pack', slug: 'monthly', shortLabel: 'Monthly', order: 1 },
  { id: 'pack-3m', name: '3 Months Paid', slug: 'three-month', shortLabel: '3 Months Paid', order: 2 },
  { id: 'pack-3d', name: '3 Days Workshop', slug: 'workshop-3d', shortLabel: '3 Days Workshop', order: 3 },
  { id: 'pack-5d', name: '5 Days Workshop', slug: 'workshop-5d', shortLabel: '5 Days Workshop', order: 4 },
  { id: 'pack-7d', name: '7 Days Workshop', slug: 'workshop-7d', shortLabel: '7 Days Workshop', order: 5 },
];

export const COURSE_PACK_OPTIONS: Array<{
  value: CoursePackCategory;
  label: string;
  shortLabel: string;
  badge: string;
}> = DEFAULT_COURSE_PACKS.map((p) => ({
  value: p.slug,
  label: p.name,
  shortLabel: p.shortLabel,
  badge: p.name,
}));

export function getPackMeta(pack: CoursePackCategory | string, packs?: CoursePackItem[]) {
  const fromDynamic = packs?.find((p) => p.slug === pack || p.name === pack);
  if (fromDynamic) {
    return {
      value: fromDynamic.slug,
      label: fromDynamic.name,
      shortLabel: fromDynamic.shortLabel || fromDynamic.name,
      badge: fromDynamic.name,
    };
  }

  const fromDefault = COURSE_PACK_OPTIONS.find((item) => item.value === pack);
  if (fromDefault) return fromDefault;

  const formatted = String(pack || 'online-pack')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

  return {
    value: pack,
    label: formatted,
    shortLabel: formatted,
    badge: formatted,
  };
}

export function formatCoursePrice(amount: number, currency: 'INR' | 'USD' = 'INR'): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  if (currency === 'USD') {
    return `$${safe.toLocaleString('en-US')}`;
  }
  return `₹${safe.toLocaleString('en-IN')}`;
}

export const FALLBACK_ONLINE_COURSES: OnlineCourse[] = [
  {
    id: 'fallback-monthly-hatha',
    title: 'Daily Live Hatha & Pranayama Membership',
    slug: 'daily-live-hatha-pranayama-monthly',
    subtitle: 'Consistent morning & evening live guidance from Rishikesh',
    summary:
      'Build a sustainable daily sadhana with live posture alignment, breathwork, and guided relaxation six days a week.',
    description:
      'Designed for working professionals and dedicated beginners, this monthly live membership brings authentic Rishikesh Hatha yoga straight to your home.',
    packCategory: 'monthly',
    level: 'All Levels',
    format: 'Live Online Cohort · Zoom + Replay',
    durationLabel: '1 Month · 24 Live Sessions',
    scheduleLabel: 'Mon – Sat · 06:30 AM & 07:00 PM IST',
    currency: 'INR',
    price: 2499,
    originalPrice: 3999,
    discountPercent: 38,
    thumbnail: '/images/hero-ritesh.webp',
    instructorName: 'Acharya Tejendra',
    highlights: [
      '24 live interactive Zoom sessions every month',
      'Real-time posture & breathing corrections',
      'Flexible morning & evening batch switching',
      'Full HD class replay library for 30 days',
    ],
    curriculum: [
      { step: 'Week 1', title: 'Foundation & Breath Rhythm', details: 'Pawanmuktasana series, diaphragmatic breathing, and safe spinal lengthening.' },
      { step: 'Week 2', title: 'Standing Stability & Core', details: 'Surya Namaskar refinement, Virabhadrasana alignment, and pelvic awareness.' },
      { step: 'Week 3', title: 'Heart Opening & Balance', details: 'Thoracic mobility, bridge progressions, and focused drishti practice.' },
      { step: 'Week 4', title: 'Integration & Deep Stillness', details: 'Longer holds, Nadi Shodhana cadence, and guided Yoga Nidra.' },
    ],
    isTrending: true,
    isFeatured: true,
    status: 'published',
    sortOrder: 1,
    seoTitle: 'Monthly Live Online Hatha Yoga Classes | Vedant Yogkulam',
    seoDescription:
      'Join daily live online Hatha yoga and pranayama sessions from Rishikesh. Monthly membership with replays and personal posture corrections.',
  },
  {
    id: 'fallback-three-month-transform',
    title: '90-Day Holistic Transformation Program',
    slug: '90-day-holistic-yoga-transformation',
    subtitle: 'Complete 3-month paid immersion for strength, flexibility & mental calm',
    summary:
      'Commit to three structured months of progressive Hatha alignment, prop mastery, pranayama deepening, and weekly teacher check-ins.',
    description:
      'Our flagship 3-month online program gives your body and nervous system the continuity required for real, lasting change across 72 live sessions.',
    packCategory: 'three-month',
    level: 'All Levels',
    format: 'Live Cohort · Personal Progress Tracking',
    durationLabel: '3 Months · 72 Live Sessions',
    scheduleLabel: 'Mon – Sat · 06:30 AM / 08:00 AM / 07:00 PM IST',
    currency: 'INR',
    price: 5999,
    originalPrice: 9999,
    discountPercent: 40,
    thumbnail: '/images/practice-balance.jpg',
    instructorName: 'Acharya Tejendra',
    highlights: [
      'Save 40% over monthly enrollment',
      '72 live classes + bi-weekly 1-on-1 alignment check-in',
      'WhatsApp direct guidance with senior teachers',
      'Structured flexibility, back-care & stress protocol',
    ],
    curriculum: [
      { step: 'Month 1', title: 'Joint Reset & Structural Balance', details: 'Release stiff hips, hamstrings, and desk-bound shoulders with intelligent prop work.' },
      { step: 'Month 2', title: 'Core Integration & Stamina', details: 'Build effortless core engagement, safe arm balances, and classical Surya Namaskar.' },
      { step: 'Month 3', title: 'Pranayama & Self-Practice Mastery', details: 'Refine retention ratios, meditation posture, and an independent home routine.' },
    ],
    isTrending: true,
    isFeatured: true,
    status: 'published',
    sortOrder: 2,
    seoTitle: '3 Months Paid Online Yoga Transformation Course | Vedant Yogkulam',
    seoDescription:
      '90-day guided online Hatha yoga & pranayama program from Rishikesh. Save 40% with 3-month cohort enrollment.',
  },
  {
    id: 'fallback-workshop-3d',
    title: 'Spine Reset & Breathwork Weekend Intensive',
    slug: 'spine-reset-breathwork-3-day-workshop',
    subtitle: 'Reclaim upright posture and release chronic neck & lower-back tension',
    summary:
      'A focused 3-day live online workshop designed to decompress your spine, open tight shoulders, and calm an overworked nervous system.',
    description:
      'Spend three concentrated sessions unlearning years of desk-slouching and shallow chest breathing using simple home props.',
    packCategory: 'workshop-3d',
    level: 'Beginner',
    format: 'Intensive Online Workshop · Live + 14-Day Replay',
    durationLabel: '3 Days · 90 Mins Daily',
    scheduleLabel: 'Fri – Sun · 07:30 AM IST',
    currency: 'INR',
    price: 799,
    originalPrice: 1499,
    discountPercent: 47,
    thumbnail: '/images/strength-ganga-bg.jpg',
    instructorName: 'Acharya Tejendra',
    highlights: [
      '3 live 90-minute posture clinics',
      'Instant desk-worker spinal decompression sequence',
      'PDF illustrated home routine guide included',
    ],
    curriculum: [
      { step: 'Day 1', title: 'Cervical & Shoulder Release', details: 'Open frozen upper-back muscles and restore natural scapular glide.' },
      { step: 'Day 2', title: 'Lumbar Decompression & Core Support', details: 'Safe pelvic tilts, deep psoas release, and gentle supine twists.' },
      { step: 'Day 3', title: 'Breath & 15-Min Daily Reset', details: 'Take home a repeatable 15-minute routine anchored in Nadi Shodhana.' },
    ],
    isTrending: false,
    isFeatured: false,
    status: 'published',
    sortOrder: 3,
    seoTitle: '3-Day Spine Reset & Breathwork Online Yoga Workshop | Vedant Yogkulam',
    seoDescription:
      'Join our 3-day live online workshop for posture correction, neck/back relief, and pranayama.',
  },
  {
    id: 'fallback-workshop-5d',
    title: 'Arm Balances & Wooden Block Mechanics',
    slug: 'arm-balances-block-mechanics-5-day-workshop',
    subtitle: 'Master Crow, Mayurasana foundations & wrist longevity safely',
    summary:
      'Five days of focused biomechanics showing how cork and wooden blocks unlock effortless hand-balancing without wrist pain.',
    description:
      'Break down center-of-gravity mechanics, finger rooting, and shoulder protraction step by step using wooden blocks.',
    packCategory: 'workshop-5d',
    level: 'Intermediate',
    format: 'Skill-Focused Live Workshop · Zoom',
    durationLabel: '5 Days · 75 Mins Daily',
    scheduleLabel: 'Mon – Fri · 06:00 PM IST',
    currency: 'INR',
    price: 1299,
    originalPrice: 2199,
    discountPercent: 41,
    thumbnail: '/images/practice-balance.jpg',
    instructorName: 'Acharya Tejendra',
    highlights: [
      'Complete wrist warm-up & conditioning protocol',
      'Block-assisted progressions for every body type',
      'Personal form feedback during live Q&A',
    ],
    curriculum: [
      { step: 'Day 1', title: 'Wrist Architecture & Hasta Bandha', details: 'Load-bearing mechanics and finger engagement to prevent soreness.' },
      { step: 'Day 2', title: 'Core Compression on Blocks', details: 'Build lift-off strength using elevated block drills.' },
      { step: 'Day 3', title: 'Bakasana & Kakasana Entries', details: 'Shift weight smoothly over the base with zero fear.' },
    ],
    isTrending: true,
    isFeatured: false,
    status: 'published',
    sortOrder: 4,
    seoTitle: '5-Day Online Arm Balance & Yoga Props Workshop | Vedant Yogkulam',
    seoDescription:
      'Learn safe arm balance progressions with wooden blocks in this 5-day live online workshop.',
  },
  {
    id: 'fallback-workshop-7d',
    title: '7-Day Rishikesh Pranayama & Dhyana Sadhana',
    slug: 'rishikesh-pranayama-dhyana-7-day-workshop',
    subtitle: 'Seven mornings of authentic breath purification, bandhas & guided stillness',
    summary:
      'Immerse yourself for one full week in classical yogic breathwork, subtle pranic awareness, and seated meditation from Rishikesh.',
    description:
      'Rooted directly in traditional Himalayan texts, this 7-day intensive systematically introduces Kapalabhati, Nadi Shodhana, Bhramari, Ujjayi, and steady seated posture.',
    packCategory: 'workshop-7d',
    level: 'All Levels',
    format: '7-Day Live Morning Sadhana · Replay Included',
    durationLabel: '7 Days · 60 Mins Morning',
    scheduleLabel: 'Daily · 06:00 AM IST',
    currency: 'INR',
    price: 1699,
    originalPrice: 2999,
    discountPercent: 43,
    thumbnail: '/images/hero-mobile-poster.jpg',
    instructorName: 'Acharya Tejendra',
    highlights: [
      '7 consecutive guided morning sadhana sessions',
      'Step-by-step pranayama ratios & contraindications',
      'Digital certificate of completion & audio tracks',
    ],
    curriculum: [
      { step: 'Days 1–2', title: 'Seated Ergonomics & Deepening Breath', details: 'Stabilize Sukhasana/Siddhasana and expand diaphragmatic capacity.' },
      { step: 'Days 3–4', title: 'Purification & Balancing', details: 'Nadi Shodhana ratios, Kapalabhati rhythm, and vagal tone.' },
      { step: 'Days 5–6', title: 'Subtle Bandhas & Sound Resonance', details: 'Mula Bandha awareness, Bhramari vibrations, and inward focus.' },
      { step: 'Day 7', title: 'Silent Dhyana & Lifetime Sadhana Plan', details: 'Establish a personalized 20-minute morning ritual.' },
    ],
    isTrending: false,
    isFeatured: true,
    status: 'published',
    sortOrder: 5,
    seoTitle: '7-Day Online Pranayama & Meditation Workshop | Vedant Yogkulam',
    seoDescription:
      '7-day live online Rishikesh pranayama and meditation immersion. Build a calm daily breathwork habit.',
  },
];

