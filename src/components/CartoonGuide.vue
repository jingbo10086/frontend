<template>
  <div class="flex flex-col items-center guide-container">
    <div class="avatar-wrapper" :class="size">
      <svg viewBox="0 0 200 200" class="w-full h-full drop-shadow-2xl">
        <defs>
          <linearGradient id="bodyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" :stop-color="config.primaryColor" />
            <stop offset="100%" stop-color="#fff" stop-opacity="0.5" />
          </linearGradient>
        </defs>
        <path 
          d="M50,150 Q100,180 150,150 Q180,100 150,50 Q100,20 50,50 Q20,100 50,150" 
          fill="url(#bodyGradient)" 
          class="animate-pulse"
        />
        <circle cx="75" cy="80" r="10" fill="#333" />
        <circle cx="125" cy="80" r="10" fill="#333" />
        <circle cx="78" cy="77" r="3" fill="#fff" />
        <circle cx="128" cy="77" r="3" fill="#fff" />
        <path d="M85,110 Q100,125 115,110" stroke="#333" stroke-width="4" fill="none" stroke-linecap="round" />
        <circle cx="100" cy="100" r="90" fill="none" :stroke="config.primaryColor" stroke-width="2" stroke-dasharray="10 5" class="animate-spin-slow opacity-30" />
      </svg>
      
      <div class="name-tag">
        {{ config.name }} · {{ roleName }}
      </div>
    </div>

    <div class="dialogue-box animate-fade-up">
      <div class="arrow"></div>
      <span class="quote text-primary">“</span>
      {{ dialogue }}
      <span class="quote text-primary">”</span>
    </div>
    
    <div class="personality">性格：勇敢、好奇、善于发现逻辑</div>
  </div>
</template>

<script setup>
defineProps({
  config: { type: Object, default: () => ({ name: '小小杜', primaryColor: '#818cf8' }) },
  roleName: { type: String, default: '学习向导' },
  dialogue: { type: String, default: '准备好开始探索了吗？' },
  size: { type: String, default: 'md' }
})
</script>

<style scoped>
.guide-container { display: flex; flex-direction: column; align-items: center; }
.avatar-wrapper { position: relative; transition: all 0.5s; animation: bounce-slow 3s infinite; }
.avatar-wrapper.sm { width: 80px; height: 80px; }
.avatar-wrapper.md { width: 160px; height: 160px; }

.name-tag {
  position: absolute; bottom: -10px; left: 50%; transform: translateX(-50%);
  background: white; padding: 4px 12px; border-radius: 99px;
  font-size: 12px; font-weight: 800; color: #333; box-shadow: 0 4px 6px rgba(0,0,0,0.05); white-space: nowrap;
}

.dialogue-box {
  margin-top: 24px; background: white; padding: 20px; border-radius: 20px;
  box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08); border: 1px solid #e0e7ff;
  position: relative; max-width: 260px; font-size: 14px; line-height: 1.6; color: #4b5563; text-align: center;
}
.arrow {
  position: absolute; top: -6px; left: 50%; transform: translateX(-50%) rotate(45deg);
  width: 12px; height: 12px; background: white; border-top: 1px solid #e0e7ff; border-left: 1px solid #e0e7ff;
}
.quote { color: #4f46e5; font-weight: bold; font-size: 18px; vertical-align: sub; }
.personality { margin-top: 8px; font-size: 10px; color: #94a3b8; }
.text-primary { color: #4f46e5; }
.animate-pulse { animation: pulse 3s infinite ease-in-out; }
@keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.02); } }
</style>