<template>
  <div class="record-view">
    <h2 class="page-title">记一笔</h2>

    <el-card class="form-card">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="80px"
        size="large"
      >
        <!-- 金额 -->
        <el-form-item label="金额" prop="amount">
          <el-input
            v-model="form.amount"
            type="number"
            placeholder="请输入消费金额"
            :min="0"
            :step="0.01"
          >
            <template #prefix>¥</template>
          </el-input>
        </el-form-item>

        <!-- 日期 -->
        <el-form-item label="日期" prop="date">
          <el-date-picker
            v-model="form.date"
            type="date"
            placeholder="选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>

        <!-- 一级分类 -->
        <el-form-item label="分类" prop="category">
          <el-select
            v-model="form.category"
            placeholder="选择一级分类"
            style="width: 100%"
            @change="onCategoryChange"
          >
            <el-option
              v-for="cat in categories"
              :key="cat.value"
              :label="cat.icon + ' ' + cat.label"
              :value="cat.value"
            />
          </el-select>
        </el-form-item>

        <!-- 二级分类 -->
        <el-form-item label="小类" prop="subcategory">
          <el-select
            v-model="form.subcategory"
            placeholder="选择二级分类"
            style="width: 100%"
            :disabled="!form.category"
          >
            <el-option
              v-for="sub in currentSubCategories"
              :key="sub.value"
              :label="sub.label"
              :value="sub.value"
            />
          </el-select>
        </el-form-item>

        <!-- 备注 -->
        <el-form-item label="备注">
          <el-input
            v-model="form.note"
            type="textarea"
            :rows="3"
            placeholder="可选，记录消费详情（如：超市买菜）"
          />
        </el-form-item>

        <!-- 提交按钮 -->
        <el-form-item>
          <el-button type="primary" @click="onSubmit" :loading="submitting">
            保存记录
          </el-button>
          <el-button @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 快速金额输入提示 -->
    <el-card class="tip-card">
      <template #header>
        <span>快速输入提示</span>
      </template>
      <div class="quick-amounts">
        <el-tag
          v-for="amount in quickAmounts"
          :key="amount"
          class="quick-tag"
          @click="setAmount(amount)"
        >
          ¥{{ amount }}
        </el-tag>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from "vue";
import { ElMessage, type FormInstance, type FormRules } from "element-plus";
import { categories, getSubCategories, type SubCategory } from "../data/categories";
import { addExpense } from "../services/database";

// 表单数据
const form = reactive({
  amount: "",
  category: "",
  subcategory: "",
  date: new Date().toISOString().slice(0, 10),
  note: "",
});

const formRef = ref<FormInstance>();
const submitting = ref(false);
const currentSubCategories = ref<SubCategory[]>([]);

// 表单验证规则
const rules: FormRules = {
  amount: [
    { required: true, message: "请输入金额", trigger: "blur" },
  ],
  category: [
    { required: true, message: "请选择分类", trigger: "change" },
  ],
  subcategory: [
    { required: true, message: "请选择小类", trigger: "change" },
  ],
  date: [
    { required: true, message: "请选择日期", trigger: "change" },
  ],
};

// 快捷金额
const quickAmounts = [5, 10, 20, 50, 100, 200, 500, 1000];

function setAmount(amount: number) {
  form.amount = String(amount);
}

// 一级分类切换时更新二级分类
function onCategoryChange(value: string) {
  form.subcategory = "";
  currentSubCategories.value = getSubCategories(value);
}

// 提交表单
async function onSubmit() {
  if (!formRef.value) return;
  await formRef.value.validate(async (valid) => {
    if (!valid) return;

    submitting.value = true;
    try {
      await addExpense({
        amount: parseFloat(form.amount),
        category: form.category,
        subcategory: form.subcategory,
        date: form.date,
        note: form.note,
      });
      ElMessage.success("记录保存成功！");
      onReset();
    } catch (error) {
      ElMessage.error("保存失败：" + String(error));
    } finally {
      submitting.value = false;
    }
  });
}

// 重置表单
function onReset() {
  form.amount = "";
  form.category = "";
  form.subcategory = "";
  form.date = new Date().toISOString().slice(0, 10);
  form.note = "";
  currentSubCategories.value = [];
  formRef.value?.clearValidate();
}
</script>

<style scoped>
.record-view {
  max-width: 600px;
  margin: 0 auto;
}

.page-title {
  margin-bottom: 24px;
  color: #303133;
  font-size: 24px;
}

.form-card {
  margin-bottom: 20px;
}

.tip-card {
  background-color: #fafafa;
}

.quick-amounts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.quick-tag {
  cursor: pointer;
  font-size: 14px;
  padding: 6px 14px;
}

.quick-tag:hover {
  background-color: #409eff;
  color: #fff;
}
</style>
