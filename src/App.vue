<template>
  <div class="app-root">
    <header class="navbar">
      <div class="brand">
        <div class="logo">EduGenius AI</div>
        <div class="version">智能课程架构师 V1.0</div>
      </div>
      <button class="settings-btn"><Settings :size="20" /></button>
    </header>

    <main class="main-stage">
      
      <transition name="fade" mode="out-in">
        <div v-if="!hasGenerated" class="landing-view">
          <div class="hero-text animate-fade-up">
            <h1>让教材秒变 <span class="text-gradient">全能课件包</span></h1>
            <p>上传教材或课件，AI 为您生成包含大纲、讲义、幻灯片及<strong>智能卡通引导角色</strong>的完整教学计划。</p>
          </div>

          <div class="upload-card animate-fade-up" style="animation-delay: 0.1s;">
            <div class="upload-zone" @click="$refs.fileInput.click()">
              <div class="upload-icon-circle">
                <Upload :size="32" />
              </div>
              <h3>上传教材内容</h3>
              <p>点击或拖拽上传教材图片、课件或 PDF 页面</p>
              <span class="hint">(建议：上传目录页、章节开头和练习题页面)</span>
              <input type="file" ref="fileInput" class="hidden" @change="handleFile" accept=".pdf" />
              <div v-if="selectedFile" class="file-tag">
                <FileText :size="14"/> {{ selectedFile.name }}
              </div>
            </div>

            <div class="controls-panel">
              <div class="control-row border-line">
                <div class="label">课程类型：</div>
                <div class="pills-wrapper">
                  <button 
                    v-for="mode in courseModes" 
                    :key="mode" 
                    class="pill-btn"
                    :class="{ active: selectedMode === mode }"
                    @click="selectedMode = mode"
                  >
                    {{ mode }}
                  </button>
                </div>
              </div>

              <div class="control-row">
                <div class="label">计划课时：</div>
                <div class="row-right">
                  <div class="pills-wrapper">
                    <button v-for="n in [10, 12, 15, 20]" :key="n" 
                            class="pill-btn"
                            :class="{active: lessonCount === n}" 
                            @click="lessonCount = n">
                      {{ n }} 课时
                    </button>
                  </div>
                  
                  <button class="generate-btn" :disabled="!selectedFile || loading.plan" @click="handlePlan">
                    <Sparkles :size="18" /> {{ loading.plan ? '正在分析...' : '立即生成' }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="workspace-view">
          <LessonList 
            :lessons="syllabus" 
            :active-id="activeLesson?.id" 
            :course-type="selectedMode"
            @select="handleSelectLesson" 
            class="sidebar-list"
          />
          <div class="content-stage">
            <LessonDetail 
              v-if="activeLesson"
              :lesson="activeLesson"
              :loading="activeLesson.loading"
              :config="charConfig"
              :video-url="activeLesson.videoUrl"
              :video-loading="activeLesson.videoLoading"
              @update-config="(cfg) => charConfig = cfg"
              @gen-video="handleVideo"
            />
          </div>
        </div>
      </transition>

    </main>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { Upload, Settings, Sparkles, FileText } from 'lucide-vue-next'
import { ElMessage } from 'element-plus'
import { planSyllabus, generateContent, generateVideo } from './api/course'
import LessonList from './components/LessonList.vue'
import LessonDetail from './components/LessonDetail.vue'

const hasGenerated = ref(false)
const selectedFile = ref(null)
const fileId = ref('')
const syllabus = ref([])
const activeLesson = ref(null)
const loading = reactive({ plan: false })
const charConfig = ref({ name: '小小杜', primaryColor: '#818cf8' })
const fileInput = ref(null)

const lessonCount = ref(12)
const selectedMode = ref('中考冲刺')
const courseModes = ['教学备课','中考冲刺', '期末冲刺', '中考总复习', '高考总复习', '体验课']

const handleFile = (e) => { selectedFile.value = e.target.files[0] }

const handlePlan = async () => {
  if (!selectedFile.value) return ElMessage.warning('请先上传文件')
  loading.plan = true
  try {
    const res = await planSyllabus(selectedFile.value, lessonCount.value)
    fileId.value = res.data.fileId
    syllabus.value = JSON.parse(res.data.plan).map(item => ({
      ...item, content: null, exercise: null, videoUrl: null, loading: false, videoLoading: false
    }))
    hasGenerated.value = true
    handleSelectLesson(syllabus.value[0].id)
  } catch (err) {
    ElMessage.error('生成失败')
  } finally {
    loading.plan = false
  }
}

const handleSelectLesson = async (id) => {
  const lesson = syllabus.value.find(l => l.id === id)
  activeLesson.value = lesson
  if (!lesson.content && !lesson.loading) {
    lesson.loading = true
    try {
      const res = await generateContent({
        fileId: fileId.value, lessonId: lesson.id, title: lesson.title, startPage: lesson.startPage, endPage: lesson.endPage
      })
      lesson.content = res.data.content
      lesson.exercise = res.data.exercise
    } catch (err) { console.error(err) } finally { lesson.loading = false }
  }
}

const handleVideo = async (lesson) => {
  lesson.videoLoading = true
  try {
    const res = await generateVideo(lesson.exercise)
    lesson.videoUrl = res.data.url
    ElMessage.success('视频生成成功')
  } catch (err) { ElMessage.error('视频生成失败') } finally { lesson.videoLoading = false }
}
</script>

<style scoped>
/* 样式保持不变，省略以节省空间 */
.app-root { min-height: 100vh; background: #f8fafc; display: flex; flex-direction: column; }
.navbar { height: 64px; background: white; border-bottom: 1px solid #e2e8f0; padding: 0 40px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
.logo { font-size: 20px; font-weight: 800; color: #1e293b; display: flex; align-items: center; gap: 10px; }
.logo::before { content: '🧠'; font-size: 24px; background: #4f46e5; border-radius: 8px; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; }
.version { font-size: 12px; color: #94a3b8; margin-left: 12px; border-left: 1px solid #e2e8f0; padding-left: 12px; }
.settings-btn { background: transparent; border: none; color: #64748b; cursor: pointer; }
.main-stage { flex: 1; padding: 40px; display: flex; justify-content: center; }
.landing-view { text-align: center; max-width: 800px; width: 100%; margin-top: 60px; }
.hero-text h1 { font-size: 42px; font-weight: 800; color: #1e293b; margin-bottom: 16px; letter-spacing: -1px; }
.text-gradient { background: linear-gradient(135deg, #4f46e5, #ec4899); -webkit-background-clip: text; background-clip: text; color: transparent; }
.hero-text p { color: #64748b; font-size: 16px; margin-bottom: 48px; }
.upload-card { background: white; border-radius: 24px; box-shadow: 0 20px 40px -10px rgba(0,0,0,0.08); padding: 12px; }
.upload-zone { border: 2px dashed #c7d2fe; border-radius: 16px; background: #eef2ff; padding: 40px 20px; cursor: pointer; transition: all 0.3s; }
.upload-zone:hover { background: #e0e7ff; border-color: #818cf8; }
.upload-icon-circle { width: 64px; height: 64px; background: white; border-radius: 50%; color: #4f46e5; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; box-shadow: 0 4px 10px rgba(0,0,0,0.05); }
.hint { font-size: 12px; color: #94a3b8; display: block; margin-top: 8px; }
.file-tag { margin-top: 16px; display: inline-flex; align-items: center; gap: 6px; background: white; padding: 6px 12px; border-radius: 99px; font-size: 12px; color: #4f46e5; font-weight: 600; }
.controls-panel { padding: 10px 20px; }
.control-row { display: flex; align-items: center; padding: 16px 0; gap: 16px; }
.border-line { border-bottom: 1px solid #f1f5f9; }
.row-right { display: flex; flex: 1; justify-content: space-between; align-items: center; }
.label { font-size: 14px; font-weight: 600; color: #64748b; min-width: 70px; text-align: left; }
.pills-wrapper { display: flex; gap: 8px; flex-wrap: wrap; }
.pill-btn { background: #f1f5f9; border: none; padding: 6px 16px; border-radius: 8px; color: #64748b; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
.pill-btn:hover { background: #e2e8f0; }
.pill-btn.active { background: #e0e7ff; color: #4f46e5; box-shadow: 0 2px 4px rgba(79, 70, 229, 0.1); }
.generate-btn { background: #cbd5e1; color: white; border: none; padding: 10px 24px; border-radius: 12px; font-weight: 700; display: flex; align-items: center; gap: 8px; cursor: not-allowed; transition: all 0.3s; white-space: nowrap; }
.generate-btn:not(:disabled) { background: linear-gradient(135deg, #4f46e5, #8b5cf6); cursor: pointer; box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4); }
.generate-btn:not(:disabled):hover { transform: translateY(-2px); }
.workspace-view { width: 100%; max-width: 1400px; display: flex; gap: 24px; height: calc(100vh - 120px); }
.sidebar-list { flex-shrink: 0; }
.content-stage { flex: 1; min-width: 0; }
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.hidden { display: none; }
</style>