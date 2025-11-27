<template>
  <aside class="w-64 h-screen fixed top-0 left-0 z-40 bg-gray-800 dark:bg-gray-800 text-white">
    <div class="p-5 border-b border-gray-700 dark:border-gray-700">
      <router-link to="/" class="text-2xl font-bold">LMS App</router-link>
    </div>
    <nav class="mt-5">
      <ul>
        <li>
          <router-link to="/" class="flex items-center px-5 py-3 hover:bg-gray-700 dark:hover:bg-gray-700">
            <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6">
              </path>
            </svg>
            <span>Dashboard</span>
          </router-link>
        </li>

        <template v-if="isUserAdmin">
          <li>
            <router-link to="/roles" class="flex items-center px-5 py-3 hover:bg-gray-700 dark:hover:bg-gray-700">
              <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-1.026.977-2.19.977-3.434 0-3.517-1.009-6.799-2.753-9.571M12 11c0 3.517-1.009 6.799-2.753 9.571">
                </path>
              </svg>
              <span>Role</span>
            </router-link>
          </li>
          <li>
            <router-link to="/users" class="flex items-center px-5 py-3 hover:bg-gray-700 dark:hover:bg-gray-700">
              <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
              </svg>
              <span>User</span>
            </router-link>
          </li>
          <li>
            <router-link to="/classes" class="flex items-center px-5 py-3 hover:bg-gray-700 dark:hover:bg-gray-700">
              <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z">
                </path>
              </svg>
              <span>Class</span>
            </router-link>
          </li>
          <li>
            <router-link to="/teachers" class="flex items-center px-5 py-3 hover:bg-gray-700 dark:hover:bg-gray-700">
              <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z">
                </path>
              </svg>
              <span>Teacher</span>
            </router-link>
          </li>
          <li>
            <router-link to="/generate-qr" class="flex items-center px-5 py-3 hover:bg-gray-700 dark:hover:bg-gray-700">
              <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M12 4v1m6 11h-1m-1-6a3 3 0 11-6 0 3 3 0 016 0zM4 12H3m18 0h-1m-1-6l.707-.707M5.414 5.414L6.12 6.12m12.728 12.728l-.707-.707M6.12 17.879l-.707.707M12 20v-1">
                </path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
              </svg>
              <span>Generate QR</span>
            </router-link>
          </li>
        </template>
        <li v-if="isUserAdmin">
          <router-link to="/students" class="flex items-center px-5 py-3 hover:bg-gray-700 dark:hover:bg-gray-700">
            <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z">
              </path>
            </svg>
            <span>Student</span>
          </router-link>
        </li>

        <li v-if="isUserAdmin">
          <router-link to="/teacher-classes"
            class="flex items-center px-5 py-3 hover:bg-gray-700 dark:hover:bg-gray-700">
            <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.102 1.101m-4.899.758l-1.101 1.102m1.102-1.102a4 4 0 000 5.656l-4 4a4 4 0 005.656 0l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.102 1.101">
              </path>
            </svg>
            <span>Teacher Class</span>
          </router-link>
        </li>

        <li v-if="isUserAdminOrGuru">
          <router-link to="/learning-materials"
            class="flex items-center px-5 py-3 hover:bg-gray-700 dark:hover:bg-gray-700">
            <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M12 6.253v13m0-13C10.832 5.477 9.206 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.794 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.794 5 16.5 5s3.332.477 4.5 1.253v13C19.832 18.477 18.206 18 16.5 18s-3.332.477-4.5 1.253">
              </path>
            </svg>
            <span>Learning Materials</span>
          </router-link>
        </li>

        <li v-if="isUserStudent">
          <router-link to="/student-materials"
            class="flex items-center px-5 py-3 hover:bg-gray-700 dark:hover:bg-gray-700">
            <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M12 6.253v13m0-13C10.832 5.477 9.206 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.794 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.794 5 16.5 5s3.332.477 4.5 1.253v13C19.832 18.477 18.206 18 16.5 18s-3.332.477-4.5 1.253">
              </path>
            </svg>
            <span>Student Material</span>
          </router-link>
        </li>
        <li v-if="isUserStudent">
          <router-link to="/student-assignment"
            class="flex items-center px-5 py-3 hover:bg-gray-700 dark:hover:bg-gray-700">
            <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M12 6.253v13m0-13C10.832 5.477 9.206 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.794 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.794 5 16.5 5s3.332.477 4.5 1.253v13C19.832 18.477 18.206 18 16.5 18s-3.332.477-4.5 1.253">
              </path>
            </svg>
            <span>Student Assignment</span>
          </router-link>
        </li>
        <li>
          <router-link to="/attendance" class="flex items-center px-5 py-3 hover:bg-gray-700 dark:hover:bg-gray-700">
            <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4">
              </path>
            </svg>
            <span>Attendance</span>
          </router-link>
        </li>
        <li>
          <router-link to="/discussion" class="flex items-center px-5 py-3 hover:bg-gray-700 dark:hover:bg-gray-700">
            <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4">
              </path>
            </svg>
            <span>Discusion</span>
          </router-link>
        </li>
        <li v-if="isUserAdminOrGuru">
          <router-link to="/teacher-discussion"
            class="flex items-center px-5 py-3 hover:bg-gray-700 dark:hover:bg-gray-700">
            <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4">
              </path>
            </svg>
            <span>Teacher Discussion</span>
          </router-link>
        </li>
        <li>
          <router-link to="/profile" class="flex items-center px-5 py-3 hover:bg-gray-700 dark:hover:bg-gray-700">
            <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
            </svg>
            <span>Profile</span>
          </router-link>
        </li>
      </ul>
    </nav>
  </aside>
</template>

<script setup>
import { computed } from 'vue';

const getRoleFromStorage = () => {
  const role = localStorage.getItem('roleName');
  return role ? role : null;
};
const isUserAdmin = computed(() => {
  const role = getRoleFromStorage();
  return role === 'Admin';
});
const isUserAdminOrGuru = computed(() => {
  const role = getRoleFromStorage();
  return role === 'Admin' || role === 'Guru';
});

const isUserStudent = computed(() => {
  const role = getRoleFromStorage();
  return role === 'Siswa';
});
</script>


<style scoped>
.router-link-active {
  background-color: #4a5568;
}
</style>