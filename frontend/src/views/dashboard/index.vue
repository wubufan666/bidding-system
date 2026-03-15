<template>
  <div class="page-container">
    <div class="welcome">
      <h2>欢迎使用招标管理系统</h2>
      <p>今天是 {{ currentDate }}，祝您工作愉快！</p>
    </div>

    <el-row :gutter="20" class="stat-cards">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card" @click="handleNav('/bidding/projects')">
          <div class="stat-content">
            <div class="stat-icon" style="background: #409EFF">
              <span>项</span>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.projectCount }}</div>
              <div class="stat-label">进行中项目</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card" @click="handleNav('/bidding/announcements')">
          <div class="stat-content">
            <div class="stat-icon" style="background: #67C23A">
              <span>公</span>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.announcementCount }}</div>
              <div class="stat-label">招标公告</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card" @click="handleNav('/bidding/tenders')">
          <div class="stat-content">
            <div class="stat-icon" style="background: #E6A23C">
              <span>投</span>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.tenderCount }}</div>
              <div class="stat-label">待处理投标</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card" @click="handleNav('/approval/todo')">
          <div class="stat-content">
            <div class="stat-icon" style="background: #F56C6C">
              <span>审</span>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.approvalCount }}</div>
              <div class="stat-label">待审批事项</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="content-row">
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <span>最近项目</span>
          </template>
          <el-table :data="recentProjects" style="width: 100%">
            <el-table-column prop="name" label="项目名称" />
            <el-table-column prop="code" label="项目编号" width="120" />
            <el-table-column prop="budget" label="预算金额" width="120">
              <template #default="{ row }">
                ¥{{ row.budget?.toLocaleString() }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <span>待办事项</span>
          </template>
          <div class="todo-list">
            <div v-for="item in todoList" :key="item.id" class="todo-item" @click="handleNav(item.path)">
              <span class="todo-text">{{ item.text }}</span>
              <el-badge :value="item.count" :max="99" />
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const currentDate = computed(() => {
  return new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
})

const stats = ref({
  projectCount: 12,
  announcementCount: 8,
  tenderCount: 25,
  approvalCount: 5
})

const recentProjects = ref([
  { id: '1', name: '办公设备采购项目', code: 'XM2024001', budget: 500000, status: 1 },
  { id: '2', name: 'IT设备更新项目', code: 'XM2024002', budget: 1200000, status: 1 },
  { id: '3', name: '办公家具采购', code: 'XM2024003', budget: 300000, status: 2 },
  { id: '4', name: '网络设备升级项目', code: 'XM2024004', budget: 800000, status: 0 }
])

const todoList = ref([
  { id: 1, text: '待审批招标公告', count: 3, path: '/approval/todo' },
  { id: 2, text: '待评标项目', count: 2, path: '/bidding/evaluations' },
  { id: 3, text: '待签订合同', count: 5, path: '/contract/list' }
])

const getStatusType = (status: number) => {
  const map: Record<number, string> = { 0: 'info', 1: 'primary', 2: 'success', 3: 'danger' }
  return map[status] || 'info'
}

const getStatusText = (status: number) => {
  const map: Record<number, string> = { 0: '草稿', 1: '进行中', 2: '已完成', 3: '已取消' }
  return map[status] || '未知'
}

const handleNav = (path: string) => {
  router.push(path)
}
</script>

<style lang="scss" scoped>
.page-container {
  padding: 20px;

  .welcome {
    margin-bottom: 20px;

    h2 {
      font-size: 24px;
      color: #303133;
      margin-bottom: 10px;
    }

    p {
      color: #909399;
    }
  }

  .stat-cards {
    margin-bottom: 20px;
  }

  .stat-card {
    cursor: pointer;

    .stat-content {
      display: flex;
      align-items: center;
    }

    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 24px;
      font-weight: bold;
    }

    .stat-info {
      margin-left: 15px;

      .stat-value {
        font-size: 28px;
        font-weight: 600;
        color: #303133;
      }

      .stat-label {
        font-size: 14px;
        color: #909399;
        margin-top: 5px;
      }
    }
  }

  .content-row {
    margin-top: 20px;
  }

  .todo-list {
    .todo-item {
      display: flex;
      align-items: center;
      padding: 15px 0;
      border-bottom: 1px solid #EBEEF5;
      cursor: pointer;

      &:last-child {
        border-bottom: none;
      }

      &:hover {
        background: #f5f7fa;
        margin: 0 -20px;
        padding: 15px 20px;
      }

      .todo-text {
        flex: 1;
        font-size: 14px;
        color: #606266;
      }
    }
  }
}
</style>
