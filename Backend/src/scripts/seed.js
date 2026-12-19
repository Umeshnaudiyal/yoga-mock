const env = require('../config/env');
const { connectDatabase, disconnectDatabase } = require('../config/database');
const { ROLES } = require('../constants/roles');
const User = require('../modules/users/user.model');
const { Booking } = require('../modules/bookings/booking.model');
const Media = require('../modules/media/media.model');
const Blog = require('../modules/blogs/blog.model');
const BlogCategory = require('../modules/blogs/blogCategory.model');
const { DEFAULT_YOGA_CATEGORIES } = require('../modules/blogs/blog.service');
const { Course } = require('../modules/courses/course.model');

const DEMO_BOOKINGS = [
  {
    fullName: 'Ananya Sharma',
    email: env.seedUsers.studentEmail,
    phone: '+91 98111 22334',
    programInterest: '1-on-1 Free Trial',
    preferredLocation: 'Live Online (Worldwide)',
    preferredTiming: 'Morning Batch · 6:30 AM IST',
    query: 'Looking to improve shoulder flexibility and daily pranayama consistency.',
    status: 'confirmed',
  },
  {
    fullName: 'Devendra Kulkarni',
    email: env.seedUsers.studentEmail,
    phone: '+91 98111 22334',
    programInterest: '200 Hour Teacher Training',
    preferredLocation: 'Rishikesh Sanctuary',
    preferredTiming: 'Evening Batch · 6:30 PM IST',
    query: 'Interested in upcoming autumn Hatha immersion cohort.',
    status: 'pending',
  },
];

const SEED_MEDIA_ASSETS = [
  {
    name: 'Acharya Tejendra Ganga Meditation',
    alt: 'Acharya Tejendra meditating in Padmasana along the Ganga riverbanks in Rishikesh',
    caption: 'Morning stillness beside the sacred Ganga before live guided Pranayama.',
    description: 'Featured sanctuary cover highlighting traditional Rishikesh meditation lineage.',
    path: '/images/',
    file: '/images/strength-ganga-bg.jpg',
    mimeType: 'image/jpeg',
    ext: '.jpg',
    sizeBytes: 184320,
    sizeLabel: '180.0 KB',
    showInHomeGallery: true,
    galleryOrder: 1,
    gallerySubtitle: 'CHAPTER 01 · GANGA DAWN SADHANA',
  },
  {
    name: 'Mayurasana Balance on Wooden Blocks',
    alt: 'Practitioner holding an elevated peacock balance posture on wooden yoga blocks in front of an Om mural',
    caption: 'Mindful core integration and wrist alignment using studio blocks.',
    description: 'Strength and posture progression captured inside the Rishikesh practice room.',
    path: '/images/',
    file: '/images/practice-balance.jpg',
    mimeType: 'image/jpeg',
    ext: '.jpg',
    sizeBytes: 158720,
    sizeLabel: '155.0 KB',
    showInHomeGallery: true,
    galleryOrder: 2,
    gallerySubtitle: 'CHAPTER 02 · POSTURE & ALIGNMENT',
  },
  {
    name: 'Rishikesh Sunrise Practice Portrait',
    alt: 'Seated Dhyana practice bathed in morning sunlight along the Rishikesh ghats',
    caption: 'Centered posture and diaphragmatic awareness at dawn.',
    description: 'Studio portrait showcasing calm breath regulation and spinal ease.',
    path: '/images/',
    file: '/images/hero-ritesh.webp',
    mimeType: 'image/webp',
    ext: '.webp',
    sizeBytes: 98304,
    sizeLabel: '96.0 KB',
    showInHomeGallery: true,
    galleryOrder: 3,
    gallerySubtitle: 'CHAPTER 03 · LINEAGE & PRESENCE',
  },
  {
    name: 'Ganga Serenity Video Poster Frame',
    alt: 'Yogic contemplation beside flowing turquoise mountain river currents in Rishikesh',
    caption: 'Aligning internal prana with the steady rhythm of nature.',
    description: 'Outdoor riverflow meditation reference image for breathwork journals.',
    path: '/images/',
    file: '/images/hero-mobile-poster.jpg',
    mimeType: 'image/jpeg',
    ext: '.jpg',
    sizeBytes: 96291,
    sizeLabel: '94.0 KB',
    showInHomeGallery: true,
    galleryOrder: 4,
    gallerySubtitle: 'CHAPTER 04 · PRANAYAMA FLOW',
  },
];

const SEED_BLOGS = [
  {
    title: 'Nadi Shodhana Pranayama: Balancing Your Nervous System in 10 Minutes',
    slug: 'nadi-shodhana-pranayama-nervous-system-balance',
    excerpt:
      'Learn step-by-step alternate nostril breathing from Rishikesh lineage to quiet mental chatter, lower stress cortisol, and sharpen focus before work or meditation.',
    status: 'publish',
    featured: true,
    mediaIndex: 0,
    categories: ['Pranayama & Breathwork', 'Meditation & Mindfulness'],
    tags: ['Nadi Shodhana', 'Breathwork', 'Stress Relief', 'Pranayama'],
    yogaDetails: {
      practiceLevel: 'All Levels',
      yogaStyle: 'Pranayama',
      durationMinutes: 12,
      readingTimeMinutes: 5,
      bestTimeToPractice: 'Early Morning · Empty Stomach',
      sanskritTerm: 'Nāḍī Śodhana · Alternate Nostril Purification',
      targetFocus: ['Vagal Tone', 'Mental Clarity', 'Lung Capacity', 'Anxiety Relief'],
      propsRequired: ['Yoga Mat', 'Folded Blanket or Cushion'],
      benefits: [
        'Balances sympathetic and parasympathetic autonomic activity within minutes',
        'Improves oxygen efficiency and diaphragmatic rib-cage expansion',
        'Prepares the mind seamlessly for silent Dhyana meditation',
      ],
      precautions:
        'Never force breath retention (Kumbhaka) if you experience dizziness, uncontrolled hypertension, or congestion; keep every cycle smooth and silent.',
    },
    content: `
      <h2>Why Alternate Nostril Breathing Still Anchors Modern Life</h2>
      <p>Across centuries of Rishikesh Hatha tradition, <strong>Nadi Shodhana</strong> has remained the bridge between physical posture (Asana) and settled awareness (Dhyana). While most workouts stimulate the body outward, slow nasal regulation gently signals safety to your brainstem.</p>
      <blockquote>When the breath wanders, the mind is unsteady. When the breath becomes smooth and unhurried, clarity follows naturally.</blockquote>
      <h2>Posture &amp; Vishnu Mudra Setup</h2>
      <p>Sit tall on a folded cushion so your knees rest slightly below your hip crease, lengthening the lumbar spine without gripping the lower back. Rest the left palm effortlessly in Chin Mudra, and fold the index and middle fingers of the right hand into Vishnu Mudra.</p>
      <ul>
        <li>Keep both shoulders heavy and neck muscles relaxed throughout every round.</li>
        <li>Close the nostril softly without pushing the nasal cartilage sideways.</li>
        <li>Aim for a silent, thin ribbon of breath—if you hear loud friction, slow down by 20%.</li>
      </ul>
      <h2>Recommended 1:1 Daily Cadence</h2>
      <p>Begin with <strong>4 seconds inhale (Left)</strong>, switch smoothly at the top without strain, and <strong>4 seconds exhale (Right)</strong>. Inhale right for 4 seconds, exhale left for 4 seconds. Complete 9 unhurried cycles every sunrise before checking notifications.</p>
    `,
    faqs: [
      {
        question: 'Can complete beginners practice Nadi Shodhana daily?',
        answer:
          'Yes. Start with a comfortable 4-second inhale and 4-second exhale without breath retention (Kumbhaka) for the first three weeks.',
      },
      {
        question: 'What if one nostril feels partially blocked?',
        answer:
          'Do not force airflow. Practice subtle diaphragmatic belly breathing or gentle Jal Neti hygiene first, or simply visualize even airflow on the fuller side.',
      },
    ],
    metadata: {
      metaTitle: 'Nadi Shodhana Pranayama Guide | VEDANTYOGKULAM Rishikesh',
      metaKeywords: 'Nadi Shodhana, alternate nostril breathing, pranayama for stress relief, VEDANTYOGKULAM',
      metaDescription:
        'A clear Rishikesh guide to Nadi Shodhana Pranayama with posture setup, 4-second cadence, contraindications, and daily benefits.',
      allowIndexing: true,
    },
  },
  {
    title: 'How Wooden Blocks Unlock Safe Progression in Arm Balances & Mayurasana',
    slug: 'wooden-blocks-safe-progression-arm-balances-mayurasana',
    excerpt:
      'Props are not crutches—they are precision biomechanics tools. Discover how two hardwood blocks protect wrists and teach true anterior-core engagement.',
    status: 'publish',
    featured: true,
    mediaIndex: 1,
    categories: ['Hatha & Alignment', 'Mobility & Posture'],
    tags: ['Mayurasana', 'Yoga Blocks', 'Core Strength', 'Wrist Safety'],
    yogaDetails: {
      practiceLevel: 'Intermediate',
      yogaStyle: 'Hatha & Alignment',
      durationMinutes: 25,
      readingTimeMinutes: 6,
      bestTimeToPractice: 'Late Morning or Afternoon',
      sanskritTerm: 'Mayūrāsana · Peacock Posture',
      targetFocus: ['Wrist Extension', 'Transverse Core', 'Scapular Protraction'],
      propsRequired: ['Yoga Mat', '2 Hardwood Yoga Blocks'],
      benefits: [
        'Elevates torso clearance so hips can hinge smoothly without collapsing shoulders',
        'Permits natural finger wrap over block edges to reduce carpal tunnel compression',
        'Builds steady deep core integration rather than throwing legs upward with momentum',
      ],
      precautions:
        'Avoid deep abdominal compression poses during pregnancy, active wrist tendinitis, or recent abdominal surgery.',
    },
    content: `
      <h2>Why Elevation Teaches Cleaner Mechanics</h2>
      <p>Many practitioners avoid arm balances like Bakasana, Lolasana, or Mayurasana because their wrists pinch or their chest sinks toward the mat before core engagement turns on. Placing two firm wooden blocks shoulder-width apart instantly adds 4 inches of space beneath the ribcage.</p>
      <h2>Three Drills Before Lifting Your Feet</h2>
      <ol>
        <li><strong>Wrist Warm-Up Rocks:</strong> Gently shift forward over knuckles with fingers spread active along the front bevel of the blocks.</li>
        <li><strong>Serratus Push-Up Pulses:</strong> Dome the upper back smoothly while keeping elbows soft rather than hyperextended.</li>
        <li><strong>Single-Foot Toe Taps:</strong> Lean chest forward slowly until one foot floats effortlessly, training counterbalance instead of hopping.</li>
      </ol>
      <p>Strength in yoga is never brute force—it is stacked skeletal geometry assisted by steady exhalations.</p>
    `,
    faqs: [
      {
        question: 'Are foam blocks okay instead of wood for arm balances?',
        answer:
          'Dense cork or hardwood blocks provide non-slip stability under wrist weight, whereas soft foam can compress unevenly.',
      },
    ],
    metadata: {
      metaTitle: 'Safe Arm Balances with Yoga Blocks | VEDANTYOGKULAM Alignment Guide',
      metaKeywords: 'Mayurasana on blocks, yoga blocks arm balance, wrist safety yoga',
      metaDescription:
        'Learn how hardwood blocks protect wrists and accelerate safe mastery in Mayurasana and core balances.',
      allowIndexing: true,
    },
  },
  {
    title: 'Desk Spine Reset: 6 Classical Hatha Postures to Reverse Forward Neck Posture',
    slug: 'desk-spine-reset-hatha-postures-neck-shoulder-relief',
    excerpt:
      'Hours of laptop work tighten pectorals and fatigue mid-back stabilizers. Move through this gentle 15-minute Rishikesh spinal decompression sequence.',
    status: 'publish',
    featured: false,
    mediaIndex: 2,
    categories: ['Mobility & Posture', 'Hatha & Alignment'],
    tags: ['Back Pain', 'Posture', 'Office Yoga', 'Thoracic Mobility'],
    yogaDetails: {
      practiceLevel: 'Beginner',
      yogaStyle: 'Restorative Hatha',
      durationMinutes: 15,
      readingTimeMinutes: 4,
      bestTimeToPractice: 'Evening Sunset · Post-Work',
      sanskritTerm: 'Mārjārī Āsana · Spinal Wave',
      targetFocus: ['Thoracic Spine', 'Shoulder Opener', 'Cervical Decompression'],
      propsRequired: ['Yoga Mat', 'Cotton Yoga Strap'],
      benefits: [
        'Releases trapped tension between shoulder blades after screen work',
        'Restores balanced deep-neck flexor tone and open collarbones',
        'Encourages effortless upright sitting without lower-back arching',
      ],
      precautions:
        'Keep movements slow and never crank the neck upward into pinch points during Cobra or Camel variations.',
    },
    content: `
      <h2>Reclaiming Vertical Ease After Screen Hours</h2>
      <p>The modern workday pulls the head an inch or two ahead of the pelvis—multiplying mechanical load across cervical discs. Instead of stretching only your neck passively, we gently mobilize the thoracic ribs and broaden the front chest.</p>
      <ul>
        <li><strong>Tadasana Wall Alignment (2 mins):</strong> Feel heels, sacrum, and back ribs trace natural spinal curves.</li>
        <li><strong>Bhujangasana Baby Cobra (5 breaths):</strong> Draw elbows backward along the ribcage rather than shrugging ears upward.</li>
        <li><strong>Supta Matsyendrasana Twist (3 mins per side):</strong> Decompress lumbar fascia on slow exhalations.</li>
      </ul>
    `,
    faqs: [
      {
        question: 'How soon do desk workers feel relief from this sequence?',
        answer:
          'Most live-class students report lighter shoulders after session one, with measurable upright stamina improvements within 2–3 weeks of practicing 4 times a week.',
      },
    ],
    metadata: {
      metaTitle: 'Desk Spine Reset: 6 Hatha Postures for Neck & Back Relief',
      metaKeywords: 'desk yoga, neck pain yoga, thoracic mobility hatha, VEDANTYOGKULAM',
      metaDescription:
        'Reverse hours of laptop slouching with a gentle 15-minute Rishikesh Hatha sequence designed for shoulder and thoracic ease.',
      allowIndexing: true,
    },
  },
  {
    title: 'Preparing for Your 200-Hour Yoga Teacher Training: Mindset, Routine & Study Guide',
    slug: 'preparing-for-200-hour-yoga-teacher-training-guide',
    excerpt:
      'Stepping into an authentic 200-hour Rishikesh immersion transforms far more than flexibility. Here is how to prepare your body, sleep rhythm, and notebooks.',
    status: 'publish',
    featured: false,
    mediaIndex: 3,
    categories: ['Teacher Training', 'Yoga Philosophy'],
    tags: ['200 Hour YTT', 'Rishikesh', 'Yoga Alliance', 'Anatomy'],
    yogaDetails: {
      practiceLevel: 'All Levels',
      yogaStyle: 'Traditional Hatha & Ashtanga',
      durationMinutes: 45,
      readingTimeMinutes: 7,
      bestTimeToPractice: 'Early Morning · 6:00 AM Batch',
      sanskritTerm: 'Svādhyāya · Self-Study & Lineage',
      targetFocus: ['Sequencing', 'Pranayama Discipline', 'Yogic Anatomy'],
      propsRequired: ['Yoga Mat', 'Journal & Pen', 'Copper Water Bottle'],
      benefits: [
        'Builds morning wakefulness stamina weeks before intensive training starts',
        'Introduces foundational Patanjali Yoga Sutras concepts clearly',
        'Prevents overuse fatigue during multi-hour daily practice blocks',
      ],
      precautions:
        'Do not overtrain extreme shapes right before arrival; arrive rested, hydrated, and curious.',
    },
    content: `
      <h2>You Do Not Need Handstands Before You Begin</h2>
      <p>The biggest myth among prospective 200-hour Yoga Teacher Training students is believing they must touch their palms cleanly to the floor or balance effortlessly before Day One. What actually accelerates your transformation is curiosity, consistency, and willingness to slow down.</p>
      <h2>Four Habits for the Final 30 Days Before YTT</h2>
      <p>Shift sleep 30 minutes earlier, establish a clean 20-minute seated breath observation habit, read concise commentary on the Eight Limbs of Ashtanga Yoga, and hydrate thoughtfully through warm herbal infusions.</p>
    `,
    faqs: [
      {
        question: 'Is VEDANTYOGKULAM 200-hour training certified under Yoga Alliance?',
        answer:
          'Yes. Our curriculum covers classical Hatha alignment, Pranayama, practical anatomy, teaching methodology, and philosophy compliant with RYT-200 standards.',
      },
    ],
    metadata: {
      metaTitle: 'How to Prepare for 200-Hour Yoga Teacher Training | VEDANTYOGKULAM',
      metaKeywords: '200 hour yoga teacher training preparation, Rishikesh YTT, VEDANTYOGKULAM',
      metaDescription:
        'Complete checklist for mind, sleep, philosophy reading, and physical readiness before starting your 200-hour Yoga Teacher Training.',
      allowIndexing: true,
    },
  },
  {
    title: 'Yoga Nidra Before Sleep: Entering Deep Rest Without Scrolling at Night',
    slug: 'yoga-nidra-before-sleep-deep-restorative-practice',
    excerpt:
      'Twenty minutes of guided Yoga Nidra rotational awareness systematically melts sympathetic alertness and invites deeply restorative natural sleep.',
    status: 'publish',
    featured: false,
    mediaIndex: 0,
    categories: ['Meditation & Mindfulness', 'Ayurveda & Lifestyle'],
    tags: ['Yoga Nidra', 'Sleep', 'Insomnia Relief', 'Relaxation'],
    yogaDetails: {
      practiceLevel: 'Beginner',
      yogaStyle: 'Yoga Nidra',
      durationMinutes: 20,
      readingTimeMinutes: 5,
      bestTimeToPractice: 'Bedtime · 9:30 PM',
      sanskritTerm: 'Yoga Nidrā · Psychic Sleep',
      targetFocus: ['Sleep Quality', 'Mental Recovery', 'Nervous System Reset'],
      propsRequired: ['Warm Blanket', 'Eye Pillow or Towel', 'Bolster Under Knees'],
      benefits: [
        'Lowers nocturnal heart rate smoothly without force or willpower',
        'Replaces late-night screen scrolling with effortless body-scan anchoring',
        'Restores emotional bandwidth for morning clarity',
      ],
      precautions: 'Practice warm under a light shawl so body temperature drops comfortably without chilling.',
    },
    content: `
      <h2>Why Lying Down Consciously Outperforms Passively Collapsing into Bed</h2>
      <p>Scrolling screens until exhaustion leaves visual cortex loops running long after your eyelids shut. Yoga Nidra guides awareness systematically from thumb to toe while keeping a witness anchor alive—allowing deep neuromuscular release in just twenty quiet minutes.</p>
    `,
    faqs: [
      {
        question: 'Is it okay if I fall asleep halfway through Yoga Nidra?',
        answer:
          'If your primary intention is overcoming sleeplessness, drifting into sleep is completely fine and restorative.',
      },
    ],
    metadata: {
      metaTitle: 'Yoga Nidra Guide for Better Sleep | VEDANTYOGKULAM Meditation',
      metaKeywords: 'Yoga Nidra for sleep, guided body scan, restorative yoga, VEDANTYOGKULAM',
      metaDescription:
        'Replace late-night screen exhaustion with a gentle 20-minute Rishikesh Yoga Nidra sleep rotation practice.',
      allowIndexing: true,
    },
  },
  {
    title: 'Ayurvedic Dinacharya: Crafting a Calming Morning Routine Around Your Yoga Mat',
    slug: 'ayurvedic-dinacharya-morning-routine-yoga-mat',
    excerpt:
      'Pair simple Ayurvedic hydration, tongue scraping, and gentle Surya Namaskar flows to steady digestion, focus, and daily energy across every season.',
    status: 'draft',
    featured: false,
    mediaIndex: 2,
    categories: ['Ayurveda & Lifestyle', 'Yoga Philosophy'],
    tags: ['Dinacharya', 'Ayurveda', 'Morning Routine', 'Surya Namaskar'],
    yogaDetails: {
      practiceLevel: 'All Levels',
      yogaStyle: 'Ayurvedic Lifestyle & Hatha',
      durationMinutes: 30,
      readingTimeMinutes: 5,
      bestTimeToPractice: 'Brahma Muhurta · Dawn',
      sanskritTerm: 'Dinacaryā · Daily Rhythm',
      targetFocus: ['Digestive Agni', 'Morning Energy', 'Hormonal Balance'],
      propsRequired: ['Copper Tongue Scraper', 'Yoga Mat'],
      benefits: [
        'Synchronizes circadian rhythm naturally with sunrise cues',
        'Supports gentle morning elimination before vigorous movement',
      ],
      precautions: 'Adapt intensity gently during winter Kapha mornings or summer heat.',
    },
    content: `
      <h2>Small Rhythms Compound Over Decades</h2>
      <p>Before coffee touches an empty stomach, warm water, light breathwork, and six unhurried rounds of Sun Salutation gently wake up joints and circulation without cortisol spikes.</p>
    `,
    faqs: [],
    metadata: {
      metaTitle: 'Ayurvedic Morning Routine (Dinacharya) & Yoga | VEDANTYOGKULAM',
      metaKeywords: 'Ayurvedic dinacharya, morning yoga routine, holistic health',
      metaDescription:
        'A practical morning Dinacharya guide blending warm hydration, breath awareness, and gentle movement.',
      allowIndexing: true,
    },
  },
];

async function ensureSeedData() {
  const accounts = [
    {
      name: 'VedantYogkulam Admin',
      email: env.seedUsers.adminEmail,
      phone: '+91 98111 00001',
      password: env.seedUsers.adminPassword,
      role: ROLES.ADMIN,
      practiceLevel: 'Deepening Practice',
      completedSessions: 48,
      weeklyGoalMinutes: 300,
      emailVerified: true,
    },
    {
      name: 'Acharya Tejendra Admin',
      email: 'tejendrayoga@gmail.com',
      phone: '+91 84454 11639',
      password: 'teju@123',
      role: ROLES.ADMIN,
      practiceLevel: 'Deepening Practice',
      completedSessions: 120,
      weeklyGoalMinutes: 420,
      emailVerified: true,
    },
    {
      name: 'Acharya Tejendra',
      email: env.seedUsers.instructorEmail,
      phone: '+91 98111 00002',
      password: env.seedUsers.instructorPassword,
      role: ROLES.INSTRUCTOR,
      practiceLevel: 'Teacher Trainee',
      completedSessions: 120,
      weeklyGoalMinutes: 420,
      emailVerified: true,
    },
    {
      name: 'Ananya Sharma',
      email: env.seedUsers.studentEmail,
      phone: '+91 98111 22334',
      password: env.seedUsers.studentPassword,
      role: ROLES.STUDENT,
      practiceLevel: 'Intermediate',
      completedSessions: 14,
      weeklyGoalMinutes: 180,
      emailVerified: true,
    },
  ];

  let studentUser = null;
  let adminUser = null;

  for (const account of accounts) {
    let user = await User.findOne({ email: account.email });
    if (!user) {
      user = await User.create({
        ...account,
        provider: 'credentials',
      });
      console.log(`[Seed] Created ${account.role}: ${account.email}`);
    }
    if (account.role === ROLES.STUDENT) studentUser = user;
    if (account.role === ROLES.ADMIN) adminUser = user;
  }

  const bookingCount = await Booking.countDocuments({});
  if (bookingCount === 0 && studentUser) {
    await Booking.insertMany(
      DEMO_BOOKINGS.map((item) => ({
        ...item,
        user: studentUser._id,
      }))
    );
    console.log('[Seed] Created sample sanctuary bookings');
  }

  const catCount = await BlogCategory.countDocuments({});
  if (catCount === 0) {
    await BlogCategory.insertMany(
      DEFAULT_YOGA_CATEGORIES.map((name, order) => ({
        name,
        slug: name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, ''),
        order,
      }))
    );
    console.log('[Seed] Created default Yoga journal categories');
  }

  let mediaDocs = await Media.find({}).sort({ createdAt: 1 }).lean();
  if (mediaDocs.length === 0) {
    const insertedMedia = await Media.insertMany(
      SEED_MEDIA_ASSETS.map((item) => ({
        ...item,
        uploader: adminUser?._id || null,
      }))
    );
    mediaDocs = insertedMedia;
    console.log(`[Seed] Created ${insertedMedia.length} yoga media gallery items`);
  } else {
    const homeGalleryCount = await Media.countDocuments({ showInHomeGallery: true });
    if (homeGalleryCount === 0) {
      await Promise.all(
        mediaDocs.slice(0, 4).map((doc, idx) =>
          Media.updateOne(
            { _id: doc._id },
            {
              $set: {
                showInHomeGallery: true,
                galleryOrder: idx + 1,
                gallerySubtitle:
                  SEED_MEDIA_ASSETS[idx]?.gallerySubtitle || `CHAPTER 0${idx + 1}`,
              },
            }
          )
        )
      );
      console.log('[Seed] Marked initial studio media assets for homepage book gallery');
    }
  }

  const blogCount = await Blog.countDocuments({});
  if (blogCount === 0 && mediaDocs.length > 0) {
    const docsToCreate = SEED_BLOGS.map((post, idx) => {
      const refMedia = mediaDocs[post.mediaIndex % mediaDocs.length];
      return {
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        content: post.content.trim(),
        status: post.status,
        author: adminUser?._id || null,
        featuredMedia: refMedia?._id || null,
        categories: post.categories,
        tags: post.tags,
        featured: post.featured,
        views: 42 + idx * 19,
        yogaDetails: post.yogaDetails,
        faqs: post.faqs,
        metadata: post.metadata,
        publishedAt: post.status === 'publish' ? new Date(Date.now() - idx * 86400000) : null,
      };
    });

    await Blog.insertMany(docsToCreate);
    console.log(`[Seed] Created ${docsToCreate.length} yoga blog posts referencing Media gallery`);
  }

  const courseCount = await Course.countDocuments({});
  if (courseCount === 0) {
    await Course.insertMany([
      {
        title: 'Daily Live Hatha & Pranayama Membership',
        slug: 'daily-live-hatha-pranayama-monthly',
        subtitle: 'Consistent morning & evening live guidance from Rishikesh',
        summary:
          'Build a sustainable daily sadhana with live posture alignment, breathwork, and guided relaxation six days a week.',
        description:
          'Designed for working professionals and dedicated beginners, this monthly live membership brings authentic Rishikesh Hatha yoga straight to your home. Every class blends joint mobilization, foundational strength, safe prop progression, and soothing Nadi Shodhana pranayama.',
        packCategory: 'monthly',
        level: 'All Levels',
        format: 'Live Online Cohort · Zoom + Replay',
        durationLabel: '1 Month · 24 Live Sessions',
        scheduleLabel: 'Mon – Sat · 06:30 AM & 07:00 PM IST',
        currency: 'INR',
        price: 2499,
        originalPrice: 3999,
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
        seoDescription: 'Join daily live online Hatha yoga and pranayama sessions from Rishikesh. Monthly membership with replays and personal posture corrections.',
      },
      {
        title: '90-Day Holistic Transformation Program',
        slug: '90-day-holistic-yoga-transformation',
        subtitle: 'Complete 3-month paid immersion for strength, flexibility & mental calm',
        summary:
          'Commit to three structured months of progressive Hatha alignment, prop mastery, pranayama deepening, and weekly teacher check-ins.',
        description:
          'Our flagship 3-month online program gives your body and nervous system the continuity required for real, lasting change. Across 72 live sessions, you move systematically from foundational mobility to confident intermediate postures without strain.',
        packCategory: 'three-month',
        level: 'All Levels',
        format: 'Live Cohort · Personal Progress Tracking',
        durationLabel: '3 Months · 72 Live Sessions',
        scheduleLabel: 'Mon – Sat · 06:30 AM / 08:00 AM / 07:00 PM IST',
        currency: 'INR',
        price: 5999,
        originalPrice: 9999,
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
        seoDescription: '90-day guided online Hatha yoga & pranayama program from Rishikesh. Save 40% with 3-month cohort enrollment.',
      },
      {
        title: 'Spine Reset & Breathwork Weekend Intensive',
        slug: 'spine-reset-breathwork-3-day-workshop',
        subtitle: 'Reclaim upright posture and release chronic neck & lower-back tension',
        summary:
          'A focused 3-day live online workshop designed to decompress your spine, open tight shoulders, and calm an overworked nervous system.',
        description:
          'Spend three concentrated sessions unlearning years of desk-slouching and shallow chest breathing. Using simple home props like wooden blocks, bolsters, and a strap, you will experience measurable spinal relief in just one weekend.',
        packCategory: 'workshop-3d',
        level: 'Beginner',
        format: 'Intensive Online Workshop · Live + 14-Day Replay',
        durationLabel: '3 Days · 90 Mins Daily',
        scheduleLabel: 'Fri – Sun · 07:30 AM IST',
        currency: 'INR',
        price: 799,
        originalPrice: 1499,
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
        seoDescription: 'Join our 3-day live online workshop for posture correction, neck/back relief, and pranayama.',
      },
      {
        title: 'Arm Balances & Wooden Block Mechanics',
        slug: 'arm-balances-block-mechanics-5-day-workshop',
        subtitle: 'Master Crow, Mayurasana foundations & wrist longevity safely',
        summary:
          'Five days of focused biomechanics showing how cork and wooden blocks unlock effortless hand-balancing without wrist pain.',
        description:
          'Whether you struggle to lift both feet off the mat or want cleaner control entering Mayurasana and Bakasana, this 5-day workshop breaks down center-of-gravity mechanics, finger rooting, and shoulder protraction step by step.',
        packCategory: 'workshop-5d',
        level: 'Intermediate',
        format: 'Skill-Focused Live Workshop · Zoom',
        durationLabel: '5 Days · 75 Mins Daily',
        scheduleLabel: 'Mon – Fri · 06:00 PM IST',
        currency: 'INR',
        price: 1299,
        originalPrice: 2199,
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
          { step: 'Day 4', title: 'Peacock & Side Transitions', details: 'Elbow placement, breath control, and counter-stretches.' },
          { step: 'Day 5', title: 'Flow Integration', details: 'Connect foundational transitions into a mindful sequence.' },
        ],
        isTrending: true,
        isFeatured: false,
        status: 'published',
        sortOrder: 4,
        seoTitle: '5-Day Online Arm Balance & Yoga Props Workshop | Vedant Yogkulam',
        seoDescription: 'Learn safe arm balance progressions with wooden blocks in this 5-day live online workshop.',
      },
      {
        title: '7-Day Rishikesh Pranayama & Dhyana Sadhana',
        slug: 'rishikesh-pranayama-dhyana-7-day-workshop',
        subtitle: 'Seven mornings of authentic breath purification, bandhas & guided stillness',
        summary:
          'Immerse yourself for one full week in classical yogic breathwork, subtle pranic awareness, and seated meditation from Rishikesh.',
        description:
          'Rooted directly in traditional Himalayan texts, this 7-day intensive systematically introduces Kapalabhati, Nadi Shodhana, Bhramari, Ujjayi, and subtle kumbhaka ratios alongside steady seated posture ergonomics.',
        packCategory: 'workshop-7d',
        level: 'All Levels',
        format: '7-Day Live Morning Sadhana · Replay Included',
        durationLabel: '7 Days · 60 Mins Morning',
        scheduleLabel: 'Daily · 06:00 AM IST',
        currency: 'INR',
        price: 1699,
        originalPrice: 2999,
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
        seoDescription: '7-day live online Rishikesh pranayama and meditation immersion. Build a calm daily breathwork habit.',
      },
    ]);
    console.log('[Seed] Created 5 online yoga course packs & workshops');
  }
}

if (require.main === module) {
  (async () => {
    try {
      await connectDatabase();
      await ensureSeedData();
      console.log('[Seed] Completed successfully.');
      await disconnectDatabase();
      process.exit(0);
    } catch (error) {
      console.error('[Seed Failed]', error);
      process.exit(1);
    }
  })();
}

module.exports = { ensureSeedData };
