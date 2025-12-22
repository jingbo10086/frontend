import axios from 'axios'

// 创建 axios 实例
const request = axios.create({
  baseURL: '/api', // 这里会触发 vite.config.js 的代理
  timeout: 600000  // 设置 10 分钟超时，因为 AI 生成比较慢
})

// 1. 上传并规划大纲
export const planSyllabus = (file, lessons) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('lessons', lessons)
  return request.post('/plan-syllabus', formData)
}

// 2. 生成详细讲义 (懒加载)
export const generateContent = (data) => {
  return request.post('/generate-content', data)
}

// 3. 生成视频
export const generateVideo = (text) => {
  return request.post('/generate-video', { text })
}