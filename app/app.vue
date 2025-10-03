<template>
  <div>
    <div style="padding: 1rem" class="flex flex-col gap-2">
      <form class="flex gap-2" @submit.prevent="search">
        <input
          v-model="searchQuery"
          name="searchQuery"
          type="text"
          class="rounded-md border border-gray-300 px-4 py-2"
        />
        <button
          class="rounded-md border border-gray-300 px-4 py-2"
          type="submit"
        >
          Search
        </button>
      </form>
      <!-- Results -->
      <div v-if="results.length > 0" class="flex flex-col gap-2">
        <ol class="flex flex-col gap-2 list-decimal">
          <li
            v-for="result in results"
            :key="result.name"
            class="flex flex-col gap-2 list-decimal"
          >
            <div class="flex flex-col gap-2">
              <h3 class="text-lg font-bold">{{ result.name }}</h3>
            </div>
          </li>
        </ol>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const searchQuery = ref("");
const results = ref<{ name: string; similarity: number }[]>([]);

async function search() {
  const res = await $fetch("/api/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: { packageName: searchQuery.value },
  });
  results.value = res ?? [];
}
</script>
