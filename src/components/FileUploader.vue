<template>
  <div class="uploader-container">
    <div class="upload-area" @click="triggerUpload">
      <div class="icon-circle">
        <Upload :size="32" />
      </div>
      <h3>上传教材内容</h3>
      <p class="sub-text">点击上传教材图片、PDF (建议上传目录及正文)</p>
      <input type="file" ref="fileInput" class="hidden" accept=".pdf" @change="handleFile" />
    </div>
    
    <div v-if="fileName" class="file-preview">
      <FileText class="text-indigo-500" />
      <span>{{ fileName }}</span>
      <button class="remove-btn" @click.stop="clearFile"><X :size="14"/></button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Upload, FileText, X } from 'lucide-vue-next'

const emit = defineEmits(['file-selected'])
const fileInput = ref(null)
const fileName = ref('')

const triggerUpload = () => fileInput.value.click()

const handleFile = (e) => {
  const file = e.target.files[0]
  if (file) {
    fileName.value = file.name
    emit('file-selected', file)
  }
}

const clearFile = () => {
  fileName.value = ''
  fileInput.value.value = ''
  emit('file-selected', null)
}
</script>

<style scoped>
.uploader-container { width: 100%; }
.upload-area {
  border: 2px dashed #c7d2fe; border-radius: 16px; padding: 32px;
  text-align: center; cursor: pointer; transition: all 0.3s;
  background: #fdfeff;
}
.upload-area:hover { border-color: #6366f1; background: #eef2ff; }
.icon-circle {
  width: 64px; height: 64px; background: #e0e7ff; color: #4f46e5;
  border-radius: 50%; display: flex; align-items: center; justify-content: center;
  margin: 0 auto 16px;
}
h3 { font-size: 18px; font-weight: 600; color: #1f2937; margin: 0; }
.sub-text { color: #6b7280; font-size: 14px; margin-top: 8px; }
.hidden { display: none; }
.file-preview {
  margin-top: 16px; background: white; border: 1px solid #e5e7eb;
  padding: 12px; border-radius: 12px; display: flex; align-items: center; gap: 10px;
  position: relative; box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}
.remove-btn {
  margin-left: auto; background: #ef4444; color: white; border: none;
  border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; cursor: pointer;
}
</style>