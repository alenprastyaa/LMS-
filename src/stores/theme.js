import { ref, onMounted, watch } from 'vue';

const isDark = ref(false);

export const useTheme = () => {
  const toggleTheme = () => {
    isDark.value = !isDark.value;
  };

  onMounted(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      isDark.value = savedTheme === 'dark';
    } else {
      isDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
  });

  watch(isDark, (newVal) => {
    if (newVal) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, { immediate: true }); // Use immediate to run the watcher on component mount

  return {
    isDark,
    toggleTheme,
  };
};
