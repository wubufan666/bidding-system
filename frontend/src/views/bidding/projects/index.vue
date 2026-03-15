<template>
  <div class="page-container">
    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="项目名称/编号" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable>
            <el-option label="草稿" :value="0" />
            <el-option label="进行中" :value="1" />
            <el-option label="已完成" :value="2" />
            <el-option label="已取消" :value="3" />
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
        <span class="title">项目列表</span>
        <el-button type="primary" @click="handleAdd">新建项目</el-button>
      </div>

      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="code" label="项目编号" width="120" />
        <el-table-column prop="name" label="项目名称" />
        <el-table-column prop="type" label="项目类型" width="100" />
        <el-table-column prop="budget" label="预算金额" width="120">
          <template #default="{ row }">
            ¥{{ row.budget?.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="managerName" label="负责人" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="120" />
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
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
    <el-dialog v-model="detailVisible" title="项目详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="项目编号">{{ currentProject?.code }}</el-descriptions-item>
        <el-descriptions-item label="项目名称">{{ currentProject?.name }}</el-descriptions-item>
        <el-descriptions-item label="项目类型">{{ currentProject?.type }}</el-descriptions-item>
        <el-descriptions-item label="预算金额">¥{{ currentProject?.budget?.toLocaleString() }}</el-descriptions-item>
        <el-descriptions-item label="负责人">{{ currentProject?.managerName || '未指定' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentProject?.status)">
            {{ getStatusText(currentProject?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="开始日期">{{ currentProject?.startDate || '未设置' }}</el-descriptions-item>
        <el-descriptions-item label="结束日期">{{ currentProject?.endDate || '未设置' }}</el-descriptions-item>
        <el-descriptions-item label="项目描述" :span="2">{{ currentProject?.description || '暂无描述' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 新建/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="项目名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入项目名称" />
        </el-form-item>
        <el-form-item label="项目编号" prop="code">
          <el-input v-model="formData.code" placeholder="请输入项目编号" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="项目类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择项目类型" style="width: 100%">
            <el-option label="货物" value="货物" />
            <el-option label="服务" value="服务" />
            <el-option label="工程" value="工程" />
          </el-select>
        </el-form-item>
        <el-form-item label="预算金额" prop="budget">
          <el-input-number v-model="formData.budget" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="负责人">
          <el-input v-model="formData.managerName" placeholder="请输入负责人姓名" />
        </el-form-item>
        <el-form-item label="开始日期">
          <el-date-picker v-model="formData.startDate" type="date" placeholder="选择日期" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="结束日期">
          <el-date-picker v-model="formData.endDate" type="date" placeholder="选择日期" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="项目描述">
          <el-input v-model="formData.description" type="textarea" :rows="3" placeholder="请输入项目描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus'
import { projectApi, Project } from '@/api/modules/project'

const router = useRouter()

const loading = ref(false)
const submitLoading = ref(false)
const tableData = ref<Project[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('新建项目')
const isEdit = ref(false)
const currentProject = ref<Project | null>(null)
const formRef = ref<FormInstance>()

const searchForm = reactive({
  keyword: '',
  status: undefined as number | undefined
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const formData = reactive({
  id: '',
  name: '',
  code: '',
  type: '',
  budget: 0,
  managerName: '',
  startDate: '',
  endDate: '',
  description: ''
})

const formRules: FormRules = {
  name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入项目编号', trigger: 'blur' }],
  type: [{ required: true, message: '请选择项目类型', trigger: 'change' }],
  budget: [{ required: true, message: '请输入预算金额', trigger: 'blur' }]
}

const getStatusType = (status?: number) => {
  const map: Record<number, string> = { 0: 'info', 1: 'primary', 2: 'success', 3: 'danger' }
  return map[status ?? 0] || 'info'
}

const getStatusText = (status?: number) => {
  const map: Record<number, string> = { 0: '草稿', 1: '进行中', 2: '已完成', 3: '已取消' }
  return map[status ?? 0] || '未知'
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await projectApi.getList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword || undefined,
      status: searchForm.status
    })
    tableData.value = res.data.list
    pagination.total = res.data.total
  } catch (error) {
    console.error('获取项目列表失败:', error)
    ElMessage.error('获取项目列表失败')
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

const resetForm = () => {
  formData.id = ''
  formData.name = ''
  formData.code = ''
  formData.type = ''
  formData.budget = 0
  formData.managerName = ''
  formData.startDate = ''
  formData.endDate = ''
  formData.description = ''
}

const handleAdd = () => {
  resetForm()
  isEdit.value = false
  dialogTitle.value = '新建项目'
  dialogVisible.value = true
}

const handleView = (row: Project) => {
  currentProject.value = row
  detailVisible.value = true
}

const handleEdit = (row: Project) => {
  isEdit.value = true
  dialogTitle.value = '编辑项目'
  Object.assign(formData, {
    id: row.id,
    name: row.name,
    code: row.code,
    type: row.type,
    budget: row.budget,
    managerName: row.managerName || '',
    startDate: row.startDate || '',
    endDate: row.endDate || '',
    description: row.description || ''
  })
  dialogVisible.value = true
}

const handleDelete = (row: Project) => {
  ElMessageBox.confirm(`确定要删除项目 "${row.name}" 吗？`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await projectApi.delete(row.id)
      ElMessage.success('删除成功')
      fetchData()
    } catch (error) {
      console.error('删除项目失败:', error)
    }
  }).catch(() => {})
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate()
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await projectApi.update(formData.id, {
        name: formData.name,
        type: formData.type,
        budget: formData.budget,
        managerName: formData.managerName,
        startDate: formData.startDate,
        endDate: formData.endDate,
        description: formData.description
      })
      ElMessage.success('更新成功')
    } else {
      await projectApi.create({
        name: formData.name,
        code: formData.code,
        type: formData.type,
        budget: formData.budget,
        managerName: formData.managerName,
        startDate: formData.startDate,
        endDate: formData.endDate,
        description: formData.description
      })
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    console.error('保存项目失败:', error)
  } finally {
    submitLoading.value = false
  }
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
