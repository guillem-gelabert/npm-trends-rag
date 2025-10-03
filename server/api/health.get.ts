export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();

  return {
    status: "ok",
    version: config.public.appVersion,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  };
});
