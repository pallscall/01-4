# 团队读书会

轻量级团队读书会管理 Web 应用，使用 Next.js 14 + FastAPI + SQLite 构建。

## 技术栈

- **前端**: Next.js 14 App Router + TypeScript
- **后端**: FastAPI + SQLite (原生 SQL，无 ORM)
- **架构**: 前后端分离，通过 REST API 通信

## 功能特性

- ✅ 创建读书会（书名、开始时间、主持人）
- ✅ 成员报名/取消报名（昵称区分，无需登录）
- ✅ 主持人发起"一句话书评"收集
- ✅ 成员提交书评后自动汇总到详情页

## 项目结构

```
apple/
├── api/                    # 后端 FastAPI
│   ├── main.py            # API 接口
│   ├── database.py        # 数据库操作
│   ├── test_api.py        # 测试用例
│   ├── requirements.txt   # Python 依赖
│   └── .env              # 环境变量
└── web/                   # 前端 Next.js
    ├── app/
    │   ├── page.tsx      # 首页（读书会列表）
    │   ├── create/
    │   │   └── page.tsx  # 创建读书会
    │   └── clubs/
    │       └── [id]/
    │           └── page.tsx  # 读书会详情
    └── package.json
```

## 本地一键启动

### 前置要求

- Python 3.8+
- Node.js 18+

### 1. 后端启动（端口 8000）

```bash
# 进入后端目录
cd api

# 安装依赖
pip install -r requirements.txt

# 初始化数据库（自动执行，也可手动执行）
python database.py

# 启动后端服务
python main.py
# 或
uvicorn main:app --reload --port 8000
```

**环境变量** (api/.env):
```
DATABASE_URL=./reading_club.db
PORT=8000
```

### 2. 前端启动（端口 3000）

```bash
# 进入前端目录
cd web

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

### 3. 访问应用

打开浏览器访问: http://localhost:3000

## 冒烟验证接口调用示例

使用 curl 进行接口测试：

### 创建读书会
```bash
curl -X POST http://localhost:8000/api/clubs \
  -H "Content-Type: application/json" \
  -d '{"book_name": "深入理解计算机系统", "start_time": "2024-05-15T19:00:00", "host_name": "张三"}'
```

### 获取读书会列表
```bash
curl http://localhost:8000/api/clubs
```

### 成员报名
```bash
curl -X POST http://localhost:8000/api/clubs/1/members \
  -H "Content-Type: application/json" \
  -d '{"nickname": "小明"}'
```

### 获取成员列表
```bash
curl http://localhost:8000/api/clubs/1/members
```

### 开启书评收集
```bash
curl -X POST http://localhost:8000/api/clubs/1/toggle-review-collection
```

### 提交书评
```bash
curl -X POST http://localhost:8000/api/clubs/1/reviews \
  -H "Content-Type: application/json" \
  -d '{"nickname": "小明", "content": "非常经典的计算机基础书籍！"}'
```

### 获取书评列表
```bash
curl http://localhost:8000/api/clubs/1/reviews
```

### 取消报名
```bash
curl -X DELETE http://localhost:8000/api/clubs/1/members/小明
```

## 运行测试

```bash
cd api
pip install pytest httpx
python -m pytest test_api.py -v
```

## 注意事项

- 后端默认运行在 8000 端口，前端运行在 3000 端口
- CORS 已配置允许 localhost:3000 访问
- 数据库文件会自动创建在 api/reading_club.db
