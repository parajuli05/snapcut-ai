export const APP_CONSTANTS = {
  NAME: 'SnapCut AI',
  TAGLINE: 'Remove Backgrounds in One Click',
  DAILY_FREE_QUOTA: 5,
  MAX_FILE_SIZE_BYTES: 10 * 1024 * 1024, // 10 MB
  MAX_DIMENSION_PX: 5000,
  SUPPORTED_EXTENSIONS: ['jpg', 'jpeg', 'png', 'webp'] as const,
  SUPPORTED_MIME_TYPES: ['image/jpeg', 'image/png', 'image/webp'] as const,
  IMAGE_RETENTION_HOURS: 24,
  METADATA_RETENTION_DAYS: 7,
  LOGO_ICON_PATH: '/logo/snapcut-icon.png',
  LOGO_LANDSCAPE_PATH: '/logo/snapcut-landscape.png',
};

export const PROCESSING_STEPS = [
  { key: 'preparing_upload', label: 'Preparing upload' },
  { key: 'uploading', label: 'Uploading image' },
  { key: 'detecting_subject', label: 'Detecting subject' },
  { key: 'removing_background', label: 'Removing background' },
  { key: 'finalizing', label: 'Finalizing result' },
  { key: 'completed', label: 'Completed' },
] as const;

export const BLOG_ARTICLES = [
  {
    slug: 'ecommerce-transparent-product-photos-conversion',
    title: 'How Transparent Product PNGs Lift E-Commerce Click-Through Rates',
    excerpt:
      'Clean product cutouts eliminate visual noise on marketplaces and let shoppers focus directly on what they are buying.',
    category: 'E-Commerce',
    publishedAt: '2026-11-18',
    readTime: '4 min read',
    content: [
      'Across Amazon, Shopify, Etsy, and D2C storefronts, cluttered studio backdrops distract shoppers and slow down visual scanning. Clean transparent PNG cutouts allow every product thumbnail to sit naturally on crisp white, dark mode, or branded campaign cards.',
      'Historically, sellers spent hours with manual pen tools or paid per-image retouching retainers. With SnapCut AI, a single upload isolates foreground edges, hair strands, glass contours, and subtle shadows in seconds without requiring Photoshop skills.',
      'To preserve maximum sharpness, always export as PNG rather than flattening onto JPEG. SnapCut AI keeps full alpha-channel transparency and deletes temporary assets automatically within 24 hours for privacy.',
    ],
  },
  {
    slug: 'automating-background-removal-with-snapcut-api',
    title: 'Automating High-Volume Catalog Cutouts with the SnapCut B2B API',
    excerpt:
      'Integrate one-click AI background removal into your CMS, DAM, or order pipeline using Bearer API keys and idempotent job polling.',
    category: 'Developers',
    publishedAt: '2026-12-01',
    readTime: '5 min read',
    content: [
      'Agencies and marketplaces frequently ingest hundreds of vendor photos every week. Manually processing each image creates bottlenecks before products can go live.',
      'The SnapCut AI Developer API exposes a simple REST interface authenticated via hashed Bearer tokens (sc_live_...). Passing an idempotency key ensures network retries never consume duplicate credits.',
      'Once submitted to POST /v1/remove-background, your pipeline polls GET /v1/jobs/{job_id} until completed and downloads the transparent PNG via a short-lived signed delivery URL.',
    ],
  },
  {
    slug: 'zero-permanent-storage-privacy-architecture',
    title: 'Why SnapCut AI Deletes Uploaded Images Within 24 Hours',
    excerpt:
      'A closer look at how authenticated Cloudinary storage, signed URLs, and automated hourly cleanup protect your creative assets.',
    category: 'Security & Privacy',
    publishedAt: '2026-12-08',
    readTime: '3 min read',
    content: [
      'Unreleased product prototypes, client portraits, and commercial campaign assets require strict data minimization. Many free background removers quietly retain images indefinitely.',
      'SnapCut AI separates metadata from binary image storage: originals and transparent outputs live in authenticated Cloudinary buckets with short-lived signed delivery URLs and are purged by an automated hourly cleanup workflow no later than 24 hours after upload.',
      'Meanwhile, lightweight job metadata remains visible in your dashboard for 7 days so you can track usage and credit consumption with full auditability.',
    ],
  },
];
