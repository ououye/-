/**
 * 截图脚本（开发辅助，不属于网站运行代码）
 * 用 Chrome + CDP 批量截取「翊本书」各页面整页效果图，输出到 screenshots/
 * 用法：先 npm run dev（端口 5174），再 node tools/shot.mjs
 */
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const PORT = 9334
const BASE = 'http://127.0.0.1:5174'
const OUT = join(process.cwd(), 'screenshots')

const AUTH_USER = {
  username: 'admin',
  nickname: '林知远',
  role: '管理员',
  avatar: '林'
}

const pages = [
  { name: '01-登录页', url: '/login', width: 1440, height: 900, auth: false },
  { name: '02-数据看板', url: '/dashboard', width: 1440, height: 1240, auth: true },
  { name: '03-图书管理', url: '/books', width: 1440, height: 900, auth: true },
  {
    name: '04-新增图书弹窗',
    url: '/books',
    width: 1440,
    height: 900,
    auth: true,
    action: `(() => {
      const btn = [...document.querySelectorAll('button')].find((b) => b.innerText.includes('新增图书'));
      if (btn) btn.click();
      return !!btn;
    })()`,
    wait: 900
  },
  { name: '05-分类管理', url: '/categories', width: 1440, height: 900, auth: true },
  { name: '06-借阅管理', url: '/borrows', width: 1440, height: 900, auth: true },
  {
    name: '07-办理借阅弹窗',
    url: '/borrows',
    width: 1440,
    height: 900,
    auth: true,
    action: `(() => {
      const btn = [...document.querySelectorAll('button')].find((b) => b.innerText.includes('办理借阅'));
      if (btn) btn.click();
      return !!btn;
    })()`,
    wait: 1200
  },
  { name: '08-读者管理', url: '/readers', width: 1440, height: 900, auth: true },
  { name: '09-我的借阅', url: '/my', width: 1440, height: 900, auth: true },
  { name: '10-404页面', url: '/nope-page', width: 1440, height: 900, auth: true }
]

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function waitForChrome() {
  for (let i = 0; i < 100; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`)
      if (res.ok) return await res.json()
    } catch {
      /* 等待中 */
    }
    await sleep(200)
  }
  throw new Error('Chrome 调试端口未就绪')
}

function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl)
    let seq = 0
    const pending = new Map()

    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data)
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id)
        pending.delete(msg.id)
        msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result)
      }
    })

    ws.addEventListener('open', () => {
      resolve({
        send(method, params = {}, sessionId) {
          return new Promise((res, rej) => {
            const id = ++seq
            pending.set(id, { res, rej })
            const payload = { id, method, params }
            if (sessionId) payload.sessionId = sessionId
            ws.send(JSON.stringify(payload))
          })
        },
        close: () => ws.close()
      })
    })

    ws.addEventListener('error', reject)
  })
}

const child = spawn(
  CHROME,
  [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${join(tmpdir(), 'yb-shot-cdp')}`,
    'about:blank'
  ],
  { stdio: 'ignore' }
)

try {
  const version = await waitForChrome()
  const client = await connect(version.webSocketDebuggerUrl)
  mkdirSync(OUT, { recursive: true })

  for (const page of pages) {
    const { targetId } = await client.send('Target.createTarget', { url: 'about:blank' })
    const { sessionId } = await client.send('Target.attachToTarget', { targetId, flatten: true })

    await client.send(
      'Emulation.setDeviceMetricsOverride',
      { width: page.width, height: page.height, deviceScaleFactor: 1, mobile: false },
      sessionId
    )
    await client.send('Page.enable', {}, sessionId)
    await client.send('Runtime.enable', {}, sessionId)

    // 先落到同源页面，写入 / 清除登录态
    await client.send('Page.navigate', { url: BASE + '/login' }, sessionId)
    await sleep(900)
    const token = page.auth ? `'mock-token-shot'` : 'null'
    const user = page.auth ? JSON.stringify(JSON.stringify(AUTH_USER)) : 'null'
    const setupScript = page.auth
      ? `localStorage.setItem('YB_TOKEN', ${token});
         localStorage.setItem('YB_USER', ${user});
         localStorage.setItem('YB_LAST_USER', 'admin');`
      : `localStorage.removeItem('YB_TOKEN');
         localStorage.removeItem('YB_USER');
         localStorage.removeItem('YB_LAST_USER');`
    await client.send('Runtime.evaluate', { expression: setupScript }, sessionId)

    await client.send('Page.navigate', { url: BASE + page.url }, sessionId)
    await client.send('Page.bringToFront', {}, sessionId).catch(() => {})
    await sleep(2600)

    // 关闭动画与过渡，避免截到入场动画中间态
    await client.send(
      'Runtime.evaluate',
      {
        expression: `(() => {
          const s = document.createElement('style');
          s.textContent = '*,*::before,*::after{animation-duration:.001s !important;animation-delay:0s !important;transition:none !important;}';
          document.head.appendChild(s);
          return true;
        })()`
      },
      sessionId
    )
    await sleep(180)

    if (page.action) {
      await client.send('Runtime.evaluate', { expression: page.action }, sessionId)
      await sleep(page.wait || 800)
    }

    const metrics = await client.send('Page.getLayoutMetrics', {}, sessionId)
    const size = metrics.cssContentSize || metrics.contentSize
    const height = Math.min(Math.max(Math.round(size.height), page.height), 8000)

    const shot = await client.send(
      'Page.captureScreenshot',
      {
        format: 'png',
        captureBeyondViewport: true,
        clip: { x: 0, y: 0, width: page.width, height, scale: 1 }
      },
      sessionId
    )

    writeFileSync(join(OUT, `${page.name}.png`), Buffer.from(shot.data, 'base64'))
    console.log(`captured ${page.name}.png  ${page.width}x${height}`)

    await client.send('Target.closeTarget', { targetId })
  }

  client.close()
} finally {
  child.kill()
}
