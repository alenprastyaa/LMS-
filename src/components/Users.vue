<template>
  <div class="bg-white p-6 rounded-xl shadow-lg border border-gray-200 min-h-[500px]">
    <h1 class="text-2xl font-bold text-gray-800">Manage Users 👤</h1>
    <p class="mt-2 text-gray-600">Here you can manage user accounts.</p>

    <div class="mt-6 flex justify-end">
      <button @click="openAddModal" type="button"
        class="flex items-center gap-2 text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 shadow-md transition-colors duration-150 active:scale-95">
        ➕ Add User
      </button>
    </div>

    <div class="mt-4 overflow-x-auto">
      <div v-if="isLoading" class="text-center p-12 text-gray-500 flex flex-col items-center">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
        Loading data...
      </div>
      <div v-else-if="users.length === 0"
        class="text-center p-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
        <span class="text-4xl mb-3 block">🧐</span>
        <p class="text-gray-600 font-medium">No users found.</p>
        <p class="text-gray-400 text-sm mt-1">Click "➕ Add User" to get started.</p>
      </div>
      <table v-else class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-12">ID</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Username</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Full Name</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Email</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Role</th>
            <th class="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider w-32">Actions
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-100">
          <tr v-for="user in users" :key="user.id" class="hover:bg-blue-50/50 transition-colors duration-150">
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-500">{{ user.id }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ user.username }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ user.full_name }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ user.email }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ user.role_name }}</td>

            <td class="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
              <div class="flex space-x-2 justify-center">
                <button @click="openEditModal(user)"
                  class="text-blue-600 hover:text-blue-800 px-2 py-1 rounded-md hover:bg-blue-50 transition-colors duration-150 active:scale-95 text-xs font-bold">Edit</button>
                <button @click="confirmDelete(user)"
                  class="text-red-600 hover:text-red-800 px-2 py-1 rounded-md hover:bg-red-50 transition-colors duration-150 active:scale-95 text-xs font-bold">Delete</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="isModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
      <div
        class="relative w-full max-w-md bg-white rounded-xl shadow-2xl p-6 transform transition-all duration-300 scale-100">
        <button @click="closeModal"
          class="absolute top-3 right-3 text-gray-400 hover:text-gray-600 w-8 h-8 rounded-full transition-colors duration-150 flex items-center justify-center">
          <span class="text-xl">×</span>
        </button>

        <h2 class="text-xl font-bold text-gray-900 mb-6 border-b pb-2">
          {{ currentUser.id ? '✍️ Edit User' : '➕ Add New User' }}
        </h2>

        <form @submit.prevent="saveUser" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input type="text" v-model="currentUser.username" placeholder="Username" required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input type="text" v-model="currentUser.full_name" placeholder="Full Name" required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" v-model="currentUser.email" placeholder="Email" required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm">
          </div>
          <div v-if="!currentUser.id">
            <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" v-model="currentUser.password" placeholder="Password" required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <select v-model="currentUser.role_id" required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm appearance-none bg-white custom-select-arrow">
              <option value="" disabled>Select a role</option>
              <option v-for="option in roleOptions" :key="option.value" :value="option.value">
                {{ option.name }}
              </option>
            </select>
          </div>

          <p v-if="error" class="text-red-600 text-sm bg-red-50 p-2 rounded-lg border border-red-300">⚠️ {{ error }}</p>
        </form>

        <div class="mt-6 pt-4 border-t flex justify-end space-x-3">
          <button @click="saveUser" :disabled="isSaving"
            class="text-white bg-blue-700 hover:bg-blue-800 font-medium rounded-lg text-sm px-5 py-2.5 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed">
            <span v-if="!isSaving">{{ currentUser.id ? '💾 Save Changes' : '✅ Create User' }}</span>
            <span v-else class="flex items-center gap-2">
              <svg class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none"
                viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                </path>
              </svg>
              Saving...
            </span>
          </button>
          <button @click="closeModal"
            class="text-gray-700 bg-gray-200 hover:bg-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 transition-colors duration-150">
            ✕ Cancel
          </button>
        </div>
      </div>
    </div>

    <div v-if="isDeleteModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
      <div
        class="relative w-full max-w-sm bg-white rounded-xl shadow-2xl p-6 text-center transform transition-all duration-300 scale-100">
        <button @click="closeDeleteModal"
          class="absolute top-3 right-3 text-gray-400 hover:text-gray-600 w-8 h-8 rounded-full transition-colors duration-150 flex items-center justify-center">
          <span class="text-xl">×</span>
        </button>

        <h2 class="text-lg font-bold text-gray-900 mb-3">🛑 Confirm Deletion</h2>
        <p class="text-gray-600 mb-6">Are you sure you want to delete user **{{ userToDelete?.username }}**?</p>

        <div class="flex justify-center space-x-3">
          <button @click="deleteUser(userToDelete.id)" :disabled="isDeleting"
            class="flex items-center gap-2 text-white bg-red-600 hover:bg-red-800 font-medium rounded-lg text-sm px-5 py-2.5 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed">
            <span v-if="!isDeleting">🗑️ Yes, Delete</span>
            <span v-else class="flex items-center gap-2">
              <svg class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none"
                viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                </path>
              </svg>
              Deleting...
            </span>
          </button>
          <button @click="closeDeleteModal"
            class="text-gray-700 bg-gray-200 hover:bg-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 transition-colors duration-150">
            ✕ Cancel
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3400/api';
const API_USER_URL = `${API_BASE_URL}/user`;
const API_ROLES_URL = `${API_BASE_URL}/roles`;

const users = ref([]);
const roles = ref([]);
const isLoading = ref(true);
const isSaving = ref(false);
const isDeleting = ref(false);
const error = ref('');

const isModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const currentUser = ref({});
const userToDelete = ref(null);

const roleOptions = computed(() => roles.value.map(role => ({ value: role.id, name: role.role_name })));

const getRoleName = (roleId) => {
  const role = roles.value.find(r => r.id === roleId);
  return role ? role.role_name : 'N/A';
};

const getRoleClass = (roleId) => {
  const roleName = getRoleName(roleId).toLowerCase();
  if (roleName.includes('admin') || roleName.includes('manager')) {
    return 'bg-purple-100 text-purple-800';
  } else if (roleName.includes('staff') || roleName.includes('pegawai')) {
    return 'bg-indigo-100 text-indigo-800';
  } else {
    return 'bg-gray-100 text-gray-800';
  }
};

const fetchUsers = async () => {
  try {
    const response = await axios.get(API_USER_URL);
    if (response.data.success) {
      users.value = response.data.data;
    }
  } catch (err) {
    console.error("Failed to fetch users:", err);
    error.value = "Failed to load users. Please check API URL and connection.";
  }
};

const fetchRoles = async () => {
  try {
    const response = await axios.get(API_ROLES_URL);
    if (response.data.success) {
      roles.value = response.data.data;
    }
  } catch (err) {
    console.error("Failed to fetch roles:", err);
    error.value = "Failed to load roles for selection. Please check API URL and connection.";
  }
};

onMounted(async () => {
  isLoading.value = true;
  await Promise.all([fetchUsers(), fetchRoles()]);
  isLoading.value = false;
});

const openAddModal = () => {
  currentUser.value = {
    username: '',
    full_name: '',
    email: '',
    password: '',
    role_id: roleOptions.value[0]?.value || ''
  };
  error.value = '';
  isModalOpen.value = true;
};

const openEditModal = (user) => {
  currentUser.value = {
    id: user.id,
    username: user.username,
    full_name: user.full_name,
    email: user.email,
    role_id: user.role_id
  };
  error.value = '';
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
  error.value = '';
};

const confirmDelete = (user) => {
  userToDelete.value = user;
  error.value = '';
  isDeleteModalOpen.value = true;
};

const closeDeleteModal = () => {
  isDeleteModalOpen.value = false;
  userToDelete.value = null;
};

const saveUser = async () => {
  isSaving.value = true;
  error.value = '';
  try {
    if (currentUser.value.id) {
      // Update User
      const { id, password, ...dataToUpdate } = currentUser.value;
      await axios.put(`${API_USER_URL}/${id}`, dataToUpdate);
    } else {
      // Create User
      await axios.post(`${API_USER_URL}/register`, currentUser.value);
    }
    await fetchUsers();
    closeModal();
  } catch (err) {
    error.value = err.response?.data?.message || "An unexpected error occurred while saving user.";
    console.error("Failed to save user:", err);
  } finally {
    isSaving.value = false;
  }
};

const deleteUser = async (id) => {
  isDeleting.value = true;
  try {
    // Delete User
    await axios.delete(`${API_USER_URL}/${id}`);
    await fetchUsers();
    closeDeleteModal();
  } catch (err) {
    const message = err.response?.data?.message || "Failed to delete user.";
    error.value = message;
    console.error("Failed to delete user:", err);
    closeDeleteModal();
    // Use an alert if the primary error message is not easily visible on the main page
    alert(`Error deleting user: ${message}`);
  } finally {
    isDeleting.value = false;
  }
};
</script>

<style scoped>
/* Custom styling for the select dropdown arrow */
.custom-select-arrow {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none'%3e%3cpath d='M7 7l3-3 3 3m0 6l-3 3-3-3' stroke='%236B7280' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3e%3c/svg%3e");
  background-position: right 0.75rem center;
  background-size: 1.5em 1.5em;
  padding-right: 2.5rem;
}
</style>