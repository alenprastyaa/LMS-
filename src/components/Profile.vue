<template>
  <div class="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
    <h1 class="text-2xl font-bold text-gray-800 mb-6 border-b pb-4">My Profile 👤</h1>

    <div v-if="isLoading" class="text-center p-12 text-gray-500">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
      Loading Profile...
    </div>

    <div v-else-if="error" class="p-4 text-sm text-red-700 bg-red-100 rounded-lg">
      <p class="font-bold">Error:</p>
      <p>{{ error }}</p>
    </div>

    <div v-else-if="userProfile" class="space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2 items-center">
        <label class="font-semibold text-gray-600">Username:</label>
        <p class="md:col-span-2 bg-gray-100 p-2 rounded-md text-gray-800">{{ userProfile.username }}</p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2 items-center">
        <label class="font-semibold text-gray-600">Full Name:</label>
        <p class="md:col-span-2 bg-gray-100 p-2 rounded-md text-gray-800">{{ userProfile.full_name || 'Not set' }}</p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2 items-center">
        <label class="font-semibold text-gray-600">Email:</label>
        <p class="md:col-span-2 bg-gray-100 p-2 rounded-md text-gray-800">{{ userProfile.email }}</p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2 items-center">
        <label class="font-semibold text-gray-600">Role:</label>
        <p class="md:col-span-2 bg-gray-100 p-2 rounded-md text-gray-800">{{ roleName }}</p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2 items-center">
        <label class="font-semibold text-gray-600">Status:</label>
        <p class="md:col-span-2">
          <span :class="statusClass" class="px-3 py-1 text-xs font-medium rounded-full">
            {{ userProfile.status }}
          </span>
        </p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2 items-center">
        <label class="font-semibold text-gray-600">Member Since:</label>
        <p class="md:col-span-2 bg-gray-100 p-2 rounded-md text-gray-800">{{ formattedJoinDate }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';

const API_URL = 'http://localhost:3400/api';

const userProfile = ref(null);
const roleName = ref('N/A');
const isLoading = ref(true);
const error = ref('');

const formattedJoinDate = computed(() => {
  if (!userProfile.value?.created_at) return '';
  return new Date(userProfile.value.created_at).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
});

const statusClass = computed(() => {
  if (userProfile.value?.status === 'active') {
    return 'bg-green-100 text-green-800';
  }
  return 'bg-red-100 text-red-800';
});

onMounted(async () => {
  const token = localStorage.getItem('authToken');
  if (!token) {
    error.value = 'Authentication token not found. Please log in again.';
    isLoading.value = false;
    return;
  }

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  try {
    // Fetch both profile and roles data in parallel
    const [profileRes, rolesRes] = await Promise.all([
      axios.get(`${API_URL}/user/my-data`, { headers }),
      axios.get(`${API_URL}/roles`)
    ]);

    if (profileRes.data.success) {
      userProfile.value = profileRes.data.data;

      // Find the role name
      if (rolesRes.data.success && userProfile.value.role_id) {
        const role = rolesRes.data.data.find(r => r.id === userProfile.value.role_id);
        if (role) {
          roleName.value = role.role_name;
        }
      }
    } else {
      throw new Error(profileRes.data.message || 'Failed to fetch profile data.');
    }
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'An unexpected error occurred.';
    console.error('Failed to fetch profile data:', err);
  } finally {
    isLoading.value = false;
  }
});
</script>