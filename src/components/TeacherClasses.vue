<template>
  <div class="bg-white p-6 rounded-xl shadow-lg border border-gray-200 min-h-[500px]">
    <h1 class="text-2xl font-bold text-gray-800">Teacher Class Assignments 🧑‍🏫📚</h1>
    <p class="mt-2 text-gray-600">Manage which teachers are assigned to which classes.</p>

    <div class="mt-6 flex justify-between items-center">
      <div class="flex items-center gap-3">
        <label class="text-sm font-medium text-gray-700">Filter by Class:</label>
        <select v-model="selectedClassId" @change="handleClassFilter"
          class="px-4 py-2 border border-gray-300 rounded-lg text-sm">
          <option value="">All Classes</option>
          <option v-for="cls in classes" :key="cls.id" :value="cls.id">{{ cls.class_name }}</option>
        </select>
      </div>
      <button @click="openAddModal" type="button"
        class="flex items-center gap-2 text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 shadow-md">
        ➕ Assign Teacher to Class
      </button>
    </div>

    <div class="mt-4 overflow-x-auto">
      <div v-if="isLoading" class="text-center p-12 text-gray-500">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
        Loading assignments...
      </div>
      <div v-else-if="error" class="p-4 text-sm text-red-700 bg-red-100 rounded-lg">
        <p class="font-bold">Error:</p>
        <p>{{ error }}</p>
      </div>
      <div v-else-if="displayedAssignments.length === 0" class="text-center p-12 text-gray-500">
        <p>No teacher assignments found.</p>
      </div>
      <table v-else class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Teacher Username</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Subject</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Class Name</th>
            <th class="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-100">
          <tr v-for="assignment in displayedAssignments" :key="assignment.id" class="hover:bg-blue-50/50">
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
              {{ assignment.teacher?.user?.username }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
              {{ assignment.teacher?.subject_type || '-' }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
              {{ assignment.class?.class_name }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
              <button @click="openEditModal(assignment)" class="text-blue-600 hover:text-blue-800">Edit</button>
              <button @click="confirmDelete(assignment)" class="ml-4 text-red-600 hover:text-red-800">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="isModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
      <div class="relative w-full max-w-md bg-white rounded-xl shadow-2xl p-6">
        <h2 class="text-xl font-bold text-gray-900 mb-6 border-b pb-2">{{ currentAssignment.id ? 'Edit Assignment' :
          'Assign Teacher to Class' }}</h2>
        <form @submit.prevent="saveAssignment" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Teacher</label>
            <select v-model="currentAssignment.teacher_id" required :disabled="!!currentAssignment.id"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm disabled:bg-gray-200">
              <option disabled value="">Select a teacher</option>
              <option v-for="teacher in teacherOptions" :key="teacher.id" :value="teacher.id">{{ teacher.username }} ({{
                teacher.subject_type }})</option>
            </select>
            <p v-if="currentAssignment.id" class="text-xs text-gray-500 mt-1">Teacher cannot be changed during edit.</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Class</label>
            <select v-model="currentAssignment.class_id" required :disabled="!!currentAssignment.id"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm disabled:bg-gray-200">
              <option disabled value="">Select a class</option>
              <option v-for="cls in classOptions" :key="cls.id" :value="cls.id">{{ cls.class_name }}</option>
            </select>
            <p v-if="currentAssignment.id" class="text-xs text-gray-500 mt-1">Class cannot be changed during edit.</p>
          </div>
          <p v-if="error" class="text-red-600 text-sm">Error: {{ error }}</p>
        </form>
        <div class="mt-6 pt-4 border-t flex justify-end space-x-3">
          <button @click="saveAssignment" :disabled="isSaving"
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
        <p class="text-gray-600 mb-6">Are you sure you want to delete this assignment (Teacher: **{{
          assignmentToDelete?.teacher?.user?.username }}**, Class: **{{ assignmentToDelete?.class?.class_name }}**)?</p>
        <div class="flex justify-center space-x-3">
          <button @click="deleteAssignment(assignmentToDelete.id)" :disabled="isDeleting"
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

const teacherClasses = ref([]);
const teachers = ref([]);
const classes = ref([]);
const isLoading = ref(true);
const isSaving = ref(false);
const isDeleting = ref(false);
const error = ref('');
const selectedClassId = ref('');

const isModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const currentAssignment = ref({});
const assignmentToDelete = ref(null);

const getAuthHeaders = () => {
  const token = localStorage.getItem('authToken');
  if (token) {
    return {
      headers: {
        Authorization: `Bearer ${token}`
      }
    };
  }
  return {};
};

const teacherOptions = computed(() => teachers.value.map(t => ({ id: t.id, username: t.username, subject_type: t.subject_type })));
const classOptions = computed(() => classes.value.map(c => ({ id: c.id, class_name: c.class_name })));

const displayedAssignments = computed(() => {
  if (!selectedClassId.value) {
    return teacherClasses.value;
  }
  return teacherClasses.value.filter(a => a.class_id === parseInt(selectedClassId.value));
});

const fetchData = async () => {
  isLoading.value = true;
  error.value = '';
  const authHeaders = getAuthHeaders();

  try {
    const [teacherClassRes, teacherRes, classRes] = await Promise.all([
      axios.get(`${API_URL}/teacher-class`, authHeaders),
      axios.get(`${API_URL}/teacher`, authHeaders),
      axios.get(`${API_URL}/class`, authHeaders)
    ]);

    const rawAssignments = teacherClassRes.data.data;
    const teacherList = teacherRes.data.data;
    const classList = classRes.data.data;

    teacherClasses.value = rawAssignments.map(assign => {
      const teacher = teacherList.find(t => t.id === assign.teacher_id);
      const classData = classList.find(c => c.id === assign.class_id);

      return {
        ...assign,
        teacher: teacher ? { user: { username: teacher.username }, subject_type: teacher.subject_type } : null,
        class: classData ? { class_name: classData.class_name } : null
      };
    });

    teachers.value = teacherList;
    classes.value = classList;

  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to load initial data. Authentication required.';
    console.error(err);
  } finally {
    isLoading.value = false;
  }
};

const handleClassFilter = async () => {
  if (!selectedClassId.value) {
    await fetchData();
    return;
  }

  isLoading.value = true;
  error.value = '';
  const authHeaders = getAuthHeaders();

  try {
    const res = await axios.get(`${API_URL}/teacher-class/class/${selectedClassId.value}`, authHeaders);
    const filteredData = res.data.teachers.map(t => ({
      id: t.teacher_class.id,
      teacher_id: t.teacher_class.teacher_id,
      class_id: t.teacher_class.class_id,
      teacher: { user: { username: t.user.username }, subject_type: t.subject_type },
      class: { class_name: res.data.class }
    }));
    teacherClasses.value = filteredData;
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to filter by class. Authentication required.';
    console.error(err);
  } finally {
    isLoading.value = false;
  }
};

onMounted(fetchData);

const openAddModal = () => {
  currentAssignment.value = { teacher_id: '', class_id: '' };
  error.value = '';
  isModalOpen.value = true;
};

const openEditModal = (assignment) => {
  currentAssignment.value = {
    id: assignment.id,
    teacher_id: assignment.teacher_id,
    class_id: assignment.class_id
  };
  error.value = '';
  isModalOpen.value = true;
};

const closeModal = () => isModalOpen.value = false;

const confirmDelete = (assignment) => {
  assignmentToDelete.value = assignment;
  isDeleteModalOpen.value = true;
};

const closeDeleteModal = () => isDeleteModalOpen.value = false;

const saveAssignment = async () => {
  isSaving.value = true;
  error.value = '';
  const authHeaders = getAuthHeaders();

  try {
    const payload = {
      teacher_id: parseInt(currentAssignment.value.teacher_id),
      class_id: parseInt(currentAssignment.value.class_id)
    };

    if (currentAssignment.value.id) {
      await axios.put(`${API_URL}/teacher-class/${currentAssignment.value.id}`, payload, authHeaders);
    } else {
      await axios.post(`${API_URL}/teacher-class/assign`, payload, authHeaders);
    }
    selectedClassId.value = '';
    await fetchData();
    closeModal();
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to save assignment. Check permissions.';
    console.error(err);
  } finally {
    isSaving.value = false;
  }
};

const deleteAssignment = async (id) => {
  isDeleting.value = true;
  error.value = '';
  const authHeaders = getAuthHeaders();

  try {
    await axios.delete(`${API_URL}/teacher-class/${id}`, authHeaders);
    selectedClassId.value = '';
    await fetchData();
    closeDeleteModal();
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to delete assignment. Check permissions.';
    console.error(err);
  } finally {
    isDeleting.value = false;
  }
};
</script>