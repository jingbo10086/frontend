<template>
  <div class="detail-container">
    <header class="detail-header">
      <div class="header-left">
        <span class="badge">第 {{ lesson.id }} 课时</span>
        <h1>{{ lesson.title }}</h1>
        <p class="subtitle">{{ lesson.topic || 'AI 智能生成课程内容' }}</p>
      </div>
      <div class="header-right">
        <button class="icon-btn text-btn" @click="handleEditOutline">
          <Edit3 :size="16" /> 修改大纲
        </button>
        <button class="icon-btn text-btn" @click="handleDownload">
          <Download :size="16" /> 下载
        </button>

        <div class="divider-vertical"></div>

        <button class="icon-btn text-btn" @click="showConfig = !showConfig">
          <Palette :size="16" /> 自定义 IP
        </button>
        <button class="icon-btn"><Share2 :size="18" /></button>
        <button class="icon-btn"><Printer :size="18" /></button>
        
        <div v-if="showConfig" class="config-popover animate-fade-up">
          <label>IP 昵称</label>
          <input v-model="localConfig.name" @input="updateConfig" />
          <div class="colors">
            <div v-for="c in colors" :key="c" :style="{background: c}" 
                 class="color-dot" @click="localConfig.primaryColor = c; updateConfig()"></div>
          </div>
        </div>
      </div>
    </header>

    <div class="tabs-wrapper">
      <div class="tabs-pill">
        <button v-for="tab in tabs" :key="tab.id" 
                :class="{ active: activeTab === tab.id }"
                @click="activeTab = tab.id">
          <component :is="tab.icon" :size="16" /> {{ tab.label }}
        </button>
      </div>
    </div>

    <div class="detail-body" v-loading="loading">
      
      <div v-if="activeTab === 'syllabus'" class="tab-content syllabus-layout">
        <div class="layout-left">
          <CartoonGuide :config="config" :role-name="lesson.title" :dialogue="aiDialogue" />
        </div>
        <div class="layout-right">
          <div class="card-section">
            <h4 class="section-title"><ListChecks :size="16" /> 核心教学要点</h4>
            <div class="key-points-list">
              <div v-for="(point, i) in parsedData.keyPoints" :key="i" class="point-item">
                <div class="dot"></div> {{ point }}
              </div>
              <div v-if="parsedData.keyPoints.length === 0" class="text-gray-400 text-sm">正在分析教材内容...</div>
            </div>
          </div>
          <div class="card-section">
            <h4 class="section-title"><ClipboardList :size="16" /> 课后作业与练习</h4>
            <div class="homework-box">
              {{ parsedData.homework || '完成本课相关书面练习。' }}
            </div>
            <div class="video-generator">
              <div class="vg-header">
                <div class="vg-title"><Film :size="18" class="text-indigo" /> AI 卡通 IP 互动练习视频</div>
                <button v-if="!videoUrl && !videoLoading" class="gen-btn" @click="handleGenVideo">
                  生成练习动画 <Play :size="12" fill="currentColor"/>
                </button>
              </div>
              <div class="vg-content">
                <div v-if="videoLoading" class="loading-state">
                  <Loader2 class="animate-spin text-indigo" :size="24" />
                  <span>AI 正在渲染 {{ config.name }} 的 3D 场景...</span>
                </div>
                <video v-else-if="videoUrl" :src="getVideoUrl(videoUrl)" controls autoplay class="result-video"></video>
                <div v-else class="empty-state">
                  点击上方按钮，AI 将让 <strong>{{ config.name }}</strong> 为您演示本课课后练习。
                </div>
              </div>
            </div>
          </div>
          <div class="card-section">
            <h4 class="section-title"><GraduationCap :size="16" /> 教学内容简述</h4>
            <div class="summary-box">
              {{ parsedData.summary }}
            </div>
          </div>
        </div>
      </div>

      <div v-if="activeTab === 'handout'" class="tab-content handout-layout">
        <div class="paper-sheet">
          <h1>{{ lesson.title }}</h1>
          <div class="markdown-body" v-html="renderMd(lesson.content)"></div>
        </div>
      </div>

      <div v-if="activeTab === 'slides'" class="tab-content slides-layout-wrapper">
        <div class="slides-toolbar">
          <span class="toolbar-title">PPT 预览模式</span>
          
          <button class="interaction-btn" @click="handleInteraction">
             <MessageCircle :size="16" /> 课堂互动
          </button>
        </div>

        <div class="slides-stage">
          <div class="ppt-frame">
            <div class="ppt-content">
              <h2>{{ lesson.title }}</h2>
              <div v-html="renderMd(parsedData.summary)"></div>
              <ul class="ppt-list">
                 <li v-for="p in parsedData.keyPoints" :key="p">{{ p }}</li>
              </ul>
            </div>
            <div class="ppt-footer">
              <CartoonGuide :config="config" size="sm" />
              <span>Page 1 / 1</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { marked } from 'marked'
import CartoonGuide from './CartoonGuide.vue'
import { 
  Palette, Share2, Printer, ListChecks, ClipboardList, Film, Play, 
  Loader2, GraduationCap, Layout, FileText,
  Download, Edit3, MessageCircle 
} from 'lucide-vue-next'
import { ElMessage } from 'element-plus'

const props = defineProps({
  lesson: Object,
  loading: Boolean,
  config: Object,
  videoUrl: String,
  videoLoading: Boolean
})
const emit = defineEmits(['update-config', 'gen-video'])

const activeTab = ref('syllabus')
const showConfig = ref(false)
const localConfig = ref({ ...props.config })

const tabs = [
  { id: 'syllabus', label: '教学大纲', icon: ListChecks },
  { id: 'handout', label: '教学讲义', icon: FileText },
  { id: 'slides', label: '教学课件', icon: Layout },
]
const colors = ['#4f46e5', '#e11d48', '#059669', '#d97706', '#8b5cf6']

const parsedData = computed(() => {
  const content = props.lesson.content || ''
  const keyPoints = content.match(/^[-*]\s+(.*)$/gm)?.map(s => s.replace(/^[-*]\s+/, '')) || []
  let homework = '完成本课对应的课后习题。'
  const hwMatch = content.match(/(?:练习|作业|思考题)[:：]?\s*([\s\S]{1,100})/i)
  if (hwMatch) homework = hwMatch[1]
  const summary = content.split('\n').find(line => line.length > 20 && !line.startsWith('#')) || content.substring(0, 100) + '...'
  return { keyPoints: keyPoints.slice(0, 5), homework, summary }
})

const aiDialogue = computed(() => `这里的每一块内容都藏着秘密，只有通过"${props.lesson.title}"的考验，才能打开宝藏大门！`)

const updateConfig = () => emit('update-config', localConfig.value)
const handleGenVideo = () => {
  if (!props.lesson.exercise) ElMessage.warning('正在生成通用演示内容...')
  emit('gen-video', props.lesson)
}
const getVideoUrl = (path) => path ? (path.startsWith('http') ? path : `http://10.8.250.236:8889${path}`) : ''
const renderMd = (t) => marked(t || '')

const handleEditOutline = () => ElMessage.info('已进入大纲编辑模式')
const handleDownload = () => ElMessage.success('正在打包课程资源，请稍候...')
const handleInteraction = () => ElMessage.success('已开启课堂互动投屏模式')
</script>

<style scoped>
/* 此处省略其他样式，仅展示 slides 部分的关键样式以确保布局正确 */
.slides-layout-wrapper {
  background: #1e293b;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 500px;
}

.slides-toolbar {
  display: flex;
  justify-content: space-between; /* 确保文字在左，按钮在右 */
  align-items: center;
  padding: 0 10px;
}
.toolbar-title {
  color: #94a3b8;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
}
.interaction-btn {
  background: linear-gradient(135deg, #6366f1, #3b82f6);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
  transition: all 0.2s;
}
.interaction-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(59, 130, 246, 0.4);
}

/* 复用其他基础样式... */
.detail-container { background: white; border-radius: 24px; border: 1px solid #e2e8f0; height: 100%; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.03); }
.detail-header { padding: 24px 32px; background: #f8fafc; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: flex-start; }
.badge { background: #e0e7ff; color: #4338ca; font-size: 11px; padding: 4px 10px; border-radius: 20px; font-weight: 800; text-transform: uppercase; }
h1 { margin: 8px 0 4px; font-size: 26px; font-weight: 800; color: #1e293b; }
.subtitle { color: #4f46e5; font-weight: 500; font-size: 15px; }
.header-right { display: flex; gap: 8px; position: relative; align-items: center; }
.divider-vertical { height: 20px; width: 1px; background: #cbd5e1; margin: 0 4px; }
.icon-btn { background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 8px; color: #64748b; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; gap: 6px; }
.icon-btn:hover { border-color: #6366f1; color: #6366f1; }
.text-btn { padding: 8px 16px; font-weight: 600; font-size: 13px; }
.config-popover { position: absolute; top: 120%; right: 0; background: white; padding: 16px; width: 220px; border-radius: 16px; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.1); border: 1px solid #e2e8f0; z-index: 10; }
.config-popover input { width: 100%; padding: 8px; border: 1px solid #cbd5e1; border-radius: 8px; margin: 4px 0 12px; }
.colors { display: flex; gap: 8px; }
.color-dot { w: 24px; h: 24px; border-radius: 50%; cursor: pointer; border: 2px solid white; box-shadow: 0 0 0 1px #cbd5e1; width: 24px; height: 24px; }
.tabs-wrapper { padding: 0 32px; transform: translateY(-50%); }
.tabs-pill { background: #e2e8f0; padding: 4px; border-radius: 16px; display: inline-flex; }
.tabs-pill button { background: transparent; border: none; padding: 8px 24px; border-radius: 12px; font-weight: 700; color: #64748b; cursor: pointer; display: flex; gap: 8px; align-items: center; font-size: 13px; }
.tabs-pill button.active { background: white; color: #4f46e5; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
.detail-body { flex: 1; overflow-y: auto; padding: 32px; }
.syllabus-layout { display: flex; gap: 40px; }
.layout-left { width: 220px; flex-shrink: 0; padding-top: 20px; }
.layout-right { flex: 1; display: flex; flex-direction: column; gap: 24px; }
.section-title { font-size: 12px; font-weight: 800; color: #94a3b8; text-transform: uppercase; margin-bottom: 12px; display: flex; align-items: center; gap: 8px; letter-spacing: 0.5px; }
.key-points-list { display: flex; flex-direction: column; gap: 12px; }
.point-item { background: white; border: 1px solid #e2e8f0; padding: 16px; border-radius: 16px; display: flex; gap: 12px; align-items: flex-start; color: #334155; font-size: 14px; line-height: 1.5; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
.dot { width: 8px; height: 8px; background: #4f46e5; border-radius: 50%; margin-top: 6px; flex-shrink: 0; }
.homework-box { background: #fff7ed; border: 1px solid #ffedd5; color: #9a3412; padding: 20px; border-radius: 16px; font-style: italic; line-height: 1.6; margin-bottom: 20px; }
.video-generator { background: #f5f3ff; border: 2px dashed #ddd6fe; border-radius: 20px; padding: 20px; }
.vg-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.vg-title { font-weight: 700; color: #1e293b; display: flex; align-items: center; gap: 8px; }
.gen-btn { background: #4f46e5; color: white; border: none; padding: 6px 16px; border-radius: 10px; font-weight: 700; font-size: 12px; cursor: pointer; display: flex; align-items: center; gap: 6px; box-shadow: 0 4px 10px rgba(79, 70, 229, 0.3); transition: transform 0.2s; }
.gen-btn:hover { transform: translateY(-1px); background: #4338ca; }
.vg-content { min-height: 100px; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.5); border-radius: 12px; overflow: hidden; }
.empty-state { color: #64748b; font-size: 13px; text-align: center; padding: 20px; }
.loading-state { display: flex; flex-direction: column; align-items: center; gap: 12px; font-size: 13px; color: #4f46e5; font-weight: 600; padding: 30px; }
.result-video { width: 100%; border-radius: 12px; aspect-ratio: 16/9; background: black; }
.text-indigo { color: #4f46e5; }
.summary-box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 24px; border-radius: 16px; color: #475569; line-height: 1.8; font-size: 15px; }
.handout-layout { display: flex; justify-content: center; background: #e2e8f0; padding: 20px; border-radius: 16px; }
.paper-sheet { background: white; padding: 40px; width: 100%; max-width: 700px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); min-height: 500px; }
.markdown-body { line-height: 1.6; }
.slides-stage { flex: 1; display: flex; justify-content: center; align-items: center; }
.ppt-frame { background: white; width: 100%; max-width: 700px; aspect-ratio: 16/9; padding: 40px; border-radius: 8px; position: relative; display: flex; flex-direction: column; box-shadow: 0 20px 50px rgba(0,0,0,0.3); }
.ppt-content { flex: 1; }
.ppt-content h2 { color: #4f46e5; font-size: 32px; margin-bottom: 20px; }
.ppt-list li { font-size: 18px; margin-bottom: 12px; }
.ppt-footer { position: absolute; bottom: 20px; right: 20px; display: flex; align-items: center; gap: 10px; color: #cbd5e1; }
</style>