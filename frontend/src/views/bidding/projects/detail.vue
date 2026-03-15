<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>项目详情</span>
          <div>
            <el-button @click="handleBack">返回</el-button>
            <el-button type="primary" @click="handleEdit">编辑</el-button>
          </div>
        </div>
      </template>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="项目编号">{{ project.code }}</el-descriptions-item>
        <el-descriptions-item label="项目名称">{{ project.name }}</el-descriptions-item>
        <el-descriptions-item label="项目类型">{{ project.type }}</el-descriptions-item>
        <el-descriptions-item label="预算金额">¥{{ project.budget?.toLocaleString() }}</el-descriptions-item>
        <el-descriptions-item label="负责人">{{ project.managerName }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(project.status)">
            {{ getStatusText(project.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="开始日期">{{ project.startDate }}</el-descriptions-item>
        <el-descriptions-item label="结束日期">{{ project.endDate }}</el-descriptions-item>
        <el-descriptions-item label="项目描述" :span="2">
          {{ project.description || '暂无描述' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const route = useRoute()

const project = reactive({
  id: '1',
  code: 'XM2024001',
  name: '办公设备采购项目',
  type: '货物',
  budget: 500000,
  managerName: '张三',
  status: 1,
  startDate: '2024-01-15',
  endDate: '2024-03-15',
  description: '办公设备采购，包括电脑、打印机、复印机等设备'
})

const getStatusType = (status: number) => {
  const map: Record<number, string> = { 0: 'info', 1: 'primary', 2: 'success', 3: 'danger' }
  return map[status] || 'info'
}

const getStatusText = (status: number) => {
  const map: Record<number, string> = { 0: '草稿', 1: '进行中', 2: '已完成', 3: '已取消' }
  return map[status] || '未知'
}

const handleBack = () => {
  router.push('/bidding/projects')
}

const handleEdit = () => {
  ElMessage.info('编辑项目')
}
</script>

<style lang="scss" scoped>
.page-container {
  padding: 20px;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}
</style>
