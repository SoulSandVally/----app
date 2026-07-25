<template>
  <div id="app-container">
    <el-container class="main-container">
      <!-- 侧边导航 -->
      <el-aside width="200px" class="sidebar">
        <div class="logo">
          <h1>黑马记账</h1>
        </div>
        <el-menu
          :default-active="activeMenu"
          router
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#409EFF"
        >
          <el-menu-item index="/record">
            <el-icon><Edit /></el-icon>
            <span>记一笔</span>
          </el-menu-item>
          <el-menu-item index="/list">
            <el-icon><List /></el-icon>
            <span>账单列表</span>
          </el-menu-item>
          <el-menu-item index="/statistics">
            <el-icon><PieChart /></el-icon>
            <span>消费统计</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <!-- 主内容区 -->
      <el-main class="main-content">
        <div v-if="dbError" class="error-state">
          <el-result icon="error" title="启动失败" :sub-title="dbError" />
        </div>
        <router-view v-else-if="dbReady" />
        <div v-else class="loading-state">
          <el-icon class="loading-icon" :size="32"><Loading /></el-icon>
          <p>正在初始化...</p>
        </div>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { initDatabase } from "./services/database";

const route = useRoute();
const activeMenu = computed(() => route.path);
const dbReady = ref(false);
const dbError = ref("");

onMounted(async () => {
  try {
    await initDatabase();
    dbReady.value = true;
  } catch (error) {
    dbError.value = "数据库初始化失败，请确认使用 Tauri 环境运行（npx tauri dev）";
    console.error("数据库初始化失败：", error);
  }
});
</script>

<style scoped>
#app-container {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.main-container {
  height: 100%;
}

.sidebar {
  background-color: #304156;
  overflow-y: auto;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo h1 {
  color: #fff;
  font-size: 20px;
  margin: 0;
}

.main-content {
  background-color: #f0f2f5;
  overflow-y: auto;
  padding: 24px;
}

.error-state,
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #909399;
}

.loading-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
