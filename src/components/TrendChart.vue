<template>
  <div class="chart-wrap">
    <svg :viewBox="`0 0 ${W} ${H}`" class="chart" preserveAspectRatio="none">
      <defs>
        <linearGradient id="gBorrow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3b6ef6" stop-opacity="0.26" />
          <stop offset="100%" stop-color="#3b6ef6" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="gReturn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#14b8a6" stop-opacity="0.2" />
          <stop offset="100%" stop-color="#14b8a6" stop-opacity="0" />
        </linearGradient>
      </defs>

      <!-- 横向网格 -->
      <g>
        <line
          v-for="(t, i) in ticks"
          :key="'grid' + i"
          :x1="pad.l"
          :x2="W - pad.r"
          :y1="t.y"
          :y2="t.y"
          stroke="#e9eefa"
          stroke-width="1"
          stroke-dasharray="3 5"
        />
        <text
          v-for="(t, i) in ticks"
          :key="'lab' + i"
          :x="pad.l - 10"
          :y="t.y + 4"
          text-anchor="end"
          class="axis-text"
        >
          {{ t.v }}
        </text>
      </g>

      <!-- 面积 -->
      <path :d="areaPath(borrowPoints)" fill="url(#gBorrow)" />
      <path :d="areaPath(returnPoints)" fill="url(#gReturn)" />

      <!-- 折线 -->
      <polyline :points="toStr(borrowPoints)" fill="none" stroke="#3b6ef6" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />
      <polyline :points="toStr(returnPoints)" fill="none" stroke="#14b8a6" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />

      <!-- 数据点 -->
      <g v-for="(p, i) in borrowPoints" :key="'b' + i">
        <circle :cx="p.x" :cy="p.y" r="3.4" fill="#fff" stroke="#3b6ef6" stroke-width="2" />
      </g>
      <g v-for="(p, i) in returnPoints" :key="'r' + i">
        <circle :cx="p.x" :cy="p.y" r="3.4" fill="#fff" stroke="#14b8a6" stroke-width="2" />
      </g>

      <!-- 月份 -->
      <text
        v-for="(d, i) in data"
        :key="'m' + i"
        :x="borrowPoints[i]?.x"
        :y="H - 6"
        text-anchor="middle"
        class="axis-text"
      >
        {{ d.month }}
      </text>
    </svg>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: { type: Array, default: () => [] }
})

const W = 760
const H = 240
const pad = { l: 42, r: 16, t: 18, b: 26 }

/** 把任意数值向上取整到 1 / 2 / 5 × 10^n，保证坐标轴刻度是整数好读 */
function niceStep(v) {
  const p = Math.pow(10, Math.floor(Math.log10(v)))
  const n = v / p
  const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10
  return m * p
}

const step = computed(() => {
  const values = props.data.flatMap((d) => [d.borrow, d.return])
  return niceStep(Math.max(...values, 100) / 5)
})

const max = computed(() => step.value * 5)

const ticks = computed(() => {
  const innerH = H - pad.t - pad.b
  return Array.from({ length: 6 }, (_, i) => ({
    v: step.value * (5 - i),
    y: pad.t + (innerH / 5) * i
  }))
})

function pointsOf(key) {
  const innerW = W - pad.l - pad.r
  const innerH = H - pad.t - pad.b
  const step = props.data.length > 1 ? innerW / (props.data.length - 1) : 0
  return props.data.map((d, i) => ({
    x: pad.l + step * i,
    y: pad.t + innerH - (d[key] / max.value) * innerH
  }))
}

const borrowPoints = computed(() => pointsOf('borrow'))
const returnPoints = computed(() => pointsOf('return'))

const toStr = (pts) => pts.map((p) => `${p.x},${p.y}`).join(' ')

function areaPath(pts) {
  if (!pts.length) return ''
  const baseY = H - pad.b
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ')
  return `${line} L${pts[pts.length - 1].x},${baseY} L${pts[0].x},${baseY} Z`
}
</script>

<style scoped>
.chart-wrap {
  width: 100%;
  height: 240px;
}

.chart {
  width: 100%;
  height: 100%;
  overflow: visible;
}

.axis-text {
  font-size: 10.5px;
  fill: #8b99b0;
  letter-spacing: 0.2px;
}
</style>
