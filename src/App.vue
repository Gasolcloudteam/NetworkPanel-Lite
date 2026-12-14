<template>
  <el-container>
    <el-header class="site-header">
      <div class="header-inner">
        <div class="brand">
          <div class="icon">
            <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M568.96 459.242667l144-189.205334A382.208 382.208 0 0 0 512 213.333333c-212.074667 0-384 171.925333-384 384a382.293333 382.293333 0 0 0 93.397333 251.008l-64.554666 55.808A467.584 467.584 0 0 1 42.666667 597.333333C42.666667 338.133333 252.8 128 512 128c93.098667 0 179.861333 27.093333 252.842667 73.856l75.882666-99.690667 67.541334 51.413334-273.28 359.04a149.333333 149.333333 0 1 1-66.048-53.376z m266.453333-69.056l54.357334-71.424A467.242667 467.242667 0 0 1 981.333333 597.333333c0 113.706667-40.64 221.226667-113.237333 305.728l-64.725333-55.616A382.272 382.272 0 0 0 896 597.333333c0-76.288-22.250667-147.370667-60.586667-207.146666zM512 661.333333a64 64 0 1 0 0-128 64 64 0 0 0 0 128z"
                fill="#ffffff" />
            </svg>
          </div>
          <span class="title">玖洛测速面板</span>
        </div>
        <el-button class="about-btn" @click="aboutVisible = true" round>关于</el-button>
      </div>
    </el-header>
    <el-main class="panel-layout">
      <MainUI />
      <IPinfoUI :isVisible="isVisible" />
    </el-main>
  </el-container>
  <el-dialog style="width: 90%;max-width: 420px;" v-model="aboutVisible" title="关于" class="about-dialog">
    <div class="about-content">
      <div class="about-section">
        <span class="about-label">原始作者</span>
        <el-link @click='open("https://netart.cn/")' type="primary">Whoami</el-link>
      </div>
      <div class="about-section">
        <span class="about-label">源代码</span>
        <el-link @click='open("https://github.com/ljxi/NetworkPanel")' type="primary">Github</el-link>
      </div>
      <hr class="glass-divider">
      <div class="about-text">
        本站基于<a href="https://net.ljxnet.cn/" target="_blank" rel="noopener external nofollow noreferrer">原始作者的版本</a>，提供网络测速和 IP 查询。
      </div>
      <div class="about-section">
        <strong>移除了依赖于第三方的</strong>
        <li>QQ 登录与排行榜</li>
        <li>百度统计 / 51la 统计</li>
      </div>
      <div class="about-section">
        <strong>移除了依赖于后端的</strong>
        <li>用户管理 / 测速日志上传 / 测速入口</li>
      </div>
      <div class="about-section">
        <strong>新增与调整</strong>
        <li>精简测速节点，仅保留可用快速节点</li>
        <li>IP 地址查询功能（无需后端）</li>
        <li>CDN 静态资源替换为 cdnjs.xingchencloud.top</li>
      </div>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="aboutVisible = false">关闭</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import MainUI from "./components/Main.vue"
import IPinfoUI from "./components/IPinfo.vue"
import { onMounted, onUnmounted, ref } from 'vue'

const isVisible = ref(!document.hidden)
const aboutVisible = ref(false)
const open = (url:string) => {
  window.open(url)
}

function updateVisibility() {
  isVisible.value = !document.hidden
}

onMounted(() => {
  document.addEventListener('visibilitychange', updateVisibility)
  updateVisibility()
})
onUnmounted(() => document.removeEventListener('visibilitychange', updateVisibility))
</script>

<style scoped>
a {
  color: var(--accent-text);
}

.site-header {
  height: auto;
  padding: 12px 20px;
  background: var(--panel-bg);
  border-bottom: 1px solid var(--panel-border);
}

.header-inner,
.brand {
  display: flex;
  align-items: center;
}

.header-inner {
  justify-content: space-between;
  gap: 16px;
}

.brand {
  gap: 10px;
}

.panel-layout {
  display: grid;
  align-content: start;
  gap: 16px;
  padding: 20px 16px 28px;
}

.title {
  color: var(--text-primary);
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.3px;
}

.about-btn {
  --el-button-text-color: var(--accent-text);
  --el-button-border-color: var(--panel-border);
  --el-button-bg-color: var(--metric-bg);
  font-weight: 500;
}

.icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 10px;
}

.icon svg {
  width: 24px;
  height: 24px;
}

.about-content {
  font-size: 14px;
  line-height: 1.8;
}

.about-section {
  margin-bottom: 12px;
}

.about-section strong {
  display: block;
  margin-bottom: 4px;
  color: var(--text-primary);
}

.about-label {
  color: var(--text-secondary);
  margin-right: 8px;
  font-size: 13px;
}

.about-text {
  margin: 12px 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.6;
}

.glass-divider {
  border: none;
  height: 1px;
  background: var(--panel-border);
  margin: 16px 0;
}

</style>
