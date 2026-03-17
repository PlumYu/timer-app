import { ref, watch, type Ref } from 'vue'

/**
 * 本地存储组合式函数
 * @param key 存储键名
 * @param defaultValue 默认值
 */
export function useLocalStorage<T>(key: string, defaultValue: T): Ref<T> {
  // 从 localStorage 读取初始值
  const storedValue = localStorage.getItem(key)
  const initialValue = storedValue ? JSON.parse(storedValue) : defaultValue

  const data = ref<T>(initialValue) as Ref<T>

  // 监听变化并保存
  watch(
    data,
    (newValue) => {
      localStorage.setItem(key, JSON.stringify(newValue))
    },
    { deep: true }
  )

  return data
}

/**
 * 从 localStorage 加载数据
 */
export function loadFromStorage<T>(key: string, defaultValue: T): T {
  const storedValue = localStorage.getItem(key)
  return storedValue ? JSON.parse(storedValue) : defaultValue
}

/**
 * 保存数据到 localStorage
 */
export function saveToStorage<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value))
}