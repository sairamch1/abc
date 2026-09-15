const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const imageSources = {
  '1503387762-59206158d4b3': 'https://images.unsplash.com/photo-1503387762-59206158d4b3',
  '1522202176988-66273c2fd55f': 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f',
  '1521737711867-e3b97375f902': 'https://images.unsplash.com/photo-1521737711867-e3b97375f902',
  '1497366754035-f200968a6e72': 'https://images.unsplash.com/photo-1497366754035-f200968a6e72',
  '1518770660439-4636190af475': 'https://images.unsplash.com/photo-1518770660439-4636190af475',
  '1531482615713-2afd69097998': 'https://images.unsplash.com/photo-1531482615713-2afd69097998',
  '1552664730-d307ca884978': 'https://images.unsplash.com/photo-1552664730-d307ca884978',
  '1553877522-43269d4ea984': 'https://images.unsplash.com/photo-1553877522-43269d4ea984',
  '1556761175-b413da4baf72': 'https://images.unsplash.com/photo-1556761175-b413da4baf72',
};

const publicBlog = (blog) => ({
  ...blog,
  featuredImage: blog.featuredImage?.includes('images.unsplash.com/photo-')
    ? `/api/media/${blog.featuredImage.split('photo-')[1].split('?')[0]}`
    : blog.featuredImage,
});

const sendFallbackImage = (res, imageId) => {
  const hue = [...imageId].reduce((total, character) => total + character.charCodeAt(0), 0) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900"><defs><linearGradient id="background" x1="0" y1="0" x2="1" y2="1"><stop stop-color="hsl(${hue} 42% 22%)"/><stop offset="1" stop-color="hsl(${(hue + 42) % 360} 58% 48%)"/></linearGradient></defs><rect width="1600" height="900" fill="url(#background)"/><circle cx="1260" cy="180" r="250" fill="white" opacity=".12"/><circle cx="360" cy="780" r="360" fill="white" opacity=".08"/><path d="M0 650 430 390 740 560 1120 250 1600 610V900H0Z" fill="white" opacity=".1"/></svg>`;
  res.set('Cache-Control', 'public, max-age=86400');
  res.type('image/svg+xml');
  return res.send(svg);
};

let databaseReady = false;
const contactMessages = [];

const fallbackBlogs = [
  {
    _id: 'fallback-1',
    slug: 'designing-products-people-return-to',
    title: 'Designing Products People Return To',
    excerpt: 'A practical guide to building digital products with clarity, trust, and momentum.',
    content: '<p>Good products make the next step feel clear. They respect attention, remove friction, and give people a reason to return.</p><h2>Start with the real problem</h2><p>Before adding features, understand the decision your users are trying to make. Clear product thinking creates better outcomes than a longer roadmap.</p>',
    author: 'ORYZN TECH',
    category: 'Product',
    featuredImage: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=85',
    tags: ['Product', 'Strategy'],
    readTime: 5,
    published: true,
    createdAt: '2026-08-20T00:00:00.000Z',
  },
  {
    _id: 'fallback-2',
    slug: 'the-quiet-power-of-good-architecture',
    title: 'The Quiet Power of Good Architecture',
    excerpt: 'How thoughtful technical choices create faster teams and more resilient software.',
    content: '<p>Architecture is not only about systems. It is about giving teams enough clarity to move quickly without creating avoidable risk.</p><h2>Make change affordable</h2><p>The best foundation is the one that lets tomorrow\'s team understand today\'s decisions.</p>',
    author: 'ORYZN TECH',
    category: 'Engineering',
    featuredImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=85',
    tags: ['Engineering', 'Systems'],
    readTime: 6,
    published: true,
    createdAt: '2026-08-12T00:00:00.000Z',
  },
  {
    _id: 'fallback-3',
    slug: 'making-ai-useful-for-real-teams',
    title: 'Making AI Useful for Real Teams',
    excerpt: 'Move beyond the demo and turn artificial intelligence into useful daily leverage.',
    content: '<p>Useful AI does not need to replace a team. It should remove repetitive work and help people spend more time on judgment, craft, and communication.</p><h2>Start with workflow</h2><p>Find the slowest recurring task, measure it, and improve it with a small, observable experiment.</p>',
    author: 'ORYZN TECH',
    category: 'AI',
    featuredImage: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=85',
    tags: ['AI', 'Growth'],
    readTime: 4,
    published: true,
    createdAt: '2026-08-04T00:00:00.000Z',
  },
  {
    _id: 'fallback-4',
    slug: 'the-brief-that-keeps-a-team-moving',
    title: 'The Brief That Keeps a Team Moving',
    excerpt: 'A simple way to turn ambitious ideas into decisions everyone can act on.',
    content: '<p>A strong brief gives a team a shared picture of the problem before it asks for a solution. It makes trade-offs visible and keeps momentum from becoming motion without direction.</p><h2>Write for the next decision</h2><p>Keep the context close to the choice in front of the team. Name the audience, the constraint, and the signal that will tell you whether the work is helping.</p><h2>Leave room for better answers</h2><p>A brief should create focus without pretending to know everything. The best teams use it as a living agreement they can improve as they learn.</p>',
    author: 'ORYZN TECH',
    category: 'Product',
    featuredImage: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=85',
    tags: ['Product', 'Leadership'],
    readTime: 5,
    published: true,
    createdAt: '2026-07-28T00:00:00.000Z',
  },
  {
    _id: 'fallback-5',
    slug: 'shipping-without-burning-out',
    title: 'Shipping Without Burning Out',
    excerpt: 'How sustainable delivery practices protect quality, creativity, and trust.',
    content: '<p>Speed is useful only when a team can repeat it. Sustainable delivery comes from reducing uncertainty, protecting recovery time, and making progress visible before pressure turns into panic.</p><h2>Reduce the size of the bet</h2><p>Smaller releases give teams earlier feedback and make it easier to correct course. They also create more chances to recognize progress along the way.</p><h2>Make quality part of the plan</h2><p>Testing, documentation, and maintenance are not detours from delivery. They are how a team keeps future delivery affordable.</p>',
    author: 'ORYZN TECH',
    category: 'Engineering',
    featuredImage: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1200&q=85',
    tags: ['Engineering', 'Teams'],
    readTime: 6,
    published: true,
    createdAt: '2026-07-21T00:00:00.000Z',
  },
  {
    _id: 'fallback-6',
    slug: 'a-better-way-to-evaluate-ai-tools',
    title: 'A Better Way to Evaluate AI Tools',
    excerpt: 'Usefulness, trust, and workflow fit matter more than impressive demos.',
    content: '<p>AI tools should earn their place in a workflow by making a real task clearer, faster, or more reliable. A polished demo is only the beginning of that evaluation.</p><h2>Start with the cost of the current process</h2><p>Measure the time, handoffs, and errors in the existing workflow. That baseline makes it possible to judge whether an AI experiment creates meaningful value.</p><h2>Keep a human checkpoint</h2><p>Good adoption makes responsibility clear. Give people the context and control they need to review important outputs before they become decisions.</p>',
    author: 'ORYZN TECH',
    category: 'AI',
    featuredImage: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=85',
    tags: ['AI', 'Strategy'],
    readTime: 5,
    published: true,
    createdAt: '2026-07-14T00:00:00.000Z',
  },
];

const hasMongoConfig = process.env.MONGODB_URI
  && !/YOUR_PASSWORD|xxxxx|replace[-_]?me/i.test(process.env.MONGODB_URI);

if (hasMongoConfig) {
  mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
    .then(async () => {
      databaseReady = true;
      const existingPosts = await Blog.countDocuments();
      if (existingPosts === 0) {
        const seedPosts = fallbackBlogs.map(({ _id, ...post }) => post);
        await Blog.insertMany(seedPosts);
        console.log(`MongoDB seeded with ${seedPosts.length} blog posts`);
      }
      console.log('MongoDB connected');
    })
    .catch((error) => console.warn(`MongoDB unavailable; using in-memory blog data: ${error.message}`));
} else {
  console.warn('MongoDB URI is not configured; using in-memory blog data');
}

// Blog Schema & Model
const blogSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true },
  excerpt: { type: String, maxlength: 200 },
  content: { type: String, required: true },
  author: { type: String, default: 'ORYZN TECH' },
  category: { type: String, default: 'Technology' },
  featuredImage: { type: String, default: '/default.jpg' },
  tags: [String],
  readTime: { type: Number, default: 5 },
  published: { type: Boolean, default: true }
}, { timestamps: true });

blogSchema.pre('save', function(next) {
  if (!this.slug) {
    this.slug = this.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  next();
});

const Blog = mongoose.model('Blog', blogSchema);

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    database: databaseReady ? 'mongodb' : 'memory',
    services: { blogs: true, contact: true },
  });
});

app.get('/api/media/:imageId', async (req, res) => {
  const source = imageSources[req.params.imageId];
  if (!source) return res.status(404).json({ success: false, error: 'Image not found' });

  try {
    const response = await fetch(`${source}?auto=format&fit=crop&w=1800&q=85`, {
      headers: { Accept: 'image/avif,image/webp,image/jpeg,image/*' },
    });
    if (!response.ok) return sendFallbackImage(res, req.params.imageId);

    res.set('Cache-Control', 'public, max-age=86400');
    res.type(response.headers.get('content-type') || 'image/jpeg');
    return res.send(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    return sendFallbackImage(res, req.params.imageId);
  }
});

app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      error: 'Name, email, and message are required.',
    });
  }

  const contactMessage = {
    id: `message-${Date.now()}`,
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
    createdAt: new Date().toISOString(),
  };

  contactMessages.push(contactMessage);
  return res.status(201).json({
    success: true,
    message: 'Thanks, your message has been received.',
    data: contactMessage,
  });
});

// Routes
app.get('/api/blogs', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    if (!databaseReady) {
      const start = (page - 1) * limit;
      const data = fallbackBlogs.slice(start, start + limit);
      return res.json({
        success: true,
        data: data.map(publicBlog),
        total: fallbackBlogs.length,
        currentPage: page,
        totalPages: Math.ceil(fallbackBlogs.length / limit),
        source: 'memory',
      });
    }

    const blogs = await Blog.find({ published: true })
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit);
    const total = await Blog.countDocuments({ published: true });
    res.json({ success: true, data: blogs.map((blog) => publicBlog(blog.toObject())), total, currentPage: page, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/blogs/:slug', async (req, res) => {
  try {
    if (!databaseReady) {
      const blog = fallbackBlogs.find((item) => item.slug === req.params.slug);
      if (!blog) return res.status(404).json({ success: false, message: 'Not found' });
      return res.json({ success: true, data: publicBlog(blog), source: 'memory' });
    }

    const blog = await Blog.findOne({ slug: req.params.slug, published: true });
    if (!blog) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: publicBlog(blog.toObject()) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/blogs', async (req, res) => {
  try {
    if (!databaseReady) {
      const blog = {
        ...req.body,
        _id: `memory-${Date.now()}`,
        slug: req.body.slug || req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        author: req.body.author || 'ORYZN TECH',
        category: req.body.category || 'Technology',
        readTime: req.body.readTime || 5,
        published: req.body.published !== false,
        createdAt: new Date().toISOString(),
      };
      fallbackBlogs.unshift(blog);
      return res.status(201).json({ success: true, data: publicBlog(blog), source: 'memory' });
    }

    const blog = await Blog.create(req.body);
    res.status(201).json({ success: true, data: publicBlog(blog.toObject()) });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

app.delete('/api/blogs/:id', async (req, res) => {
  try {
    if (!databaseReady) {
      const index = fallbackBlogs.findIndex((blog) => blog._id === req.params.id);
      if (index >= 0) fallbackBlogs.splice(index, 1);
      return res.json({ success: true, message: 'Deleted', source: 'memory' });
    }

    await Blog.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));