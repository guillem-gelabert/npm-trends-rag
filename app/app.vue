<template>
  <div>
    <div style="padding: 1rem">
      <button
        style="
          border: 1px solid #ddd;
          padding: 8px 12px;
          border-radius: 6px;
          cursor: pointer;
        "
        @click="seed"
      >
        Seed
      </button>
      <button
        style="
          border: 1px solid #ddd;
          padding: 8px 12px;
          border-radius: 6px;
          cursor: pointer;
        "
        @click="search"
      >
        Search
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
async function seed() {
  console.log("seeding");
  await $fetch("/api/seed", { method: "GET" });
}

async function search() {
  console.log("searching");
  await $fetch("/api/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: { packageName: "react" },
  });
}
</script>
