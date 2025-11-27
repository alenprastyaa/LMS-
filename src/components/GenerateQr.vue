<template>
  <div class="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
    <h1 class="text-2xl font-bold text-gray-800 mb-2">Generate Attendance QR Code</h1>
    <p class="text-gray-600 mb-6">Generate a new QR code for today's attendance. If a QR code for today already exists,
      it will be displayed instead.</p>

    <div class="flex justify-center">
      <button @click="generateQrCode" :disabled="isLoading"
        class="flex items-center gap-2 text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-lg px-8 py-4 shadow-md transition-transform duration-150 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed">
        <span v-if="!isLoading">⚡️ Generate QR Code</span>
        <span v-else class="flex items-center gap-2">
          <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none"
            viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
            </path>
          </svg>
          Generating...
        </span>
      </button>
    </div>

    <div v-if="error" class="mt-6 p-4 text-sm text-red-700 bg-red-100 rounded-lg border border-red-300">
      <p class="font-bold">An error occurred:</p>
      <p>{{ error }}</p>
    </div>

    <div v-if="qrData" class="mt-8 p-6 border-t border-gray-200 text-center">
      <div class="bg-green-100 text-green-800 text-sm font-medium p-3 rounded-lg mb-6 border border-green-300">
        {{ message }}
      </div>

      <h2 class="text-lg font-semibold text-gray-700">QR Code for: {{ new
        Date(qrData.tanggal).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) }}</h2>

      <div class="my-4 flex justify-center">
        <img :src="qrData.qr_url" alt="Generated QR Code"
          class="border-4 border-gray-300 p-2 rounded-lg bg-white shadow-md max-w-xs">
      </div>

      <button @click="downloadQrCode" :disabled="isDownloading"
        class="flex items-center justify-center gap-2 mx-auto text-white bg-gray-800 hover:bg-gray-900 focus:ring-4 focus:ring-gray-300 font-medium rounded-lg text-sm px-6 py-3 shadow-md disabled:opacity-60">
        <span v-if="!isDownloading">⬇️ Download QR Code</span>
        <span v-else>Downloading...</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';

const API_URL = 'http://localhost:3400/api';

const qrData = ref(null);
const message = ref('');
const isLoading = ref(false);
const isDownloading = ref(false);
const error = ref('');

const generateQrCode = async () => {
  isLoading.value = true;
  error.value = '';
  qrData.value = null;

  const token = localStorage.getItem('authToken');
  if (!token) {
    error.value = 'Authentication token not found. Please log in again.';
    isLoading.value = false;
    return;
  }

  try {
    const response = await axios.get(`${API_URL}/qr/admin/generate-qr`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data.success) {
      qrData.value = response.data.data;
      message.value = response.data.message;
    } else {
      throw new Error(response.data.message || 'Failed to generate QR code.');
    }
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'An unexpected error occurred.';
    console.error('Failed to generate QR code:', err);
  } finally {
    isLoading.value = false;
  }
};

const downloadQrCode = async () => {
  if (!qrData.value?.qr_url) return;

  isDownloading.value = true;
  try {
    // Fetch the image as a blob
    const response = await fetch(qrData.value.qr_url);
    const blob = await response.blob();

    // Create a temporary URL for the blob
    const url = window.URL.createObjectURL(blob);

    // Create a temporary link element and trigger the download
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `qr-code-${qrData.value.tanggal}.png`);
    document.body.appendChild(link);
    link.click();

    // Clean up by removing the link and revoking the URL
    link.parentNode.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (err) {
    error.value = 'Failed to download the QR code image.';
    console.error('Download error:', err);
  } finally {
    isDownloading.value = false;
  }
};
</script>
