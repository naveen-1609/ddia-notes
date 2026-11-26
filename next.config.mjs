/** @type {import('next').NextConfig} */
const nextConfig = {
  // Make sure the notes are bundled with the chat API so the AI can read them on Vercel.
  outputFileTracingIncludes: {
    "/api/chat": ["./content/**/*"],
  },
};
export default nextConfig;
