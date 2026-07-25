// 花销分类数据（二级分类）

export interface SubCategory {
  label: string;
  value: string;
}

export interface Category {
  label: string;
  value: string;
  icon: string;
  children: SubCategory[];
}

export const categories: Category[] = [
  {
    label: "餐饮饮食",
    value: "餐饮饮食",
    icon: "🍽️",
    children: [
      { label: "早餐", value: "早餐" },
      { label: "午餐", value: "午餐" },
      { label: "晚餐", value: "晚餐" },
      { label: "零食饮料", value: "零食饮料" },
      { label: "聚餐请客", value: "聚餐请客" },
      { label: "外卖", value: "外卖" },
    ],
  },
  {
    label: "交通出行",
    value: "交通出行",
    icon: "🚗",
    children: [
      { label: "公交地铁", value: "公交地铁" },
      { label: "出租车/网约车", value: "出租车/网约车" },
      { label: "加油充电", value: "加油充电" },
      { label: "停车费", value: "停车费" },
      { label: "火车/飞机", value: "火车/飞机" },
      { label: "汽车保养", value: "汽车保养" },
    ],
  },
  {
    label: "购物消费",
    value: "购物消费",
    icon: "🛒",
    children: [
      { label: "日用品", value: "日用品" },
      { label: "服饰鞋包", value: "服饰鞋包" },
      { label: "数码电子", value: "数码电子" },
      { label: "家居用品", value: "家居用品" },
      { label: "化妆品", value: "化妆品" },
      { label: "宠物用品", value: "宠物用品" },
    ],
  },
  {
    label: "居家住房",
    value: "居家住房",
    icon: "🏠",
    children: [
      { label: "房租/房贷", value: "房租/房贷" },
      { label: "水电燃气", value: "水电燃气" },
      { label: "物业费", value: "物业费" },
      { label: "维修保养", value: "维修保养" },
      { label: "家具家电", value: "家具家电" },
    ],
  },
  {
    label: "休闲娱乐",
    value: "休闲娱乐",
    icon: "🎮",
    children: [
      { label: "电影演出", value: "电影演出" },
      { label: "游戏充值", value: "游戏充值" },
      { label: "运动健身", value: "运动健身" },
      { label: "旅游度假", value: "旅游度假" },
      { label: "KTV/酒吧", value: "KTV/酒吧" },
    ],
  },
  {
    label: "医疗健康",
    value: "医疗健康",
    icon: "💊",
    children: [
      { label: "看病买药", value: "看病买药" },
      { label: "体检", value: "体检" },
      { label: "保健品", value: "保健品" },
      { label: "医疗器械", value: "医疗器械" },
    ],
  },
  {
    label: "学习教育",
    value: "学习教育",
    icon: "📚",
    children: [
      { label: "培训课程", value: "培训课程" },
      { label: "书籍文具", value: "书籍文具" },
      { label: "考试报名", value: "考试报名" },
      { label: "学费", value: "学费" },
    ],
  },
  {
    label: "人情往来",
    value: "人情往来",
    icon: "🎁",
    children: [
      { label: "红包礼金", value: "红包礼金" },
      { label: "孝敬父母", value: "孝敬父母" },
      { label: "约会开销", value: "约会开销" },
      { label: "礼物", value: "礼物" },
      { label: "慈善捐款", value: "慈善捐款" },
    ],
  },
  {
    label: "通讯网络",
    value: "通讯网络",
    icon: "📱",
    children: [
      { label: "手机话费", value: "手机话费" },
      { label: "宽带网费", value: "宽带网费" },
      { label: "App会员订阅", value: "App会员订阅" },
    ],
  },
  {
    label: "其他支出",
    value: "其他支出",
    icon: "📌",
    children: [
      { label: "金融服务", value: "金融服务" },
      { label: "快递物流", value: "快递物流" },
      { label: "其他杂项", value: "其他杂项" },
    ],
  },
];

// 根据一级分类 value 获取二级分类列表
export function getSubCategories(parentValue: string): SubCategory[] {
  const category = categories.find((c) => c.value === parentValue);
  return category ? category.children : [];
}

// 根据一级分类 value 获取图标
export function getCategoryIcon(value: string): string {
  const category = categories.find((c) => c.value === value);
  return category ? category.icon : "📌";
}
