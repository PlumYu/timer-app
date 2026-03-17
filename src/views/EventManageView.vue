<template>
  <div class="event-manage-view">
    <div class="view-header">
      <div class="header-content">
        <h2>事件管理</h2>
        <p>创建和管理您的计时事件</p>
      </div>
      <button class="btn btn-secondary" @click="$emit('goBack')">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
        返回
      </button>
    </div>

    <!-- 目标日期倒计时 -->
    <div class="target-dates-section">
      <div class="section-header">
        <h3>目标日期倒计时</h3>
        <button class="btn btn-primary" @click="openAddTargetDateModal">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          添加目标
        </button>
      </div>

      <div class="target-dates-list">
        <div
          v-for="(item, index) in sortedTargetDates"
          :key="item.id"
          class="target-date-item"
        >
          <div class="target-date-info">
            <div class="target-date-name">
              <span class="target-name">{{ item.name }}</span>
              <span class="target-date-value">{{ item.targetDate }} {{ item.targetTime }}</span>
            </div>
            <div class="target-date-options">
              <label class="toggle-label">
                <input type="checkbox" :checked="item.showOnHome" @change="toggleShowOnHome(item.id)" />
                <span class="toggle-text">首页显示</span>
              </label>
              <div class="display-badges">
                <span v-if="item.display.showYears" class="badge">年</span>
                <span v-if="item.display.showMonths" class="badge">月</span>
                <span v-if="item.display.showDays" class="badge">天</span>
                <span v-if="item.display.showHours" class="badge">时</span>
                <span v-if="item.display.showMinutes" class="badge">分</span>
                <span v-if="item.display.showSeconds" class="badge">秒</span>
              </div>
            </div>
          </div>
          <div class="target-date-actions">
            <button class="btn btn-ghost btn-sm" @click="moveTargetDateItem(item.id, 'up')" :disabled="index === 0" title="上移">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="18 15 12 9 6 15"></polyline>
              </svg>
            </button>
            <button class="btn btn-ghost btn-sm" @click="moveTargetDateItem(item.id, 'down')" :disabled="index === sortedTargetDates.length - 1" title="下移">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>
            <button class="btn btn-ghost btn-sm" @click="openEditTargetDateModal(item)" title="编辑">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>
            <button class="btn btn-ghost btn-sm btn-danger-hover" @click="handleDeleteTargetDate(item.id)" title="删除">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </div>

        <div v-if="sortedTargetDates.length === 0" class="empty-state small">
          <p>暂无目标日期</p>
          <span>点击上方按钮添加目标日期倒计时</span>
        </div>
      </div>
    </div>

    <!-- 大事件列表 -->
    <div class="big-events-section">
      <div class="section-header">
        <h3>大事件列表</h3>
        <button class="btn btn-primary" @click="openAddBigEventModal">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          添加大事件
        </button>
      </div>

      <!-- 大事件列表 -->
      <div class="big-events-list">
        <div
          v-for="bigEvent in sortedBigEvents"
          :key="bigEvent.id"
          class="big-event-item"
          :class="{ selected: selectedBigEventId === bigEvent.id }"
          @click="selectedBigEventId = bigEvent.id"
        >
          <div class="big-event-info">
            <div class="big-event-header">
              <span class="big-event-name">{{ bigEvent.name }}</span>
            </div>
            <div class="big-event-meta">
              <span class="small-event-count">{{ bigEvent.smallEvents.length }} 个小事件</span>
              <span v-if="bigEvent.scheduledStartTime" class="start-time">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                {{ bigEvent.scheduledStartTime }} 开始
              </span>
            </div>
          </div>
          <div class="big-event-actions" @click.stop>
            <button
              class="btn btn-ghost btn-sm"
              @click="openEditBigEventModal(bigEvent)"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>
            <button
              class="btn btn-ghost btn-sm btn-danger-hover"
              @click="handleDeleteBigEvent(bigEvent.id)"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </div>

        <div v-if="sortedBigEvents.length === 0" class="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="3" y1="9" x2="21" y2="9"></line>
            <line x1="9" y1="21" x2="9" y2="9"></line>
          </svg>
          <p>暂无大事件</p>
          <span>点击上方按钮创建您的第一个大事件</span>
        </div>
      </div>
    </div>

    <!-- 小事件管理 -->
    <div v-if="selectedBigEvent" class="small-events-section">
      <div class="section-header">
        <h3>{{ selectedBigEvent.name }} - 小事件</h3>
        <button class="btn btn-primary" @click="openAddSmallEventModal">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          添加小事件
        </button>
      </div>

      <!-- 小事件列表 -->
      <div class="small-events-list">
        <div
          v-for="(event, index) in sortedSmallEvents"
          :key="event.id"
          class="small-event-item"
        >
          <div class="small-event-left">
            <span class="event-order">{{ index + 1 }}</span>
            <div class="small-event-info">
              <span class="small-event-name">{{ event.name }}</span>
              <div class="small-event-meta">
                <span class="small-event-duration">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                  {{ formatDuration(event.duration) }}
                </span>
                <span class="event-type-badge" :class="event.isFlexible ? 'flexible' : 'non-flexible'">
                  {{ event.isFlexible ? '弹性' : '非弹性' }}
                </span>
              </div>
              <div v-if="event.note" class="event-note">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                </svg>
                {{ event.note }}
              </div>
            </div>
          </div>
          <div class="small-event-actions">
            <button
              class="btn btn-ghost btn-sm"
              @click="moveSmallEvent(event.id, 'up')"
              :disabled="index === 0"
              title="上移"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="18 15 12 9 6 15"></polyline>
              </svg>
            </button>
            <button
              class="btn btn-ghost btn-sm"
              @click="moveSmallEvent(event.id, 'down')"
              :disabled="index === sortedSmallEvents.length - 1"
              title="下移"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>
            <button class="btn btn-ghost btn-sm" @click="openEditSmallEventModal(event)" title="编辑">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>
            <button class="btn btn-ghost btn-sm btn-danger-hover" @click="handleDeleteSmallEvent(event.id)" title="删除">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </div>

        <div v-if="sortedSmallEvents.length === 0" class="empty-state small">
          <p>暂无小事件</p>
          <span>点击上方按钮添加小事件</span>
        </div>
      </div>
    </div>

    <div v-else class="no-selection">
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
        <polyline points="14 2 14 8 20 8"></polyline>
        <line x1="12" y1="18" x2="12" y2="12"></line>
        <line x1="9" y1="15" x2="15" y2="15"></line>
      </svg>
      <p>请选择一个大事件进行管理</p>
      <span>点击上方大事件卡片开始编辑</span>
    </div>

    <!-- 添加大事件弹窗 -->
    <transition name="fade">
      <div v-if="showAddBigEventModal" class="modal-overlay">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <h3>添加大事件</h3>
            <button class="btn btn-ghost btn-sm" @click="closeAddBigEventModal">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <div class="form-field">
              <label>事件名称</label>
              <input
                v-model="newBigEventName"
                type="text"
                class="input"
                placeholder="如：晨练计划、工作日程..."
                @keyup.enter="handleAddBigEvent"
              />
            </div>
            <div class="form-field">
              <label>开始时间（可选）</label>
              <input
                v-model="newBigEventStartTime"
                type="time"
                class="input"
              />
              <span class="field-hint">设置后，点击开始时会自动在指定时间开始计时</span>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="closeAddBigEventModal">取消</button>
            <button class="btn btn-primary" @click="handleAddBigEvent" :disabled="!newBigEventName.trim()">
              添加
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- 编辑大事件弹窗 -->
    <transition name="fade">
      <div v-if="showEditBigEventModal" class="modal-overlay">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <h3>编辑大事件</h3>
            <button class="btn btn-ghost btn-sm" @click="closeEditBigEventModal">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <div class="form-field">
              <label>事件名称</label>
              <input
                v-model="editingBigEventName"
                type="text"
                class="input"
                placeholder="输入事件名称"
              />
            </div>
            <div class="form-field">
              <label>开始时间（可选）</label>
              <input
                v-model="editingBigEventStartTime"
                type="time"
                class="input"
              />
              <span class="field-hint">设置后，点击开始时会自动在指定时间开始计时</span>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="closeEditBigEventModal">取消</button>
            <button class="btn btn-primary" @click="handleUpdateBigEvent" :disabled="!editingBigEventName.trim()">
              保存
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- 添加/编辑目标日期弹窗 -->
    <transition name="fade">
      <div v-if="showTargetDateModal" class="modal-overlay">
        <div class="modal-content modal-lg" @click.stop>
          <div class="modal-header">
            <h3>{{ editingTargetDate ? '编辑目标日期' : '添加目标日期' }}</h3>
            <button class="btn btn-ghost btn-sm" @click="closeTargetDateModal">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <div class="form-field">
              <label>目标名称</label>
              <input
                v-model="targetDateForm.name"
                type="text"
                class="input"
                placeholder="如：高考、生日、结婚纪念日..."
              />
            </div>
            <div class="form-row">
              <div class="form-field">
                <label>目标日期</label>
                <input
                  v-model="targetDateForm.targetDate"
                  type="date"
                  class="input"
                />
              </div>
              <div class="form-field">
                <label>目标时间</label>
                <input
                  v-model="targetDateForm.targetTime"
                  type="time"
                  class="input"
                />
              </div>
            </div>
            <div class="form-field">
              <label>显示精度</label>
              <div class="display-options-grid">
                <label class="checkbox-label">
                  <input type="checkbox" v-model="targetDateForm.display.showYears" />
                  年
                </label>
                <label class="checkbox-label">
                  <input type="checkbox" v-model="targetDateForm.display.showMonths" />
                  月
                </label>
                <label class="checkbox-label">
                  <input type="checkbox" v-model="targetDateForm.display.showDays" />
                  天
                </label>
                <label class="checkbox-label">
                  <input type="checkbox" v-model="targetDateForm.display.showHours" />
                  时
                </label>
                <label class="checkbox-label">
                  <input type="checkbox" v-model="targetDateForm.display.showMinutes" />
                  分
                </label>
                <label class="checkbox-label">
                  <input type="checkbox" v-model="targetDateForm.display.showSeconds" />
                  秒
                </label>
              </div>
            </div>
            <div class="form-field">
              <label class="checkbox-label">
                <input type="checkbox" v-model="targetDateForm.showOnHome" />
                在首页显示
              </label>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="closeTargetDateModal">取消</button>
            <button class="btn btn-primary" @click="handleSaveTargetDate" :disabled="!isTargetDateValid">
              {{ editingTargetDate ? '保存' : '添加' }}
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- 添加/编辑小事件弹窗 -->
    <transition name="fade">
      <div v-if="showSmallEventModal" class="modal-overlay">
        <div class="modal-content modal-lg" @click.stop>
          <div class="modal-header">
            <h3>{{ editingSmallEvent ? '编辑小事件' : '添加小事件' }}</h3>
            <button class="btn btn-ghost btn-sm" @click="closeSmallEventModal">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <div class="form-field">
              <label>事件名称</label>
              <input
                v-model="smallEventForm.name"
                type="text"
                class="input"
                placeholder="例如：热身运动、正式训练..."
              />
            </div>

            <div class="form-row">
              <div class="form-field">
                <label>小时</label>
                <input
                  v-model.number="smallEventForm.hours"
                  type="number"
                  min="0"
                  max="23"
                  class="input input-center"
                />
              </div>
              <div class="form-field">
                <label>分钟</label>
                <input
                  v-model.number="smallEventForm.minutes"
                  type="number"
                  min="0"
                  max="59"
                  class="input input-center"
                />
              </div>
              <div class="form-field">
                <label>秒</label>
                <input
                  v-model.number="smallEventForm.seconds"
                  type="number"
                  min="0"
                  max="59"
                  class="input input-center"
                />
              </div>
            </div>

            <div class="form-field">
              <label>备注（可选）</label>
              <textarea
                v-model="smallEventForm.note"
                class="input textarea"
                placeholder="开始时显示的备注信息，如注意事项、动作要领..."
                rows="3"
              ></textarea>
            </div>

            <div class="form-field">
              <label>计时模式</label>
              <div class="mode-selector">
                <button
                  type="button"
                  class="mode-option"
                  :class="{ active: smallEventForm.isFlexible }"
                  @click="smallEventForm.isFlexible = true"
                >
                  <div class="mode-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="10"></circle>
                      <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                  </div>
                  <span class="mode-name">弹性模式</span>
                  <span class="mode-desc">允许提前完成，超时后正向计时</span>
                </button>
                <button
                  type="button"
                  class="mode-option"
                  :class="{ active: !smallEventForm.isFlexible }"
                  @click="smallEventForm.isFlexible = false"
                >
                  <div class="mode-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="3" y="3" width="18" height="18" rx="2"></rect>
                      <path d="M12 8v4l2 2"></path>
                    </svg>
                  </div>
                  <span class="mode-name">非弹性模式</span>
                  <span class="mode-desc">时间到自动进入下一事件</span>
                </button>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="closeSmallEventModal">取消</button>
            <button class="btn btn-primary" @click="handleSaveSmallEvent" :disabled="!isSmallEventValid">
              {{ editingSmallEvent ? '保存' : '添加' }}
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- 确认弹窗 -->
    <transition name="fade">
      <div v-if="showConfirmModal" class="modal-overlay" @click.self="handleConfirmCancel">
        <div class="confirm-modal">
          <div class="confirm-icon" :class="confirmType">
            <svg v-if="confirmType === 'warning'" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
            <svg v-else width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="15" y1="9" x2="9" y2="15"></line>
              <line x1="9" y1="9" x2="15" y2="15"></line>
            </svg>
          </div>
          <h3 class="confirm-title">{{ confirmTitle }}</h3>
          <p class="confirm-message">{{ confirmMessage }}</p>
          <div class="confirm-actions">
            <button class="btn btn-secondary" @click="handleConfirmCancel">取消</button>
            <button class="btn" :class="confirmType === 'warning' ? 'btn-primary' : 'btn-danger'" @click="handleConfirmOk">确定</button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Toast 提示 -->
    <transition name="toast">
      <div v-if="showToast" class="toast" :class="toastType">
        <svg v-if="toastType === 'error'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="15" y1="9" x2="9" y2="15"></line>
          <line x1="9" y1="9" x2="15" y2="15"></line>
        </svg>
        <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
          <polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg>
        <span>{{ toastMessage }}</span>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useEventStore } from '@/stores/eventStore'
import type { Event, BigEvent, TargetDateItem, TargetDateDisplay } from '@/types'

const emit = defineEmits<{
  goBack: []
}>()

const eventStore = useEventStore()

// 确认弹窗
const showConfirmModal = ref(false)
const confirmTitle = ref('')
const confirmMessage = ref('')
const confirmType = ref<'warning' | 'danger'>('warning')
let confirmResolve: ((value: boolean) => void) | null = null

// Toast 提示
const showToast = ref(false)
const toastMessage = ref('')
const toastType = ref<'success' | 'error'>('success')
let toastTimeout: number | null = null

// 显示确认弹窗
const showConfirm = (title: string, message: string, type: 'warning' | 'danger' = 'warning'): Promise<boolean> => {
  confirmTitle.value = title
  confirmMessage.value = message
  confirmType.value = type
  showConfirmModal.value = true
  return new Promise((resolve) => {
    confirmResolve = resolve
  })
}

const handleConfirmOk = () => {
  showConfirmModal.value = false
  confirmResolve?.(true)
  confirmResolve = null
}

const handleConfirmCancel = () => {
  showConfirmModal.value = false
  confirmResolve?.(false)
  confirmResolve = null
}

// 显示 Toast
const showToastMessage = (message: string, type: 'success' | 'error' = 'success') => {
  if (toastTimeout) {
    clearTimeout(toastTimeout)
  }
  toastMessage.value = message
  toastType.value = type
  showToast.value = true
  toastTimeout = window.setTimeout(() => {
    showToast.value = false
  }, 3000)
}

// 大事件相关
const selectedBigEventId = ref<string | null>(null)

// 添加大事件弹窗
const showAddBigEventModal = ref(false)
const newBigEventName = ref('')
const newBigEventStartTime = ref('')

// 编辑大事件弹窗
const showEditBigEventModal = ref(false)
const editingBigEventId = ref<string | null>(null)
const editingBigEventName = ref('')
const editingBigEventStartTime = ref('')

// 目标日期弹窗
const showTargetDateModal = ref(false)
const editingTargetDate = ref<TargetDateItem | null>(null)
const targetDateForm = ref({
  name: '',
  targetDate: '',
  targetTime: '00:00',
  display: {
    showYears: false,
    showMonths: false,
    showDays: true,
    showHours: true,
    showMinutes: true,
    showSeconds: true
  } as TargetDateDisplay,
  showOnHome: true
})

// 小事件弹窗
const showSmallEventModal = ref(false)
const editingSmallEvent = ref<Event | null>(null)
const smallEventForm = ref({
  name: '',
  hours: 0,
  minutes: 0,
  seconds: 0,
  isFlexible: true,
  note: ''
})

// 排序后的大事件
const sortedBigEvents = computed(() => eventStore.sortedBigEvents)

// 排序后的目标日期
const sortedTargetDates = computed(() => eventStore.sortedTargetDates)

// 选中的大事件
const selectedBigEvent = computed(() => {
  if (!selectedBigEventId.value) return null
  return eventStore.bigEvents.find(e => e.id === selectedBigEventId.value)
})

// 排序后的小事件
const sortedSmallEvents = computed(() => {
  if (!selectedBigEvent.value) return []
  return [...selectedBigEvent.value.smallEvents].sort((a, b) => a.order - b.order)
})

// 小事件表单验证
const isSmallEventValid = computed(() => {
  const totalSeconds =
    smallEventForm.value.hours * 3600 +
    smallEventForm.value.minutes * 60 +
    smallEventForm.value.seconds
  return smallEventForm.value.name.trim() !== '' && totalSeconds > 0
})

// 目标日期表单验证
const isTargetDateValid = computed(() => {
  return targetDateForm.value.name.trim() !== '' && targetDateForm.value.targetDate !== ''
})

// ========== 目标日期管理 ==========

const openAddTargetDateModal = () => {
  editingTargetDate.value = null
  targetDateForm.value = {
    name: '',
    targetDate: '',
    targetTime: '00:00',
    display: {
      showYears: false,
      showMonths: false,
      showDays: true,
      showHours: true,
      showMinutes: true,
      showSeconds: true
    },
    showOnHome: true
  }
  showTargetDateModal.value = true
}

const openEditTargetDateModal = (item: TargetDateItem) => {
  editingTargetDate.value = item
  targetDateForm.value = {
    name: item.name,
    targetDate: item.targetDate,
    targetTime: item.targetTime,
    display: { ...item.display },
    showOnHome: item.showOnHome
  }
  showTargetDateModal.value = true
}

const closeTargetDateModal = () => {
  showTargetDateModal.value = false
  editingTargetDate.value = null
}

const handleSaveTargetDate = () => {
  if (!isTargetDateValid.value) return

  // 检查日期是否在过去
  const targetDateTime = `${targetDateForm.value.targetDate}T${targetDateForm.value.targetTime}:00`
  const target = new Date(targetDateTime)
  const now = new Date()

  if (target <= now) {
    showToastMessage('目标日期不能是过去的时间', 'error')
    return
  }

  if (editingTargetDate.value) {
    eventStore.updateTargetDate(editingTargetDate.value.id, {
      name: targetDateForm.value.name.trim(),
      targetDate: targetDateForm.value.targetDate,
      targetTime: targetDateForm.value.targetTime,
      display: targetDateForm.value.display,
      showOnHome: targetDateForm.value.showOnHome
    })
    showToastMessage('目标日期已更新', 'success')
  } else {
    eventStore.addTargetDate({
      name: targetDateForm.value.name.trim(),
      targetDate: targetDateForm.value.targetDate,
      targetTime: targetDateForm.value.targetTime,
      display: targetDateForm.value.display,
      showOnHome: targetDateForm.value.showOnHome
    })
    showToastMessage('目标日期已添加', 'success')
  }
  closeTargetDateModal()
}

const handleDeleteTargetDate = async (id: string) => {
  const confirmed = await showConfirm('删除目标日期', '确定要删除这个目标日期吗？', 'danger')
  if (confirmed) {
    eventStore.deleteTargetDate(id)
    showToastMessage('目标日期已删除', 'success')
  }
}

const moveTargetDateItem = (id: string, direction: 'up' | 'down') => {
  eventStore.moveTargetDate(id, direction)
}

const toggleShowOnHome = (id: string) => {
  const item = eventStore.targetDates.find(e => e.id === id)
  if (item) {
    eventStore.updateTargetDate(id, { showOnHome: !item.showOnHome })
  }
}

// ========== 大事件管理 ==========

const openAddBigEventModal = () => {
  showAddBigEventModal.value = true
  newBigEventName.value = ''
  newBigEventStartTime.value = ''
}

const closeAddBigEventModal = () => {
  showAddBigEventModal.value = false
  newBigEventName.value = ''
  newBigEventStartTime.value = ''
}

const handleAddBigEvent = () => {
  if (newBigEventName.value.trim()) {
    const startTime = newBigEventStartTime.value || null
    const newEvent = eventStore.addBigEvent(newBigEventName.value.trim(), startTime)
    closeAddBigEventModal()
    selectedBigEventId.value = newEvent.id
  }
}

const openEditBigEventModal = (bigEvent: BigEvent) => {
  editingBigEventId.value = bigEvent.id
  editingBigEventName.value = bigEvent.name
  editingBigEventStartTime.value = bigEvent.scheduledStartTime || ''
  showEditBigEventModal.value = true
}

const closeEditBigEventModal = () => {
  showEditBigEventModal.value = false
  editingBigEventId.value = null
  editingBigEventName.value = ''
  editingBigEventStartTime.value = ''
}

const handleUpdateBigEvent = () => {
  if (!editingBigEventId.value || !editingBigEventName.value.trim()) return

  eventStore.updateBigEvent(editingBigEventId.value, {
    name: editingBigEventName.value.trim(),
    scheduledStartTime: editingBigEventStartTime.value || null
  })
  closeEditBigEventModal()
}

const handleDeleteBigEvent = async (id: string) => {
  const confirmed = await showConfirm('删除大事件', '确定要删除这个大事件吗？所有小事件也会被删除。', 'danger')
  if (confirmed) {
    eventStore.deleteBigEvent(id)
    if (selectedBigEventId.value === id) {
      selectedBigEventId.value = null
    }
    showToastMessage('大事件已删除', 'success')
  }
}

// 格式化时长
const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  if (hours > 0) {
    return `${hours}时${minutes}分`
  }
  if (minutes > 0) {
    return `${minutes}分${secs}秒`
  }
  return `${secs}秒`
}

// ========== 小事件管理 ==========

const openAddSmallEventModal = () => {
  editingSmallEvent.value = null
  smallEventForm.value = {
    name: '',
    hours: 0,
    minutes: 0,
    seconds: 0,
    isFlexible: true,
    note: ''
  }
  showSmallEventModal.value = true
}

const openEditSmallEventModal = (event: Event) => {
  editingSmallEvent.value = event
  smallEventForm.value = {
    name: event.name,
    hours: Math.floor(event.duration / 3600),
    minutes: Math.floor((event.duration % 3600) / 60),
    seconds: event.duration % 60,
    isFlexible: event.isFlexible,
    note: event.note || ''
  }
  showSmallEventModal.value = true
}

const closeSmallEventModal = () => {
  showSmallEventModal.value = false
  editingSmallEvent.value = null
}

const handleSaveSmallEvent = () => {
  if (!selectedBigEventId.value || !isSmallEventValid.value) return

  const duration =
    smallEventForm.value.hours * 3600 +
    smallEventForm.value.minutes * 60 +
    smallEventForm.value.seconds

  const data = {
    name: smallEventForm.value.name.trim(),
    duration,
    isFlexible: smallEventForm.value.isFlexible,
    note: smallEventForm.value.note.trim()
  }

  if (editingSmallEvent.value) {
    eventStore.updateSmallEvent(selectedBigEventId.value, editingSmallEvent.value.id, data)
  } else {
    eventStore.addSmallEvent(selectedBigEventId.value, data)
  }

  closeSmallEventModal()
}

const handleDeleteSmallEvent = async (id: string) => {
  if (!selectedBigEventId.value) return
  const confirmed = await showConfirm('删除小事件', '确定要删除这个小事件吗？', 'danger')
  if (confirmed) {
    eventStore.deleteSmallEvent(selectedBigEventId.value, id)
    showToastMessage('小事件已删除', 'success')
  }
}

const moveSmallEvent = (id: string, direction: 'up' | 'down') => {
  if (selectedBigEventId.value) {
    eventStore.moveSmallEvent(selectedBigEventId.value, id, direction)
  }
}
</script>

<style scoped>
.event-manage-view {
  padding: var(--spacing-xl);
  max-width: 1000px;
  margin: 0 auto;
  min-height: 100vh;
}

.view-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--spacing-xl);
  background: rgba(26, 26, 46, 0.6);
  border-radius: var(--radius-xl);
  padding: var(--spacing-xl);
  box-shadow: var(--shadow-md);
  border: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.header-content h2 {
  font-size: var(--font-size-2xl);
  font-weight: 700;
  color: var(--color-text);
  margin-bottom: var(--spacing-xs);
}

.header-content p {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-lg);
}

.section-header h3 {
  font-size: var(--font-size-lg);
  font-weight: 700;
  color: var(--color-text);
}

/* 目标日期区域 */
.target-dates-section {
  background: rgba(26, 26, 46, 0.6);
  border-radius: var(--radius-xl);
  padding: var(--spacing-xl);
  margin-bottom: var(--spacing-lg);
  box-shadow: var(--shadow-md);
  border: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.target-dates-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.target-date-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-md) var(--spacing-lg);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-lg);
  transition: all 0.2s ease;
}

.target-date-item:hover {
  background: rgba(255, 255, 255, 0.06);
  box-shadow: var(--shadow-sm);
}

.target-date-info {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.target-date-name {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.target-name {
  font-weight: 600;
  color: var(--color-text);
}

.target-date-value {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.target-date-options {
  display: flex;
  align-items: center;
  gap: var(--spacing-lg);
}

.toggle-label {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  cursor: pointer;
}

.toggle-label input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: var(--color-primary);
}

.toggle-text {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.display-badges {
  display: flex;
  gap: var(--spacing-xs);
}

.badge {
  font-size: var(--font-size-xs);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  background: rgba(99, 102, 241, 0.15);
  color: var(--color-primary);
}

.target-date-actions {
  display: flex;
  gap: var(--spacing-xs);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.target-date-item:hover .target-date-actions {
  opacity: 1;
}

/* 大事件区域 */
.big-events-section {
  background: rgba(26, 26, 46, 0.6);
  border-radius: var(--radius-xl);
  padding: var(--spacing-xl);
  margin-bottom: var(--spacing-lg);
  box-shadow: var(--shadow-md);
  border: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.big-events-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.big-event-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-lg);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-lg);
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.2s ease;
}

.big-event-item:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
}

.big-event-item.selected {
  background: rgba(99, 102, 241, 0.1);
  border-color: rgba(99, 102, 241, 0.3);
}

.big-event-info {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.big-event-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.big-event-name {
  font-weight: 600;
  font-size: var(--font-size-base);
  color: var(--color-text);
}

.big-event-meta {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.small-event-count {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.start-time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--font-size-sm);
  color: var(--color-primary);
  background: rgba(99, 102, 241, 0.1);
  padding: 2px 10px;
  border-radius: 100px;
}

.big-event-actions {
  display: flex;
  gap: var(--spacing-xs);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.big-event-item:hover .big-event-actions {
  opacity: 1;
}

.btn-danger-hover:hover {
  color: var(--color-danger) !important;
  background: rgba(248, 113, 113, 0.1) !important;
}

/* 小事件区域 */
.small-events-section {
  background: rgba(26, 26, 46, 0.6);
  border-radius: var(--radius-xl);
  padding: var(--spacing-xl);
  box-shadow: var(--shadow-md);
  border: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.small-events-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.small-event-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-md) var(--spacing-lg);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-lg);
  transition: all 0.2s ease;
}

.small-event-item:hover {
  background: rgba(255, 255, 255, 0.06);
  box-shadow: var(--shadow-sm);
}

.small-event-left {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-md);
}

.event-order {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  font-weight: 700;
  font-size: var(--font-size-sm);
  box-shadow: 0 0 15px rgba(99, 102, 241, 0.3);
  flex-shrink: 0;
}

.small-event-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.small-event-name {
  font-weight: 600;
  color: var(--color-text);
}

.small-event-meta {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.small-event-duration {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.event-type-badge {
  font-size: var(--font-size-xs);
  padding: 2px 10px;
  border-radius: 100px;
  font-weight: 600;
}

.event-type-badge.flexible {
  background: rgba(56, 189, 248, 0.15);
  color: #38bdf8;
}

.event-type-badge.non-flexible {
  background: rgba(251, 191, 36, 0.15);
  color: #fbbf24;
}

.event-note {
  display: flex;
  align-items: flex-start;
  gap: 4px;
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  margin-top: 4px;
  padding: var(--spacing-xs) var(--spacing-sm);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-sm);
}

.event-note svg {
  flex-shrink: 0;
  margin-top: 2px;
}

.small-event-actions {
  display: flex;
  gap: var(--spacing-xs);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.small-event-item:hover .small-event-actions {
  opacity: 1;
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
  padding: var(--spacing-lg);
}

.modal-content {
  background: rgba(26, 26, 46, 0.98);
  border-radius: var(--radius-xl);
  width: 100%;
  max-width: 420px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
}

.modal-lg {
  max-width: 520px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-lg) var(--spacing-xl);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.modal-header h3 {
  font-size: var(--font-size-lg);
  font-weight: 700;
  color: var(--color-text);
}

.modal-body {
  padding: var(--spacing-xl);
}

.modal-footer {
  display: flex;
  gap: var(--spacing-md);
  justify-content: flex-end;
  padding: var(--spacing-lg) var(--spacing-xl);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(0, 0, 0, 0.2);
}

/* 表单样式 */
.form-field {
  margin-bottom: var(--spacing-lg);
}

.form-field:last-child {
  margin-bottom: 0;
}

.form-field label {
  display: block;
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-sm);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.field-hint {
  display: block;
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  margin-top: var(--spacing-xs);
}

.form-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
}

.input-center {
  text-align: center;
  font-size: var(--font-size-lg);
  font-weight: 600;
}

.textarea {
  resize: vertical;
  min-height: 80px;
}

.display-options-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--spacing-sm);
}

/* 模式选择器 */
.mode-selector {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--spacing-md);
}

.mode-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-lg);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-lg);
  background: rgba(255, 255, 255, 0.03);
  cursor: pointer;
  transition: all 0.2s ease;
}

.mode-option:hover {
  border-color: rgba(99, 102, 241, 0.3);
  background: rgba(99, 102, 241, 0.05);
}

.mode-option.active {
  border-color: rgba(99, 102, 241, 0.5);
  background: rgba(99, 102, 241, 0.1);
}

.mode-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  color: var(--color-text-secondary);
  transition: all 0.2s ease;
}

.mode-option.active .mode-icon {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  box-shadow: 0 0 20px rgba(99, 102, 241, 0.4);
}

.mode-name {
  font-weight: 600;
  color: var(--color-text);
  font-size: var(--font-size-sm);
}

.mode-desc {
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary);
  text-align: center;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: var(--spacing-2xl);
  color: var(--color-text-secondary);
}

.empty-state svg {
  margin-bottom: var(--spacing-md);
  opacity: 0.4;
}

.empty-state p {
  font-size: var(--font-size-base);
  font-weight: 500;
  margin-bottom: var(--spacing-xs);
}

.empty-state span {
  font-size: var(--font-size-sm);
  opacity: 0.7;
}

.empty-state.small {
  padding: var(--spacing-xl);
}

.no-selection {
  text-align: center;
  padding: var(--spacing-2xl);
  background: rgba(26, 26, 46, 0.6);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-md);
  border: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.no-selection svg {
  margin-bottom: var(--spacing-lg);
  opacity: 0.3;
  color: var(--color-text-secondary);
}

.no-selection p {
  font-size: var(--font-size-lg);
  font-weight: 500;
  color: var(--color-text);
  margin-bottom: var(--spacing-xs);
}

.no-selection span {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

/* 确认弹窗 */
.confirm-modal {
  background: rgba(30, 30, 50, 0.98);
  border-radius: var(--radius-xl);
  padding: var(--spacing-2xl);
  width: 90%;
  max-width: 400px;
  text-align: center;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
}

.confirm-icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto var(--spacing-lg);
}

.confirm-icon.warning {
  background: rgba(251, 191, 36, 0.15);
  color: var(--color-warning);
}

.confirm-icon.danger {
  background: rgba(239, 68, 68, 0.15);
  color: var(--color-danger);
}

.confirm-title {
  font-size: var(--font-size-xl);
  font-weight: 700;
  color: var(--color-text);
  margin-bottom: var(--spacing-sm);
}

.confirm-message {
  font-size: var(--font-size-base);
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-xl);
  line-height: 1.5;
}

.confirm-actions {
  display: flex;
  gap: var(--spacing-md);
  justify-content: center;
}

/* Toast 提示 */
.toast {
  position: fixed;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md) var(--spacing-xl);
  border-radius: var(--radius-lg);
  font-size: var(--font-size-base);
  font-weight: 500;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  z-index: 1000;
}

.toast.success {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.95) 0%, rgba(5, 150, 105, 0.95) 100%);
  color: white;
}

.toast.error {
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.95) 0%, rgba(185, 28, 28, 0.95) 100%);
  color: white;
}

.toast-enter-active {
  animation: toastIn 0.3s ease;
}

.toast-leave-active {
  animation: toastOut 0.3s ease;
}

@keyframes toastIn {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

@keyframes toastOut {
  from {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
  to {
    opacity: 0;
    transform: translateX(-50%) translateY(20px);
  }
}

/* 动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 响应式 */
@media (max-width: 640px) {
  .event-manage-view {
    padding: var(--spacing-md);
  }

  .modal-content {
    margin: var(--spacing-md);
  }

  .form-row {
    grid-template-columns: repeat(3, 1fr);
    gap: var(--spacing-sm);
  }

  .mode-selector {
    grid-template-columns: 1fr;
  }

  .display-options-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>