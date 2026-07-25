<template>
  <div class="list-view">
    <h2 class="page-title">账单列表</h2>

    <!-- 筛选栏 -->
    <el-card class="filter-card">
      <el-row :gutter="16" align="middle">
        <el-col :span="6">
          <el-select
            v-model="filterCategory"
            placeholder="全部分类"
            clearable
            style="width: 100%"
            @change="loadData"
          >
            <el-option
              v-for="cat in categories"
              :key="cat.value"
              :label="cat.icon + ' ' + cat.label"
              :value="cat.value"
            />
          </el-select>
        </el-col>
        <el-col :span="5">
          <el-date-picker
            v-model="filterDateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
            @change="loadData"
          />
        </el-col>
        <el-col :span="4">
          <el-select
            v-model="filterMonth"
            placeholder="选择月份"
            clearable
            style="width: 100%"
            @change="onMonthFilter"
          >
            <el-option
              v-for="m in recentMonths"
              :key="m.value"
              :label="m.label"
              :value="m.value"
            />
          </el-select>
        </el-col>
        <el-col :span="5">
          <span class="month-total">
            当月支出：<strong>¥{{ monthTotal.toFixed(2) }}</strong>
          </span>
        </el-col>
        <el-col :span="4" style="text-align: right">
          <el-button type="success" @click="handleExport">
            <el-icon><Download /></el-icon>
            导出 CSV
          </el-button>
        </el-col>
      </el-row>
    </el-card>

    <!-- 账单表格 -->
    <el-card class="table-card">
      <el-table :data="expenses" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="date" label="日期" width="120" sortable />
        <el-table-column label="分类" width="160">
          <template #default="{ row }">
            <el-tag>{{ getCategoryIcon(row.category) }} {{ row.category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="subcategory" label="小类" width="120" />
        <el-table-column label="金额" width="120" sortable prop="amount">
          <template #default="{ row }">
            <span class="amount-text">¥{{ row.amount.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="note" label="备注" min-width="200">
          <template #default="{ row }">
            <span class="note-text">{{ row.note || "-" }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-popconfirm
              title="确认删除这条记录吗？"
              @confirm="handleDelete(row.id)"
            >
              <template #reference>
                <el-button type="danger" size="small" link>
                  <el-icon><Delete /></el-icon>
                  删除
                </el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <!-- 无数据提示 -->
      <el-empty v-if="!loading && expenses.length === 0" description="暂无记账记录，去记一笔吧！" />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { categories, getCategoryIcon } from "../data/categories";
import {
  type ExpenseRecord,
  queryExpenses,
  deleteExpense,
  getMonthTotal,
  exportToCSV,
} from "../services/database";

const expenses = ref<ExpenseRecord[]>([]);
const loading = ref(false);
const filterCategory = ref("");
const filterDateRange = ref<[string, string] | null>(null);
const filterMonth = ref("");
const monthTotal = ref(0);

// 最近12个月选项
const recentMonths = (() => {
  const months = [];
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    months.push({ label: value, value });
  }
  return months;
})();

// 按月份筛选
function onMonthFilter(value: string) {
  if (value) {
    const [year, month] = value.split("-");
    const lastDay = new Date(Number(year), Number(month), 0).getDate();
    filterDateRange.value = [
      `${year}-${month}-01`,
      `${year}-${month}-${String(lastDay).padStart(2, "0")}`,
    ];
  } else {
    filterDateRange.value = null;
  }
  loadData();
}

// 加载数据
async function loadData() {
  loading.value = true;
  try {
    const params: { category?: string; startDate?: string; endDate?: string } = {};
    if (filterCategory.value) {
      params.category = filterCategory.value;
    }
    if (filterDateRange.value) {
      params.startDate = filterDateRange.value[0];
      params.endDate = filterDateRange.value[1];
    }
    expenses.value = await queryExpenses(params);
    await loadMonthTotal();
  } catch (error) {
    ElMessage.error("加载数据失败：" + String(error));
  } finally {
    loading.value = false;
  }
}

// 加载当月总支出
async function loadMonthTotal() {
  const now = new Date();
  monthTotal.value = await getMonthTotal(now.getFullYear(), now.getMonth() + 1);
}

// 删除记录
async function handleDelete(id: number) {
  try {
    await deleteExpense(id);
    ElMessage.success("删除成功");
    await loadData();
  } catch (error) {
    ElMessage.error("删除失败：" + String(error));
  }
}

// 导出 CSV
async function handleExport() {
  try {
    const csv = await exportToCSV();
    // 使用 Tauri 的保存对话框
    const { save } = await import("@tauri-apps/plugin-dialog");
    const { writeTextFile } = await import("@tauri-apps/plugin-fs");
    const filePath = await save({
      defaultPath: "黑马记账_导出.csv",
      filters: [{ name: "CSV文件", extensions: ["csv"] }],
    });
    if (filePath) {
      await writeTextFile(filePath, csv);
      ElMessage.success("导出成功！");
    }
  } catch (error) {
    // 如果 Tauri API 不可用（开发模式），降级为浏览器下载
    const csv = await exportToCSV();
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "黑马记账_导出.csv";
    link.click();
    URL.revokeObjectURL(url);
    ElMessage.success("导出成功！");
  }
}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.list-view {
  max-width: 1100px;
  margin: 0 auto;
}

.page-title {
  margin-bottom: 24px;
  color: #303133;
  font-size: 24px;
}

.filter-card {
  margin-bottom: 16px;
}

.table-card {
  margin-bottom: 16px;
}

.amount-text {
  color: #f56c6c;
  font-weight: bold;
  font-size: 15px;
}

.note-text {
  color: #909399;
}

.month-total {
  color: #606266;
  font-size: 15px;
}

.month-total strong {
  color: #f56c6c;
  font-size: 18px;
}
</style>
