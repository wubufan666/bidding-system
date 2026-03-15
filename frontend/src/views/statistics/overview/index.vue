<template>
  <div class="page-container">
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>项目统计</span>
              <el-button type="primary" link @click="handleRefresh">刷新</el-button>
            </div>
          </template>
          <div class="chart-container">
            <div class="stat-item">
              <div class="stat-label">项目总数</div>
              <div class="stat-value">{{ stats.projectTotal }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">进行中</div>
              <div class="stat-value text-primary">{{ stats.projectOngoing }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">已完成</div>
              <div class="stat-value text-success">{{ stats.projectCompleted }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>金额统计</span>
              <el-button type="primary" link @click="handleRefresh">刷新</el-button>
            </div>
          </template>
          <div class="chart-container">
            <div class="stat-item">
              <div class="stat-label">总预算</div>
              <div class="stat-value">¥{{ stats.totalBudget?.toLocaleString() }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">合同金额</div>
              <div class="stat-value text-warning">¥{{ stats.contractAmount?.toLocaleString() }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">已付款</div>
              <div class="stat-value text-success">¥{{ stats.paidAmount?.toLocaleString() }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card>
          <template #header>
            <span>数据概览</span>
          </template>
          <el-descriptions :column="4" border>
            <el-descriptions-item label="项目总数">{{ stats.projectTotal }}</el-descriptions-item>
            <el-descriptions-item label="进行中">{{ stats.projectOngoing }}</el-descriptions-item>
            <el-descriptions-item label="已完成">{{ stats.projectCompleted }}</el-descriptions-item>
            <el-descriptions-item label="已取消">{{ stats.projectCancelled }}</el-descriptions-item>
            <el-descriptions-item label="供应商总数">{{ stats.supplierTotal }}</el-descriptions-item>
            <el-descriptions-item label="已认证">{{ stats.supplierVerified }}</el-descriptions-item>
            <el-descriptions-item label="合同总数">{{ stats.contractTotal }}</el-descriptions-item>
            <el-descriptions-item label="合同总金额">¥{{ stats.contractAmount?.toLocaleString() }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const stats = reactive({
  projectTotal: 25,
  projectOngoing: 12,
  projectCompleted: 10,
  projectCancelled: 3,
  supplierTotal: 50,
  supplierVerified: 42,
  contractTotal: 30,
  contractAmount: 15000000,
  totalBudget: 20000000,
  paidAmount: 8000000
})

const handleRefresh = () => {
  ElMessage.success('数据已刷新')
}

onMounted(() => {})
</script>

<style lang="scss" scoped>
.page-container {
  padding: 20px;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .chart-container {
    height: 200px;
    display: flex;
    justify-content: space-around;
    align-items: center;

    .stat-item {
      text-align: center;

      .stat-label {
        font-size: 14px;
        color: #909399;
        margin-bottom: 10px;
      }

      .stat-value {
        font-size: 28px;
        font-weight: 600;
        color: #303133;

        &.text-primary {
          color: #409EFF;
        }

        &.text-success {
          color: #67C23A;
        }

        &.text-warning {
          color: #E6A23C;
        }
      }
    }
  }
}
</style>
