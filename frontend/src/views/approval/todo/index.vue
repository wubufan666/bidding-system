<template>
  <div class="page-container">
    <div class="table-container">
      <div class="page-header">
        <span class="title">待审批事项</span>
      </div>
      <el-table :data="tableData" stripe>
        <el-table-column prop="title" label="审批标题" />
        <el-table-column prop="type" label="业务类型" width="100">
          <template #default="{ row }">
            <el-tag>{{ getTypeText(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="applicant" label="申请人" width="100" />
        <el-table-column prop="createdAt" label="申请时间" width="180" />
        <el-table-column prop="step" label="当前步骤" width="100">
          <template #default="{ row }">
            第{{ row.step }}步
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="success" link @click="handleApprove(row)">通过</el-button>
            <el-button type="danger" link @click="handleReject(row)">拒绝</el-button>
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const tableData = ref([
  { id: '1', title: '办公家具采购合同审批', type: 'contract', applicant: '张三', createdAt: '2024-02-20 10:00:00', step: 2 },
  { id: '2', title: '供应商入驻审核-家具制造厂', type: 'supplier', applicant: '王经理', createdAt: '2024-02-21 15:30:00', step: 1 }
])

const getTypeText = (type: string) => {
  const map: Record<string, string> = { contract: '合同', announcement: '公告', supplier: '供应商' }
  return map[type] || type
}

const handleApprove = (row: any) => {
  ElMessageBox.confirm(`审批通过 "${row.title}" 吗？`, '审批确认', {
    confirmButtonText: '通过',
    cancelButtonText: '取消',
    type: 'success'
  }).then(() => {
    tableData.value = tableData.value.filter(item => item.id !== row.id)
    ElMessage.success('审批通过')
  }).catch(() => {})
}

const handleReject = (row: any) => {
  ElMessageBox.prompt('请输入拒绝原因', '拒绝审批', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /.+/,
    inputErrorMessage: '请输入拒绝原因'
  }).then(({ value }) => {
    tableData.value = tableData.value.filter(item => item.id !== row.id)
    ElMessage.warning(`已拒绝: ${value}`)
  }).catch(() => {})
}

const handleView = (row: any) => {
  ElMessage.info(`查看详情: ${row.title}`)
}

onMounted(() => {})
</script>

<style lang="scss" scoped>
.page-container {
  padding: 20px;

  .table-container {
    background: #fff;
    padding: 20px;
    border-radius: 4px;
  }

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .title {
      font-size: 18px;
      font-weight: 600;
    }
  }
}
</style>
