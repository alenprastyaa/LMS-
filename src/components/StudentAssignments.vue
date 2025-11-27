<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6">
    <div class="max-w-7xl mx-auto">
      <header class="mb-8">
        <h1 class="text-4xl font-bold text-gray-900">Learning Dashboard 🧑‍🎓📚</h1>
        <p class="text-gray-600 mt-2">Manage your learning materials and submit assignments</p>
      </header>

      <div v-if="globalError" class="mb-6 p-4 text-sm text-red-700 bg-red-100 rounded-lg border border-red-200">
        <p class="font-bold">Error:</p>
        <p>{{ globalError }}</p>
        <button @click="globalError = ''" class="text-red-600 underline mt-2">Dismiss</button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div class="lg:col-span-2 bg-white rounded-xl shadow-lg border border-gray-200 p-6">
          <div class="flex items-center justify-between mb-6">
            <div>
              <h2 class="text-2xl font-bold text-gray-900">Learning Materials 📚</h2>
              <p class="text-gray-600 text-sm mt-1">Materials assigned to your class</p>
            </div>
            <div class="text-3xl">📖</div>
          </div>

          <div v-if="isLoadingMaterials" class="text-center p-12 text-gray-500">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
            Loading materials...
          </div>
          <div v-else-if="errorMaterials" class="p-4 text-sm text-red-700 bg-red-100 rounded-lg">
            <p class="font-bold">Error loading materials:</p>
            <p>{{ errorMaterials }}</p>
          </div>
          <div v-else-if="materials.length === 0" class="text-center p-8 text-gray-500">
            <p>No learning materials available yet.</p>
          </div>
          <div v-else class="space-y-3">
            <div v-for="material in materials" :key="material.id"
              class="p-4 border border-gray-200 rounded-lg hover:shadow-md hover:border-blue-300 transition-all">
              <div class="flex justify-between items-start">
                <div class="flex-1">
                  <h3 class="font-semibold text-gray-900">{{ material.title }}</h3>
                  <p class="text-sm text-gray-600 mt-1">{{ material.description }}</p>
                  <div class="flex items-center gap-4 mt-3">
                    <span class="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                      {{ material.Class?.class_name || 'N/A' }}
                    </span>
                    <span class="text-xs text-gray-500">{{ formatDate(material.createdAt) }}</span>
                  </div>
                </div>
                <a :href="material.url_material" target="_blank" rel="noopener noreferrer"
                  class="ml-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium whitespace-nowrap">
                  View Material
                </a>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
          <h2 class="text-2xl font-bold text-gray-900 mb-4">Quick Stats 📊</h2>
          <div class="space-y-4">
            <div class="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
              <p class="text-gray-600 text-sm">Total Materials</p>
              <p class="text-3xl font-bold text-blue-600">{{ materials.length }}</p>
            </div>
            <div class="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg">
              <p class="text-gray-600 text-sm">Your Assignments</p>
              <p class="text-3xl font-bold text-green-600">{{ assignments.length }}</p>
            </div>
            <div class="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg">
              <p class="text-gray-600 text-sm">Submitted</p>
              <p class="text-3xl font-bold text-purple-600">{{ assignments.length }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h2 class="text-2xl font-bold text-gray-900">My Assignments ✍️</h2>
            <p class="text-gray-600 text-sm mt-1">View and manage your submitted assignments</p>
          </div>
          <button @click="openAddModal" type="button"
            class="flex items-center gap-2 text-white bg-green-600 hover:bg-green-700 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 shadow-md">
            ➕ Submit Assignment
          </button>
        </div>

        <div class="overflow-x-auto">
          <div v-if="isLoadingAssignments" class="text-center p-12 text-gray-500">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
            Loading assignments...
          </div>
          <div v-else-if="errorAssignments" class="p-4 text-sm text-red-700 bg-red-100 rounded-lg">
            <p class="font-bold">Error loading assignments:</p>
            <p>{{ errorAssignments }}</p>
          </div>
          <div v-else-if="assignments.length === 0" class="text-center p-8 text-gray-500">
            <p>No assignments submitted yet. Start by clicking "Submit Assignment".</p>
          </div>
          <table v-else class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Material</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Submitted URL</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Description</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Submitted At</th>
                <th class="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-100">
              <tr v-for="assignment in assignments" :key="assignment.id" class="hover:bg-blue-50/50 transition-colors">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {{ getMaterialTitle(assignment.material_id) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-blue-600 hover:underline">
                  <a :href="assignment.url_assign" target="_blank" rel="noopener noreferrer">{{ assignment.url_assign
                    }}</a>
                </td>
                <td class="px-6 py-4 text-sm text-gray-700">{{ assignment.description }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{{ formatDate(assignment.createdAt) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                  <button @click="openEditModal(assignment)"
                    class="text-blue-600 hover:text-blue-800 font-medium">Edit</button>
                  <button @click="confirmDelete(assignment)"
                    class="ml-4 text-red-600 hover:text-red-800 font-medium">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div v-if="isModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
      <div class="relative w-full max-w-md bg-white rounded-xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
        <h2 class="text-xl font-bold text-gray-900 mb-6 border-b pb-3">
          {{ currentAssignment.id ? 'Edit Assignment' : 'Submit New Assignment' }}
        </h2>
        <form @submit.prevent="saveAssignment" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Learning Material *</label>
            <select v-model="currentAssignment.material_id" required :disabled="!!currentAssignment.id"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-200">
              <option disabled value="">Select a material</option>
              <option v-for="material in materials" :key="material.id" :value="material.id">
                {{ material.title }} ({{ material.Class?.class_name }})
              </option>
            </select>
            <p v-if="currentAssignment.id" class="text-xs text-gray-500 mt-1">Material cannot be changed during edit.
            </p>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Submitted URL *</label>
            <input type="text" v-model="currentAssignment.url_assign" placeholder="https://your-submission.com" required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea v-model="currentAssignment.description" placeholder="Describe your submission..." rows="4"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"></textarea>
          </div>
          <p v-if="modalError" class="text-red-600 text-sm bg-red-50 p-3 rounded">Error: {{ modalError }}</p>
        </form>
        <div class="mt-6 pt-4 border-t flex justify-end space-x-3">
          <button @click="closeModal"
            class="text-gray-700 bg-gray-200 hover:bg-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 transition">
            Cancel
          </button>
          <button @click="saveAssignment" :disabled="isSaving"
            class="text-white bg-blue-700 hover:bg-blue-800 font-medium rounded-lg text-sm px-5 py-2.5 disabled:opacity-50 transition">
            {{ isSaving ? 'Saving...' : 'Save' }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="isDeleteModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
      <div class="relative w-full max-w-sm bg-white rounded-xl shadow-2xl p-6 text-center">
        <h2 class="text-lg font-bold text-gray-900 mb-3">🛑 Confirm Deletion</h2>
        <p class="text-gray-600 mb-6">Are you sure you want to delete this assignment?</p>
        <p class="text-sm text-gray-500 mb-6 bg-gray-50 p-3 rounded">URL: <strong>{{ assignmentToDelete?.url_assign
            }}</strong></p>
        <div class="flex justify-center space-x-3">
          <button @click="closeDeleteModal"
            class="text-gray-700 bg-gray-200 hover:bg-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 transition">
            Cancel
          </button>
          <button @click="deleteAssignment(assignmentToDelete.id)" :disabled="isDeleting"
            class="text-white bg-red-600 hover:bg-red-800 font-medium rounded-lg text-sm px-5 py-2.5 disabled:opacity-50 transition">
            {{ isDeleting ? 'Deleting...' : 'Yes, Delete' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

const API_URL = 'http://localhost:3400/api';

const materials = ref([]);
const assignments = ref([]);
const isLoadingMaterials = ref(true);
const isLoadingAssignments = ref(true);
const isSaving = ref(false);
const isDeleting = ref(false);
const errorMaterials = ref('');
const errorAssignments = ref('');
const globalError = ref('');
const modalError = ref('');

const isModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const currentAssignment = ref({});
const assignmentToDelete = ref(null);

const getAuthToken = () => {
  return localStorage.getItem('authToken') || '';
};

const getAxiosConfig = () => {
  const token = getAuthToken();
  return {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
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

const getMaterialTitle = (materialId) => {
  const material = materials.value.find(m => m.id === materialId);
  return material ? material.title : 'N/A';
};

const fetchMaterials = async () => {
  isLoadingMaterials.value = true;
  errorMaterials.value = '';

  try {
    const config = getAxiosConfig();
    const response = await axios.get(`${API_URL}/learning-materials/my/student`, config);

    if (response.data.success) {
      materials.value = response.data.data || [];
    } else {
      throw new Error(response.data.message || 'Failed to fetch learning materials.');
    }
  } catch (err) {
    errorMaterials.value = err.response?.data?.message || err.message || 'Failed to load materials.';
    console.error('Failed to fetch materials:', err);
  } finally {
    isLoadingMaterials.value = false;
  }
};

const fetchAssignments = async () => {
  isLoadingAssignments.value = true;
  errorAssignments.value = '';

  try {
    const config = getAxiosConfig();
    const response = await axios.get(`${API_URL}/assign-materials/assign/me`, config);

    if (response.data.success) {
      assignments.value = response.data.data || [];
    } else {
      throw new Error(response.data.message || 'Failed to fetch assignments.');
    }
  } catch (err) {
    errorAssignments.value = err.response?.data?.message || err.message || 'Failed to load assignments.';
    console.error('Failed to fetch assignments:', err);
  } finally {
    isLoadingAssignments.value = false;
  }
};

onMounted(async () => {
  const token = getAuthToken();
  if (!token) {
    globalError.value = 'Authentication token not found. Please log in again.';
    return;
  }

  await Promise.all([fetchMaterials(), fetchAssignments()]);
});

const openAddModal = () => {
  currentAssignment.value = { material_id: '', url_assign: '', description: '' };
  modalError.value = '';
  isModalOpen.value = true;
};

const openEditModal = (assignment) => {
  currentAssignment.value = { ...assignment };
  modalError.value = '';
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
  currentAssignment.value = {};
  modalError.value = '';
};

const confirmDelete = (assignment) => {
  assignmentToDelete.value = assignment;
  isDeleteModalOpen.value = true;
};

const closeDeleteModal = () => {
  isDeleteModalOpen.value = false;
  assignmentToDelete.value = null;
};

const saveAssignment = async () => {
  if (!currentAssignment.value.material_id || !currentAssignment.value.url_assign) {
    modalError.value = 'Please fill in all required fields.';
    return;
  }

  isSaving.value = true;
  modalError.value = '';

  try {
    const config = getAxiosConfig();

    const payload = {
      material_id: parseInt(currentAssignment.value.material_id),
      url_assign: currentAssignment.value.url_assign,
      description: currentAssignment.value.description || ''
    };

    if (currentAssignment.value.id) {
      await axios.put(`${API_URL}/assign-materials/${currentAssignment.value.id}`, payload, config);
    } else {
      await axios.post(`${API_URL}/assign-materials`, payload, config);
    }

    await fetchAssignments();
    closeModal();
  } catch (err) {
    modalError.value = err.response?.data?.message || 'Failed to save assignment.';
    console.error(err);
  } finally {
    isSaving.value = false;
  }
};

const deleteAssignment = async (id) => {
  isDeleting.value = true;

  try {
    const config = getAxiosConfig();
    await axios.delete(`${API_URL}/assign-materials/${id}`, config);
    await fetchAssignments();
    closeDeleteModal();
  } catch (err) {
    globalError.value = err.response?.data?.message || 'Failed to delete assignment.';
    console.error(err);
    closeDeleteModal();
  } finally {
    isDeleting.value = false;
  }
};
</script>