<script setup>
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { initFlowbite } from 'flowbite'
import Sidebar from './components/Sidebar.vue';
import Header from './components/Header.vue';
import { useTheme } from './stores/theme';

const route = useRoute();
const { isDark } = useTheme();

// initialize components based on data attribute selectors
onMounted(() => {
    initFlowbite();
})
</script>

<template>
  <div :class="{ 'dark': isDark }" class="bg-gray-100 dark:bg-gray-900 min-h-screen">
    <!-- Main layout for authenticated users -->
    <template v-if="route.meta.requiresAuth">
      <Sidebar />
      <div class="ml-64">
        <Header />
        <main class="p-8">
          <router-view />
        </main>
      </div>
    </template>
    
    <!-- Clean layout for public pages like Login -->
    <template v-else>
      <router-view />
    </template>
  </div>
</template>