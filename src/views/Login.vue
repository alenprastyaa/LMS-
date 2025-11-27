<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
    <div class="w-full max-w-md p-8 space-y-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
      <h1 class="text-2xl font-bold text-center text-gray-900 dark:text-white">Login to LMS</h1>

      <form @submit.prevent="handleLogin" class="space-y-6">
        <div>
          <label for="email" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
          <input v-model="email" id="email" name="email" type="email" required
            class="w-full px-3 py-2 mt-1 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
        </div>

        <div>
          <label for="password" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
          <input v-model="password" id="password" name="password" type="password" required
            class="w-full px-3 py-2 mt-1 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
        </div>

        <div v-if="errorMessage" class="p-3 text-sm text-red-700 bg-red-100 rounded-lg" role="alert">
          {{ errorMessage }}
        </div>

        <div>
          <button type="submit"
            class="w-full px-4 py-2 font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
            Login
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const email = ref('');
const password = ref('');
const errorMessage = ref('');
const router = useRouter();
const handleLogin = async () => {
  errorMessage.value = '';
  try {
    const response = await axios.post('http://localhost:3400/api/user/login', {
      email: email.value,
      password: password.value,
    });

    if (response.data.success) {
      localStorage.setItem('authToken', response.data.token);
      const userData = response.data.data;
      localStorage.setItem('userId', userData.id);
      localStorage.setItem('userStatus', userData.status);
      localStorage.setItem('userFullName', userData.full_name || '');
      localStorage.setItem('userUsername', userData.username);
      localStorage.setItem('userRoleId', userData.role_id);
      localStorage.setItem('userEmail', userData.email);
      localStorage.setItem('userCreatedAt', userData.created_at);
      localStorage.setItem('roleId', userData.role.id);
      localStorage.setItem('roleName', userData.role.role_name);
      if (userData.student && userData.student.class_id) {
        localStorage.setItem('studentClassId', userData.student.class_id);
      } else {
        localStorage.removeItem('studentClassId');
      }
      router.push('/');
    } else {
      errorMessage.value = response.data.message || 'An unknown error occurred.';
    }
  } catch (error) {
    if (error.response) {
      errorMessage.value = error.response.data.message || 'Login failed. Please check your credentials.';
    } else {
      errorMessage.value = 'Could not connect to the server. Please try again later.';
    }
    console.error('Login error:', error);
  }
};

</script>