import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useTemplateStore = defineStore('template', () => {
  const templateID = ref(
    sessionStorage.getItem('templateID') ? sessionStorage.getItem('templateID') : 0,
  );

  return { templateID };
});
