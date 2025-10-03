// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  modules: ["@nuxt/eslint", "@nuxtjs/tailwindcss", "@prisma/nuxt"],
  runtimeConfig: {
    public: {
      appVersion: "1.0.0",
    },
  },
  vite: {
    server: {
      host: "0.0.0.0",
      hmr: {
        clientPort: 8080,
      },
    },
  },
  devServer: {
    host: "0.0.0.0",
    port: 3001,
  },
});
