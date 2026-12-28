import request from './request'

/* ==================== 接口统一管理 ==================== */

// 登录
export const login = (data) => request.post('/login', data)

// 看板
export const getDashboard = () => request.get('/dashboard')

// 图书
export const getBooks = (params) => request.get('/books', { params })
export const createBook = (data) => request.post('/books', data)
export const updateBook = (id, data) => request.put(`/books/${id}`, data)
export const deleteBook = (id) => request.delete(`/books/${id}`)
export const updateBookStatus = (id, status) => request.patch(`/books/${id}/status`, { status })

// 分类
export const getCategories = () => request.get('/categories')
export const createCategory = (data) => request.post('/categories', data)
export const updateCategory = (id, data) => request.put(`/categories/${id}`, data)
export const deleteCategory = (id) => request.delete(`/categories/${id}`)

// 借阅
export const getBorrows = (params) => request.get('/borrows', { params })
export const createBorrow = (data) => request.post('/borrows', data)
export const returnBook = (id) => request.put(`/borrows/${id}/return`)
export const renewBorrow = (id) => request.put(`/borrows/${id}/renew`)

// 读者
export const getReaders = (params) => request.get('/readers', { params })
export const createReader = (data) => request.post('/readers', data)
export const updateReader = (id, data) => request.put(`/readers/${id}`, data)
export const deleteReader = (id) => request.delete(`/readers/${id}`)

// 我的借阅
export const getMyBorrows = () => request.get('/my/borrows')

/* ==================== 内容运营（v1.2 新增） ==================== */

// 轮播图
export const getBanners = () => request.get('/banners')
export const createBanner = (data) => request.post('/banners', data)
export const updateBanner = (id, data) => request.put(`/banners/${id}`, data)
export const deleteBanner = (id) => request.delete(`/banners/${id}`)
export const updateBannerStatus = (id, status) => request.patch(`/banners/${id}/status`, { status })
export const moveBanner = (id, dir) => request.patch(`/banners/${id}/move`, { dir })

// 公告
export const getArticles = (params) => request.get('/articles', { params })
export const createArticle = (data) => request.post('/articles', data)
export const updateArticle = (id, data) => request.put(`/articles/${id}`, data)
export const deleteArticle = (id) => request.delete(`/articles/${id}`)
export const toggleArticleTop = (id, top) => request.patch(`/articles/${id}/top`, { top })
export const updateArticleStatus = (id, status) => request.patch(`/articles/${id}/status`, { status })

// 活动
export const getActivities = (params) => request.get('/activities', { params })
export const createActivity = (data) => request.post('/activities', data)
export const updateActivity = (id, data) => request.put(`/activities/${id}`, data)
export const deleteActivity = (id) => request.delete(`/activities/${id}`)
export const getActivityEntries = (id) => request.get(`/activities/${id}/entries`)
export const joinActivity = (id, data) => request.post(`/activities/${id}/join`, data)
export const updateEntryStatus = (id, status) => request.patch(`/entries/${id}/status`, { status })
export const deleteEntry = (id) => request.delete(`/entries/${id}`)

// 评论
export const getComments = (params) => request.get('/comments', { params })
export const createComment = (data) => request.post('/comments', data)
export const auditComment = (id, status) => request.patch(`/comments/${id}/audit`, { status })
export const deleteComment = (id) => request.delete(`/comments/${id}`)

// 收藏
export const getCollects = () => request.get('/collects')
export const toggleCollect = (bookId) => request.post('/collects/toggle', { bookId })
export const getMyCollects = () => request.get('/my/collects')
export const deleteCollect = (id) => request.delete(`/collects/${id}`)

// 我的活动
export const getMyActivities = () => request.get('/my/activities')

// 图书详情（含已通过评论与收藏状态）
export const getBookDetail = (id) => request.get(`/books/${id}`)

