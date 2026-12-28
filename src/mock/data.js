/** ==================== 翊本书 · 模拟数据源（内存数据库） ==================== */

export const users = [
  { username: 'admin', password: '123456', nickname: '林知远', role: '管理员', avatar: '林' },
  { username: 'reader', password: '123456', nickname: '陈小满', role: '读者', avatar: '陈' }
]

export const categories = [
  { id: 'C01', name: '计算机与技术', code: 'TP', color: '#3b6ef6', desc: '编程、算法、人工智能、系统与网络' },
  { id: 'C02', name: '文学小说', code: 'I', color: '#f97316', desc: '中外文学、长篇小说、散文随笔' },
  { id: 'C03', name: '经济管理', code: 'F', color: '#14b8a6', desc: '经济学、管理学、金融与投资' },
  { id: 'C04', name: '历史人文', code: 'K', color: '#8b5cf6', desc: '历史、地理、传记与文化研究' },
  { id: 'C05', name: '科学科普', code: 'N', color: '#0ea5e9', desc: '数学、物理、生物与自然科学' },
  { id: 'C06', name: '艺术设计', code: 'J', color: '#ec4899', desc: '美术、设计、摄影与音乐' }
]

export const books = [
  { id: 'B001', title: '深入理解计算机系统', author: 'Randal E. Bryant', publisher: '机械工业出版社', isbn: '9787111544937', category: '计算机与技术', price: 139, total: 12, stock: 5, status: '在架', publishDate: '2016-11-01', borrowCount: 86, desc: '从程序员视角理解计算机系统，被誉为 CSAPP 神书。' },
  { id: 'B002', title: '算法导论（第三版）', author: 'Thomas H. Cormen', publisher: '机械工业出版社', isbn: '9787111407010', category: '计算机与技术', price: 128, total: 8, stock: 2, status: '在架', publishDate: '2013-01-01', borrowCount: 74, desc: '算法领域的经典教材，覆盖排序、图论、动态规划等核心内容。' },
  { id: 'B003', title: 'Vue.js 设计与实现', author: '霍春阳', publisher: '人民邮电出版社', isbn: '9787115583864', category: '计算机与技术', price: 119, total: 15, stock: 9, status: '在架', publishDate: '2022-01-01', borrowCount: 132, desc: '深入 Vue.js 3 响应式系统、渲染器与编译器的实现原理。' },
  { id: 'B004', title: 'JavaScript 高级程序设计', author: 'Matt Frisbie', publisher: '人民邮电出版社', isbn: '9787115545381', category: '计算机与技术', price: 129, total: 10, stock: 4, status: '在架', publishDate: '2020-09-01', borrowCount: 118, desc: '前端开发者的案头书，系统讲解 JS 语言核心与浏览器 API。' },
  { id: 'B005', title: '代码整洁之道', author: 'Robert C. Martin', publisher: '人民邮电出版社', isbn: '9787115216878', category: '计算机与技术', price: 59, total: 6, stock: 0, status: '在架', publishDate: '2010-01-01', borrowCount: 97, desc: '如何写出可读、可维护的代码，是工程素养的入门必读。' },
  { id: 'B006', title: '活着', author: '余华', publisher: '作家出版社', isbn: '9787506365437', category: '文学小说', price: 45, total: 20, stock: 11, status: '在架', publishDate: '2012-08-01', borrowCount: 204, desc: '讲述一个人和他命运之间的友情，平静而有力量。' },
  { id: 'B007', title: '百年孤独', author: '加西亚·马尔克斯', publisher: '南海出版公司', isbn: '9787544253994', category: '文学小说', price: 55, total: 14, stock: 3, status: '在架', publishDate: '2011-06-01', borrowCount: 176, desc: '魔幻现实主义巅峰之作，布恩迪亚家族七代人的孤独史。' },
  { id: 'B008', title: '平凡的世界', author: '路遥', publisher: '北京十月文艺出版社', isbn: '9787530216781', category: '文学小说', price: 108, total: 12, stock: 6, status: '在架', publishDate: '2017-06-01', borrowCount: 158, desc: '以孙少安、孙少平兄弟为主线的中国当代现实主义长卷。' },
  { id: 'B009', title: '经济学原理（第八版）', author: '曼昆', publisher: '北京大学出版社', isbn: '9787301317358', category: '经济管理', price: 128, total: 9, stock: 4, status: '在架', publishDate: '2020-04-01', borrowCount: 65, desc: '十大经济学原理贯穿全书，是经济学入门的最佳起点。' },
  { id: 'B010', title: '穷查理宝典', author: '彼得·考夫曼', publisher: '中信出版社', isbn: '9787508696348', category: '经济管理', price: 128, total: 7, stock: 2, status: '在架', publishDate: '2019-05-01', borrowCount: 88, desc: '查理·芒格的智慧箴言集，讲多元思维模型与长期主义。' },
  { id: 'B011', title: '从0到1', author: '彼得·蒂尔', publisher: '中信出版社', isbn: '9787508649498', category: '经济管理', price: 45, total: 10, stock: 7, status: '在架', publishDate: '2015-01-01', borrowCount: 71, desc: '关于创业与创新，如何创造垄断性的新价值。' },
  { id: 'B012', title: '万历十五年', author: '黄仁宇', publisher: '中华书局', isbn: '9787101052039', category: '历史人文', price: 42, total: 11, stock: 5, status: '在架', publishDate: '2007-01-01', borrowCount: 93, desc: '从一个平凡年份切入，看明代政治与制度的深层困局。' },
  { id: 'B013', title: '人类简史', author: '尤瓦尔·赫拉利', publisher: '中信出版社', isbn: '9787508647357', category: '历史人文', price: 68, total: 16, stock: 8, status: '在架', publishDate: '2014-11-01', borrowCount: 187, desc: '从认知革命到科学革命，重述智人的十万年历程。' },
  { id: 'B014', title: '苏东坡传', author: '林语堂', publisher: '湖南文艺出版社', isbn: '9787540489337', category: '历史人文', price: 45, total: 6, stock: 1, status: '在架', publishDate: '2018-01-01', borrowCount: 62, desc: '林语堂笔下的苏东坡，一个无可救药的乐天派。' },
  { id: 'B015', title: '时间简史', author: '史蒂芬·霍金', publisher: '湖南科学技术出版社', isbn: '9787535732309', category: '科学科普', price: 45, total: 10, stock: 6, status: '在架', publishDate: '2010-04-01', borrowCount: 105, desc: '从大爆炸到黑洞，写给普通人的宇宙学入门。' },
  { id: 'B016', title: '上帝掷骰子吗', author: '曹天元', publisher: '北京联合出版公司', isbn: '9787550219199', category: '科学科普', price: 68, total: 8, stock: 3, status: '在架', publishDate: '2019-01-01', borrowCount: 79, desc: '量子物理史话，把科学史写成了悬疑小说。' },
  { id: 'B017', title: '设计中的设计', author: '原研哉', publisher: '广西师范大学出版社', isbn: '9787549550875', category: '艺术设计', price: 58, total: 6, stock: 2, status: '在架', publishDate: '2014-03-01', borrowCount: 54, desc: '日本设计大师对「设计是什么」的重新提问。' },
  { id: 'B018', title: '配色设计原理', author: '奥博斯科编辑部', publisher: '中国青年出版社', isbn: '9787515320045', category: '艺术设计', price: 79, total: 5, stock: 0, status: '下架', publishDate: '2016-09-01', borrowCount: 33, desc: '从色彩基础到实战案例，界面与平面配色的实用手册。' }
]

export const readers = [
  { id: 'R001', name: '陈小满', studentNo: '2024010101', type: '学生', college: '信息与计算科学', phone: '13800001111', status: '正常', joinDate: '2024-09-01', borrowCount: 12 },
  { id: 'R002', name: '林知远', studentNo: 'T2019008', type: '教师', college: '计算机学院', phone: '13800002222', status: '正常', joinDate: '2019-03-01', borrowCount: 26 },
  { id: 'R003', name: '张一鸣', studentNo: '2024010202', type: '学生', college: '软件工程', phone: '13800003333', status: '正常', joinDate: '2024-09-01', borrowCount: 8 },
  { id: 'R004', name: '李思远', studentNo: '2023010315', type: '学生', college: '数学与应用数学', phone: '13800004444', status: '正常', joinDate: '2023-09-01', borrowCount: 17 },
  { id: 'R005', name: '王雅琪', studentNo: '2023010422', type: '学生', college: '汉语言文学', phone: '13800005555', status: '正常', joinDate: '2023-09-01', borrowCount: 21 },
  { id: 'R006', name: '赵嘉禾', studentNo: 'T2020021', type: '教师', college: '经济管理学院', phone: '13800006666', status: '正常', joinDate: '2020-09-01', borrowCount: 9 },
  { id: 'R007', name: '周明轩', studentNo: '2022010533', type: '学生', college: '机械工程', phone: '13800007777', status: '冻结', joinDate: '2022-09-01', borrowCount: 5 },
  { id: 'R008', name: '吴雨桐', studentNo: '2024010641', type: '学生', college: '视觉传达设计', phone: '13800008888', status: '正常', joinDate: '2024-09-01', borrowCount: 6 },
  { id: 'R009', name: '郑书言', studentNo: '2023010755', type: '学生', college: '历史学', phone: '13800009999', status: '正常', joinDate: '2023-09-01', borrowCount: 14 },
  { id: 'R010', name: '孙可', studentNo: '2022010866', type: '学生', college: '电子信息工程', phone: '13800001010', status: '正常', joinDate: '2022-09-01', borrowCount: 11 }
]

export const borrows = [
  { id: 'L20261201001', bookId: 'B001', bookTitle: '深入理解计算机系统', readerId: 'R001', readerName: '陈小满', borrowDate: '2026-12-01', dueDate: '2026-12-31', returnDate: '', status: '借阅中' },
  { id: 'L20261203002', bookId: 'B003', bookTitle: 'Vue.js 设计与实现', readerId: 'R003', readerName: '张一鸣', borrowDate: '2026-12-03', dueDate: '2027-01-03', returnDate: '', status: '借阅中' },
  { id: 'L20261115003', bookId: 'B007', bookTitle: '百年孤独', readerId: 'R005', readerName: '王雅琪', borrowDate: '2026-11-15', dueDate: '2026-12-15', returnDate: '', status: '已逾期' },
  { id: 'L20261205004', bookId: 'B013', bookTitle: '人类简史', readerId: 'R002', readerName: '林知远', borrowDate: '2026-12-05', dueDate: '2027-01-05', returnDate: '', status: '借阅中' },
  { id: 'L20261110005', bookId: 'B002', bookTitle: '算法导论（第三版）', readerId: 'R004', readerName: '李思远', borrowDate: '2026-11-10', dueDate: '2026-12-10', returnDate: '', status: '已逾期' },
  { id: 'L20261208006', bookId: 'B015', bookTitle: '时间简史', readerId: 'R009', readerName: '郑书言', borrowDate: '2026-12-08', dueDate: '2027-01-08', returnDate: '', status: '借阅中' },
  { id: 'L20261120007', bookId: 'B006', bookTitle: '活着', readerId: 'R010', readerName: '孙可', borrowDate: '2026-11-20', dueDate: '2026-12-20', returnDate: '2026-12-18', status: '已归还' },
  { id: 'L20261122008', bookId: 'B010', bookTitle: '穷查理宝典', readerId: 'R006', readerName: '赵嘉禾', borrowDate: '2026-11-22', dueDate: '2026-12-22', returnDate: '2026-12-12', status: '已归还' },
  { id: 'L20261210009', bookId: 'B016', bookTitle: '上帝掷骰子吗', readerId: 'R008', readerName: '吴雨桐', borrowDate: '2026-12-10', dueDate: '2027-01-10', returnDate: '', status: '借阅中' },
  { id: 'L20261128010', bookId: 'B012', bookTitle: '万历十五年', readerId: 'R001', readerName: '陈小满', borrowDate: '2026-11-28', dueDate: '2026-12-28', returnDate: '', status: '借阅中' },
  { id: 'L20261215011', bookId: 'B017', bookTitle: '设计中的设计', readerId: 'R008', readerName: '吴雨桐', borrowDate: '2026-12-15', dueDate: '2027-01-15', returnDate: '', status: '借阅中' },
  { id: 'L20261105012', bookId: 'B011', bookTitle: '从0到1', readerId: 'R003', readerName: '张一鸣', borrowDate: '2026-11-05', dueDate: '2026-12-05', returnDate: '2026-11-30', status: '已归还' }
]

// 近 12 个月借阅 / 归还趋势
export const trend = [
  { month: '1月', borrow: 132, return: 118 },
  { month: '2月', borrow: 98, return: 104 },
  { month: '3月', borrow: 176, return: 150 },
  { month: '4月', borrow: 204, return: 182 },
  { month: '5月', borrow: 188, return: 196 },
  { month: '6月', borrow: 142, return: 138 },
  { month: '7月', borrow: 96, return: 88 },
  { month: '8月', borrow: 88, return: 92 },
  { month: '9月', borrow: 216, return: 186 },
  { month: '10月', borrow: 248, return: 214 },
  { month: '11月', borrow: 232, return: 226 },
  { month: '12月', borrow: 196, return: 158 }
]

// 热门借阅榜（按 borrowCount 生成，见 mock/index.js）
export const notices = [
  { id: 1, text: '《算法导论（第三版）》库存仅剩 2 本，建议补货', type: 'warn' },
  { id: 2, text: '2 条借阅记录已逾期，请及时联系读者归还', type: 'danger' },
  { id: 3, text: '12 月新书入库 24 种，已完成上架', type: 'info' },
  { id: 4, text: '读者「周明轩」账号处于冻结状态，暂不可借阅', type: 'gray' }
]

/** ==================== 内容运营模块（v1.2 新增） ==================== */

// 轮播图：theme 为主题色下标，前端按主题渲染渐变海报
export const banners = [
  { id: 'BN01', title: '12 月新书已上架', subtitle: '24 种新书 · 计算机与文学专区同步更新', link: '/books', theme: 0, sort: 1, status: '启用' },
  { id: 'BN02', title: '寒假借阅翻倍', subtitle: '1 月起单册借期延长至 45 天', link: '/my', theme: 1, sort: 2, status: '启用' },
  { id: 'BN03', title: '考研数学答疑专场', subtitle: '12-30 19:00 · 三楼研讨室 · 限 30 人', link: '/activities', theme: 2, sort: 3, status: '启用' },
  { id: 'BN04', title: '逾期免罚周', subtitle: '12-20 至 12-26 归还免收滞纳金', link: '/articles', theme: 3, sort: 4, status: '停用' }
]

// 公告 / 资讯
export const articles = [
  { id: 'A01', title: '寒假开放时间调整通知', category: '通知公告', content: '自 2027 年 1 月 6 日起，图书馆开放时间调整为 08:30—17:30，周末闭馆。假期借阅图书的应还日期统一顺延至 3 月 1 日。', author: '林知远', publishDate: '2026-12-26', views: 326, top: true, status: '已发布' },
  { id: 'A02', title: '12 月新书上架公告（24 种）', category: '新书推荐', content: '本次上架以计算机、人工智能与文学类为主，含《算法导论（第三版）》补货 8 册、《人类简史》补货 10 册，欢迎到一楼新书专架取阅。', author: '林知远', publishDate: '2026-12-24', views: 512, top: false, status: '已发布' },
  { id: 'A03', title: '期末复习专题书目推荐', category: '新书推荐', content: '面向 11408 与数据库、操作系统等期末科目，整理 36 种复习用书，可在「图书管理」按分类「计算机与技术」筛选查看。', author: '陈小满', publishDate: '2026-12-18', views: 287, top: false, status: '已发布' },
  { id: 'A04', title: '逾期图书免罚周活动说明', category: '活动资讯', content: '12 月 20 日至 26 日期间归还的逾期图书，免收滞纳金，但借阅记录仍会标记逾期，请读者注意后续借阅额度。', author: '林知远', publishDate: '2026-12-15', views: 198, top: false, status: '已发布' },
  { id: 'A05', title: '读者荐购通道即将上线', category: '通知公告', content: '荐购入口正在联调，上线后读者可提交想看的书名与 ISBN，馆员每周汇总采购。', author: '林知远', publishDate: '2026-12-10', views: 64, top: false, status: '草稿' },
  { id: 'A06', title: '电子资源使用指南（2026 版）', category: '通知公告', content: '校内网可直接访问中国知网、万方与 IEEE，校外请使用 VPN。账号问题请到二楼服务台登记。', author: '陈小满', publishDate: '2026-12-02', views: 431, top: false, status: '已发布' }
]

// 活动
export const activities = [
  { id: 'AC01', title: '考研数学答疑专场', place: '图书馆三楼研讨室', startTime: '2026-12-30 19:00', endTime: '2026-12-30 21:00', capacity: 30, theme: 2, desc: '概率论与数理统计高频题型串讲，现场可带自己的错题本。' },
  { id: 'AC02', title: '冬日读书打卡 21 天', place: '线上打卡群', startTime: '2026-12-01 08:00', endTime: '2026-12-31 23:00', capacity: 100, theme: 1, desc: '每日阅读 30 分钟并上传读书笔记，完成 21 天可兑换借阅额度 +2。' },
  { id: 'AC03', title: '数据库设计实战分享', place: '图书馆二楼培训室', startTime: '2026-12-18 14:00', endTime: '2026-12-18 16:00', capacity: 40, theme: 0, desc: '从需求到三范式，现场演示一个图书借阅库的建表与索引设计。' },
  { id: 'AC04', title: '手作书签工坊', place: '图书馆一楼大厅', startTime: '2027-01-05 15:00', endTime: '2027-01-05 17:00', capacity: 20, theme: 3, desc: '提供材料，现场制作属于自己的书签，成品可带走。' }
]

// 活动报名
export const entries = [
  { id: 'E001', activityId: 'AC01', activityTitle: '考研数学答疑专场', readerId: 'R001', readerName: '陈小满', phone: '13800001111', joinTime: '2026-12-22 10:12', status: '已报名' },
  { id: 'E002', activityId: 'AC01', activityTitle: '考研数学答疑专场', readerId: 'R003', readerName: '张一鸣', phone: '13800003333', joinTime: '2026-12-22 11:40', status: '已报名' },
  { id: 'E003', activityId: 'AC01', activityTitle: '考研数学答疑专场', readerId: 'R004', readerName: '李思远', phone: '13800004444', joinTime: '2026-12-23 09:05', status: '已签到' },
  { id: 'E004', activityId: 'AC02', activityTitle: '冬日读书打卡 21 天', readerId: 'R001', readerName: '陈小满', phone: '13800001111', joinTime: '2026-12-01 09:30', status: '已报名' },
  { id: 'E005', activityId: 'AC02', activityTitle: '冬日读书打卡 21 天', readerId: 'R005', readerName: '王雅琪', phone: '13800005555', joinTime: '2026-12-02 20:18', status: '已报名' },
  { id: 'E006', activityId: 'AC02', activityTitle: '冬日读书打卡 21 天', readerId: 'R009', readerName: '郑书言', phone: '13800009999', joinTime: '2026-12-03 08:44', status: '已报名' },
  { id: 'E007', activityId: 'AC03', activityTitle: '数据库设计实战分享', readerId: 'R002', readerName: '林知远', phone: '13800002222', joinTime: '2026-12-15 15:20', status: '已签到' },
  { id: 'E008', activityId: 'AC03', activityTitle: '数据库设计实战分享', readerId: 'R008', readerName: '吴雨桐', phone: '13800008888', joinTime: '2026-12-16 10:02', status: '已报名' },
  { id: 'E009', activityId: 'AC04', activityTitle: '手作书签工坊', readerId: 'R006', readerName: '赵嘉禾', phone: '13800006666', joinTime: '2026-12-26 19:31', status: '已报名' }
]

// 收藏
export const collects = [
  { id: 'CT01', bookId: 'B003', bookTitle: 'Vue.js 设计与实现', readerId: 'R001', readerName: '陈小满', collectTime: '2026-12-10 21:12' },
  { id: 'CT02', bookId: 'B001', bookTitle: '深入理解计算机系统', readerId: 'R001', readerName: '陈小满', collectTime: '2026-12-12 09:40' },
  { id: 'CT03', bookId: 'B013', bookTitle: '人类简史', readerId: 'R003', readerName: '张一鸣', collectTime: '2026-12-08 18:22' },
  { id: 'CT04', bookId: 'B006', bookTitle: '活着', readerId: 'R005', readerName: '王雅琪', collectTime: '2026-12-05 12:35' },
  { id: 'CT05', bookId: 'B002', bookTitle: '算法导论（第三版）', readerId: 'R004', readerName: '李思远', collectTime: '2026-12-14 22:08' },
  { id: 'CT06', bookId: 'B016', bookTitle: '上帝掷骰子吗', readerId: 'R009', readerName: '郑书言', collectTime: '2026-12-11 08:15' }
]

// 评论（rating 1-5，status 待审核 / 已通过 / 已驳回）
export const comments = [
  { id: 'M001', bookId: 'B001', bookTitle: '深入理解计算机系统', readerId: 'R001', readerName: '陈小满', rating: 5, content: '讲缓存和链接那几章真的打通了，配合实验做收获更大。', createTime: '2026-12-20 21:10', status: '已通过' },
  { id: 'M002', bookId: 'B003', bookTitle: 'Vue.js 设计与实现', readerId: 'R001', readerName: '陈小满', rating: 5, content: '响应式原理讲得很透，读完再回头看项目代码清楚多了。', createTime: '2026-12-21 19:45', status: '已通过' },
  { id: 'M003', bookId: 'B002', bookTitle: '算法导论（第三版）', readerId: 'R004', readerName: '李思远', rating: 4, content: '数学推导偏多，建议配合网课一起看，不然容易卡住。', createTime: '2026-12-22 10:30', status: '已通过' },
  { id: 'M004', bookId: 'B006', bookTitle: '活着', readerId: 'R005', readerName: '王雅琪', rating: 5, content: '一下午读完，合上书很久没缓过来。', createTime: '2026-12-23 16:02', status: '已通过' },
  { id: 'M005', bookId: 'B013', bookTitle: '人类简史', readerId: 'R003', readerName: '张一鸣', rating: 4, content: '观点很有意思，部分结论建议自己再查资料核对。', createTime: '2026-12-24 09:12', status: '待审核' },
  { id: 'M006', bookId: 'B015', bookTitle: '时间简史', readerId: 'R009', readerName: '郑书言', rating: 5, content: '写给普通人的宇宙学，读完对黑洞有了直观认识。', createTime: '2026-12-25 20:48', status: '待审核' },
  { id: 'M007', bookId: 'B018', bookTitle: '配色设计原理', readerId: 'R008', readerName: '吴雨桐', rating: 3, content: '案例有点旧，配色思路还可以参考。', createTime: '2026-12-26 11:26', status: '待审核' },
  { id: 'M008', bookId: 'B007', bookTitle: '百年孤独', readerId: 'R010', readerName: '孙可', rating: 2, content: '人名太难记，读了三分之一还没进去。（测试驳回样本）', createTime: '2026-12-19 22:41', status: '已驳回' }
]

