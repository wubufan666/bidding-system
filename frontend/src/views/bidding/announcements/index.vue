<template>
  <div class="page-container">
    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="公告标题" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable>
            <el-option label="草稿" :value="0" />
            <el-option label="已发布" :value="1" />
            <el-option label="已截止" :value="2" />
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
        <span class="title">招标公告</span>
        <el-button type="primary" @click="handleAdd">发布公告</el-button>
      </div>
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="title" label="公告标题" />
        <el-table-column prop="projectName" label="关联项目" />
        <el-table-column prop="publishDate" label="发布时间" width="120" />
        <el-table-column prop="deadline" label="截止时间" width="120" />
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
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="success" link @click="handlePublish(row)" v-if="row.status === 0">发布</el-button>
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
    <el-dialog v-model="detailVisible" title="招标公告详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="公告标题" :span="2">{{ currentRow?.title }}</el-descriptions-item>
        <el-descriptions-item label="关联项目">{{ currentRow?.projectName }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentRow?.status)">
            {{ getStatusText(currentRow?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="发布时间">{{ currentRow?.publishDate || '未发布' }}</el-descriptions-item>
        <el-descriptions-item label="截止时间">{{ currentRow?.deadline }}</el-descriptions-item>
        <el-descriptions-item label="公告内容" :span="2">
          <div v-html="currentRow?.content || '暂无内容'"></div>
        </el-descriptions-item>
        <el-descriptions-item label="投标要求" :span="2">
          <div v-html="currentRow?.requirements || '暂无要求'"></div>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 新建/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="700px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="关联项目" prop="projectId">
          <el-select v-model="formData.projectId" placeholder="请选择关联项目" style="width: 100%">
            <el-option v-for="p in projectList" :key="p.id" :label="p.name" :value="p.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="公告标题" prop="title">
          <el-input v-model="formData.title" placeholder="请输入公告标题" />
        </el-form-item>
        <el-form-item label="截止时间" prop="deadline">
          <el-date-picker v-model="formData.deadline" type="datetime" placeholder="选择截止时间" style="width: 100%" />
        </el-form-item>
        <el-form-item label="开标时间" prop="openDate">
          <el-date-picker v-model="formData.openDate" type="datetime" placeholder="选择开标时间" style="width: 100%" />
        </el-form-item>
        <el-form-item label="公告内容">
          <el-input v-model="formData.content" type="textarea" :rows="4" placeholder="请输入公告内容" />
        </el-form-item>
        <el-form-item label="投标要求">
          <el-input v-model="formData.requirements" type="textarea" :rows="4" placeholder="请输入投标要求" />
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
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus'
import { announcementApi, type Announcement } from '@/api/modules/announcement'
import { projectApi, type Project } from '@/api/modules/project'

const loading = ref(false)
const submitLoading = ref(false)
const tableData = ref<Announcement[]>([])
const projectList = ref<Project[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('发布招标公告')
const isEdit = ref(false)
const currentRow = ref<Announcement | null>(null)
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
  projectId: '',
  title: '',
  content: '',
  requirements: '',
  deadline: '',
  openDate: ''
})

const formRules: FormRules = {
  projectId: [{ required: true, message: '请选择关联项目', trigger: 'change' }],
  title: [{ required: true, message: '请输入公告标题', trigger: 'blur' }],
  deadline: [{ required: true, message: '请选择截止时间', trigger: 'change' }]
}

const getStatusType = (status?: number) => {
  const map: Record<number, string> = { 0: 'info', 1: 'success', 2: 'warning' }
  return map[status ?? 0] || 'info'
}

const getStatusText = (status?: number) => {
  const map: Record<number, string> = { 0: '草稿', 1: '已发布', 2: '已截止' }
  return map[status ?? 0] || '未知'
}

const fetchProjects = async () => {
  try {
    const res = await projectApi.getList({ pageSize: 100 })
    projectList.value = res.data.list
  } catch (error) {
    console.error('获取项目列表失败:', error)
  }
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await announcementApi.getList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword || undefined,
      status: searchForm.status
    })
    tableData.value = res.data.list
    pagination.total = res.data.total
  } catch (error) {
    console.error('获取公告列表失败:', error)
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
  formData.projectId = ''
  formData.title = ''
  formData.content = ''
  formData.requirements = ''
  formData.deadline = ''
  formData.openDate = ''
}

const handleAdd = () => {
  resetForm()
  isEdit.value = false
  dialogTitle.value = '发布招标公告'
  dialogVisible.value = true
}

const handleView = (row: Announcement) => {
  currentRow.value = row
  detailVisible.value = true
}

const handleEdit = (row: Announcement) => {
  isEdit.value = true
  dialogTitle.value = '编辑招标公告'
  Object.assign(formData, {
    id: row.id,
    projectId: row.projectId,
    title: row.title,
    content: row.content || '',
    requirements: row.requirements || '',
    deadline: row.deadline,
    openDate: row.openDate || ''
  })
  dialogVisible.value = true
}

const handlePublish = (row: Announcement) => {
  ElMessageBox.confirm(`确定要发布公告 "${row.title}" 吗？发布后将无法修改。`, '发布确认', {
    confirmButtonText: '确定发布',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await announcementApi.publish(row.id)
      ElMessage.success('发布成功')
      fetchData()
    } catch (error) {
      console.error('发布公告失败:', error)
    }
  }).catch(() => {})
}

const handleDelete = (row: Announcement) => {
  ElMessageBox.confirm(`确定要删除公告 "${row.title}" 吗？`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await announcementApi.delete(row.id)
      ElMessage.success('删除成功')
      fetchData()
    } catch (error) {
      console.error('删除公告失败:', error)
    }
  }).catch(() => {})
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate()
  if (!valid) return

  submitLoading.value = true
  try {
    const data = {
      projectId: formData.projectId,
      title: formData.title,
      content: formData.content,
      requirements: formData.requirements,
      deadline: formData.deadline,
      openDate: formData.openDate
    }

    if (isEdit.value) {
      await announcementApi.update(formData.id, data)
      ElMessage.success('更新成功')
    } else {
      await announcementApi.create(data)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    console.error('保存公告失败:', error)
  } finally {
    submitLoading.value = false
  }
}

onMounted(() => {
  fetchProjects()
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
