<template>
  <div class="statistics-view">
    <h2 class="page-title">消费统计</h2>

    <!-- 月份选择 -->
    <el-card class="header-card">
      <el-row :gutter="16" align="middle">
        <el-col :span="6">
          <el-select
            v-model="selectedYear"
            placeholder="选择年份"
            style="width: 100%"
            @change="loadStats"
          >
            <el-option
              v-for="y in yearOptions"
              :key="y"
              :label="String(y) + '年'"
              :value="y"
            />
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-select
            v-model="selectedMonth"
            placeholder="选择月份"
            style="width: 100%"
            @change="loadStats"
          >
            <el-option
              v-for="m in monthOptions"
              :key="m.value"
              :label="m.label"
              :value="m.value"
            />
          </el-select>
        </el-col>
        <el-col :span="8">
          <h3 class="total-amount">
            {{ selectedYear }}年{{ selectedMonth }}月 总支出：
            <span class="amount">¥{{ monthTotal.toFixed(2) }}</span>
          </h3>
        </el-col>
      </el-row>
    </el-card>

    <el-row :gutter="16">
      <!-- 分类饼图 -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span>分类支出占比</span>
          </template>
          <div class="chart-container">
            <v-chart
              v-if="categoryStats.length > 0"
              :option="pieOption"
              autoresize
              style="height: 400px"
            />
            <el-empty v-else description="暂无数据" />
          </div>
        </el-card>
      </el-col>

      <!-- 月度趋势图 -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span>{{ selectedYear }}年 月度消费趋势</span>
          </template>
          <div class="chart-container">
            <v-chart
              v-if="monthlyStats.length > 0"
              :option="barOption"
              autoresize
              style="height: 400px"
            />
            <el-empty v-else description="暂无数据" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 分类明细表格 -->
    <el-card class="table-card">
      <template #header>
        <span>分类支出明细</span>
      </template>
      <el-table :data="categoryStats" stripe style="width: 100%">
        <el-table-column label="分类" width="200">
          <template #default="{ row }">
            {{ getCategoryIcon(row.category) }} {{ row.category }}
          </template>
        </el-table-column>
        <el-table-column label="金额" sortable prop="total">
          <template #default="{ row }">
            <span class="amount-text">¥{{ row.total.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="占比" width="200">
          <template #default="{ row }">
            <el-progress
              :percentage="getPercentage(row.total)"
              :stroke-width="16"
              :color="getProgressColor(row.total)"
            />
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="categoryStats.length === 0" description="暂无数据" />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import VChart from "vue-echarts";
import { use } from "echarts/core";
import { PieChart, BarChart } from "echarts/charts";
import { TitleComponent, TooltipComponent, LegendComponent, GridComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import { getCategoryIcon } from "../data/categories";
import { getCategoryStats, getMonthlyStats, getMonthTotal } from "../services/database";

// 注册 ECharts 组件
use([PieChart, BarChart, TitleComponent, TooltipComponent, LegendComponent, GridComponent, CanvasRenderer]);

const now = new Date();
const selectedYear = ref(now.getFullYear());
const selectedMonth = ref(now.getMonth() + 1);
const categoryStats = ref<{ category: string; total: number }[]>([]);
const monthlyStats = ref<{ month: number; total: number }[]>([]);
const monthTotal = ref(0);

// 年份选项（当前年份及前2年）
const yearOptions = Array.from({ length: 3 }, (_, i) => now.getFullYear() - i);

// 月份选项
const monthOptions = Array.from({ length: 12 }, (_, i) => ({
  label: `${i + 1}月`,
  value: i + 1,
}));

// 饼图配置
const pieOption = computed(() => ({
  tooltip: {
    trigger: "item",
    formatter: "{b}: ¥{c} ({d}%)",
  },
  legend: {
    orient: "vertical",
    right: 10,
    top: "center",
  },
  series: [
    {
      type: "pie",
      radius: ["40%", "70%"],
      center: ["40%", "50%"],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 6,
        borderColor: "#fff",
        borderWidth: 2,
      },
      label: {
        show: false,
      },
      emphasis: {
        label: {
          show: true,
          fontSize: 16,
          fontWeight: "bold",
        },
      },
      data: categoryStats.value.map((item) => ({
        name: getCategoryIcon(item.category) + " " + item.category,
        value: item.total,
      })),
    },
  ],
}));

// 柱状图配置
const barOption = computed(() => ({
  tooltip: {
    trigger: "axis",
    formatter: (params: any) => {
      const p = params[0];
      return `${p.name}月：¥${p.value.toFixed(2)}`;
    },
  },
  xAxis: {
    type: "category",
    data: monthlyStats.value.map((item) => `${item.month}月`),
  },
  yAxis: {
    type: "value",
    axisLabel: {
      formatter: (value: number) => `¥${value}`,
    },
  },
  series: [
    {
      data: monthlyStats.value.map((item) => item.total),
      type: "bar",
      itemStyle: {
        color: "#409EFF",
        borderRadius: [4, 4, 0, 0],
      },
    },
  ],
}));

// 计算占比
function getPercentage(amount: number): number {
  const total = categoryStats.value.reduce((sum, item) => sum + item.total, 0);
  if (total === 0) return 0;
  return Math.round((amount / total) * 100);
}

// 进度条颜色
function getProgressColor(amount: number): string {
  const max = Math.max(...categoryStats.value.map((item) => item.total), 1);
  const ratio = amount / max;
  if (ratio > 0.6) return "#f56c6c";
  if (ratio > 0.3) return "#e6a23c";
  return "#409eff";
}

// 加载统计数据
async function loadStats() {
  try {
    const [categoryData, monthlyData, total] = await Promise.all([
      getCategoryStats(selectedYear.value, selectedMonth.value),
      getMonthlyStats(selectedYear.value),
      getMonthTotal(selectedYear.value, selectedMonth.value),
    ]);
    categoryStats.value = categoryData;
    monthlyStats.value = monthlyData;
    monthTotal.value = total;
  } catch (error) {
    console.error("加载统计数据失败：", error);
  }
}

onMounted(() => {
  loadStats();
});
</script>

<style scoped>
.statistics-view {
  max-width: 1100px;
  margin: 0 auto;
}

.page-title {
  margin-bottom: 24px;
  color: #303133;
  font-size: 24px;
}

.header-card {
  margin-bottom: 16px;
}

.total-amount {
  margin: 0;
  line-height: 32px;
}

.total-amount .amount {
  color: #f56c6c;
}

.chart-card {
  margin-bottom: 16px;
}

.chart-container {
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.table-card {
  margin-bottom: 16px;
}

.amount-text {
  color: #f56c6c;
  font-weight: bold;
}
</style>
