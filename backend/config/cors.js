// Single source of truth for trusted browser origins.
// Used by both Express (CORS) and Socket.IO so they never drift apart.
// CLIENT_URL may hold several comma-separated origins.
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://student-course-management-system-tan.vercel.app"
];

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (like Postman/curl/mobile) or listed origins,
      // plus Vercel deployment URLs for this project
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^https:\/\/student-course-management-system(-[a-z0-9-]+)?\.vercel\.app$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);