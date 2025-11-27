<template>
  <div class="bg-white p-6 rounded-xl shadow-lg border border-gray-200 min-h-[500px]">
    <h1 class="text-2xl font-bold text-gray-800">Manage Students 🎓</h1>
    <p class="mt-2 text-gray-600">Here you can assign students to classes.</p>

    <!-- Add Student Button -->
    <div class="mt-6 flex justify-end">
      <button @click="openAddModal" type="button"
        class="flex items-center gap-2 text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 shadow-md">
        ➕ Add Student to Class
      </button>
    </div>

    <!-- Students Table -->
    <div class="mt-4 overflow-x-auto">
      <div v-if="isLoading" class="text-center p-12 text-gray-500">Loading...</div>
      <table v-else class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Username</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Email</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Class</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Parent's Email</th>
            <th class="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-100">
          <tr v-for="student in students" :key="student.id" class="hover:bg-blue-50/50">
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ student.username }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{{ student.email }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{{ student.class_name }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{{ student.parent_email }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
              <button @click="openEditModal(student)" class="text-blue-600 hover:text-blue-800">Edit</button>
              <button @click="confirmDelete(student)" class="ml-4 text-red-600 hover:text-red-800">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Add/Edit Student Modal -->
    <div v-if="isModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40">
      <div class="relative w-full max-w-md bg-white rounded-xl shadow-2xl p-6">
        <h2 class="text-xl font-bold text-gray-900 mb-6 border-b pb-2">
          {{ currentStudent.id ? 'Edit Student' : 'Add New Student' }}</h2>
        <form @submit.prevent="saveStudent" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Student</label>
            <select v-model="currentStudent.user_id" required :disabled="!!currentStudent.id"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm disabled:bg-gray-200">
              <option value="">Select a student</option>
              <option v-for="user in studentUserOptions" :key="user.id" :value="user.id">{{ user.full_name ||
                user.username }}</option>
            </select>
            <p v-if="currentStudent.id" class="text-xs text-gray-500 mt-1">Student cannot be changed during edit.</p>
            <p v-if="studentUserOptions.length === 0" class="text-xs text-red-500 mt-1">❌ No students available</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Class</label>
            <select v-model="currentStudent.class_id" required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm">
              <option value="">Select a class</option>
              <option v-for="cls in classOptions" :key="cls.id" :value="cls.id">{{ cls.class_name }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Parent's Email</label>
            <input type="email" v-model="currentStudent.parent_email" placeholder="parent@example.com" required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm">
          </div>
          <p v-if="error" class="text-red-600 text-sm">Error: {{ error }}</p>
        </form>
        <div class="mt-6 pt-4 border-t flex justify-end space-x-3">
          <button @click="saveStudent" :disabled="isSaving"
            class="text-white bg-blue-700 hover:bg-blue-800 font-medium rounded-lg text-sm px-5 py-2.5 disabled:opacity-50">
            {{ isSaving ? 'Saving...' : 'Save' }}
          </button>
          <button @click="closeModal"
            class="text-gray-700 bg-gray-200 hover:bg-gray-300 font-medium rounded-lg text-sm px-5 py-2.5">Cancel</button>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="isDeleteModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40">
      <div class="relative w-full max-w-sm bg-white rounded-xl shadow-2xl p-6 text-center">
        <h2 class="text-lg font-bold text-gray-900 mb-3">🛑 Confirm Deletion</h2>
        <p class="text-gray-600 mb-6">Are you sure you want to delete student **{{ studentToDelete?.username }}** from
          this class?</p>
        <div class="flex justify-center space-x-3">
          <button @click="deleteStudent(studentToDelete.id)" :disabled="isDeleting"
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

const students = ref([]);
const users = ref([]);
const classes = ref([]);
const isLoading = ref(true);
const isSaving = ref(false);
const isDeleting = ref(false);
const error = ref('');

const isModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const currentStudent = ref({});
const studentToDelete = ref(null);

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

// Filter students berdasarkan role_name === 'Siswa' dan belum terdaftar
const studentUserOptions = computed(() => {
  console.log('[DEBUG] Filtering students. Total users:', users.value.length);

  // Get list of user_id yang sudah terdaftar
  const registeredUserIds = students.value.map(s => s.user_id);
  console.log('[DEBUG] Already registered user IDs:', registeredUserIds);

  // Filter: role_name === 'Siswa' DAN tidak ada di registered list (atau sedang di-edit)
  const filtered = users.value.filter(u =>
    u.role_name === 'Siswa' &&
    (!registeredUserIds.includes(u.id) || u.id === currentStudent.value.user_id)
  );
  console.log('[DEBUG] Students filtered:', filtered.length);
  return filtered;
});

const classOptions = computed(() => classes.value);

const fetchData = async () => {
  isLoading.value = true;
  try {
    const instance = createAxiosInstance();
    const [studentRes, userRes, classRes] = await Promise.all([
      instance.get('/student').catch(e => {
        console.error('Failed to fetch students:', e);
        return { data: { data: [] } };
      }),
      instance.get('/user').catch(e => {
        console.error('Failed to fetch users:', e);
        return { data: { data: [] } };
      }),
      instance.get('/class').catch(e => {
        console.error('Failed to fetch classes:', e);
        return { data: { data: [] } };
      })
    ]);

    students.value = studentRes.data.data;
    users.value = userRes.data.data;
    classes.value = classRes.data.data;

    console.log('[DEBUG] Data loaded:', {
      students: students.value.length,
      users: users.value.length,
      classes: classes.value.length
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
  currentStudent.value = { user_id: '', class_id: '', parent_email: '' };
  isModalOpen.value = true;
};

const openEditModal = (student) => {
  currentStudent.value = { ...student };
  isModalOpen.value = true;
};

const closeModal = () => isModalOpen.value = false;

const confirmDelete = (student) => {
  studentToDelete.value = student;
  isDeleteModalOpen.value = true;
};

const closeDeleteModal = () => isDeleteModalOpen.value = false;

const saveStudent = async () => {
  isSaving.value = true;
  error.value = '';
  try {
    const instance = createAxiosInstance();
    const payload = {
      user_id: parseInt(currentStudent.value.user_id),
      class_id: parseInt(currentStudent.value.class_id),
      parent_email: currentStudent.value.parent_email
    };

    if (currentStudent.value.id) {
      await instance.put(`/student/${currentStudent.value.id}`, payload);
    } else {
      await instance.post(`/student`, payload);
    }
    await fetchData();
    closeModal();
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to save student data.';
    console.error(err);
  } finally {
    isSaving.value = false;
  }
};

const deleteStudent = async (id) => {
  isDeleting.value = true;
  try {
    const instance = createAxiosInstance();
    await instance.delete(`/student/${id}`);
    await fetchData();
    closeDeleteModal();
  } catch (err) {
    console.error(err);
  } finally {
    isDeleting.value = false;
  }
};
</script>