<template>
  <div class="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
    <h1 class="text-2xl font-bold text-gray-800">My Learning Materials 🧑‍🎓📚</h1>
    <p class="mt-2 text-gray-600">List of learning materials assigned to your class.</p>

    <div class="mt-6 overflow-x-auto">
      <div v-if="isLoading" class="text-center p-12 text-gray-500">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
        Loading your learning materials...
      </div>
      <div v-else-if="error" class="p-4 text-sm text-red-700 bg-red-100 rounded-lg">
        <p class="font-bold">Error:</p>
        <p>{{ error }}</p>
      </div>
      <div v-else-if="materials.length === 0"
        class="p-8 text-center text-gray-500 border-2 border-dashed rounded-lg mt-4">
        <p class="text-lg font-semibold mb-2">No Learning Materials Found 😔</p>
        <p>It looks like there are no materials assigned to your class yet.</p>
      </div>
      <table v-else class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Class</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Title</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Description</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Material Link</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Created At</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-100">
          <tr v-for="material in materials" :key="material.id" class="hover:bg-gray-50">
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ getClassName(material) }}</td>
            <td class="px-6 py-4 text-sm font-medium text-gray-900">{{ material.title }}</td>
            <td class="px-6 py-4 text-sm text-gray-700 max-w-xs overflow-hidden text-ellipsis">{{ material.description
              || 'N/A' }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-blue-600 hover:underline">
              <a :href="material.url_material" target="_blank" rel="noopener noreferrer">View Material</a>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{{ formatDate(material.createdAt) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

const API_URL = 'http://localhost:3400/api';

const materials = ref([]);
const isLoading = ref(true);
const error = ref('');

// Helper function untuk mengambil token
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

// Helper function untuk mendapatkan konfigurasi axios dengan header otentikasi
const getAxiosConfig = (token) => {
  return {
    headers: {
      Authorization: `Bearer ${token}`
    },
  };
};

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getClassName = (material) => {
  return material.Class?.class_name || 'N/A';
};

onMounted(async () => {
  isLoading.value = true;
  error.value = '';

  const token = getAuthToken();
  if (!token) {
    error.value = 'Authentication token not found. Please log in again.';
    isLoading.value = false;
    return;
  }

  try {
    const config = getAxiosConfig(token);

    const response = await axios.get(`${API_URL}/learning-materials/my/student`, config);

    if (response.data && response.data.success) {
      materials.value = response.data.data || [];
    } else {
      throw new Error(response.data?.message || 'Failed to fetch student learning materials.');
    }

  } catch (err) {
    if (err.response && err.response.status === 401) {
      error.value = 'Session expired or invalid token. Please log in again.';
    } else {
      error.value = err.response?.data?.message || err.message || 'An unexpected error occurred while loading materials.';
    }
    console.error('Failed to fetch student learning materials:', err);
  } finally {
    isLoading.value = false;
  }
});
</script>