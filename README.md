# Timer App

一个现代化的倒计时计时器应用，基于 Vue 3 + TypeScript 构建，支持弹性/非弹性两种计时模式。

![Vue 3](https://img.shields.io/badge/Vue-3.x-4FC08D?style=flat-square&logo=vue.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=flat-square&logo=vite)

## 功能特性

### 计时模式

| 模式 | 提前结束 | 超时行为 |
|------|---------|---------|
| **弹性倒计时** | 允许手动完成 | 超时后正向计时，显示超时时长，需手动完成 |
| **非弹性倒计时** | 不允许 | 倒计时结束自动进入下一事件 |

### 核心功能

- **大事件管理**：创建包含多个小事件的大事件，支持计划开始时间
- **小事件管理**：为每个大事件添加多个小事件，设置时长和计时模式
- **目标日期倒计时**：设置重要日期（如考试、生日等），在首页显示倒计时
- **实时计时**：精确到秒的倒计时显示，支持暂停、继续、完成
- **进度追踪**：实时显示当前进度和整体进度
- **数据持久化**：所有数据保存在浏览器 localStorage

## 技术栈

- **框架**: Vue 3 + TypeScript
- **构建工具**: Vite
- **状态管理**: Pinia
- **样式**: 原生 CSS + CSS Variables
- **持久化**: localStorage

## 项目结构

```
timer-app/
├── src/
│   ├── main.ts                 # 应用入口
│   ├── App.vue                 # 根组件
│   ├── types/                  # TypeScript 类型定义
│   │   └── index.ts
│   ├── stores/                 # Pinia stores
│   │   ├── timerStore.ts       # 计时器状态
│   │   └── eventStore.ts       # 事件数据
│   ├── composables/            # Vue 组合式函数
│   │   └── useTimer.ts         # 计时器核心逻辑
│   ├── components/             # 组件
│   │   ├── TimerDisplay.vue
│   │   ├── EventList.vue
│   │   ├── EventCard.vue
│   │   ├── ProgressIndicator.vue
│   │   └── TimerControls.vue
│   ├── views/                  # 页面视图
│   │   ├── HomeView.vue        # 主页面
│   │   └── EventManageView.vue # 事件管理页面
│   └── styles/                 # 样式文件
│       └── main.css
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:5173

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 使用说明

### 创建大事件

1. 点击首页右上角「管理事件」进入管理页面
2. 在「大事件列表」区域点击「添加大事件」
3. 输入事件名称，可选设置计划开始时间

### 添加小事件

1. 在管理页面选择一个已创建的大事件
2. 在右侧区域点击「添加小事件」
3. 设置事件名称、时长、计时模式（弹性/非弹性）
4. 可选添加备注信息

### 设置目标日期

1. 在管理页面顶部「目标日期倒计时」区域点击「添加目标」
2. 输入目标名称（如"高考"、"生日"）
3. 选择目标日期和时间
4. 勾选需要显示的时间单位
5. 选择是否在首页显示

### 开始计时

1. 返回首页，选择要开始的大事件
2. 点击「开始计时」按钮
3. 根据计时模式进行相应操作

## 数据存储

所有数据保存在浏览器的 localStorage 中：

- `timer-big-events`: 大事件和小事件数据
- `timer-target-dates`: 目标日期数据

清除浏览器数据会导致所有记录丢失。

## License

MIT