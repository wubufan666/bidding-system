<template>
  <div class="test-page">
    <h1>功能测试页面</h1>

    <el-card class="test-section">
      <template #header>
        <span>1. 按钮测试</span>
      </template>
      <el-button @click="testClick('普通按钮')">普通按钮</el-button>
      <el-button type="primary" @click="testClick('Primary按钮')">Primary按钮</el-button>
      <el-button type="success" @click="testClick('Success按钮')">Success按钮</el-button>
      <el-button type="warning" @click="testClick('Warning按钮')">Warning按钮</el-button>
      <el-button type="danger" @click="testClick('Danger按钮')">Danger按钮</el-button>
    </el-card>

    <el-card class="test-section">
      <template #header>
        <span>2. API 测试</span>
      </template>
      <el-button @click="testLogin" :loading="loginLoading">测试登录 API</el-button>
      <el-button @click="testHealth" :loading="healthLoading">测试健康检查</el-button>
      <div v-if="apiResult" class="api-result">
        <pre>{{ apiResult }}</pre>
      </div>
    </el-card>

    <el-card class="test-section">
      <template #header>
        <span>3. 表单测试</span>
      </template>
      <el-form :model="form" label-width="100px">
        <el-form-item label="用户名">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitForm">提交表单</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="test-section">
      <template #header>
        <span>4. 招标流程测试</span>
      </template>
      <el-steps :active="activeStep" finish-status="success">
        <el-step title="项目立项" />
        <el-step title="发布招标" />
        <el-step title="供应商投标" />
        <el-step title="评标定标" />
        <el-step title="合同签订" />
      </el-steps>
      <div class="step-content">
        <p>当前步骤: {{ activeStep + 1 }} / 5</p>
        <el-button @click="prevStep" :disabled="activeStep === 0">上一步</el-button>
        <el-button type="primary" @click="nextStep" :disabled="activeStep === 4">下一步</el-button>
      </div>
    </el-card>

    <el-card class="test-section">
      <template #header>
        <span>5. 消息提示测试</span>
      </template>
      <el-button @click="showMessage('info')">Info 消息</el-button>
      <el-button @click="showMessage('success')">Success 消息</el-button>
      <el-button @click="showMessage('warning')">Warning 消息</el-button>
      <el-button @click="showMessage('error')">Error 消息</el-button>
      <el-button @click="showConfirm">确认对话框</el-button>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'

const activeStep = ref(0)
const loginLoading = ref(false)
const healthLoading = ref(false)
const apiResult = ref('')

const form = reactive({
  username: '',
  password: ''
})

const testClick = (name: string) => {
  ElMessage.success(`点击了: ${name}`)
}

const testLogin = async () => {
  loginLoading.value = true
  apiResult.value = '请求中...'
  try {
    const res = await axios.post('/api/auth/login', {
      username: 'admin',
      password: 'admin123'
    })
    apiResult.value = JSON.stringify(res.data, null, 2)
    ElMessage.success('登录成功!')
  } catch (error: any) {
    apiResult.value = `错误: ${error.message}`
    ElMessage.error('登录失败')
  } finally {
    loginLoading.value = false
  }
}

const testHealth = async () => {
  healthLoading.value = true
  apiResult.value = '请求中...'
  try {
    const res = await axios.get('/api/auth/health')
    apiResult.value = JSON.stringify(res.data, null, 2)
    ElMessage.success('API 正常!')
  } catch (error: any) {
    apiResult.value = `错误: ${error.message}`
    ElMessage.error('API 异常')
  } finally {
    healthLoading.value = false
  }
}

const submitForm = () => {
  ElMessage.info(`表单提交: 用户名=${form.username}, 密码=${form.password}`)
}

const prevStep = () => {
  if (activeStep.value > 0) {
    activeStep.value--
  }
}

const nextStep = () => {
  if (activeStep.value < 4) {
    activeStep.value++
  }
}

const showMessage = (type: 'info' | 'success' | 'warning' | 'error') => {
  ElMessage[type](`这是一条 ${type} 消息`)
}

const showConfirm = () => {
  ElMessageBox.confirm('确定要执行此操作吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('点击了确定')
  }).catch(() => {
    ElMessage.info('点击了取消')
  })
}
</script>

<style lang="scss" scoped>
.test-page {
  padding: 20px;

  h1 {
    margin-bottom: 20px;
    color: #303133;
  }

  .test-section {
    margin-bottom: 20px;

    .el-button {
      margin-right: 10px;
      margin-bottom: 10px;
    }
  }

  .api-result {
    margin-top: 15px;
    padding: 15px;
    background: #f5f7fa;
    border-radius: 4px;

    pre {
      margin: 0;
      white-space: pre-wrap;
      word-break: break-all;
    }
  }

  .step-content {
    margin-top: 20px;
    text-align: center;

    p {
      margin-bottom: 15px;
      color: #606266;
    }
  }
}
</style>
