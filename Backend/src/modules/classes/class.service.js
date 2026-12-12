const mongoose = require('mongoose');
const ApiError = require('../../utils/ApiError');
const { Course } = require('../courses/course.model');
const { YogaClass } = require('./class.model');

const RELATED_COURSE_FIELDS = 'title slug packCategory price originalPrice currency';

const dhyana = 'https://dhyanadubai.com';

const DEFAULT_CLASSES = [
  {
    category: 'Pilates',
    name: 'Reformer Pilates',
    summary: 'Balanced strength & stability.',
    description:
      '<p>Controlled resistance, precise movement, and intentional progression for core engagement and balanced muscle activation.</p>',
    image: `${dhyana}/assets/img/classes/reformer-landscape.jpg`,
    slug: 'reformer-pilates',
    level: 'All Levels',
    durationMinutes: 55,
    scheduleLabel: 'Mon, Wed, Fri · Morning & Evening',
    benefits: ['Core stability & posture', 'Joint-friendly spring resistance', 'Balanced muscular tone'],
    isFeatured: true,
    sortOrder: 1,
    status: 'publish',
  },
  {
    category: 'Pilates',
    name: 'Cadillac Pilates',
    summary: 'Supported movement, deeper alignment.',
    description:
      '<p>Secure, supported movement patterns that build strength and mobility with care for every level.</p>',
    image: `${dhyana}/assets/img/classes/cadillac-landscape.jpg`,
    slug: 'cadillac-pilates',
    level: 'All Levels',
    durationMinutes: 55,
    scheduleLabel: 'Tue, Thu · Guided Studio Slots',
    benefits: ['Spinal decompression', 'Assisted stretching', 'Posture restoration'],
    sortOrder: 2,
    status: 'publish',
  },
  {
    category: 'Pilates',
    name: 'Mat Pilates',
    summary: 'Clean, minimal, deeply effective.',
    description:
      '<p>Bodyweight, mindful breathing, and purposeful movement for deep core stability without strain.</p>',
    image: `${dhyana}/assets/img/classes/mat-pilates-landscape.jpg`,
    slug: 'mat-pilates',
    level: 'Beginner',
    durationMinutes: 50,
    scheduleLabel: 'Daily Live Online · Zoom + Replay',
    benefits: ['Zero apparatus required', 'Deep transverse core strength', 'Breath-led control'],
    sortOrder: 3,
    status: 'publish',
  },
  {
    category: 'Pilates',
    name: 'Ladder Barrel',
    summary: 'Spinal mobility & deep core.',
    description:
      '<p>Curved support for deeper stretches, controlled strengthening, better posture, and less everyday stiffness.</p>',
    image: `${dhyana}/assets/img/classes/ladder-barrel-landscape.jpg`,
    slug: 'ladder-barrel',
    level: 'Intermediate',
    durationMinutes: 50,
    scheduleLabel: 'Tue, Sat · Mobility Focus',
    benefits: ['Thoracic opening', 'Back extension strength', 'Hip flexor release'],
    sortOrder: 4,
    status: 'publish',
  },
  {
    category: 'Pilates',
    name: 'Chair Pilates',
    summary: 'Small apparatus, serious strength.',
    description:
      '<p>Balance, leg strength, and whole-body stability on a spring-loaded chair that scales to your level.</p>',
    image: `${dhyana}/assets/img/classes/chair-pilates-landscape.jpg`,
    slug: 'chair-pilates',
    level: 'Intermediate',
    durationMinutes: 50,
    scheduleLabel: 'Wed, Sat · Strength Focus',
    benefits: ['Single-leg stability', 'Athletic balance', 'Full-body control'],
    sortOrder: 5,
    status: 'publish',
  },
  {
    category: 'Yoga',
    name: 'Hatha Yoga',
    summary: 'The foundation of every practice.',
    description:
      '<p>Postures, breathwork, and relaxation at a pace that helps you understand each pose and leave calm and clear.</p>',
    image: `${dhyana}/assets/img/dummy/d16.jpg`,
    slug: 'hatha-yoga',
    level: 'All Levels',
    durationMinutes: 60,
    scheduleLabel: 'Mon – Sat · 06:30 AM & 07:00 PM IST',
    benefits: ['Foundational asana alignment', 'Pranayama & nervous system calm', 'Accessible pace for all bodies'],
    isFeatured: true,
    sortOrder: 6,
    status: 'publish',
  },
  {
    category: 'Yoga',
    name: 'Hatha Vinyasa',
    summary: 'Flow with grace.',
    description:
      '<p>Deliberate postures linked by breath and seamless transitions to build balance, strength, and endurance.</p>',
    image: `${dhyana}/assets/img/classes/vinyasa-landscape.jpg`,
    slug: 'hatha-vinyasa',
    level: 'Intermediate',
    durationMinutes: 60,
    scheduleLabel: 'Mon, Wed, Fri · Live Flow',
    benefits: ['Breath-synchronized transitions', 'Cardiovascular stamina', 'Fluid shoulder & hip mobility'],
    sortOrder: 7,
    status: 'publish',
  },
  {
    category: 'Yoga',
    name: 'Ashtanga Yoga',
    summary: 'Eight limbs, one steady rhythm.',
    description:
      '<p>A set sequence that builds heat, strength, and focus with personal adjustments from your teacher.</p>',
    image: `${dhyana}/assets/img/classes/ashtanga-landscape.jpg`,
    slug: 'ashtanga-yoga',
    level: 'Intermediate',
    durationMinutes: 75,
    scheduleLabel: 'Tue, Thu, Sat · Morning Primary Series',
    benefits: ['Traditional sequence discipline', 'Internal heat & detox', 'Bandha & drishti mastery'],
    sortOrder: 8,
    status: 'publish',
  },
  {
    category: 'Yoga',
    name: 'Iyengar Yoga',
    summary: 'Precision, alignment and props.',
    description:
      '<p>Accessible alignment work using blocks and straps, often practiced therapeutically for posture and recovery.</p>',
    image: `${dhyana}/assets/img/classes/iyengar-landscape.jpg`,
    slug: 'iyengar-yoga',
    level: 'All Levels',
    durationMinutes: 60,
    scheduleLabel: 'Tue, Thu · Prop Alignment Lab',
    benefits: ['Therapeutic joint safety', 'Block & strap support', 'Precision anatomical cues'],
    sortOrder: 9,
    status: 'publish',
  },
  {
    category: 'Yoga',
    name: 'Kundalini Yoga',
    summary: 'Awaken your inner energy.',
    description:
      '<p>Breathwork, gentle movement, mantra, and meditation woven together to restore energy and focus.</p>',
    image: `${dhyana}/assets/img/dummy/d09.png`,
    slug: 'kundalini-yoga',
    level: 'All Levels',
    durationMinutes: 60,
    scheduleLabel: 'Wed, Sun · Breath & Mantra',
    benefits: ['Energetic clarity', 'Kriya & chanting practice', 'Emotional resilience'],
    sortOrder: 10,
    status: 'publish',
  },
  {
    category: 'Yoga',
    name: 'Yin & Sound',
    summary: 'Slow down. Find stillness.',
    description:
      '<p>Long supported holds paired with sound to ease stress, open the body, and invite profound rest.</p>',
    image: `${dhyana}/assets/img/classes/yin-sound-landscape.jpg`,
    slug: 'yin-sound',
    level: 'Beginner',
    durationMinutes: 60,
    scheduleLabel: 'Thu, Sun · Evening Restorative',
    benefits: ['Deep fascia release', 'Singing bowl sound bath', 'Deep sleep preparation'],
    sortOrder: 11,
    status: 'publish',
  },
  {
    category: 'Yoga',
    name: 'Kids Yoga',
    summary: 'Focus, confidence and fun.',
    description:
      '<p>Breathing games, balances, and gentle stretches that help children feel calm and good in their bodies.</p>',
    image: `${dhyana}/assets/img/classes/kids-yoga-landscape.jpg`,
    slug: 'kids-yoga',
    level: 'Beginner',
    durationMinutes: 45,
    scheduleLabel: 'Sat, Sun · Weekend Youth Batch',
    benefits: ['Playful coordination', 'Emotional self-regulation', 'Healthy screen-free movement'],
    sortOrder: 12,
    status: 'publish',
  },
  {
    category: 'Private & duet',
    name: 'Private Training',
    summary: 'Your practice, your way.',
    description:
      '<p>A program built around your goals and your pace, ideal for first-timers, recovery, or refining your practice.</p>',
    image: `${dhyana}/assets/img/classes/private-landscape.jpg`,
    slug: 'private-training',
    level: 'All Levels',
    durationMinutes: 60,
    scheduleLabel: 'Flexible · Custom Global Timezone',
    benefits: ['100% personalized sequence', 'Injury & recovery adaptations', 'Direct 1-on-1 feedback'],
    isFeatured: true,
    sortOrder: 13,
    status: 'publish',
  },
  {
    category: 'Private & duet',
    name: 'Duet Sessions',
    summary: 'Train together, progress together.',
    description:
      '<p>Personal attention from one teacher with the motivation of practicing side by side with someone you trust.</p>',
    image: `${dhyana}/assets/img/classes/duet-landscape.jpg`,
    slug: 'duet-sessions',
    level: 'All Levels',
    durationMinutes: 60,
    scheduleLabel: 'Flexible · Couples & Friends',
    benefits: ['Shared accountability', 'Tailored partner cues', 'Flexible weekly scheduling'],
    sortOrder: 14,
    status: 'publish',
  },
];

let seeded = false;

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 160);
}

async function ensureSeededClasses() {
  if (seeded) return;
  const count = await YogaClass.countDocuments();
  if (count === 0) {
    await YogaClass.insertMany(DEFAULT_CLASSES);
  }
  seeded = true;
}

async function generateUniqueSlug(baseValue, excludeId = null) {
  const base = slugify(baseValue) || 'yoga-class';
  let candidate = base;
  let suffix = 2;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const query = { slug: candidate };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const existing = await YogaClass.findOne(query).select('_id').lean();
    if (!existing) return candidate;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}

async function resolveRelatedCourseId(relatedCourseId) {
  if (!relatedCourseId) return null;
  if (!mongoose.Types.ObjectId.isValid(relatedCourseId)) {
    throw new ApiError(400, 'Invalid related course reference');
  }
  const exists = await Course.exists({ _id: relatedCourseId });
  if (!exists) {
    throw new ApiError(404, 'Referenced course not found');
  }
  return relatedCourseId;
}

async function listClasses(query = {}, includeDrafts = false) {
  await ensureSeededClasses();

  const filter = {};
  if (!includeDrafts) {
    filter.status = 'publish';
  } else if (query.status && query.status !== 'all') {
    filter.status = query.status;
  }

  if (query.category && query.category !== 'all') {
    filter.category = query.category;
  }

  if (query.mode && query.mode !== 'all') {
    filter.mode = query.mode;
  }

  if (query.courseId && mongoose.Types.ObjectId.isValid(query.courseId)) {
    filter.relatedCourse = query.courseId;
  }

  if (query.level && query.level !== 'All Levels' && query.level !== 'all') {
    filter.level = query.level;
  }

  if (query.search && String(query.search).trim()) {
    const regex = new RegExp(String(query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { summary: regex }, { category: regex }, { instructorName: regex }];
  }

  const [classes, allForCounts] = await Promise.all([
    YogaClass.find(filter)
      .populate('relatedCourse', RELATED_COURSE_FIELDS)
      .sort({ sortOrder: 1, createdAt: -1 }),
    includeDrafts ? YogaClass.find({}).select('status category').lean() : Promise.resolve([]),
  ]);

  const statusCounts = includeDrafts
    ? {
        all: allForCounts.length,
        publish: allForCounts.filter((c) => c.status === 'publish').length,
        draft: allForCounts.filter((c) => c.status === 'draft').length,
      }
    : undefined;

  return { classes, statusCounts };
}

async function getClassBySlugOrId(slugOrId, includeDrafts = false) {
  await ensureSeededClasses();

  const orConditions = [{ slug: String(slugOrId).toLowerCase() }];
  if (mongoose.Types.ObjectId.isValid(slugOrId)) {
    orConditions.push({ _id: slugOrId });
  }

  const filter = { $or: orConditions };
  if (!includeDrafts) {
    filter.status = 'publish';
  }

  const item = await YogaClass.findOne(filter).populate('relatedCourse', RELATED_COURSE_FIELDS);
  if (!item) {
    throw new ApiError(404, 'Class not found');
  }
  return item;
}

async function createClass(payload) {
  await ensureSeededClasses();

  const slug = await generateUniqueSlug(payload.slug || payload.name);
  const relatedCourse = await resolveRelatedCourseId(payload.relatedCourseId);
  const cleanedBenefits = (payload.benefits || []).map((b) => String(b).trim()).filter(Boolean);
  const cleanedFaqs = (payload.faqs || []).filter((f) => f.question.trim() && f.answer.trim());

  const created = await YogaClass.create({
    ...payload,
    slug,
    relatedCourse,
    benefits: cleanedBenefits,
    faqs: cleanedFaqs,
  });

  await created.populate('relatedCourse', RELATED_COURSE_FIELDS);
  return created;
}

async function updateClass(id, payload) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid class id');
  }

  const existing = await YogaClass.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Class not found');
  }

  const nextSlug = payload.slug
    ? await generateUniqueSlug(payload.slug, id)
    : await generateUniqueSlug(payload.name, id);
  const relatedCourse = await resolveRelatedCourseId(payload.relatedCourseId);

  const cleanedBenefits = (payload.benefits || []).map((b) => String(b).trim()).filter(Boolean);
  const cleanedFaqs = (payload.faqs || []).filter((f) => f.question.trim() && f.answer.trim());

  Object.assign(existing, {
    ...payload,
    slug: nextSlug,
    relatedCourse,
    benefits: cleanedBenefits,
    faqs: cleanedFaqs,
  });

  await existing.save();
  await existing.populate('relatedCourse', RELATED_COURSE_FIELDS);
  return existing;
}

async function updateClassStatus(id, status) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid class id');
  }

  const updated = await YogaClass.findByIdAndUpdate(id, { status }, { new: true });
  if (!updated) {
    throw new ApiError(404, 'Class not found');
  }
  return updated;
}

async function deleteClass(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid class id');
  }

  const deleted = await YogaClass.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, 'Class not found');
  }

  return { id: String(deleted._id), slug: deleted.slug };
}

module.exports = {
  listClasses,
  getClassBySlugOrId,
  createClass,
  updateClass,
  updateClassStatus,
  deleteClass,
};

