<template>
  <div class="bg-white p-6 rounded-xl shadow-lg border border-gray-200 min-h-[500px]">
    <h1 class="text-2xl font-bold text-gray-800">Teacher Data 🧑‍🏫</h1>
    <p class="mt-2 text-gray-600">List of all teachers and the classes they are assigned to.</p>
    <div class="mt-6 flex justify-end">
      <button @click="openAddModal" type="button"
        class="flex items-center gap-2 text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 shadow-md">
        ➕ Add Teacher
      </button>
    </div>
    <div class="mt-4 overflow-x-auto">
      <div v-if="isLoading" class="text-center p-12 text-gray-500">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
        Loading teacher data...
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
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Subject</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Assigned Classes</th>
            <th class="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-100">
          <tr v-for="teacher in teachers" :key="teacher.id" class="hover:bg-gray-50">
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ teacher.username }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{{ teacher.email }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{{ teacher.subject_type }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
              <div v-if="teacher.classes && teacher.classes.length > 0" class="flex flex-wrap gap-2">
                <span v-for="cls in teacher.classes" :key="cls.id"
                  class="px-2.5 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                  {{ cls.class_name }}
                </span>
              </div>
              <span v-else class="text-gray-400 italic">Not assigned</span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
              <button @click="openEditModal(teacher)" class="text-blue-600 hover:text-blue-800">Edit</button>
              <button @click="confirmDelete(teacher)" class="ml-4 text-red-600 hover:text-red-800">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="isModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
      <div class="relative w-full max-w-md bg-white rounded-xl shadow-2xl p-6">
        <h2 class="text-xl font-bold text-gray-900 mb-6 border-b pb-2">
          {{ currentTeacher.id ? 'Edit Teacher' : 'Add New Teacher' }}</h2>
        <form @submit.prevent="saveTeacher" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">User</label>
            <select v-model="currentTeacher.user_id" required :disabled="!!currentTeacher.id"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm disabled:bg-gray-200">
              <option value="">Select a user</option>
              <option v-for="user in teacherUserOptions" :key="user.id" :value="user.id">{{ user.full_name ||
                user.username }}</option>
            </select>
            <p v-if="currentTeacher.id" class="text-xs text-gray-500 mt-1">User cannot be changed during edit.</p>
            <p v-if="teacherUserOptions.length === 0" class="text-xs text-red-500 mt-1">❌ No teachers available (or all
              already assigned)</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Subject Type</label>
            <input type="text" v-model="currentTeacher.subject_type" placeholder="e.g., Matematika" required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm">
          </div>
          <p v-if="error" class="text-red-600 text-sm">Error: {{ error }}</p>
        </form>
        <div class="mt-6 pt-4 border-t flex justify-end space-x-3">
          <button @click="saveTeacher" :disabled="isSaving"
            class="text-white bg-blue-700 hover:bg-blue-800 font-medium rounded-lg text-sm px-5 py-2.5 disabled:opacity-50">
            {{ isSaving ? 'Saving...' : 'Save' }}
          </button>
          <button @click="closeModal"
            class="text-gray-700 bg-gray-200 hover:bg-gray-300 font-medium rounded-lg text-sm px-5 py-2.5">Cancel</button>
        </div>
      </div>
    </div>

    <div v-if="isDeleteModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
      <div class="relative w-full max-w-sm bg-white rounded-xl shadow-2xl p-6 text-center">
        <h2 class="text-lg font-bold text-gray-900 mb-3">🛑 Confirm Deletion</h2>
        <p class="text-gray-600 mb-6">Are you sure you want to delete teacher **{{ teacherToDelete?.username }}**?</p>
        <div class="flex justify-center space-x-3">
          <button @click="deleteTeacher(teacherToDelete.id)" :disabled="isDeleting"
            class="text-white bg-red-600 hover:bg-red-800 font-medium rounded-lg text-sm px-5 py-2.5 disabled:opacity-50">
            {{ isDeleting ? 'Deleting...' : 'Yes, Delete' }}
          </button>
          <button @click="closeDeleteModal"
            class="text-gray-700 bg-gray-200 hover:bg-gray-300 font-medium rounded-lg text-sm px-5 py-2.5">Cancel</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';

const API_URL = 'http://localhost:3400/api';

const teachers = ref([]);
const users = ref([]);
const isLoading = ref(true);
const isSaving = ref(false);
const isDeleting = ref(false);
const error = ref('');

const isModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const currentTeacher = ref({});
const teacherToDelete = ref(null);

const teacherUserOptions = computed(() => {
  console.log('[DEBUG] Filtering teachers. Total users:', users.value.length);

  const assignedUserIds = new Set(teachers.value.map(t => t.user_id));
  console.log('[DEBUG] Already assigned teacher user IDs:', Array.from(assignedUserIds));
  const filtered = users.value.filter(u =>
    u.role_name === 'Guru' &&
    (!assignedUserIds.has(u.id) || u.id === currentTeacher.value.user_id)
  );
  console.log('[DEBUG] Teachers filtered:', filtered.length);
  return filtered;
});

const fetchData = async () => {
  isLoading.value = true;
  try {
    const [teacherRes, userRes] = await Promise.all([
      axios.get(`${API_URL}/teacher`).catch(e => { console.error('Failed to fetch teachers:', e); return { data: { data: [] } }; }),
      axios.get(`${API_URL}/user`).catch(e => { console.error('Failed to fetch users:', e); return { data: { data: [] } }; })
    ]);

    teachers.value = teacherRes.data.data;
    users.value = userRes.data.data;

    console.log('[DEBUG] Data loaded:', {
      teachers: teachers.value.length,
      users: users.value.length
    });
  } catch (err) {
    error.value = 'Failed to load initial data.';
    console.error(err);
  } finally {
    isLoading.value = false;
  }
};

onMounted(fetchData);

const openAddModal = () => {
  currentTeacher.value = { user_id: '', subject_type: '' };
  error.value = '';
  isModalOpen.value = true;
};

const openEditModal = (teacher) => {
  currentTeacher.value = {
    id: teacher.id,
    user_id: teacher.user_id,
    subject_type: teacher.subject_type
  };
  error.value = '';
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
  currentTeacher.value = {};
};

const confirmDelete = (teacher) => {
  teacherToDelete.value = teacher;
  isDeleteModalOpen.value = true;
};

const closeDeleteModal = () => isDeleteModalOpen.value = false;

const saveTeacher = async () => {
  isSaving.value = true;
  error.value = '';
  try {
    const payload = {
      user_id: parseInt(currentTeacher.value.user_id),
      subject_type: currentTeacher.value.subject_type
    };

    if (currentTeacher.value.id) {
      await axios.put(`${API_URL}/teacher/${currentTeacher.value.id}`, payload);
    } else {
      await axios.post(`${API_URL}/teacher`, payload);
    }
    await fetchData();
    closeModal();
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to save teacher data.';
    console.error(err);
  } finally {
    isSaving.value = false;
  }
};

const deleteTeacher = async (id) => {
  isDeleting.value = true;
  try {
    await axios.delete(`${API_URL}/teacher/${id}`);
    await fetchData();
    closeDeleteModal();
  } catch (err) {
    console.error(err);
  } finally {
    isDeleting.value = false;
  }
};
</script>