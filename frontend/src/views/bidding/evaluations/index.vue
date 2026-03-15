<template>
  <div class="page-container">
    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="投标项目">
          <el-input v-model="searchForm.tenderId" placeholder="投标ID" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="table-container">
      <div class="page-header">
        <span class="title">评标记录</span>
      </div>
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="supplierName" label="供应商" />
        <el-table-column prop="announcementTitle" label="招标公告" />
        <el-table-column prop="expertName" label="评标专家" width="120" />
        <el-table-column prop="score" label="评分" width="150">
          <template #default="{ row }">
            <el-rate v-model="row.score" :max="10" disabled show-score />
          </template>
        </el-table-column>
        <el-table-column prop="comment" label="评语" />
        <el-table-column prop="createdAt" label="评标时间" width="180" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </div>

    <!-- 查看详情对话框 -->
    <el-dialog v-model="detailVisible" title="评标详情" width="500px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="供应商">{{ currentEvaluation?.supplierName }}</el-descriptions-item>
        <el-descriptions-item label="招标公告">{{ currentEvaluation?.announcementTitle }}</el-descriptions-item>
        <el-descriptions-item label="评标专家">{{ currentEvaluation?.expertName }}</el-descriptions-item>
        <el-descriptions-item label="评分">
          <el-rate v-model="currentEvaluation!.score" :max="10" disabled show-score />
        </el-descriptions-item>
        <el-descriptions-item label="评语">{{ currentEvaluation?.comment || '无' }}</el-descriptions-item>
        <el-descriptions-item label="评标时间">{{ currentEvaluation?.createdAt }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { evaluationApi, Evaluation } from '@/api/modules/evaluation'

const loading = ref(false)
const tableData = ref<Evaluation[]>([])
const detailVisible = ref(false)
const currentEvaluation = ref<Evaluation | null>(null)

const searchForm = reactive({
  tenderId: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const fetchData = async () => {
  loading.value = true
  try {
    const res = await evaluationApi.getList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      tenderId: searchForm.tenderId || undefined
    })
    tableData.value = res.data.list
    pagination.total = res.data.total
  } catch (error) {
    console.error('获取评标列表失败:', error)
    ElMessage.error('获取评标列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.tenderId = ''
  handleSearch()
}

const handleView = (row: Evaluation) => {
  currentEvaluation.value = row
  detailVisible.value = true
}

const handleDelete = (row: Evaluation) => {
  ElMessageBox.confirm('确定要删除该评标记录吗？', '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await evaluationApi.delete(row.id)
      ElMessage.success('删除成功')
      fetchData()
    } catch (error) {
      console.error('删除评标记录失败:', error)
    }
  }).catch(() => {})
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.page-container {
  padding: 20px;

  .search-bar {
    margin-bottom: 20px;
    padding: 20px;
    background: #fff;
    border-radius: 4px;
  }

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

  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
