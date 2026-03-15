<template>
  <div class="page-container">
    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="供应商/公告名称" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable>
            <el-option label="草稿" :value="0" />
            <el-option label="已提交" :value="1" />
            <el-option label="已撤回" :value="2" />
            <el-option label="已废标" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="table-container">
      <div class="page-header">
        <span class="title">投标管理</span>
      </div>
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="supplierName" label="供应商" />
        <el-table-column prop="announcementTitle" label="招标公告" />
        <el-table-column prop="totalPrice" label="投标金额" width="120">
          <template #default="{ row }">
            ¥{{ row.totalPrice?.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="submitTime" label="提交时间" width="180" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button type="primary" link @click="handleEvaluate(row)">评标</el-button>
            <el-button type="warning" link @click="handleWithdraw(row)" v-if="row.status === 1">撤回</el-button>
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
    <el-dialog v-model="detailVisible" title="投标详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="供应商">{{ currentTender?.supplierName }}</el-descriptions-item>
        <el-descriptions-item label="招标公告">{{ currentTender?.announcementTitle }}</el-descriptions-item>
        <el-descriptions-item label="投标金额">¥{{ currentTender?.totalPrice?.toLocaleString() }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentTender?.status)">
            {{ getStatusText(currentTender?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="提交时间">{{ currentTender?.submitTime }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentTender?.remark || '无' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 评标对话框 -->
    <el-dialog v-model="evaluateVisible" title="评标打分" width="500px">
      <el-form ref="evaluateFormRef" :model="evaluateForm" :rules="evaluateRules" label-width="80px">
        <el-form-item label="供应商">
          <span>{{ currentTender?.supplierName }}</span>
        </el-form-item>
        <el-form-item label="评分" prop="score">
          <el-rate v-model="evaluateForm.score" :max="10" show-score />
        </el-form-item>
        <el-form-item label="评语">
          <el-input v-model="evaluateForm.comment" type="textarea" :rows="3" placeholder="请输入评语" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="evaluateVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmitEvaluate">提交评标</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus'
import { tenderApi, Tender } from '@/api/modules/tender'
import { evaluationApi } from '@/api/modules/evaluation'

const loading = ref(false)
const submitLoading = ref(false)
const tableData = ref<Tender[]>([])
const detailVisible = ref(false)
const evaluateVisible = ref(false)
const currentTender = ref<Tender | null>(null)
const evaluateFormRef = ref<FormInstance>()

const searchForm = reactive({
  keyword: '',
  status: undefined as number | undefined
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const evaluateForm = reactive({
  score: 5,
  comment: ''
})

const evaluateRules: FormRules = {
  score: [{ required: true, message: '请评分', trigger: 'change' }]
}

const getStatusType = (status?: number) => {
  const map: Record<number, string> = { 0: 'info', 1: 'success', 2: 'warning', 3: 'danger' }
  return map[status ?? 0] || 'info'
}

const getStatusText = (status?: number) => {
  const map: Record<number, string> = { 0: '草稿', 1: '已提交', 2: '已撤回', 3: '已废标' }
  return map[status ?? 0] || '未知'
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await tenderApi.getList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword || undefined,
      status: searchForm.status
    })
    tableData.value = res.data.list
    pagination.total = res.data.total
  } catch (error) {
    console.error('获取投标列表失败:', error)
    ElMessage.error('获取投标列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = undefined
  handleSearch()
}

const handleView = (row: Tender) => {
  currentTender.value = row
  detailVisible.value = true
}

const handleEvaluate = (row: Tender) => {
  currentTender.value = row
  evaluateForm.score = 5
  evaluateForm.comment = ''
  evaluateVisible.value = true
}

const handleSubmitEvaluate = async () => {
  const valid = await evaluateFormRef.value?.validate()
  if (!valid) return

  submitLoading.value = true
  try {
    await evaluationApi.create({
      tenderId: currentTender.value!.id,
      score: evaluateForm.score,
      comment: evaluateForm.comment
    })
    ElMessage.success('评标成功')
    evaluateVisible.value = false
    fetchData()
  } catch (error) {
    console.error('评标失败:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleWithdraw = (row: Tender) => {
  ElMessageBox.confirm(`确定要撤回投标 "${row.supplierName}" 吗？`, '撤回确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await tenderApi.withdraw(row.id)
      ElMessage.success('撤回成功')
      fetchData()
    } catch (error) {
      console.error('撤回失败:', error)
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
