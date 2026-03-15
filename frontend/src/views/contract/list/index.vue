<template>
  <div class="page-container">
    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="合同名称/编号" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable>
            <el-option label="草稿" :value="0" />
            <el-option label="待审批" :value="1" />
            <el-option label="已签订" :value="2" />
            <el-option label="履行中" :value="3" />
            <el-option label="已完成" :value="4" />
            <el-option label="已终止" :value="5" />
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
        <span class="title">合同列表</span>
        <el-button type="primary" @click="handleAdd">新建合同</el-button>
      </div>
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="contractNo" label="合同编号" width="120" />
        <el-table-column prop="name" label="合同名称" />
        <el-table-column prop="projectName" label="关联项目" />
        <el-table-column prop="supplierName" label="供应商" />
        <el-table-column prop="amount" label="合同金额" width="120">
          <template #default="{ row }">
            ¥{{ row.amount?.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="success" link @click="handleApprove(row)" v-if="row.status === 1">审批</el-button>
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
    <el-dialog v-model="detailVisible" title="合同详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="合同编号">{{ currentContract?.contractNo }}</el-descriptions-item>
        <el-descriptions-item label="合同名称">{{ currentContract?.name }}</el-descriptions-item>
        <el-descriptions-item label="关联项目">{{ currentContract?.projectName }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ currentContract?.supplierName }}</el-descriptions-item>
        <el-descriptions-item label="合同金额">¥{{ currentContract?.amount?.toLocaleString() }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentContract?.status)">
            {{ getStatusText(currentContract?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="开始日期">{{ currentContract?.startDate || '未设置' }}</el-descriptions-item>
        <el-descriptions-item label="结束日期">{{ currentContract?.endDate || '未设置' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentContract?.remark || '无' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 新建/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="合同编号" prop="contractNo">
          <el-input v-model="formData.contractNo" placeholder="请输入合同编号" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="合同名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入合同名称" />
        </el-form-item>
        <el-form-item label="关联项目" prop="projectId">
          <el-select v-model="formData.projectId" placeholder="请选择关联项目" style="width: 100%">
            <el-option v-for="p in projectList" :key="p.id" :label="p.name" :value="p.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="供应商" prop="supplierId">
          <el-select v-model="formData.supplierId" placeholder="请选择供应商" style="width: 100%">
            <el-option v-for="s in supplierList" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="合同金额" prop="amount">
          <el-input-number v-model="formData.amount" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="开始日期">
          <el-date-picker v-model="formData.startDate" type="date" placeholder="选择日期" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="结束日期">
          <el-date-picker v-model="formData.endDate" type="date" placeholder="选择日期" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="formData.remark" type="textarea" :rows="3" placeholder="请输入备注" />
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
import { contractApi, Contract } from '@/api/modules/contract'
import { projectApi, Project } from '@/api/modules/project'
import { supplierApi, Supplier } from '@/api/modules/supplier'

const loading = ref(false)
const submitLoading = ref(false)
const tableData = ref<Contract[]>([])
const projectList = ref<Project[]>([])
const supplierList = ref<Supplier[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('新建合同')
const isEdit = ref(false)
const currentContract = ref<Contract | null>(null)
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
  supplierId: '',
  contractNo: '',
  name: '',
  amount: 0,
  startDate: '',
  endDate: '',
  remark: ''
})

const formRules: FormRules = {
  contractNo: [{ required: true, message: '请输入合同编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入合同名称', trigger: 'blur' }],
  projectId: [{ required: true, message: '请选择关联项目', trigger: 'change' }],
  supplierId: [{ required: true, message: '请选择供应商', trigger: 'change' }],
  amount: [{ required: true, message: '请输入合同金额', trigger: 'blur' }]
}

const getStatusType = (status?: number) => {
  const map: Record<number, string> = { 0: 'info', 1: 'warning', 2: '', 3: 'primary', 4: 'success', 5: 'danger' }
  return map[status ?? 0] || 'info'
}

const getStatusText = (status?: number) => {
  const map: Record<number, string> = { 0: '草稿', 1: '待审批', 2: '已签订', 3: '履行中', 4: '已完成', 5: '已终止' }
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

const fetchSuppliers = async () => {
  try {
    const res = await supplierApi.getList({ pageSize: 100, status: 1 })
    supplierList.value = res.data.list
  } catch (error) {
    console.error('获取供应商列表失败:', error)
  }
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await contractApi.getList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword || undefined,
      status: searchForm.status
    })
    tableData.value = res.data.list
    pagination.total = res.data.total
  } catch (error) {
    console.error('获取合同列表失败:', error)
    ElMessage.error('获取合同列表失败')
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
  formData.supplierId = ''
  formData.contractNo = ''
  formData.name = ''
  formData.amount = 0
  formData.startDate = ''
  formData.endDate = ''
  formData.remark = ''
}

const handleAdd = () => {
  resetForm()
  isEdit.value = false
  dialogTitle.value = '新建合同'
  dialogVisible.value = true
}

const handleView = (row: Contract) => {
  currentContract.value = row
  detailVisible.value = true
}

const handleEdit = (row: Contract) => {
  isEdit.value = true
  dialogTitle.value = '编辑合同'
  Object.assign(formData, {
    id: row.id,
    projectId: row.projectId,
    supplierId: row.supplierId,
    contractNo: row.contractNo,
    name: row.name,
    amount: row.amount,
    startDate: row.startDate || '',
    endDate: row.endDate || '',
    remark: row.remark || ''
  })
  dialogVisible.value = true
}

const handleDelete = (row: Contract) => {
  ElMessageBox.confirm(`确定要删除合同 "${row.name}" 吗？`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await contractApi.delete(row.id)
      ElMessage.success('删除成功')
      fetchData()
    } catch (error) {
      console.error('删除合同失败:', error)
    }
  }).catch(() => {})
}

const handleApprove = (row: Contract) => {
  ElMessageBox.confirm(`审批通过合同 "${row.name}" 吗？`, '合同审批', {
    confirmButtonText: '通过',
    cancelButtonText: '拒绝',
    distinguishCancelAndClose: true,
    type: 'warning'
  }).then(async () => {
    try {
      await contractApi.approve(row.id)
      ElMessage.success('审批通过')
      fetchData()
    } catch (error) {
      console.error('审批失败:', error)
    }
  }).catch(async (action: string) => {
    if (action === 'cancel') {
      try {
        await contractApi.reject(row.id)
        ElMessage.warning('已拒绝')
        fetchData()
      } catch (error) {
        console.error('拒绝失败:', error)
      }
    }
  })
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate()
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await contractApi.update(formData.id, {
        name: formData.name,
        amount: formData.amount,
        startDate: formData.startDate,
        endDate: formData.endDate,
        remark: formData.remark
      })
      ElMessage.success('更新成功')
    } else {
      await contractApi.create({
        projectId: formData.projectId,
        supplierId: formData.supplierId,
        contractNo: formData.contractNo,
        name: formData.name,
        amount: formData.amount,
        startDate: formData.startDate,
        endDate: formData.endDate,
        remark: formData.remark
      })
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    console.error('保存合同失败:', error)
  } finally {
    submitLoading.value = false
  }
}

onMounted(() => {
  fetchProjects()
  fetchSuppliers()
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
