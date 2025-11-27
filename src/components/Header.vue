<template>
  <header class="bg-white dark:bg-gray-800 shadow-md p-4 flex justify-between items-center">
    <div>
      <h2 class="text-xl font-semibold text-gray-800 dark:text-white">Dashboard</h2>
    </div>
    <div class="flex items-center">
      <span class="mr-4 text-gray-600 dark:text-gray-300">Welcome, {{ UserName }} - {{ RoleName }}</span>

      <label for="theme-toggle" class="mr-4 cursor-pointer">
        <input type="checkbox" id="theme-toggle" class="hidden" :checked="isDark" @change="toggleTheme">
        <div class="w-12 h-6 bg-gray-200 rounded-full flex items-center p-1">
          <div class="w-5 h-5 bg-white rounded-full shadow-md transform duration-300 ease-in-out" :class="{ 'translate-x-6': isDark }"></div>
        </div>
      </label>

      <button @click="handleLogout" class="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded">
        Logout
      </button>
    </div>
  </header>
</template>

<script setup>
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useTheme } from '../stores/theme';

const { isDark, toggleTheme } = useTheme();
const router = useRouter();
const RoleName = localStorage.getItem("roleName")
const UserName = localStorage.getItem("userUsername")

const handleLogout = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('userData');

  router.push('/login');
};

onMounted(() => {
  // The useTheme composable now handles theme initialization.
  // This onMounted hook is here for clarity and future use if needed.
});
</script>
