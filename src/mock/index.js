import {
  users,
  categories,
  books,
  readers,
  borrows,
  trend,
  notices,
  banners,
  articles,
  activities,
  entries,
  collects,
  comments
} from './data'


/**
 * 自定义 Axios 适配器（Mock 服务端）
 * ---------------------------------------------------
 * 用内存数组模拟数据库，支持真实的增删改查、分页、校验与业务规则：
 *  - 借书会扣减库存，还书会回补库存
 *  - 库存为 0 不允许借阅
 *  - 有在借图书的分类 / 图书不允许直接删除
 *  - 逾期记录每次请求自动刷新状态
 */

const db = { users, categories, books, readers, borrows, banners, articles, activities, entries, collects, comments }

const today = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** 当前时间，格式 YYYY-MM-DD HH:mm，用于活动起止判断与报名时间 */
const nowText = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

/** 当前登录人昵称（与读者表按姓名关联） */
const currentNickname = () => {
  try {
    return JSON.parse(localStorage.getItem('YB_USER') || 'null')?.nickname || '陈小满'
  } catch {
    return '陈小满'
  }
}

/** 活动状态由结束时间推导，不单独存字段 */
const activityStatus = (a) => (a.endTime < nowText() ? '已结束' : '报名中')


const addDays = (dateStr, days) => {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + days)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** 每次请求前刷新逾期状态 */
function refreshOverdue() {
  const now = today()
  db.borrows.forEach((b) => {
    if (b.status === '借阅中' && b.dueDate < now) b.status = '已逾期'
  })
}

function wait(ms = 260) {
  return new Promise((r) => setTimeout(r, ms))
}

function respond(config, payload, delay) {
  return wait(delay).then(() => ({
    data: payload,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
    request: {}
  }))
}

const ok = (config, data, delay) => respond(config, { code: 0, message: 'success', data }, delay)
const fail = (config, message, code = 400) => respond(config, { code, message, data: null }, 120)

function normalizeUrl(config) {
  const raw = config.url || ''
  let path = /^https?:\/\//.test(raw) ? new URL(raw).pathname : raw
  return path.replace(/^\/api/, '') || '/'
}

function parseBody(config) {
  if (!config.data) return {}
  if (typeof config.data === 'string') {
    try {
      return JSON.parse(config.data)
    } catch {
      return {}
    }
  }
  return config.data
}

function paginate(list, params = {}, defaultSize = 8) {
  const page = Number(params.page) || 1
  const pageSize = Number(params.pageSize) || defaultSize
  return {
    list: list.slice((page - 1) * pageSize, page * pageSize),
    total: list.length,
    page,
    pageSize
  }
}

/** 补一个 nextId，例如 B019 / R011 / C07 */
function nextId(list, prefix, width = 3) {
  const nums = list
    .map((i) => Number(String(i.id).replace(prefix, '')))
    .filter((n) => !Number.isNaN(n))
  const max = nums.length ? Math.max(...nums) : 0
  return prefix + String(max + 1).padStart(width, '0')
}

export async function mockAdapter(config) {
  const url = normalizeUrl(config)
  const method = (config.method || 'get').toLowerCase()
  const params = config.params || {}
  const body = parseBody(config)

  refreshOverdue()

  /* ==================== 登录 ==================== */
  if (url === '/login' && method === 'post') {
    const user = db.users.find((u) => u.username === body.username && u.password === body.password)
    if (!user) return fail(config, '账号或密码错误', 401)
    return ok(
      config,
      {
        token: 'mock-token-' + Date.now(),
        user: { username: user.username, nickname: user.nickname, role: user.role, avatar: user.avatar }
      },
      420
    )
  }

  /* ==================== 数据看板 ==================== */
  if (url === '/dashboard' && method === 'get') {
    const totalCopies = db.books.reduce((s, b) => s + b.total, 0)
    const totalStock = db.books.reduce((s, b) => s + b.stock, 0)
    const borrowing = db.borrows.filter((b) => b.status === '借阅中').length
    const overdue = db.borrows.filter((b) => b.status === '已逾期').length
    const lowStock = db.books.filter((b) => b.stock <= 2).length

    const categoryStats = db.categories.map((c) => {
      const list = db.books.filter((b) => b.category === c.name)
      return {
        name: c.name,
        color: c.color,
        count: list.length,
        copies: list.reduce((s, b) => s + b.total, 0)
      }
    })

    const hotBooks = [...db.books]
      .sort((a, b) => b.borrowCount - a.borrowCount)
      .slice(0, 5)
      .map((b) => ({ id: b.id, title: b.title, author: b.author, borrowCount: b.borrowCount, category: b.category }))

    const recentBorrows = [...db.borrows]
      .sort((a, b) => (a.borrowDate < b.borrowDate ? 1 : -1))
      .slice(0, 6)

    return ok(config, {
      stats: {
        totalCopies,
        titleCount: db.books.length,
        readerCount: db.readers.length,
        borrowing,
        overdue,
        totalStock,
        lowStock,
        monthBorrow: trend[trend.length - 1].borrow
      },
      trend,
      categoryStats,
      hotBooks,
      recentBorrows,
      notices,
      contentStats: {
        articles: db.articles.filter((a) => a.status === '已发布').length,
        activities: db.activities.filter((a) => activityStatus(a) === '报名中').length,
        pendingComments: db.comments.filter((c) => c.status === '待审核').length,
        collects: db.collects.length,
        entries: db.entries.length
      }
    })
  }

  /* ==================== 图书 ==================== */
  if (url === '/books' && method === 'get') {
    let list = [...db.books]
    if (params.keyword) {
      const kw = String(params.keyword).trim().toLowerCase()
      list = list.filter(
        (b) =>
          b.title.toLowerCase().includes(kw) ||
          b.author.toLowerCase().includes(kw) ||
          b.isbn.includes(kw)
      )
    }
    if (params.category && params.category !== '全部') {
      list = list.filter((b) => b.category === params.category)
    }
    if (params.status && params.status !== '全部') {
      list = list.filter((b) => b.status === params.status)
    }
    if (params.stock === 'low') {
      list = list.filter((b) => b.stock <= 2)
    }
    return ok(config, {
      ...paginate(list, params),
      categories: db.categories.map((c) => c.name),
      stats: {
        totalStock: db.books.reduce((s, b) => s + b.stock, 0),
        totalCopies: db.books.reduce((s, b) => s + b.total, 0),
        lowStock: db.books.filter((b) => b.stock <= 2).length
      }
    })
  }

  if (url === '/books' && method === 'post') {
    if (!body.title || !body.author || !body.isbn) {
      return fail(config, '书名、作者、ISBN 不能为空')
    }
    if (db.books.some((b) => b.isbn === body.isbn)) {
      return fail(config, `ISBN ${body.isbn} 已存在，请勿重复录入`)
    }
    const book = {
      id: nextId(db.books, 'B'),
      title: body.title,
      author: body.author,
      publisher: body.publisher || '—',
      isbn: body.isbn,
      category: body.category || db.categories[0].name,
      price: Number(body.price) || 0,
      total: Number(body.total) || 1,
      stock: Number(body.stock ?? body.total) || 0,
      status: body.status || '在架',
      publishDate: body.publishDate || today(),
      borrowCount: 0,
      desc: body.desc || ''
    }
    db.books.unshift(book)
    return ok(config, book, 400)
  }

  const bookStatusMatch = url.match(/^\/books\/([\w-]+)\/status$/)
  if (bookStatusMatch && method === 'patch') {
    const book = db.books.find((b) => b.id === bookStatusMatch[1])
    if (!book) return fail(config, '图书不存在', 404)
    book.status = body.status
    return ok(config, book)
  }

  const bookMatch = url.match(/^\/books\/([\w-]+)$/)
  if (bookMatch && method === 'put') {
    const book = db.books.find((b) => b.id === bookMatch[1])
    if (!book) return fail(config, '图书不存在', 404)
    if (db.books.some((b) => b.isbn === body.isbn && b.id !== book.id)) {
      return fail(config, `ISBN ${body.isbn} 已被其他图书占用`)
    }
    Object.assign(book, {
      title: body.title,
      author: body.author,
      publisher: body.publisher,
      isbn: body.isbn,
      category: body.category,
      price: Number(body.price) || 0,
      total: Number(body.total) || 0,
      stock: Number(body.stock) || 0,
      status: body.status,
      publishDate: body.publishDate,
      desc: body.desc
    })
    return ok(config, book, 360)
  }

  if (bookMatch && method === 'delete') {
    const index = db.books.findIndex((b) => b.id === bookMatch[1])
    if (index === -1) return fail(config, '图书不存在', 404)
    const active = db.borrows.some((b) => b.bookId === bookMatch[1] && b.status !== '已归还')
    if (active) return fail(config, '该图书仍有未归还的借阅记录，无法删除')
    db.books.splice(index, 1)
    return ok(config, { id: bookMatch[1] })
  }

  /* ==================== 分类 ==================== */
  if (url === '/categories' && method === 'get') {
    return ok(
      config,
      db.categories.map((c) => {
        const list = db.books.filter((b) => b.category === c.name)
        return {
          ...c,
          bookCount: list.length,
          copies: list.reduce((s, b) => s + b.total, 0),
          borrowCount: list.reduce((s, b) => s + b.borrowCount, 0)
        }
      })
    )
  }

  if (url === '/categories' && method === 'post') {
    if (!body.name) return fail(config, '分类名称不能为空')
    if (db.categories.some((c) => c.name === body.name)) return fail(config, '该分类已存在')
    const item = {
      id: nextId(db.categories, 'C', 2),
      name: body.name,
      code: body.code || 'X',
      color: body.color || '#3b6ef6',
      desc: body.desc || ''
    }
    db.categories.push(item)
    return ok(config, item, 320)
  }

  const cateMatch = url.match(/^\/categories\/([\w-]+)$/)
  if (cateMatch && method === 'put') {
    const item = db.categories.find((c) => c.id === cateMatch[1])
    if (!item) return fail(config, '分类不存在', 404)
    const oldName = item.name
    Object.assign(item, { name: body.name, code: body.code, color: body.color, desc: body.desc })
    // 同步更新图书上的分类名
    if (oldName !== body.name) {
      db.books.forEach((b) => {
        if (b.category === oldName) b.category = body.name
      })
    }
    return ok(config, item, 320)
  }

  if (cateMatch && method === 'delete') {
    const item = db.categories.find((c) => c.id === cateMatch[1])
    if (!item) return fail(config, '分类不存在', 404)
    if (db.books.some((b) => b.category === item.name)) {
      return fail(config, '该分类下仍有图书，请先调整图书分类')
    }
    db.categories = db.categories.filter((c) => c.id !== item.id)
    return ok(config, { id: item.id })
  }

  /* ==================== 借阅 ==================== */
  if (url === '/borrows' && method === 'get') {
    let list = [...db.borrows].sort((a, b) => (a.borrowDate < b.borrowDate ? 1 : -1))
    if (params.keyword) {
      const kw = String(params.keyword).trim().toLowerCase()
      list = list.filter(
        (b) =>
          b.bookTitle.toLowerCase().includes(kw) ||
          b.readerName.toLowerCase().includes(kw) ||
          b.id.toLowerCase().includes(kw)
      )
    }
    if (params.status && params.status !== '全部') {
      list = list.filter((b) => b.status === params.status)
    }
    return ok(config, {
      ...paginate(list, params, 8),
      counts: {
        all: db.borrows.length,
        borrowing: db.borrows.filter((b) => b.status === '借阅中').length,
        overdue: db.borrows.filter((b) => b.status === '已逾期').length,
        returned: db.borrows.filter((b) => b.status === '已归还').length
      }
    })
  }

  if (url === '/borrows' && method === 'post') {
    const { bookId, readerId } = body
    const book = db.books.find((b) => b.id === bookId)
    const reader = db.readers.find((r) => r.id === readerId)
    if (!book) return fail(config, '图书不存在', 404)
    if (!reader) return fail(config, '读者不存在', 404)
    if (reader.status === '冻结') return fail(config, `读者「${reader.name}」账号已冻结，无法借阅`)
    if (book.status === '下架') return fail(config, '该图书已下架，无法借阅')
    if (book.stock <= 0) return fail(config, `《${book.title}》库存不足，暂不可借`)
    if (db.borrows.some((b) => b.bookId === bookId && b.readerId === readerId && b.status !== '已归还')) {
      return fail(config, `读者「${reader.name}」已借阅该书且尚未归还`)
    }

    const seq = String(db.borrows.length + 1).padStart(3, '0')
    const record = {
      id: 'L' + today().replace(/-/g, '') + seq,
      bookId,
      bookTitle: book.title,
      readerId,
      readerName: reader.name,
      borrowDate: today(),
      dueDate: addDays(today(), 30),
      returnDate: '',
      status: '借阅中'
    }
    book.stock -= 1
    book.borrowCount += 1
    reader.borrowCount += 1
    db.borrows.unshift(record)
    return ok(config, record, 460)
  }

  const returnMatch = url.match(/^\/borrows\/([\w-]+)\/return$/)
  if (returnMatch && method === 'put') {
    const record = db.borrows.find((b) => b.id === returnMatch[1])
    if (!record) return fail(config, '借阅记录不存在', 404)
    if (record.status === '已归还') return fail(config, '该记录已归还')
    record.status = '已归还'
    record.returnDate = today()
    const book = db.books.find((b) => b.id === record.bookId)
    if (book) book.stock = Math.min(book.total, book.stock + 1)
    return ok(config, record, 420)
  }

  const renewMatch = url.match(/^\/borrows\/([\w-]+)\/renew$/)
  if (renewMatch && method === 'put') {
    const record = db.borrows.find((b) => b.id === renewMatch[1])
    if (!record) return fail(config, '借阅记录不存在', 404)
    if (record.status === '已归还') return fail(config, '已归还的记录不能续借')
    record.dueDate = addDays(record.dueDate, 30)
    record.status = '借阅中'
    return ok(config, record, 360)
  }

  /* ==================== 读者 ==================== */
  if (url === '/readers' && method === 'get') {
    let list = [...db.readers]
    if (params.keyword) {
      const kw = String(params.keyword).trim().toLowerCase()
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(kw) ||
          r.studentNo.toLowerCase().includes(kw) ||
          r.phone.includes(kw)
      )
    }
    if (params.type && params.type !== '全部') {
      list = list.filter((r) => r.type === params.type)
    }
    return ok(config, {
      ...paginate(list, params, 8),
      counts: {
        all: db.readers.length,
        student: db.readers.filter((r) => r.type === '学生').length,
        teacher: db.readers.filter((r) => r.type === '教师').length,
        frozen: db.readers.filter((r) => r.status === '冻结').length
      }
    })
  }

  if (url === '/readers' && method === 'post') {
    if (!body.name || !body.studentNo) return fail(config, '姓名与学号/工号不能为空')
    if (db.readers.some((r) => r.studentNo === body.studentNo)) return fail(config, '该学号/工号已存在')
    const item = {
      id: nextId(db.readers, 'R'),
      name: body.name,
      studentNo: body.studentNo,
      type: body.type || '学生',
      college: body.college || '—',
      phone: body.phone || '',
      status: body.status || '正常',
      joinDate: body.joinDate || today(),
      borrowCount: 0
    }
    db.readers.unshift(item)
    return ok(config, item, 380)
  }

  const readerMatch = url.match(/^\/readers\/([\w-]+)$/)
  if (readerMatch && method === 'put') {
    const item = db.readers.find((r) => r.id === readerMatch[1])
    if (!item) return fail(config, '读者不存在', 404)
    Object.assign(item, {
      name: body.name,
      studentNo: body.studentNo,
      type: body.type,
      college: body.college,
      phone: body.phone,
      status: body.status
    })
    return ok(config, item, 340)
  }

  if (readerMatch && method === 'delete') {
    const item = db.readers.find((r) => r.id === readerMatch[1])
    if (!item) return fail(config, '读者不存在', 404)
    if (db.borrows.some((b) => b.readerId === item.id && b.status !== '已归还')) {
      return fail(config, '该读者还有未归还的图书，无法删除')
    }
    db.readers = db.readers.filter((r) => r.id !== item.id)
    return ok(config, { id: item.id })
  }

  /* ==================== 我的借阅 ==================== */
  if (url === '/my/borrows' && method === 'get') {
    const stored = JSON.parse(localStorage.getItem('YB_USER') || 'null')
    const name = stored?.nickname || '陈小满'
    const list = db.borrows.filter((b) => b.readerName === name)
    return ok(config, {
      reader: db.readers.find((r) => r.name === name) || null,
      list,
      counts: {
        borrowing: list.filter((b) => b.status === '借阅中').length,
        overdue: list.filter((b) => b.status === '已逾期').length,
        returned: list.filter((b) => b.status === '已归还').length
      }
    })
  }

  /* ==================== 轮播图（内容运营） ==================== */
  if (url === '/banners' && method === 'get') {
    const list = [...db.banners].sort((a, b) => a.sort - b.sort)
    return ok(config, {
      list,
      counts: {
        all: list.length,
        enabled: list.filter((b) => b.status === '启用').length
      }
    })
  }

  if (url === '/banners' && method === 'post') {
    if (!body.title) return fail(config, '轮播图标题不能为空')
    const item = {
      id: nextId(db.banners, 'BN', 2),
      title: body.title,
      subtitle: body.subtitle || '',
      link: body.link || '/books',
      theme: Number(body.theme) || 0,
      sort: Number(body.sort) || db.banners.length + 1,
      status: body.status || '启用'
    }
    db.banners.push(item)
    return ok(config, item, 360)
  }

  const bannerStatusMatch = url.match(/^\/banners\/([\w-]+)\/status$/)
  if (bannerStatusMatch && method === 'patch') {
    const item = db.banners.find((b) => b.id === bannerStatusMatch[1])
    if (!item) return fail(config, '轮播图不存在', 404)
    item.status = body.status === '停用' ? '停用' : '启用'
    return ok(config, item)
  }

  const bannerMoveMatch = url.match(/^\/banners\/([\w-]+)\/move$/)
  if (bannerMoveMatch && method === 'patch') {
    const sorted = [...db.banners].sort((a, b) => a.sort - b.sort)
    const index = sorted.findIndex((b) => b.id === bannerMoveMatch[1])
    if (index === -1) return fail(config, '轮播图不存在', 404)
    const target = body.dir === 'up' ? index - 1 : index + 1
    if (target < 0 || target >= sorted.length) return fail(config, '已经到边界了')
    const a = sorted[index]
    const b = sorted[target]
    const temp = a.sort
    a.sort = b.sort
    b.sort = temp
    return ok(config, [...db.banners].sort((x, y) => x.sort - y.sort))
  }

  const bannerMatch = url.match(/^\/banners\/([\w-]+)$/)
  if (bannerMatch && method === 'put') {
    const item = db.banners.find((b) => b.id === bannerMatch[1])
    if (!item) return fail(config, '轮播图不存在', 404)
    Object.assign(item, {
      title: body.title,
      subtitle: body.subtitle,
      link: body.link,
      theme: Number(body.theme) || 0,
      sort: Number(body.sort) || item.sort,
      status: body.status || item.status
    })
    return ok(config, item, 340)
  }

  if (bannerMatch && method === 'delete') {
    const index = db.banners.findIndex((b) => b.id === bannerMatch[1])
    if (index === -1) return fail(config, '轮播图不存在', 404)
    db.banners.splice(index, 1)
    return ok(config, { id: bannerMatch[1] })
  }

  /* ==================== 公告 / 资讯 ==================== */
  if (url === '/articles' && method === 'get') {
    let list = [...db.articles]
    if (params.keyword) {
      const kw = String(params.keyword).trim().toLowerCase()
      list = list.filter(
        (a) => a.title.toLowerCase().includes(kw) || a.content.toLowerCase().includes(kw)
      )
    }
    if (params.category && params.category !== '全部') {
      list = list.filter((a) => a.category === params.category)
    }
    if (params.status && params.status !== '全部') {
      list = list.filter((a) => a.status === params.status)
    }
    list.sort((a, b) => (b.top ? 1 : 0) - (a.top ? 1 : 0) || (a.publishDate < b.publishDate ? 1 : -1))
    return ok(config, {
      ...paginate(list, params, 6),
      counts: {
        all: db.articles.length,
        published: db.articles.filter((a) => a.status === '已发布').length,
        draft: db.articles.filter((a) => a.status === '草稿').length,
        top: db.articles.filter((a) => a.top).length
      }
    })
  }

  if (url === '/articles' && method === 'post') {
    if (!body.title) return fail(config, '公告标题不能为空')
    if (!body.content) return fail(config, '公告内容不能为空')
    const item = {
      id: nextId(db.articles, 'A', 2),
      title: body.title,
      category: body.category || '通知公告',
      content: body.content,
      author: currentNickname(),
      publishDate: body.publishDate || today(),
      views: 0,
      top: !!body.top,
      status: body.status || '已发布'
    }
    db.articles.unshift(item)
    return ok(config, item, 380)
  }

  const articleTopMatch = url.match(/^\/articles\/([\w-]+)\/top$/)
  if (articleTopMatch && method === 'patch') {
    const item = db.articles.find((a) => a.id === articleTopMatch[1])
    if (!item) return fail(config, '公告不存在', 404)
    item.top = !!body.top
    return ok(config, item)
  }

  const articleStatusMatch = url.match(/^\/articles\/([\w-]+)\/status$/)
  if (articleStatusMatch && method === 'patch') {
    const item = db.articles.find((a) => a.id === articleStatusMatch[1])
    if (!item) return fail(config, '公告不存在', 404)
    item.status = body.status === '草稿' ? '草稿' : '已发布'
    return ok(config, item)
  }

  const articleMatch = url.match(/^\/articles\/([\w-]+)$/)
  if (articleMatch && method === 'put') {
    const item = db.articles.find((a) => a.id === articleMatch[1])
    if (!item) return fail(config, '公告不存在', 404)
    Object.assign(item, {
      title: body.title,
      category: body.category,
      content: body.content,
      top: !!body.top,
      status: body.status || item.status
    })
    return ok(config, item, 340)
  }

  if (articleMatch && method === 'delete') {
    const index = db.articles.findIndex((a) => a.id === articleMatch[1])
    if (index === -1) return fail(config, '公告不存在', 404)
    db.articles.splice(index, 1)
    return ok(config, { id: articleMatch[1] })
  }

  /* ==================== 活动 ==================== */
  if (url === '/activities' && method === 'get') {
    let list = db.activities.map((a) => ({
      ...a,
      joined: db.entries.filter((e) => e.activityId === a.id).length,
      status: activityStatus(a)
    }))
    if (params.keyword) {
      const kw = String(params.keyword).trim().toLowerCase()
      list = list.filter((a) => a.title.toLowerCase().includes(kw) || a.place.toLowerCase().includes(kw))
    }
    if (params.status && params.status !== '全部') {
      list = list.filter((a) => a.status === params.status)
    }
    list.sort((a, b) => (a.startTime < b.startTime ? 1 : -1))
    return ok(config, {
      ...paginate(list, params, 6),
      counts: {
        all: db.activities.length,
        ongoing: db.activities.filter((a) => activityStatus(a) === '报名中').length,
        ended: db.activities.filter((a) => activityStatus(a) === '已结束').length,
        joined: db.entries.length
      }
    })
  }

  if (url === '/activities' && method === 'post') {
    if (!body.title || !body.place) return fail(config, '活动名称与地点不能为空')
    if (!body.startTime || !body.endTime) return fail(config, '请选择活动起止时间')
    if (body.endTime <= body.startTime) return fail(config, '结束时间必须晚于开始时间')
    const item = {
      id: nextId(db.activities, 'AC', 2),
      title: body.title,
      place: body.place,
      startTime: body.startTime,
      endTime: body.endTime,
      capacity: Number(body.capacity) || 30,
      theme: Number(body.theme) || 0,
      desc: body.desc || ''
    }
    db.activities.unshift(item)
    return ok(config, { ...item, joined: 0, status: activityStatus(item) }, 400)
  }

  const activityEntriesMatch = url.match(/^\/activities\/([\w-]+)\/entries$/)
  if (activityEntriesMatch && method === 'get') {
    const activity = db.activities.find((a) => a.id === activityEntriesMatch[1])
    if (!activity) return fail(config, '活动不存在', 404)
    const list = db.entries
      .filter((e) => e.activityId === activity.id)
      .sort((a, b) => (a.joinTime < b.joinTime ? 1 : -1))
    return ok(config, {
      activity: {
        ...activity,
        joined: list.length,
        status: activityStatus(activity)
      },
      list,
      total: list.length
    })
  }

  const activityJoinMatch = url.match(/^\/activities\/([\w-]+)\/join$/)
  if (activityJoinMatch && method === 'post') {
    const activity = db.activities.find((a) => a.id === activityJoinMatch[1])
    if (!activity) return fail(config, '活动不存在', 404)
    if (activityStatus(activity) === '已结束') return fail(config, '该活动已结束，无法报名')
    const reader =
      db.readers.find((r) => r.id === body.readerId) ||
      db.readers.find((r) => r.name === currentNickname())
    if (!reader) return fail(config, '未找到对应的读者信息', 404)
    if (reader.status === '冻结') return fail(config, `读者「${reader.name}」账号已冻结，无法报名`)
    const joined = db.entries.filter((e) => e.activityId === activity.id)
    if (joined.length >= activity.capacity) return fail(config, '活动名额已满，暂不可报名')
    if (joined.some((e) => e.readerId === reader.id)) return fail(config, '你已经报名过该活动')

    const entry = {
      id: nextId(db.entries, 'E', 3),
      activityId: activity.id,
      activityTitle: activity.title,
      readerId: reader.id,
      readerName: reader.name,
      phone: reader.phone,
      joinTime: nowText(),
      status: '已报名'
    }
    db.entries.unshift(entry)
    return ok(config, entry, 420)
  }

  const activityMatch = url.match(/^\/activities\/([\w-]+)$/)
  if (activityMatch && method === 'put') {
    const item = db.activities.find((a) => a.id === activityMatch[1])
    if (!item) return fail(config, '活动不存在', 404)
    if (body.endTime && body.startTime && body.endTime <= body.startTime) {
      return fail(config, '结束时间必须晚于开始时间')
    }
    const joined = db.entries.filter((e) => e.activityId === item.id).length
    if (body.capacity && Number(body.capacity) < joined) {
      return fail(config, `已有 ${joined} 人报名，名额不能小于报名人数`)
    }
    Object.assign(item, {
      title: body.title,
      place: body.place,
      startTime: body.startTime,
      endTime: body.endTime,
      capacity: Number(body.capacity) || item.capacity,
      theme: Number(body.theme) || item.theme,
      desc: body.desc
    })
    return ok(config, { ...item, joined, status: activityStatus(item) }, 360)
  }

  if (activityMatch && method === 'delete') {
    const index = db.activities.findIndex((a) => a.id === activityMatch[1])
    if (index === -1) return fail(config, '活动不存在', 404)
    if (db.entries.some((e) => e.activityId === activityMatch[1])) {
      return fail(config, '该活动已有报名记录，请先在报名名单中移除')
    }
    db.activities.splice(index, 1)
    return ok(config, { id: activityMatch[1] })
  }

  /* ==================== 活动报名 ==================== */
  const entryStatusMatch = url.match(/^\/entries\/([\w-]+)\/status$/)
  if (entryStatusMatch && method === 'patch') {
    const item = db.entries.find((e) => e.id === entryStatusMatch[1])
    if (!item) return fail(config, '报名记录不存在', 404)
    item.status = body.status === '已签到' ? '已签到' : '已报名'
    return ok(config, item)
  }

  const entryMatch = url.match(/^\/entries\/([\w-]+)$/)
  if (entryMatch && method === 'delete') {
    const index = db.entries.findIndex((e) => e.id === entryMatch[1])
    if (index === -1) return fail(config, '报名记录不存在', 404)
    db.entries.splice(index, 1)
    return ok(config, { id: entryMatch[1] })
  }

  /* ==================== 评论 ==================== */
  if (url === '/comments' && method === 'get') {
    let list = [...db.comments]
    if (params.keyword) {
      const kw = String(params.keyword).trim().toLowerCase()
      list = list.filter(
        (c) =>
          c.bookTitle.toLowerCase().includes(kw) ||
          c.readerName.toLowerCase().includes(kw) ||
          c.content.toLowerCase().includes(kw)
      )
    }
    if (params.status && params.status !== '全部') {
      list = list.filter((c) => c.status === params.status)
    }
    if (params.rating && params.rating !== '全部') {
      list = list.filter((c) => Number(c.rating) === Number(params.rating))
    }
    list.sort((a, b) => (a.createTime < b.createTime ? 1 : -1))
    const approved = db.comments.filter((c) => c.status === '已通过')
    return ok(config, {
      ...paginate(list, params, 6),
      counts: {
        all: db.comments.length,
        pending: db.comments.filter((c) => c.status === '待审核').length,
        approved: approved.length,
        rejected: db.comments.filter((c) => c.status === '已驳回').length
      },
      avgRating: approved.length
        ? Number((approved.reduce((s, c) => s + c.rating, 0) / approved.length).toFixed(1))
        : 0
    })
  }

  if (url === '/comments' && method === 'post') {
    const book = db.books.find((b) => b.id === body.bookId)
    if (!book) return fail(config, '图书不存在', 404)
    if (!body.content || !String(body.content).trim()) return fail(config, '评论内容不能为空')
    const reader = db.readers.find((r) => r.name === currentNickname())
    const item = {
      id: nextId(db.comments, 'M', 3),
      bookId: book.id,
      bookTitle: book.title,
      readerId: reader?.id || 'R001',
      readerName: reader?.name || currentNickname(),
      rating: Math.min(5, Math.max(1, Number(body.rating) || 5)),
      content: String(body.content).trim(),
      createTime: nowText(),
      status: '待审核'
    }
    db.comments.unshift(item)
    return ok(config, item, 420)
  }

  const commentAuditMatch = url.match(/^\/comments\/([\w-]+)\/audit$/)
  if (commentAuditMatch && method === 'patch') {
    const item = db.comments.find((c) => c.id === commentAuditMatch[1])
    if (!item) return fail(config, '评论不存在', 404)
    if (!['已通过', '已驳回', '待审核'].includes(body.status)) {
      return fail(config, '未知的审核状态')
    }
    item.status = body.status
    return ok(config, item, 300)
  }

  const commentMatch = url.match(/^\/comments\/([\w-]+)$/)
  if (commentMatch && method === 'delete') {
    const index = db.comments.findIndex((c) => c.id === commentMatch[1])
    if (index === -1) return fail(config, '评论不存在', 404)
    db.comments.splice(index, 1)
    return ok(config, { id: commentMatch[1] })
  }

  /* ==================== 收藏 ==================== */
  if (url === '/collects' && method === 'get') {
    const list = [...db.collects]
      .sort((a, b) => (a.collectTime < b.collectTime ? 1 : -1))
      .map((c) => {
        const book = db.books.find((b) => b.id === c.bookId)
        return { ...c, author: book?.author || '—', category: book?.category || '—', stock: book?.stock ?? 0 }
      })
    return ok(config, { list, total: list.length })
  }

  if (url === '/collects/toggle' && method === 'post') {
    const book = db.books.find((b) => b.id === body.bookId)
    if (!book) return fail(config, '图书不存在', 404)
    const reader = db.readers.find((r) => r.name === currentNickname())
    const readerId = reader?.id || 'R001'
    const index = db.collects.findIndex((c) => c.bookId === book.id && c.readerId === readerId)
    if (index > -1) {
      db.collects.splice(index, 1)
      return ok(config, { collected: false, bookId: book.id }, 260)
    }
    const item = {
      id: nextId(db.collects, 'CT', 2),
      bookId: book.id,
      bookTitle: book.title,
      readerId,
      readerName: reader?.name || currentNickname(),
      collectTime: nowText()
    }
    db.collects.unshift(item)
    return ok(config, { collected: true, bookId: book.id, item }, 260)
  }

  if (url === '/my/collects' && method === 'get') {
    const name = currentNickname()
    const list = db.collects
      .filter((c) => c.readerName === name)
      .sort((a, b) => (a.collectTime < b.collectTime ? 1 : -1))
      .map((c) => {
        const book = db.books.find((b) => b.id === c.bookId)
        return {
          ...c,
          author: book?.author || '—',
          category: book?.category || '—',
          stock: book?.stock ?? 0,
          status: book?.status || '下架'
        }
      })
    return ok(config, { list, total: list.length })
  }

  const collectMatch = url.match(/^\/collects\/([\w-]+)$/)
  if (collectMatch && method === 'delete') {
    const index = db.collects.findIndex((c) => c.id === collectMatch[1])
    if (index === -1) return fail(config, '收藏记录不存在', 404)
    db.collects.splice(index, 1)
    return ok(config, { id: collectMatch[1] })
  }

  /* ==================== 我的活动 ==================== */
  if (url === '/my/activities' && method === 'get') {
    const name = currentNickname()
    const list = db.entries
      .filter((e) => e.readerName === name)
      .sort((a, b) => (a.joinTime < b.joinTime ? 1 : -1))
      .map((e) => {
        const activity = db.activities.find((a) => a.id === e.activityId)
        return {
          ...e,
          place: activity?.place || '—',
          startTime: activity?.startTime || '',
          endTime: activity?.endTime || '',
          activityStatus: activity ? activityStatus(activity) : '已结束'
        }
      })
    return ok(config, { list, total: list.length })
  }

  /* ==================== 图书详情（含评论与收藏状态） ==================== */
  if (bookMatch && method === 'get') {
    const book = db.books.find((b) => b.id === bookMatch[1])
    if (!book) return fail(config, '图书不存在', 404)
    const list = db.comments
      .filter((c) => c.bookId === book.id && c.status === '已通过')
      .sort((a, b) => (a.createTime < b.createTime ? 1 : -1))
    const name = currentNickname()
    return ok(config, {
      book,
      comments: list,
      commentCount: list.length,
      avgRating: list.length
        ? Number((list.reduce((s, c) => s + c.rating, 0) / list.length).toFixed(1))
        : 0,
      collected: db.collects.some((c) => c.bookId === book.id && c.readerName === name),
      collectCount: db.collects.filter((c) => c.bookId === book.id).length
    })
  }

  return fail(config, `接口不存在: ${method.toUpperCase()} ${url}`, 404)

}
