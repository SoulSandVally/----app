import { createRouter, createWebHashHistory } from "vue-router";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: "/",
      redirect: "/record",
    },
    {
      path: "/record",
      name: "Record",
      component: () => import("../views/RecordView.vue"),
    },
    {
      path: "/list",
      name: "List",
      component: () => import("../views/ListView.vue"),
    },
    {
      path: "/statistics",
      name: "Statistics",
      component: () => import("../views/StatisticsView.vue"),
    },
  ],
});

export default router;
