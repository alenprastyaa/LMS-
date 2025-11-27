<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6">
    <div class="max-w-7xl mx-auto">
      <header class="mb-8">
        <h1 class="text-4xl font-bold text-gray-900">Learning Materials 📚</h1>
        <p class="text-gray-600 mt-2">Manage materials assigned by <span class="font-semibold text-blue-600">{{
          TeacherName }}</span></p>
      </header>

      <div v-if="globalError" class="mb-6 p-4 text-sm text-red-700 bg-red-100 rounded-lg border border-red-200">
        <p class="font-bold">Error:</p>
        <p>{{ globalError }}</p>
        <button @click="globalError = ''" class="text-red-600 underline mt-2">Dismiss</button>
      </div>

      <div class="flex justify-end mb-6">
        <button @click="openAddModal" type="button"
          class="flex items-center gap-2 text-white bg-green-600 hover:bg-green-700 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-6 py-3 shadow-md transition">
          ➕ Add Material
        </button>
      </div>

      <div class="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        <div v-if="isLoading" class="text-center p-12 text-gray-500">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
          Loading learning materials...
        </div>
        <div v-else-if="error" class="p-6 text-sm text-red-700 bg-red-50 rounded-lg m-4">
          <p class="font-bold">Error:</p>
          <p>{{ error }}</p>
        </div>
        <div v-else-if="materials.length === 0" class="p-12 text-center text-gray-500">
          <p class="text-lg">📭 No learning materials found.</p>
          <p class="text-sm mt-2">Create your first material by clicking "Add Material"</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gradient-to-r from-blue-50 to-indigo-50">
              <tr>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Class</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Title</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Description</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Submissions</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Created</th>
                <th class="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-100">
              <tr v-for="material in materials" :key="material.id" class="hover:bg-blue-50/50 transition-colors">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {{ getClassName(material) }}
                </td>
                <td class="px-6 py-4 text-sm font-semibold text-gray-900">
                  {{ material.title || 'N/A' }}
                </td>
                <td class="px-6 py-4 text-sm text-gray-700 max-w-xs">
                  <div class="line-clamp-2">{{ material.description || 'No description' }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm">
                  <div v-if="material.assign_materials && material.assign_materials.length > 0"
                    class="flex items-center gap-2">
                    <span
                      class="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                      ✓ {{ material.assign_materials.length }}
                    </span>
                    <button @click="openSubmissionsModal(material)"
                      class="text-blue-600 hover:text-blue-800 underline text-xs font-medium">
                      View
                    </button>
                  </div>
                  <div v-else class="text-gray-500 text-xs">No submissions</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                  {{ formatDate(material.createdAt) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                  <button @click="openEditModal(material)"
                    class="text-blue-600 hover:text-blue-800 font-medium">Edit</button>
                  <button @click="confirmDelete(material)"
                    class="ml-4 text-red-600 hover:text-red-800 font-medium">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Add/Edit Material Modal -->
    <div v-if="isModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
      <div class="relative w-full max-w-md bg-white rounded-xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
        <h2 class="text-xl font-bold text-gray-900 mb-6 border-b pb-3">
          {{ currentMaterial.id ? 'Edit Material' : 'Add New Material' }}
        </h2>
        <form @submit.prevent="saveMaterial" class="space-y-4">
          <div v-if="!isGuruRole">
            <label class="block text-sm font-medium text-gray-700 mb-2">Teacher *</label>
            <select v-model="currentMaterial.teacher_id" required :disabled="!!currentMaterial.id"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-200">
              <option disabled value="">Select a teacher</option>
              <option v-for="teacher in teacherOptions" :key="teacher.id" :value="teacher.id">
                {{ teacher.username }} ({{ teacher.subject_type }})
              </option>
            </select>
            <p v-if="currentMaterial.id" class="text-xs text-gray-500 mt-1">Teacher cannot be changed during edit.</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Class *</label>
            <select v-model="currentMaterial.class_id" required :disabled="!!currentMaterial.id && !isGuruRole"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-200">
              <option disabled value="">Select a class</option>
              <option v-for="cls in classOptions" :key="cls.id" :value="cls.id">{{ cls.class_name }}</option>
            </select>
            <p v-if="currentMaterial.id" class="text-xs text-gray-500 mt-1">Class cannot be changed during edit.</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Title *</label>
            <input type="text" v-model="currentMaterial.title" placeholder="e.g., Introduction to Vue.js" required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent">
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea v-model="currentMaterial.description" placeholder="Short summary of the material content" rows="3"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"></textarea>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Material File *</label>
            <input type="file" @change="handleFileUpload"
              :required="!currentMaterial.id && !currentMaterial.url_material"
              class="w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100">

            <div v-if="currentMaterial.fileUploadStatus === 'uploading'"
              class="mt-2 text-sm text-blue-600 flex items-center">
              <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
              Uploading file...
            </div>
            <div v-else-if="currentMaterial.fileUploadStatus === 'uploaded'"
              class="mt-2 text-sm text-green-600 bg-green-50 p-2 rounded">
              ✅ File uploaded: <a :href="currentMaterial.url_material" target="_blank" class="underline font-medium">{{
                currentMaterial.fileName }}</a>
            </div>
            <div v-else-if="currentMaterial.url_material" class="mt-2 text-sm text-gray-600 bg-gray-50 p-2 rounded">
              Current: <a :href="currentMaterial.url_material" target="_blank" class="underline text-blue-600">{{
                currentMaterial.fileName || currentMaterial.url_material }}</a>
              <p class="text-xs text-gray-500 mt-1">Choose a new file to replace it.</p>
            </div>
          </div>

          <p v-if="modalError" class="text-red-600 text-sm bg-red-50 p-3 rounded">Error: {{ modalError }}</p>
        </form>

        <div class="mt-6 pt-4 border-t flex justify-end space-x-3">
          <button @click="closeModal"
            class="text-gray-700 bg-gray-200 hover:bg-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 transition">
            Cancel
          </button>
          <button @click="saveMaterial" :disabled="isSaving || currentMaterial.fileUploadStatus === 'uploading'"
            class="text-white bg-blue-700 hover:bg-blue-800 font-medium rounded-lg text-sm px-5 py-2.5 disabled:opacity-50 transition">
            {{ isSaving ? 'Saving...' : 'Save' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Submissions Modal -->
    <div v-if="isSubmissionsModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
      <div class="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center mb-6 border-b pb-4">
          <div>
            <h2 class="text-xl font-bold text-gray-900">Student Submissions</h2>
            <p class="text-sm text-gray-600 mt-1">{{ selectedMaterial.title }}</p>
          </div>
          <button @click="closeSubmissionsModal" class="text-gray-500 hover:text-gray-700 text-2xl">×</button>
        </div>

        <div v-if="!selectedMaterial.assign_materials || selectedMaterial.assign_materials.length === 0"
          class="text-center p-8 text-gray-500">
          <p>No submissions yet</p>
        </div>
        <div v-else class="space-y-4">
          <div v-for="submission in selectedMaterial.assign_materials" :key="submission.id"
            class="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all">
            <div class="flex justify-between items-start mb-3">
              <div>
                <p class="font-semibold text-gray-900">Student ID: {{ submission.user_id }}</p>
                <p class="text-sm text-gray-600">{{ formatDate(submission.createdAt) }}</p>
              </div>
              <a :href="submission.url_assign" target="_blank"
                class="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700">
                View Submission
              </a>
            </div>
            <div class="bg-gray-50 p-3 rounded">
              <p class="text-xs text-gray-600 mb-1"><span class="font-medium">URL:</span> {{ submission.url_assign }}
              </p>
              <p v-if="submission.description" class="text-xs text-gray-700"><span
                  class="font-medium">Description:</span> {{ submission.description }}</p>
            </div>
          </div>
        </div>

        <div class="mt-6 pt-4 border-t">
          <button @click="closeSubmissionsModal"
            class="w-full text-gray-700 bg-gray-200 hover:bg-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 transition">
            Close
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="isDeleteModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
      <div class="relative w-full max-w-sm bg-white rounded-xl shadow-2xl p-6 text-center">
        <h2 class="text-lg font-bold text-gray-900 mb-3">🛑 Confirm Deletion</h2>
        <p class="text-gray-600 mb-4">Are you sure you want to delete this material?</p>
        <p class="text-sm text-gray-500 mb-6 bg-gray-50 p-3 rounded font-medium">{{ materialToDelete?.title }}</p>
        <div class="flex justify-center space-x-3">
          <button @click="closeDeleteModal"
            class="text-gray-700 bg-gray-200 hover:bg-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 transition">
            Cancel
          </button>
          <button @click="deleteMaterial(materialToDelete.id)" :disabled="isDeleting"
            class="text-white bg-red-600 hover:bg-red-800 font-medium rounded-lg text-sm px-5 py-2.5 disabled:opacity-50 transition">
            {{ isDeleting ? 'Deleting...' : 'Yes, Delete' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';

const API_URL = 'http://localhost:3400/api';
const UPLOAD_API_URL = 'https://invitations.my.id/api/upload-file';
const TeacherName = localStorage.getItem('userUsername');

const getAuthToken = () => {
  try {
    return localStorage.getItem('authToken');
  } catch (e) {
    console.error('Failed to get authToken from localStorage:', e);
    return null;
  }
};

axios.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const materials = ref([]);
const teachers = ref([]);
const classes = ref([]);
const isLoading = ref(true);
const isSaving = ref(false);
const isDeleting = ref(false);
const error = ref('');
const globalError = ref('');
const modalError = ref('');
const isGuruRole = ref(false);

const isModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const isSubmissionsModalOpen = ref(false);
const currentMaterial = ref({});
const materialToDelete = ref(null);
const selectedMaterial = ref(null);
const selectedFile = ref(null);

const teacherOptions = computed(() =>
  teachers.value.map((t) => ({ id: t.id, username: t.user?.username || t.username, subject_type: t.subject_type }))
);

const classOptions = computed(() =>
  classes.value.map((c) => ({ id: c.id, class_name: c.class_name }))
);

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getClassName = (material) => material.Class?.class_name || 'N/A';

const getRoleFromLocalStorage = () => {
  try {
    return localStorage.getItem('roleName');
  } catch (err) {
    console.error('Error reading roleName from localStorage:', err);
    return null;
  }
};

const fetchData = async () => {
  isLoading.value = true;
  error.value = '';
  try {
    const roleName = getRoleFromLocalStorage();
    isGuruRole.value = roleName?.toLowerCase() === 'guru';

    let materialsRes;

    if (isGuruRole.value) {
      materialsRes = await axios.get(`${API_URL}/learning-materials/my/guru`);
      const classesRes = await axios.get(`${API_URL}/class`);
      classes.value = classesRes.data.data;
    } else {
      materialsRes = await axios.get(`${API_URL}/learning-materials`);
      const [teachersRes, classesRes] = await Promise.all([
        axios.get(`${API_URL}/teacher`),
        axios.get(`${API_URL}/class`),
      ]);
      teachers.value = teachersRes.data.data;
      classes.value = classesRes.data.data;
    }

    materials.value = materialsRes.data.data || [];
  } catch (err) {
    error.value =
      err.response?.data?.message ||
      err.message ||
      'Failed to load initial data. Check your connection or login status.';
    console.error('Failed to fetch initial data:', err);
  } finally {
    isLoading.value = false;
  }
};

onMounted(fetchData);

const openAddModal = () => {
  currentMaterial.value = {
    teacher_id: isGuruRole.value ? null : '',
    class_id: '',
    url_material: '',
    title: '',
    description: '',
    fileUploadStatus: null,
    fileName: ''
  };
  selectedFile.value = null;
  modalError.value = '';
  isModalOpen.value = true;
};

const openEditModal = (material) => {
  currentMaterial.value = {
    ...material,
    fileUploadStatus: null,
    fileName: material.url_material ? material.url_material.split('/').pop() : ''
  };
  selectedFile.value = null;
  modalError.value = '';
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
  currentMaterial.value = {};
  selectedFile.value = null;
  modalError.value = '';
};

const openSubmissionsModal = (material) => {
  selectedMaterial.value = material;
  isSubmissionsModalOpen.value = true;
};

const closeSubmissionsModal = () => {
  isSubmissionsModalOpen.value = false;
  selectedMaterial.value = null;
};

const confirmDelete = (material) => {
  materialToDelete.value = material;
  isDeleteModalOpen.value = true;
};

const closeDeleteModal = () => {
  isDeleteModalOpen.value = false;
  materialToDelete.value = null;
};

const handleFileUpload = (event) => {
  const file = event.target.files[0];
  if (file) {
    selectedFile.value = file;
    currentMaterial.value.fileUploadStatus = null;
    currentMaterial.value.fileName = file.name;
    currentMaterial.value.url_material = '';
  }
};

const uploadFile = async (file) => {
  currentMaterial.value.fileUploadStatus = 'uploading';
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await axios.post(UPLOAD_API_URL, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (response.data.status === 200 && response.data.data?.path) {
      currentMaterial.value.url_material = response.data.data.path;
      currentMaterial.value.fileUploadStatus = 'uploaded';
      return response.data.data.path;
    } else {
      throw new Error(response.data.message || 'File upload failed with no specific error message.');
    }
  } catch (err) {
    currentMaterial.value.fileUploadStatus = null;
    throw new Error(err.response?.data?.message || err.message || 'Failed to upload file.');
  }
};

const saveMaterial = async () => {
  isSaving.value = true;
  modalError.value = '';

  if (!currentMaterial.value.title || !currentMaterial.value.class_id || (!isGuruRole.value && !currentMaterial.value.teacher_id && !currentMaterial.value.id)) {
    modalError.value = 'Please fill out all required fields (Title, Class, and Teacher for Admin).';
    isSaving.value = false;
    return;
  }

  if (selectedFile.value) {
    try {
      await uploadFile(selectedFile.value);
      selectedFile.value = null;
    } catch (err) {
      modalError.value = err.message;
      isSaving.value = false;
      return;
    }
  }

  if (!currentMaterial.value.url_material) {
    modalError.value = 'Material URL is required. Please select and upload a file.';
    isSaving.value = false;
    return;
  }

  try {
    let payload = {
      class_id: parseInt(currentMaterial.value.class_id),
      url_material: currentMaterial.value.url_material,
      title: currentMaterial.value.title,
      description: currentMaterial.value.description,
    };

    let url = `${API_URL}/learning-materials`;
    let method = 'post';

    if (currentMaterial.value.id) {
      url = `${API_URL}/learning-materials/${currentMaterial.value.id}`;
      method = 'put';
    } else if (isGuruRole.value) {
      url = `${API_URL}/learning-materials/guru`;
    } else {
      payload = {
        ...payload,
        teacher_id: parseInt(currentMaterial.value.teacher_id)
      };
    }

    if (method === 'post') {
      await axios.post(url, payload);
    } else {
      await axios.put(url, payload);
    }

    await fetchData();
    closeModal();
  } catch (err) {
    modalError.value = err.response?.data?.message || 'Failed to save material. Please check input and permissions.';
    console.error(err);
  } finally {
    isSaving.value = false;
  }
};

const deleteMaterial = async (id) => {
  isDeleting.value = true;

  try {
    await axios.delete(`${API_URL}/learning-materials/${id}`);
    await fetchData();
    closeDeleteModal();
  } catch (err) {
    globalError.value = err.response?.data?.message || 'Failed to delete material. Check your permissions.';
    console.error(err);
    closeDeleteModal();
  } finally {
    isDeleting.value = false;
  }
};
</script>