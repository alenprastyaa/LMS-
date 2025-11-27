<template>
  <div class="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
    <h1 class="text-2xl font-bold text-gray-800">Attendance Records 📋</h1>
    <p class="mt-2 text-gray-600">A log of all user attendance records.</p>

    <div v-if="!isLoading" class="mt-6 text-sm font-medium text-gray-700">
      Total Records: <span class="font-bold text-blue-600">{{ total }}</span>
    </div>

    <!-- Attendance Table -->
    <div class="mt-4 overflow-x-auto">
      <div v-if="isLoading" class="text-center p-12 text-gray-500">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
        Loading attendance data...
      </div>
      <div v-else-if="error" class="p-4 text-sm text-red-700 bg-red-100 rounded-lg">
        <p class="font-bold">Error:</p>
        <p>{{ error }}</p>
      </div>
      <table v-else class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Username</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Email</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Date</th>
            <th class="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Clock In</th>
            <th class="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Clock Out</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-100">
          <tr v-for="record in attendances" :key="record.id" class="hover:bg-gray-50">
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ record.user.username }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{{ record.user.email }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{{ formatDate(record.created_at) }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-center text-green-700 font-mono">{{ record.clock_in }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-center text-red-700 font-mono">{{ record.clock_out || '---' }}</td>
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

const attendances = ref([]);
const total = ref(0);
const isLoading = ref(true);
const error = ref('');

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

onMounted(async () => {
  const token = localStorage.getItem('authToken');
  if (!token) {
    error.value = 'Authentication token not found. Please log in again.';
    isLoading.value = false;
    return;
  }

  try {
    const response = await axios.get(`${API_URL}/attendance/all`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data.success) {
      attendances.value = response.data.data;
      total.value = response.data.total;
    } else {
      throw new Error(response.data.message || 'Failed to fetch attendance data.');
    }
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'An unexpected error occurred.';
    console.error('Failed to fetch attendance data:', err);
  } finally {
    isLoading.value = false;
  }
});
</script>
