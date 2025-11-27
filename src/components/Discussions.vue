<template>
  <div class="bg-white p-6 rounded-xl shadow-lg border border-gray-200 min-h-[500px]">
    <h1 class="text-2xl font-bold text-gray-800 mb-2">Class Discussions 💬</h1>
    <p class="mt-2 text-gray-600 mb-6">Engage in discussions about learning materials and topics.</p>

    <div v-if="isLoading" class="text-center p-12 text-gray-500">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
      Loading discussions...
    </div>

    <div v-else-if="error" class="p-4 text-sm text-red-700 bg-red-100 rounded-lg border border-red-300">
      <p class="font-bold">Error:</p>
      <p>{{ error }}</p>
    </div>

    <div v-else>
      <!-- Tampilkan Select Kelas hanya jika User adalah Guru -->
      <div v-if="isUserGuru" class="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div class="w-full md:w-1/2">
          <label for="class-select" class="block text-sm font-medium text-gray-700 mb-1">Select Class:</label>
          <select id="class-select" v-model.number="selectedClassId" @change="fetchDiscussionsForSelectedClass"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500">
            <option disabled :value="null">Please select one</option>
            <option v-for="cls in classes" :key="cls.id" :value="cls.id">{{ cls.class_name }}</option>
          </select>
        </div>
        <div class="w-full md:w-auto">
          <button @click="openDiscussionModal" :disabled="!selectedClassId"
            class="w-full md:w-auto flex items-center gap-2 text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-400 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 shadow-md">
            ➕ Create New Discussion Topic
          </button>
        </div>
      </div>

      <!-- Student View -->
      <div v-if="isUserStudent && selectedClassId" class="mb-6">
        <h2 class="text-lg font-semibold text-gray-700 mb-2">{{ getClassName(selectedClassId) }}</h2>
      </div>

      <div v-if="selectedClassId">
        <h2 v-if="!isUserStudent" class="text-xl font-bold text-gray-800 mb-4">Discussions in {{
          getClassName(selectedClassId) }}</h2>
        <div v-if="discussions.length === 0" class="p-8 text-center text-gray-500 bg-gray-50 rounded-lg">
          No discussion topics found for this class.
        </div>
        <div v-else class="space-y-4">
          <div v-for="discussion in discussions" :key="discussion.id"
            class="bg-gray-50 p-4 rounded-lg shadow-sm border border-gray-200">
            <h3 class="text-lg font-semibold text-gray-800">{{ discussion.title }}</h3>
            <p class="text-gray-600 text-sm mt-1">{{ discussion.description }}</p>
            <p class="text-gray-500 text-xs mt-2">
              Started by {{ discussion.teacher.user.username }} on {{ formatDate(discussion.created_at) }}
            </p>
            <div class="mt-4 border-t pt-4">
              <h4 class="font-medium text-gray-700 mb-2">Posts:</h4>
              <div v-if="discussion.discussion_posts.length === 0" class="text-gray-500 text-sm italic">
                No posts yet.
              </div>
              <div v-else class="space-y-3 max-h-48 overflow-y-auto">
                <div v-for="post in discussion.discussion_posts" :key="post.id"
                  class="bg-white p-3 rounded-lg shadow-xs border border-gray-100">
                  <p class="text-gray-800 text-sm">{{ post.content }}</p>
                  <p class="text-gray-500 text-xs mt-1">
                    — {{ post.user.full_name || post.user.username }} on {{ formatDate(post.created_at) }}
                  </p>
                </div>
              </div>
              <div class="mt-4">
                <textarea v-model="newPostContent[discussion.id]" placeholder="Add a new post..." rows="2"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"></textarea>
                <button @click="addPost(discussion.id)" :disabled="!newPostContent[discussion.id]?.trim()"
                  class="mt-2 text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-xs px-4 py-2">
                  Post Comment
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="p-8 text-center text-gray-500 bg-gray-50 rounded-lg">
        Please select a class to view discussions.
      </div>
    </div>

    <div v-if="isDiscussionModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
      <div class="relative w-full max-w-md bg-white rounded-xl shadow-2xl p-6">
        <button @click="closeDiscussionModal" class="absolute top-3 right-3 text-gray-400 hover:text-gray-600">
          ✕
        </button>
        <h2 class="text-xl font-bold text-gray-900 mb-6 border-b pb-2">Create New Discussion Topic</h2>
        <form @submit.prevent="createDiscussion" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input type="text" v-model="newDiscussion.title" placeholder="Discussion Title" required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea v-model="newDiscussion.description" placeholder="Discussion Description" rows="3" required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"></textarea>
          </div>
          <p v-if="modalError" class="text-red-600 text-sm">Error: {{ modalError }}</p>
        </form>
        <div class="mt-6 pt-4 border-t flex justify-end space-x-3">
          <button @click="createDiscussion" :disabled="isSaving"
            class="text-white bg-blue-700 hover:bg-blue-800 font-medium rounded-lg text-sm px-5 py-2.5 disabled:opacity-50">
            {{ isSaving ? 'Creating...' : 'Create Topic' }}
          </button>
          <button @click="closeDiscussionModal"
            class="text-gray-700 bg-gray-200 hover:bg-gray-300 font-medium rounded-lg text-sm px-5 py-2.5">Cancel</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import axios from 'axios';
import { useRoute } from 'vue-router';

const API_URL = 'http://localhost:3400/api';
const route = useRoute();

const getAuthHeaders = () => {
  try {
    const token = localStorage.getItem('authToken');
    if (token) {
      return { Authorization: `Bearer ${token}` };
    }
    return {};
  } catch (err) {
    console.error('Error reading authToken from localStorage:', err);
    return {};
  }
};

const getStudentClassId = () => {
  try {
    const studentClassId = localStorage.getItem('studentClassId');
    if (studentClassId) {
      return parseInt(studentClassId);
    }
    return null;
  } catch (err) {
    console.error('Error reading studentClassId from localStorage:', err);
    return null;
  }
};

const classes = ref([]);
const selectedClassId = ref(null);
const discussions = ref([]);
const newPostContent = ref({});
const newDiscussion = ref({ title: '', description: '' });

const isLoading = ref(true);
const isSaving = ref(false);
const error = ref('');
const modalError = ref('');
const isDiscussionModalOpen = ref(false);
const userRole = ref(null);

const getRoleFromLocalStorage = () => {
  try {
    const roleName = localStorage.getItem('roleName');
    if (roleName) {
      console.log('Role dari localStorage:', roleName);
      return roleName;
    }

    const userData = localStorage.getItem('userData');
    if (userData) {
      const user = JSON.parse(userData);
      return user.role?.role_name || null;
    }
    return null;
  } catch (err) {
    console.error('Error reading role from localStorage:', err);
    return null;
  }
};

const isUserGuru = computed(() => userRole.value?.toLowerCase() === 'guru');
const isUserStudent = computed(() => userRole.value?.toLowerCase() === 'siswa');

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getClassName = (classId) => {
  const cls = classes.value.find(c => c.id === classId);
  return cls ? cls.class_name : 'Unknown Class';
};

const fetchClassesForStudent = async () => {
  try {
    isLoading.value = true;
    error.value = '';
    const response = await axios.get(`${API_URL}/class`, { headers: getAuthHeaders() });

    if (response.data.success) {
      classes.value = response.data.data || [];

      const routeClassId = parseInt(route.params.classId);
      const storageClassId = getStudentClassId();

      if (routeClassId && classes.value.some(c => c.id === routeClassId)) {
        selectedClassId.value = routeClassId;
      } else if (storageClassId && classes.value.some(c => c.id === storageClassId)) {
        selectedClassId.value = storageClassId;
      } else if (classes.value.length > 0) {
        selectedClassId.value = classes.value[0].id;
      }

      if (selectedClassId.value) {
        await fetchDiscussions(selectedClassId.value);
      } else {
        isLoading.value = false;
      }
    } else {
      throw new Error('Failed to fetch classes');
    }
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'Failed to fetch classes.';
    console.error('Failed to fetch classes:', err);
    isLoading.value = false;
  }
};

const fetchClassesForGuru = async () => {
  try {
    isLoading.value = true;
    error.value = '';
    console.log('Fetching guru classes from:', `${API_URL}/teacher/class/me`);

    const response = await axios.get(`${API_URL}/teacher/class/me`, { headers: getAuthHeaders() });
    console.log('Guru classes response:', response.data);

    if (response.data.success) {
      // Extract classes dari response
      const guruClasses = response.data.data.classes || [];
      classes.value = guruClasses;
      console.log('Extracted classes:', guruClasses);

      if (guruClasses.length > 0) {
        selectedClassId.value = guruClasses[0].id;
        console.log('Selected first class ID:', selectedClassId.value);
        await fetchDiscussions(guruClasses[0].id);
      } else {
        error.value = 'No classes found for this teacher.';
        isLoading.value = false;
      }
    } else {
      throw new Error(response.data.message || 'Failed to fetch guru classes');
    }
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'Failed to fetch guru classes.';
    console.error('Failed to fetch guru classes:', err);
    isLoading.value = false;
  }
};

const initializeComponent = () => {
  try {
    userRole.value = getRoleFromLocalStorage();
    console.log('User role:', userRole.value);

    if (isUserGuru.value) {
      console.log('Initializing as Guru');
      fetchClassesForGuru();
    } else if (isUserStudent.value) {
      console.log('Initializing as Siswa');
      fetchClassesForStudent();
    } else {
      console.log('Unknown role, defaulting to student behavior');
      fetchClassesForStudent();
    }
  } catch (err) {
    error.value = 'Failed to initialize component.';
    console.error('Failed to initialize component:', err);
    isLoading.value = false;
  }
};

const fetchDiscussions = async (classId) => {
  if (!classId) {
    discussions.value = [];
    return;
  }

  try {
    isLoading.value = true;
    error.value = '';
    console.log('Fetching discussions for class:', classId);

    const response = await axios.get(`${API_URL}/classes/${classId}/discussions`, { headers: getAuthHeaders() });

    if (response.data.success) {
      discussions.value = response.data.data || [];
      discussions.value.forEach(d => {
        newPostContent.value[d.id] = '';
      });
      console.log('Discussions fetched:', discussions.value);
    } else {
      throw new Error(response.data.message || 'Failed to fetch discussions.');
    }
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'An unexpected error occurred.';
    console.error('Failed to fetch discussions:', err);
  } finally {
    isLoading.value = false;
  }
};

const fetchDiscussionsForSelectedClass = () => {
  if (selectedClassId.value) {
    fetchDiscussions(selectedClassId.value);
  }
};

onMounted(() => {
  console.log('Component mounted');
  initializeComponent();
});

const openDiscussionModal = () => {
  newDiscussion.value = { title: '', description: '' };
  modalError.value = '';
  isDiscussionModalOpen.value = true;
};

const closeDiscussionModal = () => {
  isDiscussionModalOpen.value = false;
  newDiscussion.value = { title: '', description: '' };
  modalError.value = '';
};

const createDiscussion = async () => {
  modalError.value = '';

  if (!newDiscussion.value.title.trim()) {
    modalError.value = 'Title is required';
    return;
  }

  if (!newDiscussion.value.description.trim()) {
    modalError.value = 'Description is required';
    return;
  }

  isSaving.value = true;
  try {
    const payload = {
      class_id: selectedClassId.value,
      title: newDiscussion.value.title.trim(),
      description: newDiscussion.value.description.trim(),
    };

    console.log('Creating discussion with payload:', payload);
    const response = await axios.post(`${API_URL}/classes/discussions`, payload, { headers: getAuthHeaders() });

    if (response.data.success) {
      await fetchDiscussions(selectedClassId.value);
      closeDiscussionModal();
    } else {
      throw new Error(response.data.message || 'Failed to create discussion');
    }
  } catch (err) {
    modalError.value = err.response?.data?.message || err.message || 'Failed to create discussion topic.';
    console.error('Failed to create discussion:', err);
  } finally {
    isSaving.value = false;
  }
};

const addPost = async (discussionId) => {
  const content = newPostContent.value[discussionId];
  if (!content || !content.trim()) {
    error.value = 'Post content cannot be empty.';
    return;
  }
  try {
    const postPayload = { content: content.trim() };
    console.log('Adding post to discussion:', discussionId, postPayload);

    await axios.post(`${API_URL}/discussions/${discussionId}/posts`, postPayload, { headers: getAuthHeaders() });
    newPostContent.value[discussionId] = '';
    error.value = '';
    await fetchDiscussions(selectedClassId.value);
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'Failed to add post.';
    console.error('Failed to add post:', err);
  }
};
</script>