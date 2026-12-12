// Single source of truth for trusted browser origins.
// Used by both Express (CORS) and Socket.IO so they never drift apart.
// CLIENT_URL may hold several comma-separated origins.
const envOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://student-course-management-system-tan.vercel.app",
  ...envOrigins
];

function isOriginAllowed(origin) {
  if (!origin) return true;
  if (allowedOrigins.includes(origin)) return true;
  return /^https:\/\/student-course-management-system(-[a-z0-9-]+)?\.vercel\.app$/i.test(origin);
}

const corsOptions = {
  origin(origin, callback) {
    // Allow requests with no origin (like Postman/curl/mobile) or listed origins,
    // plus Vercel deployment URLs for this project
    if (isOriginAllowed(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

module.exports = {
  allowedOrigins,
  isOriginAllowed,
  corsOptions
};