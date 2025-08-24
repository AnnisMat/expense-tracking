// database-manager.js (ใช้ Supabase ผ่าน CDN)

const { createClient } = window.supabase || {};


class DatabaseManager {
  constructor() {
    // 👉 ใส่ค่าของคุณเองจาก Supabase Project
    this.supabaseUrl = "https://dqzmbkgigesxpkvdwmpg.supabase.co";
    this.supabaseKey = "sb_publishable_4tmHDRJnX_5TE8gk3AoXfw_V5wqpMO_";
    this.supabase = createClient(this.supabaseUrl, this.supabaseKey);
    this.isConnected = true;
  }

  // ✅ Expenses
  async addExpense(expenseData) {
    const { data, error } = await this.supabase
      .from("expenses")
      .insert([{ ...expenseData, created_at: new Date(), updated_at: new Date() }])
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async getAllExpenses() {
    const { data, error } = await this.supabase
      .from("expenses")
      .select("*")
      .order("date", { ascending: false });
    if (error) throw error;
    return data;
  }

  async updateExpense(id, updatedData) {
    const { data, error } = await this.supabase
      .from("expenses")
      .update({ ...updatedData, updated_at: new Date() })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async deleteExpense(id) {
    const { error } = await this.supabase.from("expenses").delete().eq("id", id);
    if (error) throw error;
    return true;
  }

  // ✅ Categories
  async addCategory(categoryData) {
    const { data, error } = await this.supabase
      .from("categories")
      .insert([{ ...categoryData, created_at: new Date(), updated_at: new Date() }])
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async getAllCategories() {
    const { data, error } = await this.supabase
      .from("categories")
      .select("*")
      .order("name", { ascending: true });
    if (error) throw error;
    return data;
  }

  async updateCategory(id, updatedData) {
    const { data, error } = await this.supabase
      .from("categories")
      .update({ ...updatedData, updated_at: new Date() })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async deleteCategory(id) {
    const { error } = await this.supabase.from("categories").delete().eq("id", id);
    if (error) throw error;
    return true;
  }

  // ✅ Settings
  async setSetting(key, value) {
    const { data, error } = await this.supabase
      .from("settings")
      .upsert({ key, value, updated_at: new Date() })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async getSetting(key) {
    const { data, error } = await this.supabase
      .from("settings")
      .select("value")
      .eq("key", key)
      .single();
    if (error) return null;
    return data?.value || null;
  }

  // ✅ Backups
  async createBackup(expenses, categories, settings, version = "1.0") {
    const { data, error } = await this.supabase
      .from("backups")
      .insert([{ expenses, categories, settings, version, created_at: new Date() }])
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async getBackups(limit = 5) {
    const { data, error } = await this.supabase
      .from("backups")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data;
  }
}

// ✅ สร้าง global instance ให้เรียกใช้ได้ทุกไฟล์
window.databaseManager = new DatabaseManager();
