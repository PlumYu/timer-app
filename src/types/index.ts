// 事件类型
export interface Event {
  id: string;
  name: string;
  duration: number;           // 秒数
  isFlexible: boolean;        // true=弹性, false=非弹性
  order: number;              // 排序
  note: string;               // 备注
}

// 大事件
export interface BigEvent {
  id: string;
  name: string;
  smallEvents: Event[];       // 子事件列表
  order: number;
  scheduledStartTime: string | null;  // 计划开始时间，格式 "HH:mm"，如 "08:30"
}

// 目标日期显示选项
export interface TargetDateDisplay {
  showYears: boolean;
  showMonths: boolean;
  showDays: boolean;
  showHours: boolean;
  showMinutes: boolean;
  showSeconds: boolean;
}

// 目标日期项
export interface TargetDateItem {
  id: string;
  name: string;              // 目标名称，如"高考"、"生日"
  targetDate: string;        // 目标日期，格式 "YYYY-MM-DD"
  targetTime: string;        // 目标时间，格式 "HH:mm"，默认 "00:00"
  display: TargetDateDisplay;
  showOnHome: boolean;       // 是否在首页显示
  order: number;             // 排序
}

// 计时状态
export interface TimerState {
  status: 'idle' | 'running' | 'paused' | 'overtime' | 'completed' | 'waiting' | 'ready' | 'finished';
  currentBigEventId: string | null;
  currentEventId: string | null;
  remainingTime: number;      // 剩余秒数（负数表示超时）
  overtime: number;           // 超时时长（秒）
  startTime: number | null;   // 开始时间戳
}

// 计时器状态类型
export type TimerStatus = TimerState['status'];