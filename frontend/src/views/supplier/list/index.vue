<template>
  <div class="page-container">
    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="供应商名称/编码" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable>
            <el-option label="待审核" :value="0" />
            <el-option label="已通过" :value="1" />
            <el-option label="已拒绝" :value="2" />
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
        <span class="title">供应商列表</span>
        <el-button type="primary" @click="handleAdd">新增供应商</el-button>
      </div>
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="code" label="供应商编码" width="120" />
        <el-table-column prop="name" label="供应商名称" />
        <el-table-column prop="contactPerson" label="联系人" width="100" />
        <el-table-column prop="phone" label="联系电话" width="130" />
        <el-table-column prop="type" label="类型" width="100" />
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
            <el-button type="success" link @click="handleAudit(row)" v-if="row.status === 0">审核</el-button>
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
    <el-dialog v-model="detailVisible" title="供应商详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="供应商编码">{{ currentSupplier?.code }}</el-descriptions-item>
        <el-descriptions-item label="供应商名称">{{ currentSupplier?.name }}</el-descriptions-item>
        <el-descriptions-item label="类型">{{ currentSupplier?.type }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentSupplier?.status)">
            {{ getStatusText(currentSupplier?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="联系人">{{ currentSupplier?.contactPerson }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentSupplier?.phone }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ currentSupplier?.email || '未设置' }}</el-descriptions-item>
        <el-descriptions-item label="地址">{{ currentSupplier?.address || '未设置' }}</el-descriptions-item>
        <el-descriptions-item label="资质" :span="2">{{ currentSupplier?.qualification || '暂无' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 新建/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="供应商编码" prop="code">
          <el-input v-model="formData.code" placeholder="请输入供应商编码" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="供应商名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入供应商名称" />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择类型" style="width: 100%">
            <el-option label="设备供应商" value="设备供应商" />
            <el-option label="服务供应商" value="服务供应商" />
            <el-option label="材料供应商" value="材料供应商" />
            <el-option label="家具供应商" value="家具供应商" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="联系人" prop="contactPerson">
          <el-input v-model="formData.contactPerson" placeholder="请输入联系人" />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="formData.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="formData.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="地址">
          <el-input v-model="formData.address" placeholder="请输入地址" />
        </el-form-item>
        <el-form-item label="资质">
          <el-input v-model="formData.qualification" type="textarea" :rows="2" placeholder="请输入资质信息" />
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
import { supplierApi, Supplier } from '@/api/modules/supplier'

const loading = ref(false)
const submitLoading = ref(false)
const tableData = ref<Supplier[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('新增供应商')
const isEdit = ref(false)
const currentSupplier = ref<Supplier | null>(null)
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
  code: '',
  name: '',
  type: '',
  contactPerson: '',
  phone: '',
  email: '',
  address: '',
  qualification: ''
})

const formRules: FormRules = {
  code: [{ required: true, message: '请输入供应商编码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入供应商名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  contactPerson: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }]
}

const getStatusType = (status?: number) => {
  const map: Record<number, string> = { 0: 'warning', 1: 'success', 2: 'danger' }
  return map[status ?? 0] || 'info'
}

const getStatusText = (status?: number) => {
  const map: Record<number, string> = { 0: '待审核', 1: '已通过', 2: '已拒绝' }
  return map[status ?? 0] || '未知'
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await supplierApi.getList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword || undefined,
      status: searchForm.status
    })
    tableData.value = res.data.list
    pagination.total = res.data.total
  } catch (error) {
    console.error('获取供应商列表失败:', error)
    ElMessage.error('获取供应商列表失败')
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
  formData.code = ''
  formData.name = ''
  formData.type = ''
  formData.contactPerson = ''
  formData.phone = ''
  formData.email = ''
  formData.address = ''
  formData.qualification = ''
}

const handleAdd = () => {
  resetForm()
  isEdit.value = false
  dialogTitle.value = '新增供应商'
  dialogVisible.value = true
}

const handleView = (row: Supplier) => {
  currentSupplier.value = row
  detailVisible.value = true
}

const handleEdit = (row: Supplier) => {
  isEdit.value = true
  dialogTitle.value = '编辑供应商'
  Object.assign(formData, {
    id: row.id,
    code: row.code,
    name: row.name,
    type: row.type,
    contactPerson: row.contactPerson,
    phone: row.phone,
    email: row.email || '',
    address: row.address || '',
    qualification: row.qualification || ''
  })
  dialogVisible.value = true
}

const handleDelete = (row: Supplier) => {
  ElMessageBox.confirm(`确定要删除供应商 "${row.name}" 吗？`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await supplierApi.delete(row.id)
      ElMessage.success('删除成功')
      fetchData()
    } catch (error) {
      console.error('删除供应商失败:', error)
    }
  }).catch(() => {})
}

const handleAudit = (row: Supplier) => {
  ElMessageBox.confirm(`审核通过供应商 "${row.name}" 吗？`, '供应商审核', {
    confirmButtonText: '通过',
    cancelButtonText: '拒绝',
    distinguishCancelAndClose: true,
    type: 'warning'
  }).then(async () => {
    try {
      await supplierApi.audit(row.id, true)
      ElMessage.success('审核通过')
      fetchData()
    } catch (error) {
      console.error('审核失败:', error)
    }
  }).catch(async (action: string) => {
    if (action === 'cancel') {
      try {
        await supplierApi.audit(row.id, false)
        ElMessage.warning('审核拒绝')
        fetchData()
      } catch (error) {
        console.error('审核失败:', error)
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
      await supplierApi.update(formData.id, {
        name: formData.name,
        type: formData.type,
        contactPerson: formData.contactPerson,
        phone: formData.phone,
        email: formData.email,
        address: formData.address,
        qualification: formData.qualification
      })
      ElMessage.success('更新成功')
    } else {
      await supplierApi.create({
        code: formData.code,
        name: formData.name,
        type: formData.type,
        contactPerson: formData.contactPerson,
        phone: formData.phone,
        email: formData.email,
        address: formData.address,
        qualification: formData.qualification
      })
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    console.error('保存供应商失败:', error)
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
