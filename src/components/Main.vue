<template>
  <div class="card">
    <div style="margin-top: 10px;margin-left: 10px;margin-right: 10px;">
      <div>
        <span class="font-background">测速地址：</span>
        <el-button type="primary" :icon="CopyDocument" link @click="copyUrl" />
        <el-button type="primary" :icon="Edit" link @click="EditTableVisible = true" />
        <br>
        <el-select style="width: 100%;" v-model="runUrl">
          <el-option-group v-for="group in nodes" :key="group.label" :label="group.label">
            <el-option v-for="item in group.options" :key="item.value" :label="item.label" :value="item.value" />
          </el-option-group>
          <template #prefix>
            <el-icon>
              <Link />
            </el-icon>
          </template>
        </el-select>
      </div>
      <div style="margin-top:20px;">
        <span class="font-background">线程数：{{ threadNum }}</span>
        <el-slider :show-tooltip="false" :min="1" :max='64' v-model="threadNum" />
      </div>
      <div style="width: 100%;height:32px;">
        <div style="float: left;">
          <el-switch v-model="runBackground" active-text="保持后台运行" />
        </div>
        <div style="float: right;">
          <el-switch v-model="autoStart" active-text="自动运行" />
        </div>
      </div>
      <div class="ItemContainer">
        <div class="showItem">
          <span class="font-background" style="font-size: larger;">总流量</span>
          <el-text size="small" class="mx-1">{{ state.maxUse ? '/' + formatter(state.maxUse, 0, [0, 0, 0, 0, 0, 0]) : ""
          }}</el-text>
          <el-button type="primary" style="height: 15px;" :icon="Edit" link @click="EditMaxVisible = true" />
          <div class="state-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
            </svg>
          </div>
          <el-text class="font-data">{{ state.show.allUsed }}</el-text>
        </div>
        <div class="showItem">
          <span class="font-background" style="font-size: larger;">{{ isRunning ? '实时速度' : '平均速度' }}</span>
          <el-popover placement="top-start" title="用量预测" :width="150" trigger="click">
            <template #reference>
              <el-button type="primary" style="height: 15px;vertical-align: -2px;" :icon="Calendar" link />
            </template>
            每分钟&nbsp;&nbsp;{{ state.predict.min }}
            <br>
            每小时&nbsp;&nbsp;{{ state.predict.hour }}
            <br>
            每天&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{{ state.predict.day }}
            <br>
            每月&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{{ state.predict.mon }}
          </el-popover>
          <div class="state-icon state-icon-main">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
            </svg>
          </div>
          <el-text class="font-data state-icon-main">{{ state.show.speed }}</el-text>
        </div>
        <div class="showItem">
          <span class="font-background" style="font-size: larger;">带宽</span>
          <el-text size="small" class="mx-1">{{ state.maxSpeed ? '/' + formatter(state.maxSpeed, 2, [0, 0, 0, 0, 0, 0]) : ""
          }}</el-text>
          <el-button type="primary" style="height: 15px;" :icon="Edit" link @click="EditSpeedVisible = true" />
          <div class="state-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
            </svg>
          </div>
          <el-text class="font-data">{{ state.show.speedBit }}</el-text>
        </div>
      </div>

      <div style="width: fit-content;display: block;margin-top:2ch;margin-left: auto;margin-right: auto;">
        <button type="button" class="button" v-if="!isRunning && !state.isChecking" aria-label="开始测速" @click="tryStart">
          <svg class="play-icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M823.8 603.5l-501.2 336c-50.7 34-119.3 20.4-153.2-30.2-12.2-18.2-18.7-39.6-18.7-61.5v-672c0-61 49.5-110.4 110.4-110.4 21.9 0 43.3 6.5 61.5 18.7l501.1 336c50.7 34 64.2 102.6 30.2 153.2-7.8 11.9-18.1 22.2-30.1 30.2z m0 0"
            />
          </svg>
        </button>
        <button type="button" class="button" v-if="state.isChecking" aria-label="正在检查测速节点" disabled>
          <el-icon :size="60" class="is-loading el-icon-loading">
            <Loading />
          </el-icon>
        </button>
        <button type="button" class="button" v-if="isRunning" aria-label="停止测速" @click="stopTest">
          <svg class="stop-icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M352 768c-17.664 0-32-14.304-32-32V288c0-17.664 14.336-32 32-32s32 14.336 32 32v448c0 17.696-14.336 32-32 32zM672 768c-17.696 0-32-14.304-32-32V288c0-17.664 14.304-32 32-32s32 14.336 32 32v448c0 17.696-14.304 32-32 32z"
            />
          </svg>
        </button>
      </div>
      <el-button style="float: left;margin-top: -20px;margin-left: 3px" type="primary" :icon="FullScreen" link
        @click="isFullScreen = true" />
      <el-button style="float: right;margin-top: -20px;margin-right: 3px" type="primary" :icon="TrendCharts" link
        v-if="!chartShow" @click="chartShow = true" />
      <el-button style="float: right;margin-top: -20px;margin-right: 3px" type="primary" :icon="Hide" link
        v-if="chartShow" @click="chartShow = false" />
      <div v-show="chartShow" ref="chartContainer" style="width: 100%; height: 400px;"></div>
    </div>
  </div>

  <el-dialog style="width: 90%;max-width: 700px;" v-model="EditTableVisible" title="自定义地址">
    <el-table v-if="customNodes.length" :data="customNodes" style="width: 100%" max-height="300">
      <el-table-column prop="label" label="名称" width="100" />
      <el-table-column prop="value" label="URL" />
      <el-table-column fixed="right" label="" width="50">
        <template #default="scope">
          <el-button type="danger" link :icon="Delete" @click.prevent="customNodes.splice(scope.$index, 1)" />
        </template>
      </el-table-column>
    </el-table>
    <el-empty v-else description="没有自定义地址" />
    <el-button class="mt-4" style="width: 100%" @click="addTableVisible = true;">添加地址</el-button>
  </el-dialog>

  <el-dialog style="width: 90%;max-width: 700px;" v-model="addTableVisible" title="添加链接">
    <el-form :model="addForm">
      <el-form-item label="名称:" label-width='50px'>
        <el-input v-model="addForm.label" autocomplete="off" />
      </el-form-item>
      <el-form-item label="url:" label-width='50px'>
        <el-input v-model="addForm.value" autocomplete="off">
          <template #suffix>
            <el-icon v-if="urlParser(addForm.value)">
              <CircleCheck />
            </el-icon>
          </template>
        </el-input>
      </el-form-item>
    </el-form>
    <el-alert title="注意：" type="warning">
      在浏览器工作的程序受到浏览器安全策略的限制
      <br>
      以下情况你将无法正常使用链接
      <br>
      1.你使用https协议打开的本站，但是url是http协议
      <br>
      2.目标服务器返回的Access-Control-Allow-Origin响应头没有允许本站
      <br>
      具体细节请在报错后查看控制台
    </el-alert>
    <el-alert title="免责声明：" type="error">
      请勿用于非法用途，使用本功能造成的一切后果由用户承担
    </el-alert>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="addTableVisible = false">取消</el-button>
        <el-button type="primary" :disabled="!urlParser(addForm.value) || !addForm.label || addForm.checking"
          @click="addNode()">确认
          <el-icon v-if="addForm.checking" class="is-loading">
            <Loading />
          </el-icon>
        </el-button>
      </span>
    </template>
  </el-dialog>
  <el-dialog style="width: 90%;max-width: 300px;" v-model="EditMaxVisible" title="设置上限自动停止">
    <el-form>
      <div class="mt-4">
        <el-input type="number" min='1' v-model="maxUseInput.num" autocomplete="off" placeholder="留空则无上限"
          class="input-with-select">
          <template #append>
            <el-select v-model="maxUseInput.type" placeholder="Select" style="width: 65px">
              <el-option label="MB" value="MB" />
              <el-option label="GB" value="GB" />
              <el-option label="TB" value="TB" />
            </el-select>
          </template>
        </el-input>
      </div>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="EditMaxVisible = false">取消</el-button>
        <el-button type="primary" @click="editMaxUse()">
          确定
        </el-button>
      </span>
    </template>
  </el-dialog>
  <el-dialog style="width: 90%;max-width: 350px;" v-model="EditSpeedVisible" title="设置带宽上限">
    <el-form>
      <div class="mt-4">
        <el-input type="number" min='1' v-model="maxSpeedInput.num" autocomplete="off" placeholder="留空则无上限"
          class="input-with-select">
          <template #append>
            <el-select v-model="maxSpeedInput.type" placeholder="Select" style="width: 80px">
              <el-option label="Mbps" value="Mbps" />
              <el-option label="Gbps" value="Gbps" />
            </el-select>
          </template>
        </el-input>
        <br><br>
        <el-alert title="注意：" type="warning">
          浏览器会使用缓存策略<br>只能限制平均速度，无法限制峰值速度!<br>部分链接无法限速，请使用其它限速方法
        </el-alert>
      </div>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="EditSpeedVisible = false">取消</el-button>
        <el-button type="primary" @click="editSpeedUse()">
          确定
        </el-button>
      </span>
    </template>
  </el-dialog>
  <audio v-if="backgroundAudio && runBackground" :src="backgroundAudio"
    @canplay="playBackgroundAudio" @pause="onAudioPause" loop ref="audioDom" style="display:none" />
  <FullScreenUI v-model="isFullScreen" :isRunning="isRunning" :state="state" />
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch, type Ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Link, Edit, Delete, CircleCheck, Loading, CopyDocument, TrendCharts, Hide, Calendar, FullScreen } from '@element-plus/icons-vue'
import { toClipboard } from '@soerenmartius/vue3-clipboard'
import * as echarts from 'echarts'
import type { EChartsType } from 'echarts'
import iosSound from '../assets/ios.mp3'
import androidSound from '../assets/android.mp3'
import nodesJson from '../assets/nodes.json'
import FullScreenUI from './FullScreen.vue'

type SpeedNode = { label: string; value: string }

const onlineNodes = Object.entries(nodesJson.groups).map(([label, group]) => ({
  label,
  options: Object.entries(group).map(([label, value]) => ({ label, value })),
}))
const customNodes = reactive<SpeedNode[]>(JSON.parse(localStorage.customNodes || '[]'))
const nodes = computed(() => customNodes.length
  ? [{ label: '自定义', options: customNodes }, ...onlineNodes]
  : onlineNodes)
watch(customNodes, () => {
  localStorage.customNodes = JSON.stringify(customNodes)
})

const state = reactive({
  show: { allUsed: '-', speed: '-', speedBit: '-' },
  predict: { min: '-', hour: '-', day: '-', mon: '-' },
  isChecking: false,
  bytesUsed: 0,
  maxUse: Number(localStorage.maxUse || 0),
  maxSpeed: Number(localStorage.maxSpeed || 0),
})
const isRunning = ref(false)
const isFullScreen = ref(false)
const chartShow = ref(localStorage.chartShow === 'true')
const threadNum = ref(Math.min(64, Math.max(1, Number(localStorage.threadNum) || 8)))
const runBackground = ref(localStorage.runBackground === 'true')
const autoStart = ref(localStorage.autoStart === 'true')
const savedUrl = localStorage.url || ''
const isKnownNode = (url: string) => nodes.value.some(group => group.options.some(node => node.value === url))
const runUrl = ref(isKnownNode(savedUrl) ? savedUrl : onlineNodes[0].options[0].value)

const sampleInterval = 1000
const minSampleTime = 950
const maxActivityGap = 2000
const maxClockSkew = 500
const pageTitle = document.title
const workers = new Map<number, AbortController>()
let pendingCheck: AbortController | undefined
let sampleTimer = 0
let displayTimer = 0
let suspended = false
let autoStartPending = autoStart.value
let measuredBytes = 0
let measuredTime = 0
let sample = { startedAt: 0, bytes: 0 }
let activity = { time: 0, wallTime: 0 }
let bandwidth = { startedAt: 0, bytes: 0 }

const blockedHosts = ['ljxnet.cn', 'netart.cn', '.gov.cn']
async function checkUrl(url: string, controller = new AbortController()) {
  let timedOut = false
  const timeout = window.setTimeout(() => {
    timedOut = true
    controller.abort()
  }, 5000)
  try {
    const { hostname, protocol } = new URL(url)
    if (window.location.protocol === 'https:' && protocol === 'http:') {
      throw new Error('当前页面使用 HTTPS，请选择 HTTPS 测速地址')
    }
    if (blockedHosts.some(domain => hostname.endsWith(domain))) throw new Error('该域名不能用于测速')
    const response = await fetch(url, {
      cache: 'no-store', mode: 'cors', referrerPolicy: 'no-referrer', signal: controller.signal,
    })
    if (!response.ok || !response.body) throw new Error('资源响应异常 ' + response.status)
    const { value } = await response.body.getReader().read()
    if (!value?.length) throw new Error('测速地址没有返回数据')
    return { status: true, info: '' }
  } catch (err) {
    if (timedOut) return { status: false, info: '测速地址响应超时，请更换节点后重试' }
    if (err instanceof TypeError) {
      return { status: false, info: '无法读取测速地址，请检查网络连接或节点的跨域设置' }
    }
    return { status: false, info: err instanceof Error ? err.message : String(err) }
  } finally {
    clearTimeout(timeout)
    controller.abort()
  }
}

async function tryStart() {
  if (isRunning.value || suspended || (document.hidden && !runBackground.value)) return
  pendingCheck?.abort()
  const controller = new AbortController()
  pendingCheck = controller
  state.isChecking = true
  const result = await checkUrl(runUrl.value, controller)
  if (pendingCheck !== controller) return
  pendingCheck = undefined
  state.isChecking = false
  if (suspended || (document.hidden && !runBackground.value)) return
  if (!result.status) {
    ElMessage.error(result.info)
    return
  }

  if (state.maxUse && state.bytesUsed >= state.maxUse) state.bytesUsed = 0
  measuredBytes = 0
  measuredTime = 0
  isRunning.value = true
  setUsed()
  restartDownloads()
  playBackgroundAudio()
}

function tryAutoStart() {
  if (!autoStart.value || !autoStartPending || suspended || (document.hidden && !runBackground.value)) return
  autoStartPending = false
  void tryStart()
}

function cancelCheck() {
  pendingCheck?.abort()
  pendingCheck = undefined
  state.isChecking = false
}

function stopDownloads() {
  clearInterval(sampleTimer)
  clearInterval(displayTimer)
  sampleTimer = 0
  displayTimer = 0
  workers.forEach(controller => controller.abort())
  workers.clear()
}

function restartDownloads() {
  stopDownloads()
  setSpeed(0)
  setTitle()
  if (!isRunning.value || suspended || (document.hidden && !runBackground.value)) return
  const time = performance.now()
  activity = { time, wallTime: Date.now() }
  sample = { startedAt: time, bytes: 0 }
  bandwidth = { startedAt: time, bytes: 0 }
  updateChart(null)
  sampleTimer = window.setInterval(sampleSpeed, sampleInterval)
  displayTimer = window.setInterval(() => {
    if (!document.hidden) setUsed()
  }, 16)
  syncThreads()
}

function stopTest() {
  if (!isRunning.value) return
  const time = performance.now()
  if (sampleTimer && noteActivity(time)) recordSample(time)
  isRunning.value = false
  stopDownloads()
  audioDom.value?.pause()
  updateChart(null)
  setSpeed(measuredTime ? measuredBytes * 1000 / measuredTime : 0)
  setUsed()
  setTitle()
}

function noteActivity(time: number) {
  const wallTime = Date.now()
  const elapsed = time - activity.time
  const wallElapsed = wallTime - activity.wallTime
  activity = { time, wallTime }
  return elapsed <= maxActivityGap && Math.abs(wallElapsed - elapsed) <= maxClockSkew
}

function sampleSpeed() {
  const time = performance.now()
  if (!noteActivity(time)) {
    restartDownloads()
    return
  }
  recordSample(time)
}

function recordSample(time: number) {
  const elapsed = time - sample.startedAt
  if (elapsed < minSampleTime) return

  const speed = sample.bytes * 1000 / elapsed
  measuredBytes += sample.bytes
  measuredTime += elapsed
  sample = { startedAt: time, bytes: 0 }
  updateChart(speed)
  setSpeed(speed)
  setTitle(speed)
}

function syncThreads() {
  if (!sampleTimer) return
  workers.forEach((controller, index) => {
    if (index < threadNum.value) return
    controller.abort()
    workers.delete(index)
  })
  for (let index = 0; index < threadNum.value; index++) {
    if (workers.has(index)) continue
    const controller = new AbortController()
    workers.set(index, controller)
    void download(runUrl.value, controller.signal)
  }
}

function bandwidthDelay(time: number) {
  if (time - bandwidth.startedAt >= sampleInterval) bandwidth = { startedAt: time, bytes: 0 }
  return state.maxSpeed && bandwidth.bytes >= state.maxSpeed / 8
    ? sampleInterval - (time - bandwidth.startedAt)
    : 0
}

function addBytes(bytes: number) {
  sample.bytes += bytes
  if (state.maxSpeed) {
    bandwidthDelay(performance.now())
    bandwidth.bytes += bytes
  }
  state.bytesUsed += bytes
  if (state.maxUse && state.bytesUsed >= state.maxUse) stopTest()
}

async function download(url: string, signal: AbortSignal) {
  let consecutiveFailures = 0
  while (!signal.aborted) {
    try {
      const response = await fetch(url, {
        cache: 'no-store', mode: 'cors', referrerPolicy: 'no-referrer', signal,
      })
      if (signal.aborted) return
      if (!response.ok) {
        stopTest()
        ElMessage.error(`测速节点返回 HTTP ${response.status}，请更换节点后重试`)
        return
      }
      if (!response.body) throw new Error('测速地址没有返回数据')
      const encodedLength = Number(response.headers.get('content-length')) || Infinity
      const reader = response.body.getReader()
      let decodedLength = 0
      while (!signal.aborted) {
        const delay = state.maxSpeed ? bandwidthDelay(performance.now()) : 0
        if (delay > 0) {
          await new Promise<void>(resolve => window.setTimeout(resolve, delay))
          continue
        }
        const { done, value } = await reader.read()
        if (signal.aborted) return
        if (!noteActivity(performance.now())) {
          restartDownloads()
          return
        }
        if (done) break
        addBytes(Math.max(0, Math.min(value.byteLength, encodedLength - decodedLength)))
        decodedLength += value.byteLength
      }
      if (!decodedLength) throw new Error('测速地址没有返回数据')
      consecutiveFailures = 0
    } catch {
      if (signal.aborted) return
      if (++consecutiveFailures >= 2) {
        stopTest()
        ElMessage.error('测速连接已中断，请检查网络或更换节点后重试')
        return
      }
      await new Promise<void>(resolve => window.setTimeout(resolve, 2000))
    }
  }
}

function onVisibilityChange() {
  if (document.hidden && !runBackground.value) {
    cancelCheck()
    stopTest()
  } else if (isRunning.value && !suspended) {
    restartDownloads()
  }
  setTitle()
  if (!document.hidden) tryAutoStart()
}

function suspend() {
  suspended = true
  cancelCheck()
  stopDownloads()
  if (isRunning.value) setSpeed(0)
}

function resume() {
  if (!suspended) return
  suspended = false
  if (isRunning.value) {
    if (document.hidden && !runBackground.value) stopTest()
    else {
      restartDownloads()
      playBackgroundAudio()
    }
  }
  tryAutoStart()
}

watch(threadNum, value => {
  localStorage.threadNum = value
  syncThreads()
})

watch(runBackground, value => {
  localStorage.runBackground = value
  if (!value) {
    audioDom.value?.pause()
    if (document.hidden) onVisibilityChange()
  } else {
    if (isRunning.value) playBackgroundAudio()
    tryAutoStart()
  }
})

watch(chartShow, async value => {
  localStorage.chartShow = value
  if (!value) return
  await nextTick()
  if (!chartShow.value) return
  renderChart()
  resizeChart()
})

watch(runUrl, value => {
  localStorage.url = value
  if (isRunning.value) {
    stopTest()
    void tryStart()
  } else if (pendingCheck) void tryStart()
})

if (savedUrl && runUrl.value !== savedUrl) localStorage.url = runUrl.value

watch(autoStart, value => { localStorage.autoStart = value })

const copyUrl = () => {
  toClipboard(runUrl.value)
    .then(() => ElMessage.success('已复制当前链接'))
    .catch(() => ElMessage.error('无法复制链接，请检查浏览器的剪贴板权限'))
}

function onPaste(event: ClipboardEvent) {
  if (!event.clipboardData || document.activeElement?.nodeName === 'INPUT') return
  for (const item of Array.from(event.clipboardData.items)) {
    if (item.type !== 'text/plain') continue
    item.getAsString(async text => {
      const url = urlParser(text)
      if (!url) {
        ElMessage.error('没有检测到剪切板中的链接')
        return
      }
      ElMessage.info('读取剪切板链接成功，正在检测链接可用性')
      const result = await checkUrl(url)
      if (result.status) {
        if (!isKnownNode(url)) customNodes.push({ label: new URL(url).hostname, value: url })
        runUrl.value = url
        ElMessage.success('读取剪切板链接成功')
      } else {
        ElMessage.error(result.info)
      }
    })
    break
  }
}

function setTitle(speed = 0) {
  if (!document.hidden) {
    document.title = pageTitle
  } else if (isRunning.value) {
    const used = formatter(state.bytesUsed, 0, [0, 0, 0, 0, 0, 0])
    document.title = speed ? used + ' ' + formatter(speed, 1, [0, 0, 0, 0, 0, 0]) : used
  } else {
    document.title = state.maxUse && state.bytesUsed >= state.maxUse ? '已完成' : '已暂停'
  }
}

function setUsed() {
  state.show.allUsed = formatter(state.bytesUsed, 0, [0, 0, 1, 2, 2, 2])
}

function setSpeed(speed: number) {
  state.show.speed = speed ? formatter(speed, 1, [0, 0, 1, 2, 2, 2]) : '-'
  state.show.speedBit = speed ? formatter(speed * 8, 2, [0, 0, 0, 2, 2, 2]) : '-'
  state.predict.min = speed ? formatter(speed * 60, 0, [0, 0, 0, 1, 1, 1]) : '-'
  state.predict.hour = speed ? formatter(speed * 3600, 0, [0, 0, 0, 1, 1, 1]) : '-'
  state.predict.day = speed ? formatter(speed * 86400, 0, [0, 0, 0, 1, 1, 1]) : '-'
  state.predict.mon = speed ? formatter(speed * 2592000, 0, [0, 0, 0, 1, 1, 1]) : '-'
}


function formatter(num: number, desIndex: number, flo: Array<number>) {
  const describeString = [['B', 'KB', 'MB', 'GB', 'TB', 'PB'],
  ['B/s', 'KB/s', 'MB/s', 'GB/s', 'TB/s', 'PB/s'],
  ['Bps', 'Kbps', 'Mbps', 'Gbps', 'Tbps', 'Pbps']
  ]
  const describe = describeString[desIndex]
  const base = desIndex === 2 ? 1000 : 1024
  let unit = 0
  while (num >= base && unit < describe.length - 1) {
    num /= base
    unit++
  }
  return num.toFixed(flo[unit]) + describe[unit]
}

const EditTableVisible = ref(false)
const addTableVisible = ref(false)
const EditMaxVisible = ref(false)
const EditSpeedVisible = ref(false)
const addForm = ref({
  label: '',
  value: '',
  checking: false
})
const urlParser = (ipt: string) => {
  var a = ipt.match(/https?:\/\/([\w-]+\.)+[\w-]+(:[0-9]+)?(\/\S*)?/);
  return a ? a[0] : '';
}
const addNode = async () => {
  addForm.value.value = urlParser(addForm.value.value)
  addForm.value.checking = true
  const urlStatus = await checkUrl(addForm.value.value)
  if (!urlStatus.status) {
    addForm.value.checking = false
    ElMessage.error(urlStatus.info)
    return
  }
  addForm.value.checking = false
  customNodes.push({
    label: addForm.value.label,
    value: addForm.value.value,
  })
  addForm.value.label = ''
  addForm.value.value = ''
  addTableVisible.value = false
}

const maxUseInput: Ref<{
  num: number | null;
  type: "GB" | "MB" | "TB";
}> = ref({
  num: null,
  type: 'GB',
})
const editMaxUse = () => {
  const units = {
    "MB": 1024 * 1024,
    "GB": 1024 * 1024 * 1024,
    "TB": 1024 * 1024 * 1024 * 1024
  }
  const { num, type } = maxUseInput.value
  state.maxUse = Math.floor(Math.max(0, Number(num) || 0) * units[type])
  localStorage.maxUse = state.maxUse
  if (state.maxUse && state.bytesUsed >= state.maxUse) stopTest()
  maxUseInput.value.num = null
  EditMaxVisible.value = false
}

const maxSpeedInput: Ref<{
  num: number | null;
  type: "Gbps" | "Mbps";
}> = ref({
  num: null,
  type: 'Mbps',
})

const editSpeedUse = () => {
  const units = {
    "Mbps": 1_000_000,
    "Gbps": 1_000_000_000
  }
  const { num, type } = maxSpeedInput.value
  state.maxSpeed = Math.floor(Math.max(0, Number(num) || 0) * units[type])
  localStorage.maxSpeed = state.maxSpeed
  maxSpeedInput.value.num = null
  EditSpeedVisible.value = false
}
const userAgent = navigator.userAgent
const backgroundAudio = /iPhone|Macintosh/i.test(userAgent) ? iosSound
  : /Mobi|Android/i.test(userAgent) && !/MiuiBrowser/i.test(userAgent) ? androidSound : ''
const audioDom = ref<HTMLAudioElement | null>(null)

function playBackgroundAudio() {
  if (isRunning.value && runBackground.value && !suspended) {
    audioDom.value?.play()?.catch(() => {})
  }
}

function onAudioPause() {
  if (runBackground.value && !suspended && audioDom.value?.paused) stopTest()
}

const chartContainer = ref<HTMLDivElement | null>(null)
let myChart: EChartsType | undefined
type ChartPoint = [number, number | null]
let chartPoints: ChartPoint[] = []
let chartSamples: number[] = []
let chartStep = 1

const chartOption = {
    tooltip: {
      trigger: 'axis',
      formatter: function (params: { data?: ChartPoint }[]) {
        const point = params[0]?.data
        if (!point) return ''
        const [time, value] = point
        const speed = value === null ? '-' : formatter(value, 1, [0, 0, 1, 2, 2, 2])
        return `${new Date(time).toLocaleString()}<br />${speed}`
      },
    },
    toolbox: {
      feature: {
        saveAsImage: {}
      }
    },
    title: {
      left: 'left',
      text: '速度图表'
    },
    xAxis: {
      type: 'time',
      boundaryGap: false,
      axisLabel: {
        show: false
      },
      axisTick:{
        show:false
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: (val: number) => formatter(val, 1, [0, 0, 0, 0, 0, 0])
      }
    },
    series: [
      {
        name: '速度',
        type: 'line',
        smooth: false,
        symbol: 'none',
        areaStyle: {},
        data: chartPoints
      }
    ],
    grid: {
      x: 0,
      y: 40,
      x2: 8,
      y2: 10,
      containLabel: true
    },
}

function renderChart() {
  chartOption.series[0].data = chartPoints
  myChart?.setOption(chartOption)
}

function resizeChart() {
  const container = chartContainer.value
  if (!chartShow.value || !container?.clientWidth || !container.clientHeight) return
  if (myChart) {
    myChart.resize()
  } else {
    myChart = echarts.init(container)
    renderChart()
  }
}

function updateChart(speed: number | null) {
  if (speed === null) {
    chartSamples = []
    if (!chartPoints.length || chartPoints[chartPoints.length - 1][1] === null) return
  } else {
    chartSamples.push(speed)
    if (chartSamples.length < chartStep) return
    speed = chartSamples.includes(0) ? 0 : chartSamples.reduce((sum, value) => sum + value, 0) / chartStep
  }
  chartSamples = []
  chartPoints.push([Date.now(), speed])
  if (chartPoints.length >= 200) {
    const reduced: ChartPoint[] = []
    for (let index = 0; index + 1 < chartPoints.length; index += 2) {
      const [time, first] = chartPoints[index]
      const [, second] = chartPoints[index + 1]
      reduced.push([time, first === null || second === null ? null : (first + second) / 2])
    }
    chartPoints = reduced
    chartStep *= 2
  }
  if (chartShow.value) renderChart()
}

onMounted(() => {
  resizeChart()
  window.addEventListener('resize', resizeChart)
  window.addEventListener('paste', onPaste)
  window.addEventListener('pagehide', suspend)
  window.addEventListener('pageshow', resume)
  document.addEventListener('visibilitychange', onVisibilityChange)
  document.addEventListener('freeze', suspend)
  document.addEventListener('resume', resume)
  tryAutoStart()
})

onUnmounted(() => {
  cancelCheck()
  stopDownloads()
  window.removeEventListener('resize', resizeChart)
  window.removeEventListener('paste', onPaste)
  window.removeEventListener('pagehide', suspend)
  window.removeEventListener('pageshow', resume)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  document.removeEventListener('freeze', suspend)
  document.removeEventListener('resume', resume)
  myChart?.dispose()
  myChart = undefined
})
</script>
<style scoped>
.ItemContainer {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-top: 10px;
}

@media (max-width: 760px) {
  .ItemContainer {
    grid-template-columns: 1fr;
  }
}

.showItem {
  border: 1px solid var(--panel-border);
  padding: 16px 16px 14px 20px;
  border-radius: 14px;
  background: var(--metric-bg);
}

.font-data {
  white-space: nowrap;
  font-weight: 700;
  line-height: 2.5rem;
  font-size: 30px;
  letter-spacing: -0.5px;
}

.font-background{
  color: var(--text-secondary, #6e6e73);
  font-size: 14px;
  font-weight: 500;
}

.state-icon {
  display: block;
  margin-right: 10px;
  margin-left: auto;
  margin-top: -10px;
  width: 28px;
  height: 28px;
  color: #8e8e93;
  opacity: 0.5;
}

.state-icon svg {
  width: 100%;
  height: 100%;
}

.state-icon-main{
  color: var(--accent-text);
}

.play-icon {
  width: 48px;
  margin-left: 6px;
  fill: currentColor;
}

.stop-icon {
  width: 76px;
  fill: currentColor;
}

.el-icon-loading{
  color: inherit;
}

@media (prefers-color-scheme: dark) {
    .state-icon{
      color: #98989d;
    }
}

.button {
  display: grid;
  place-items: center;
  background: linear-gradient(145deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: 0;
  padding: 0;
  margin: 36px;
  width: 144px;
  height: 144px;
  border-radius: 50%;
  transition: transform 0.15s ease;
}

.button:not(:disabled) {
  cursor: pointer;
}

.button:focus-visible {
  outline: 2px solid var(--accent-text);
  outline-offset: 4px;
}

.button:not(:disabled):active {
  transform: scale(0.95);
}
</style>
