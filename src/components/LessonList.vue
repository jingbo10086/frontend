<template>
  <div class="list-container">
    <div class="list-header">
      <div class="header-icon"><BookOpen :size="18" /></div>
      <div>
        <h3>课程大纲</h3>
        <p>已生成 {{ lessons.length }} 课时计划</p>
      </div>
    </div>
    
    <div class="list-scroll">
      <div 
        v-for="lesson in lessons" 
        :key="lesson.id"
        class="lesson-item"
        :class="{ active: activeId === lesson.id }"
        @click="$emit('select', lesson.id)"
      >
        <div class="lesson-num">{{ lesson.id }}</div>
        <div class="lesson-info">
          <div class="title">{{ lesson.title }}</div>
          <div class="desc">{{ lesson.topic || '点击加载详情...' }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { BookOpen } from 'lucide-vue-next'

// 删除了 courseType 参数，因为它只用于之前的标签筛选
defineProps({ 
  lessons: Array, 
  activeId: Number
})
defineEmits(['select'])

// 删除了 filterTags、activeTag 以及相关的 watch 逻辑
</script>

<style scoped>
.list-container {
  background: white; 
  width: 300px; 
  height: 100%; 
  border-radius: 24px;
  border: 1px solid #e2e8f0; 
  display: flex; 
  flex-direction: column; 
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
}

/* 删除了 .filter-tags 和 .tag-btn 相关的样式 */

.list-header {
  padding: 16px 20px; 
  background: #f8fafc; 
  border-bottom: 1px solid #f1f5f9;
  display: flex; 
  gap: 12px; 
  align-items: center;
}

.header-icon { color: #4f46e5; }
.list-header h3 { margin: 0; font-size: 16px; font-weight: 700; color: #1e293b; }
.list-header p { margin: 0; font-size: 12px; color: #64748b; margin-top: 2px; }

.list-scroll { 
  flex: 1; 
  overflow-y: auto; 
  padding: 12px; 
  display: flex; 
  flex-direction: column; 
  gap: 4px; 
}

.lesson-item {
  display: flex; 
  gap: 12px; 
  padding: 12px; 
  border-radius: 16px;
  cursor: pointer; 
  transition: all 0.2s; 
  align-items: center;
}

.lesson-item:hover { background: #f1f5f9; }
.lesson-item.active { background: #4f46e5; color: white; box-shadow: 0 8px 16px -4px rgba(79, 70, 229, 0.4); }
.lesson-num { width: 32px; height: 32px; background: #e2e8f0; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 13px; color: #475569; }
.active .lesson-num { background: #6366f1; color: white; }
.lesson-info { min-width: 0; }
.title { font-weight: 600; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.desc { font-size: 11px; color: #94a3b8; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.active .desc { color: #c7d2fe; }
</style>