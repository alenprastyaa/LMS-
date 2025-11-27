<template>
  <div class="bg-white p-6 rounded-xl shadow-lg border border-gray-200 min-h-screen">
    <h1 class="text-2xl font-bold text-gray-800 mb-6">My Discussion Topics 🧑‍🏫💬</h1>
    <p class="text-gray-600 mb-6">List of discussion topics you have created.</p>

    <div v-if="isLoading" class="text-center p-12 text-gray-500">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
      Loading your discussion topics...
    </div>

    <div v-else-if="error" class="p-4 text-sm text-red-700 bg-red-100 rounded-lg mb-6">
      <p class="font-bold">Error:</p>
      <p>{{ error }}</p>
    </div>

    <div v-else-if="!selectedDiscussion">
      <div class="mt-6 overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Title</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Description</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Class</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Created At</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Action</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-100">
            <tr v-for="discussion in discussions" :key="discussion.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ discussion.title }}</td>
              <td class="px-6 py-4 text-sm text-gray-700 max-w-xs truncate">{{ discussion.description }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{{ discussion.class.class_name }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{{ formatDate(discussion.created_at) }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm">
                <button @click="viewDiscussion(discussion)"
                  class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-xs font-medium">
                  View Details
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-else>
      <button @click="selectedDiscussion = null"
        class="mb-6 px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition text-sm font-medium">
        ← Back to List
      </button>

      <div class="mb-8 pb-6 border-b border-gray-200">
        <div class="flex items-center justify-between mb-4">
          <h1 class="text-3xl font-bold text-gray-800">{{ selectedDiscussion.title }}</h1>
          <span class="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            {{ selectedDiscussion.discussion_posts?.length || 0 }} posts
          </span>
        </div>

        <p class="text-gray-600 text-lg mb-6">{{ selectedDiscussion.description }}</p>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p class="text-gray-500 font-semibold uppercase text-xs">Class</p>
            <p class="text-gray-800 font-medium">{{ selectedDiscussion.class?.class_name || 'N/A' }}</p>
          </div>
          <div>
            <p class="text-gray-500 font-semibold uppercase text-xs">Teacher</p>
            <p class="text-gray-800 font-medium">{{ selectedDiscussion.teacher?.user?.full_name ||
              selectedDiscussion.teacher?.user?.username || 'N/A' }}</p>
          </div>
          <div>
            <p class="text-gray-500 font-semibold uppercase text-xs">Subject</p>
            <p class="text-gray-800 font-medium">{{ selectedDiscussion.teacher?.subject_type || 'N/A' }}</p>
          </div>
          <div>
            <p class="text-gray-500 font-semibold uppercase text-xs">Created</p>
            <p class="text-gray-800 font-medium">{{ formatDate(selectedDiscussion.created_at) }}</p>
          </div>
        </div>
      </div>

      <div>
        <h2 class="text-2xl font-bold text-gray-800 mb-6">Discussion Posts 💬</h2>

        <div v-if="!selectedDiscussion.discussion_posts || selectedDiscussion.discussion_posts.length === 0"
          class="p-8 text-center text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
          <p class="text-lg">No posts yet. Be the first to join the discussion!</p>
        </div>

        <div v-else class="space-y-4">
          <div v-for="(post, index) in selectedDiscussion.discussion_posts" :key="post.id"
            class="bg-gray-50 p-5 rounded-lg border border-gray-200 hover:shadow-md transition">

            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-3">
                <div
                  class="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                  {{ (post.user?.full_name || post.user?.username || 'U').charAt(0).toUpperCase() }}
                </div>

                <div>
                  <p class="font-semibold text-gray-800">{{ post.user?.full_name || post.user?.username || 'Anonymous'
                    }}</p>
                  <p class="text-xs text-gray-500">@{{ post.user?.username || 'unknown' }}</p>
                </div>
              </div>

              <span class="text-xs text-gray-500 whitespace-nowrap ml-4">{{ formatDate(post.created_at) }}</span>
            </div>

            <div class="ml-13 text-gray-700 leading-relaxed bg-white p-4 rounded border border-gray-100">
              {{ post.content }}
            </div>

            <div class="mt-2 text-xs text-gray-400">
              Post #{{ index + 1 }}
            </div>
          </div>
        </div>
      </div>

      <div class="mt-8 pt-6 border-t border-gray-200">
        <h2 class="text-2xl font-bold text-gray-800 mb-4">Add a New Post</h2>

        <form @submit.prevent="submitPost">
          <div class="mb-4">
            <label for="newPostContent" class="block text-sm font-medium text-gray-700 sr-only">Your Post</label>
            <textarea id="newPostContent" v-model="newPostContent" rows="4"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition shadow-sm"
              placeholder="Type your discussion post here..." required :disabled="isPosting"></textarea>
          </div>

          <div v-if="postError" class="p-4 text-sm text-red-700 bg-red-100 rounded-lg mb-4">
            <p class="font-bold">Posting Error:</p>
            <p>{{ postError }}</p>
          </div>

          <button type="submit" :disabled="isPosting || !newPostContent.trim()"
            class="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium disabled:bg-gray-400 disabled:cursor-not-allowed">
            <span v-if="isPosting">Submitting Post...</span>
            <span v-else>Submit Post</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

const API_URL = 'http://localhost:3400/api';

const discussions = ref([]);
const selectedDiscussion = ref(null);
const isLoading = ref(true);
const error = ref('');

// ➡️ TAMBAHAN STATE UNTUK POSTING
const newPostContent = ref('');
const isPosting = ref(false);
const postError = ref('');

// ➡️ State untuk menyimpan daftar kelas dan status loading-nya
const classes = ref([]);
const isLoadingClasses = ref(false);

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

const viewDiscussion = async (discussion) => {
  const token = localStorage.getItem('authToken');
  if (!token) {
    error.value = 'Authentication token not found. Please log in again.';
    return;
  }

  try {
    // Hanya set loading jika belum loading dari proses posting
    if (!isPosting.value) {
      isLoading.value = true;
    }

    const discussionId = discussion.id || discussion.discussion_id; // Mengambil ID dari objek lengkap atau dari objek ringkasan

    const response = await axios.get(`${API_URL}/discussions/${discussionId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data.success) {
      selectedDiscussion.value = response.data.data;
    } else {
      throw new Error(response.data.message || 'Failed to fetch discussion details.');
    }
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'An unexpected error occurred.';
    console.error('Failed to fetch discussion details:', err);
  } finally {
    // Hanya set loading=false jika tidak sedang dalam proses posting
    if (!isPosting.value) {
      isLoading.value = false;
    }
  }
};

// ➡️ FUNGSI BARU: Untuk mengirim postingan baru
const postToDiscussion = async (discussionId, content) => {
  const token = localStorage.getItem('authToken');
  if (!token) {
    postError.value = 'Authentication token not found. Please log in again.';
    return;
  }

  if (!content.trim()) {
    postError.value = 'Post content cannot be empty.';
    return;
  }

  isPosting.value = true;
  postError.value = ''; // Reset error sebelum mencoba posting

  try {
    const response = await axios.post(
      `${API_URL}/discussions/${discussionId}/posts`,
      { content: content },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (response.data.success) {
      // 1. Reset input form
      newPostContent.value = '';

      // 2. Refresh data diskusi untuk menampilkan post baru
      await viewDiscussion(selectedDiscussion.value);

      // 3. Tambahkan notifikasi sukses (opsional)
      // alert('Postingan berhasil ditambahkan!');

    } else {
      throw new Error(response.data.message || 'Failed to create post.');
    }
  } catch (err) {
    postError.value = err.response?.data?.message || err.message || 'An unexpected error occurred during posting.';
    console.error('Failed to post to discussion:', err);
  } finally {
    isPosting.value = false;
  }
};

// ➡️ FUNGSI BARU: Untuk menangani submit dari form
const submitPost = () => {
  if (selectedDiscussion.value && newPostContent.value) {
    postToDiscussion(selectedDiscussion.value.id, newPostContent.value);
  }
};

// ➡️ FUNGSI BARU: Untuk mengambil data kelas
const fetchClasses = async (token) => {
  if (!token) {
    return;
  }

  isLoadingClasses.value = true;
  try {
    // Panggil API /class
    const response = await axios.get(`${API_URL}/class`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data.success) {
      // Simpan hanya ID dan Nama Kelas
      classes.value = response.data.data.map(cls => ({
        id: cls.id, // Ini adalah class_id yang dicari
        class_name: cls.class_name
      }));
    } else {
      throw new Error(response.data.message || 'Failed to fetch classes.');
    }
  } catch (err) {
    console.error('Failed to fetch classes:', err);
  } finally {
    isLoadingClasses.value = false;
  }
}


onMounted(async () => {
  const token = localStorage.getItem('authToken');
  if (!token) {
    error.value = 'Authentication token not found. Please log in again.';
    isLoading.value = false;
    return;
  }

  // ➡️ PANGGIL FUNGSI BARU: Ambil data kelas sebelum mengambil diskusi
  await fetchClasses(token);

  try {
    const discussionsRes = await axios.get(`${API_URL}/discusion/my/disc`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (discussionsRes.data.success) {
      discussions.value = discussionsRes.data.data;
    } else {
      throw new Error(discussionsRes.data.message || 'Failed to fetch discussions.');
    }

  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'An unexpected error occurred.';
    console.error('Failed to fetch discussions:', err);
  } finally {
    isLoading.value = false;
  }
});

</script>