<template>
  <div class="min-h-screen bg-gray-50 shadow-2xl ">
    <div class=" bg-white p-6 rounded-xl shadow-lg border border-gray-200 min-h-[500px]">
      <h1 class="text-2xl font-bold text-gray-800">Manage Role 🏫</h1>
      <p class="mt-2 text-gray-600">Here you can manage student Roles</p>
      <div class="mt-6 flex justify-end mb-4">
        <button @click="openModal()" type="button"
          class="flex items-center gap-2 text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 shadow-md transition-colors duration-150 active:scale-95">
          ➕ Add Role
        </button>
      </div>

      <div class="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
        <div v-if="loading" class="flex flex-col items-center justify-center py-12">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-3"></div>
          <p class="text-gray-500 text-sm">Memuat data peran...</p>
        </div>

        <div v-else-if="roles.length === 0"
          class="flex flex-col items-center justify-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
          <span class="text-4xl mb-3">📦</span>
          <p class="text-gray-600 font-medium">Belum ada data peran yang tersedia</p>
          <p class="text-gray-400 text-sm mt-1">Klik tombol "Tambah Role Baru" untuk memulai</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full min-w-[768px] divide-y divide-gray-200">
            <thead>
              <tr class="bg-gray-50">
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-12">#</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Nama Role
                </th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Clock In
                </th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Clock Out
                </th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Dibuat</th>
                <th class="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider w-32">Aksi
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              <tr v-for="(role, idx) in roles" :key="role.id"
                class="hover:bg-indigo-50/50 transition-colors duration-150">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ idx + 1 }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  <span class="inline-block px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">{{
                    role.role_name }}</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm">
                  <span
                    class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <span>{{ role.clock_in.substring(0, 5) }}</span>
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm">
                  <span
                    class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    <span>{{ role.clock_out.substring(0, 5) }}</span>
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatDate(role.created_at) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                  <div class="flex gap-2 justify-center">
                    <button @click="openModal(role)"
                      class="text-indigo-600 hover:text-indigo-900 px-3 py-1.5 rounded-md hover:bg-indigo-50 transition-colors duration-150 active:scale-95 text-xs font-bold">
                      Ubah
                    </button>
                    <button @click="deleteRole(role.id, role.role_name)"
                      class="text-red-600 hover:text-red-900 px-3 py-1.5 rounded-md hover:bg-red-50 transition-colors duration-150 active:scale-95 text-xs font-bold">
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div v-if="isModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
      <div
        class="relative w-full max-w-md bg-white rounded-xl shadow-2xl border border-gray-200 p-6 transform transition-all duration-300 scale-100">
        <button @click="closeModal()"
          class="absolute top-3 right-3 text-gray-400 hover:text-gray-600 w-8 h-8 rounded-full transition-colors duration-150 flex items-center justify-center">
          <span class="text-xl">×</span>
        </button>

        <h2 class="text-xl font-bold text-gray-900 mb-6 border-b pb-2 flex items-center gap-2">
          <span>{{ editingId ? '✍️' : '➕' }}</span>
          {{ editingId ? 'Ubah Role' : 'Tambah Role Baru' }}
        </h2>

        <form @submit.prevent="submitForm" class="space-y-4">
          <div>
            <label for="role_name" class="block text-xs font-medium text-gray-700 mb-1">Nama Role</label>
            <input id="role_name" v-model="formData.role_name" type="text" placeholder="Contoh: Staff IT, Manager HR"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 text-sm"
              required />
            <p v-if="formError" class="mt-1 text-xs text-red-600">{{ formError }}</p>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label for="clock_in" class="block text-xs font-medium text-gray-700 mb-1">Waktu Clock In</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-lg text-green-600">🕒</span>
                <input id="clock_in" v-model="formData.clock_in" type="time"
                  class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 text-sm"
                  required />
              </div>
            </div>

            <div>
              <label for="clock_out" class="block text-xs font-medium text-gray-700 mb-1">Waktu Clock Out</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-lg text-red-600">🕡</span>
                <input id="clock_out" v-model="formData.clock_out" type="time"
                  class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 text-sm"
                  required />
              </div>
            </div>
          </div>

          <div class="flex gap-3 pt-4">
            <button type="submit" :disabled="isSubmitting"
              class="flex-1 px-4 py-2 rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-sm shadow-md">
              <span v-if="!isSubmitting">{{ editingId ? '💾 Perbarui Role' : '✅ Simpan Role' }}</span>
              <span v-else class="flex items-center justify-center gap-2">
                <svg class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none"
                  viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                  </path>
                </svg>
                Menyimpan...
              </span>
            </button>
            <button type="button" @click="closeModal()"
              class="flex-1 px-4 py-2 rounded-lg font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors duration-200 active:scale-95 text-sm">
              ✕ Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import Swal from 'sweetalert2';

const API_URL = 'http://localhost:3400/api/roles';
const USERS_API = 'http://localhost:3400/api/user';

const roles = ref([]);
const users = ref([]);
const loading = ref(false);
const formError = ref('');
const isModalOpen = ref(false);
const editingId = ref(null);
const isSubmitting = ref(false);
const formData = ref({
  role_name: '',
  clock_in: '08:00',
  clock_out: '17:00',
  head_student: '' // Tambahkan field untuk siswa
});

// Computed untuk mendapatkan list siswa
const studentOptions = computed(() => {
  return users.value.filter(u => u.role_name && u.role_name.toLowerCase() === 'iswa');
});

const getAuthHeaders = () => {
  const token = localStorage.getItem('authToken');
  if (!token) {
    showErrorAlert('Otorisasi: Token tidak ditemukan. Silakan login kembali.');
    return {};
  }
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.addEventListener('mouseenter', Swal.stopTimer);
    toast.addEventListener('mouseleave', Swal.resumeTimer);
  }
});

const showErrorAlert = (message) => {
  Swal.fire({
    icon: 'error',
    title: 'Gagal',
    text: message,
    confirmButtonText: 'Tutup'
  });
};

// Fetch users juga
const fetchUsers = async () => {
  try {
    const response = await fetch(USERS_API, {
      headers: getAuthHeaders()
    });
    const data = await response.json();

    if (response.ok && data.data) {
      users.value = data.data;
      console.log('[DEBUG] Users loaded:', users.value);
    } else {
      console.error('Failed to fetch users:', data);
    }
  } catch (err) {
    console.error('Error fetching users:', err);
  }
};

const fetchRoles = async () => {
  try {
    loading.value = true;

    const response = await fetch(API_URL, {
      headers: getAuthHeaders()
    });
    const data = await response.json();

    if (response.ok && data.success) {
      roles.value = data.data;
    } else if (response.status === 401) {
      showErrorAlert('Sesi berakhir atau tidak valid. Silakan login ulang.');
    } else {
      showErrorAlert(data.message || 'Gagal memuat data peran dari API.');
    }
  } catch (err) {
    showErrorAlert('🌐 Terjadi kesalahan jaringan. Pastikan API berjalan di: ' + API_URL);
  } finally {
    loading.value = false;
  }
};

const openModal = (role = null) => {
  formError.value = '';
  if (role) {
    editingId.value = role.id;
    formData.value = {
      role_name: role.role_name,
      clock_in: role.clock_in.substring(0, 5),
      clock_out: role.clock_out.substring(0, 5),
      head_student: role.head_student || ''
    };
  } else {
    editingId.value = null;
    formData.value = {
      role_name: '',
      clock_in: '08:00',
      clock_out: '17:00',
      head_student: ''
    };
  }
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
  editingId.value = null;
  formData.value = {
    role_name: '',
    clock_in: '08:00',
    clock_out: '17:00',
    head_student: ''
  };
  formError.value = '';
};

const submitForm = async () => {
  if (!formData.value.role_name.trim()) {
    formError.value = '⚠️ Nama role tidak boleh kosong.';
    return;
  }

  isSubmitting.value = true;
  formError.value = '';

  const payload = {
    role_name: formData.value.role_name.trim(),
    clock_in: formData.value.clock_in + ':00',
    clock_out: formData.value.clock_out + ':00',
    head_student: formData.value.head_student ? parseInt(formData.value.head_student) : null
  };

  try {
    const method = editingId.value ? 'PUT' : 'POST';
    const url = editingId.value ? `${API_URL}/${editingId.value}` : API_URL;
    const headers = getAuthHeaders();
    if (!headers['Authorization']) {
      isSubmitting.value = false;
      return;
    }

    const response = await fetch(url, {
      method: method,
      headers: headers,
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      closeModal();
      await fetchRoles();
      const successMsg = editingId.value ? `Role **${payload.role_name}** berhasil diperbarui!` : `Role **${payload.role_name}** berhasil ditambahkan!`;
      Toast.fire({
        icon: 'success',
        title: successMsg
      });
    } else if (response.status === 401) {
      showErrorAlert('Sesi berakhir atau tidak valid. Silakan login ulang.');
    } else {
      const data = await response.json();
      showErrorAlert(data.message || `❌ Gagal ${editingId.value ? 'memperbarui' : 'menyimpan'} role.`);
    }
  } catch (err) {
    showErrorAlert('❌ Terjadi kesalahan saat mengirim data: ' + err.message);
  } finally {
    isSubmitting.value = false;
  }
};

const deleteRole = async (id, roleName) => {
  const result = await Swal.fire({
    title: '🛑 Konfirmasi Hapus',
    text: `Anda yakin ingin menghapus role: ${roleName}? Aksi ini TIDAK DAPAT DIBATALKAN!`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Ya, Hapus!',
    cancelButtonText: 'Batal'
  });

  if (result.isConfirmed) {
    try {
      const headers = getAuthHeaders();
      if (!headers['Authorization']) { return; }

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: headers
      });

      if (response.ok) {
        await fetchRoles();
        Toast.fire({
          icon: 'success',
          title: `Role **${roleName}** berhasil dihapus!`
        });
      } else if (response.status === 401) {
        showErrorAlert('Sesi berakhir atau tidak valid. Silakan login ulang.');
      } else {
        const data = await response.json();
        showErrorAlert(data.message || '❌ Gagal menghapus role.');
      }
    } catch (err) {
      showErrorAlert('❌ Terjadi kesalahan saat menghapus: ' + err.message);
    }
  }
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('id-ID', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

onMounted(() => {
  fetchUsers();
  fetchRoles();
});
</script>

<style scoped>
input[type="time"]::-webkit-calendar-picker-indicator {
  filter: invert(40%) sepia(20%) saturate(600%) hue-rotate(200deg) brightness(90%);
  cursor: pointer;
}
</style>