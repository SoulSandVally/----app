// 数据库服务 - 使用 Tauri SQL 插件

import Database from "@tauri-apps/plugin-sql";

let db: Database | null = null;

// 花销记录数据结构
export interface ExpenseRecord {
  id?: number;
  amount: number;
  category: string; // 一级分类
  subcategory: string; // 二级分类
  date: string; // YYYY-MM-DD
  note: string;
  created_at?: string;
}

// 初始化数据库
export async function initDatabase(): Promise<void> {
  db = await Database.load("sqlite:heima_accounting.db");

  await db.execute(`
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      subcategory TEXT NOT NULL DEFAULT '',
      date TEXT NOT NULL,
      note TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

// 获取数据库实例
function getDb(): Database {
  if (!db) {
    throw new Error("数据库未初始化，请先调用 initDatabase()");
  }
  return db;
}

// 添加一条花销记录
export async function addExpense(record: ExpenseRecord): Promise<number> {
  const database = getDb();
  const result = await database.execute(
    "INSERT INTO expenses (amount, category, subcategory, date, note) VALUES ($1, $2, $3, $4, $5)",
    [record.amount, record.category, record.subcategory, record.date, record.note]
  );
  return result.lastInsertId as number;
}

// 获取所有花销记录（按日期倒序）
export async function getAllExpenses(): Promise<ExpenseRecord[]> {
  const database = getDb();
  return await database.select<ExpenseRecord[]>(
    "SELECT * FROM expenses ORDER BY date DESC, id DESC"
  );
}

// 按条件筛选花销记录
export async function queryExpenses(params: {
  category?: string;
  startDate?: string;
  endDate?: string;
}): Promise<ExpenseRecord[]> {
  const database = getDb();
  let sql = "SELECT * FROM expenses WHERE 1=1";
  const values: (string | number)[] = [];
  let paramIndex = 1;

  if (params.category) {
    sql += ` AND category = $${paramIndex}`;
    values.push(params.category);
    paramIndex++;
  }

  if (params.startDate) {
    sql += ` AND date >= $${paramIndex}`;
    values.push(params.startDate);
    paramIndex++;
  }

  if (params.endDate) {
    sql += ` AND date <= $${paramIndex}`;
    values.push(params.endDate);
    paramIndex++;
  }

  sql += " ORDER BY date DESC, id DESC";
  return await database.select<ExpenseRecord[]>(sql, values);
}

// 删除一条花销记录
export async function deleteExpense(id: number): Promise<void> {
  const database = getDb();
  await database.execute("DELETE FROM expenses WHERE id = $1", [id]);
}

// 按月统计支出
export async function getMonthlyStats(year: number): Promise<
  { month: number; total: number }[]
> {
  const database = getDb();
  return await database.select<{ month: number; total: number }[]>(
    `SELECT CAST(strftime('%m', date) AS INTEGER) as month, SUM(amount) as total
     FROM expenses
     WHERE strftime('%Y', date) = $1
     GROUP BY month
     ORDER BY month`,
    [String(year)]
  );
}

// 按分类统计支出（指定年月）
export async function getCategoryStats(
  year: number,
  month: number
): Promise<{ category: string; total: number }[]> {
  const database = getDb();
  const monthStr = String(month).padStart(2, "0");
  return await database.select<{ category: string; total: number }[]>(
    `SELECT category, SUM(amount) as total
     FROM expenses
     WHERE strftime('%Y', date) = $1 AND strftime('%m', date) = $2
     GROUP BY category
     ORDER BY total DESC`,
    [String(year), monthStr]
  );
}

// 获取月度总支出
export async function getMonthTotal(
  year: number,
  month: number
): Promise<number> {
  const database = getDb();
  const monthStr = String(month).padStart(2, "0");
  const result = await database.select<{ total: number }[]>(
    `SELECT COALESCE(SUM(amount), 0) as total
     FROM expenses
     WHERE strftime('%Y', date) = $1 AND strftime('%m', date) = $2`,
    [String(year), monthStr]
  );
  return result[0]?.total || 0;
}

// 数据导出为 CSV 格式
export async function exportToCSV(): Promise<string> {
  const records = await getAllExpenses();
  if (records.length === 0) {
    return "日期,一级分类,二级分类,金额,备注\n";
  }
  const header = "日期,一级分类,二级分类,金额,备注";
  const rows = records.map((r) =>
    `${r.date},${r.category},${r.subcategory},${r.amount},${r.note || ""}`
  );
  return [header, ...rows].join("\n");
}
