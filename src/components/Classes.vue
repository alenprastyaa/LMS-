<template>
  <div class="bg-white p-6 rounded-xl shadow-lg border border-gray-200 min-h-[500px]">
    <h1 class="text-2xl font-bold text-gray-800">Manage Classes 🏫</h1>
    <p class="mt-2 text-gray-600">Here you can manage student classes.</p>
    <div class="mt-6 flex justify-end">
      <button @click="openAddModal" type="button"
        class="flex items-center gap-2 text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 shadow-md transition-colors duration-150 active:scale-95">
        ➕ Add Class
      </button>
    </div>

    <div class="mt-4 overflow-x-auto">
      <div v-if="isLoading" class="text-center p-12 text-gray-500">Loading...</div>
      <table v-else class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Class Name</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Homeroom
              Teacher</th>
            <th class="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Students</th>
            <th class="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-100">
          <tr v-for="cls in classes" :key="cls.id" class="hover:bg-blue-50/50">
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ cls.class_name }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{{ cls.homeroom_teacher }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-700">{{ cls.students.length }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
              <button @click="openEditModal(cls)" class="text-blue-600 hover:text-blue-800">Edit</button>
              <button @click="confirmDelete(cls)" class="ml-4 text-red-600 hover:text-red-800">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="isModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
      <div class="relative w-full max-w-md bg-white rounded-xl shadow-2xl p-6">
        <h2 class="text-xl font-bold text-gray-900 mb-6 border-b pb-2">
          {{ currentClass.id ? 'Edit Class' : 'Add New Class' }}</h2>
        <form @submit.prevent="saveClass" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Class Name</label>
            <input type="text" v-model="currentClass.class_name" placeholder="e.g., 10 DKV 1" required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Homeroom Teacher</label>
            <select v-model="currentClass.homeroom_teacher" required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm">
              <option value="">Select a teacher</option>
              <option v-for="teacher in teacherOptions" :key="teacher.id" :value="teacher.id">{{ teacher.full_name ||
                teacher.username }}</option>
            </select>
          </div>
          <p v-if="error" class="text-red-600 text-sm">{{ error }}</p>
        </form>
        <div class="mt-6 pt-4 border-t flex justify-end space-x-3">
          <button @click="saveClass" :disabled="isSaving"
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
        <p class="text-gray-600 mb-6">Are you sure you want to delete class **{{ classToDelete?.class_name }}**?</p>
        <div class="flex justify-center space-x-3">
          <button @click="deleteClass(classToDelete.id)" :disabled="isDeleting"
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

const classes = ref([]);
const users = ref([]);
const isLoading = ref(true);
const isSaving = ref(false);
const isDeleting = ref(false);
const error = ref('');

const isModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const currentClass = ref({});
const classToDelete = ref(null);

// Get auth token dari localStorage
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

// Create axios instance dengan header token
const createAxiosInstance = () => {
  const token = getAuthToken();
  return axios.create({
    baseURL: API_URL,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
};

const teacherOptions = computed(() => {
  return users.value.filter(u => {
    if (!u.role_name || u.role_name.toLowerCase() !== 'guru') return false;

    const isAssigned = classes.value.some(cls =>
      cls.homeroom_teacher === u.id && cls.id !== currentClass.value.id
    );

    return !isAssigned;
  });
});

const fetchData = async () => {
  isLoading.value = true;
  try {
    const instance = createAxiosInstance();
    const [classRes, userRes] = await Promise.all([
      instance.get('/class').catch(e => {
        console.error('Failed to fetch classes:', e);
        return { data: { data: [] } };
      }),
      instance.get('/user').catch(e => {
        console.error('Failed to fetch users:', e);
        return { data: { data: [] } };
      })
    ]);

    classes.value = classRes.data.data;
    users.value = userRes.data.data;
  } catch (err) {
    error.value = 'Failed to load data.';
    console.error('Error in fetchData:', err);
  } finally {
    isLoading.value = false;
  }
};

onMounted(fetchData);

const openAddModal = () => {
  currentClass.value = { class_name: '', homeroom_teacher: '' };
  isModalOpen.value = true;
};

const openEditModal = (cls) => {
  const teacher = users.value.find(u => (u.full_name || u.username) === cls.homeroom_teacher);

  currentClass.value = {
    id: cls.id,
    class_name: cls.class_name,
    homeroom_teacher: teacher ? teacher.id : '',
  };
  isModalOpen.value = true;
};

const closeModal = () => isModalOpen.value = false;

const confirmDelete = (cls) => {
  classToDelete.value = cls;
  isDeleteModalOpen.value = true;
};

const closeDeleteModal = () => isDeleteModalOpen.value = false;

const saveClass = async () => {
  isSaving.value = true;
  error.value = '';

  const normalizedClassName = currentClass.value.class_name.trim().toLowerCase();

  const isDuplicateClassName = classes.value.some(cls =>
    cls.class_name.trim().toLowerCase() === normalizedClassName && cls.id !== currentClass.value.id
  );

  if (isDuplicateClassName) {
    error.value = `Class name "${currentClass.value.class_name}" is already registered.`;
    isSaving.value = false;
    return;
  }

  const isDuplicateTeacher = classes.value.some(cls =>
    cls.homeroom_teacher === parseInt(currentClass.value.homeroom_teacher) && cls.id !== currentClass.value.id
  );

  if (isDuplicateTeacher) {
    error.value = `This teacher is already assigned to another class.`;
    isSaving.value = false;
    return;
  }

  try {
    const instance = createAxiosInstance();
    const payload = {
      class_name: currentClass.value.class_name,
      homeroom_teacher: parseInt(currentClass.value.homeroom_teacher),
    };

    if (currentClass.value.id) {
      await instance.put(`/class/${currentClass.value.id}`, payload);
    } else {
      await instance.post(`/class`, payload);
    }
    await fetchData();
    closeModal();
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to save class.';
    console.error(err);
  } finally {
    isSaving.value = false;
  }
};

const deleteClass = async (id) => {
  isDeleting.value = true;
  try {
    const instance = createAxiosInstance();
    await instance.delete(`/class/${id}`);
    await fetchData();
    closeDeleteModal();
  } catch (err) {
    console.error(err);
  } finally {
    isDeleting.value = false;
  }
};
</script>