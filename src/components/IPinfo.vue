<template>
    <div class="card">
        <div class="ip-rows">
          <transition name="el-fade-in">
            <div v-if="localInfo">
                <el-tooltip class="item" effect="dark" :content="localInfo.ip" placement="top">
                    <div @click="copy(localInfo.ip)">
                        <el-tag style="width: 50px;" class="ml-2" type="success">{{ localLay?localLay+"ms":"-ms" }}</el-tag>
                        <el-text style="cursor: pointer;margin-left: 5px;white-space:nowrap;vertical-align: -1px;" class="font-background">{{ localInfo.address }}</el-text>
                    </div>
                </el-tooltip>
            </div>
            <div v-else-if="localFailed" class="font-background">本地 IP 暂不可用</div>
            <div v-else class="font-background">正在查询本地 IP…</div>
          </transition>
          <transition name="el-fade-in">
              <div v-if="globalInfo">
                  <el-tooltip class="item" effect="dark" :content="globalInfo.ip" placement="top">
                      <div @click="copy(globalInfo.ip)">
                          <el-tag style="width: 50px;" class="ml-2" type="success">{{ globalLay?globalLay+"ms":"-ms" }}</el-tag>
                          <el-text style="cursor: pointer;margin-left: 5px;white-space:nowrap;vertical-align: -3px;" class="font-background">{{ globalInfo.country }}</el-text>
                          <el-text style="cursor: pointer;margin-left: 5px;white-space:nowrap;vertical-align: -3px;" class="font-background">{{ globalInfo.isp }}</el-text>
                      </div>
                  </el-tooltip>
              </div>
              <div v-else-if="globalFailed" class="font-background">全球 IP 暂不可用</div>
              <div v-else class="font-background">正在查询全球 IP…</div>
          </transition>
        </div>
    </div>
</template>

<script lang="ts" setup>
const props = defineProps({
    isVisible: Boolean
})
import CountryCode from "../assets/CountryCode.json"
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { toClipboard } from '@soerenmartius/vue3-clipboard'

const localInfo = ref<{ip: string, address: string} | null>(null)
const globalInfo = ref<{ip: string, country: string, isp: string} | null>(null)
const localLay = ref(0)
const globalLay = ref(0)
const localFailed = ref(false)
const globalFailed = ref(false)

function copy(ip: string) {
    toClipboard(ip)
        .then(() => ElMessage.success(`已经复制 IP 地址：${ip}`))
        .catch(() => ElMessage.error('无法复制 IP 地址，请检查浏览器的剪贴板权限'))
}

async function fetchLocalIp(signal: AbortSignal) {
    const response = await fetch('https://myip.ipip.net/', { cache: 'no-store', referrerPolicy: 'no-referrer', signal })
    if (!response.ok) throw new Error('本地 IP 查询失败')
    const result = (await response.text()).trim().match(/^当前\s+IP[：:]\s*(\S+)\s+来自于[：:]\s*(.+)$/)
    if (!result) throw new Error('本地 IP 查询返回格式异常')
    if (!signal.aborted) {
        const [, ip, address] = result
        localInfo.value = { ip, address }
        localFailed.value = false
    }
}

async function fetchGlobalIp(signal: AbortSignal) {
    const response = await fetch('https://api-ipv4.ip.sb/geoip', { cache: 'no-store', referrerPolicy: 'no-referrer', signal })
    if (!response.ok) throw new Error('全球 IP 查询失败')
    const { ip, country, country_code, isp } = await response.json()
    if (typeof ip !== 'string' || !ip) throw new Error('全球 IP 查询返回格式异常')
    const name = CountryCode[country_code as keyof typeof CountryCode] || country
    if (!signal.aborted) {
        globalInfo.value = { ip, country: name, isp }
        globalFailed.value = false
    }
}

async function measureLay(url: string, target: typeof localLay, signal: AbortSignal) {
    const start = performance.now()
    const response = await fetch(url, {
        method: 'HEAD', cache: 'no-store', mode: 'no-cors', referrerPolicy: 'no-referrer', signal,
    })
    if (response.type !== 'opaque' && !response.ok) throw new Error('延迟检测失败')
    if (!signal.aborted) target.value = Math.round(performance.now() - start)
}

function poll(task: (signal: AbortSignal) => Promise<void>, interval: number, onFailure: () => void) {
    let retryDelay = 0
    let retryAt = 0

    watch(() => props.isVisible, (visible, _, onCleanup) => {
        if (!visible) return
        let timer = 0
        let activeRequest: AbortController | undefined
        let cancelled = false

        async function tick() {
            const controller = new AbortController()
            activeRequest = controller
            const timeout = window.setTimeout(() => controller.abort(), 5000)
            let delay = interval
            try {
                await task(controller.signal)
                retryDelay = 0
                retryAt = 0
            } catch {
                if (cancelled) return
                onFailure()
                retryDelay = Math.min(retryDelay ? retryDelay * 2 : 15_000, 120_000)
                retryAt = performance.now() + retryDelay
                delay = retryDelay
            } finally {
                clearTimeout(timeout)
                activeRequest = undefined
            }
            if (!cancelled) timer = window.setTimeout(tick, delay)
        }

        onCleanup(() => {
            cancelled = true
            clearTimeout(timer)
            activeRequest?.abort()
        })
        const wait = retryAt - performance.now()
        if (wait > 0) timer = window.setTimeout(tick, wait)
        else void tick()
    }, { immediate: true })
}

poll(fetchLocalIp, 60_000, () => {
    localInfo.value = null
    localFailed.value = true
})
poll(fetchGlobalIp, 60_000, () => {
    globalInfo.value = null
    globalFailed.value = true
})
poll(signal => measureLay('https://connectivitycheck.platform.hicloud.com/generate_204', localLay, signal), 1000,
    () => { localLay.value = 0 })
poll(signal => measureLay('https://cp.cloudflare.com/', globalLay, signal), 1000,
    () => { globalLay.value = 0 })
</script>

<style scoped>
.ip-rows {
  display: grid;
  gap: 8px;
  text-align: center;
}

.font-background{
  color: var(--text-secondary, #6e6e73);
  font-size: 14px;
  font-weight: 500;
}
</style>
