import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'
import bcrypt from 'bcryptjs'

const dataDir = path.resolve(__dirname, '../../data')
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

const dbPath = path.join(dataDir, 'bidding.db')

export const db = new Database(dbPath)

// 启用外键约束
db.pragma('foreign_keys = ON')

// 初始化数据库表
export function initDatabase() {
  db.exec(`
    -- 用户与权限表
    CREATE TABLE IF NOT EXISTS permissions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL CHECK(type IN ('menu', 'button', 'api')),
      parent_id TEXT,
      path TEXT,
      icon TEXT,
      sort_order INTEGER DEFAULT 0,
      status INTEGER DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS roles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT NOT NULL UNIQUE,
      description TEXT,
      status INTEGER DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS role_permissions (
      role_id TEXT NOT NULL,
      permission_id TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (role_id, permission_id),
      FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
      FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      real_name TEXT,
      avatar TEXT,
      role_id TEXT,
      status INTEGER DEFAULT 1,
      last_login_at TIMESTAMP,
      last_login_ip TEXT,
      created_by TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE SET NULL
    );

    -- 供应商表
    CREATE TABLE IF NOT EXISTS suppliers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT NOT NULL UNIQUE,
      type TEXT,
      contact_person TEXT,
      phone TEXT,
      email TEXT,
      address TEXT,
      bank_name TEXT,
      bank_account TEXT,
      tax_number TEXT,
      qualification TEXT,
      status INTEGER DEFAULT 0,
      audit_by TEXT,
      audit_at TIMESTAMP,
      audit_remark TEXT,
      created_by TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS supplier_qualifications (
      id TEXT PRIMARY KEY,
      supplier_id TEXT NOT NULL,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      file_url TEXT NOT NULL,
      expire_date DATE,
      status INTEGER DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE CASCADE
    );

    -- 项目表
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT NOT NULL UNIQUE,
      type TEXT,
      budget REAL DEFAULT 0,
      description TEXT,
      manager_id TEXT,
      start_date DATE,
      end_date DATE,
      status INTEGER DEFAULT 0,
      created_by TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL
    );

    -- 招标公告表
    CREATE TABLE IF NOT EXISTS bidding_announcements (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT,
      requirements TEXT,
      publish_date TIMESTAMP,
      deadline TIMESTAMP,
      open_date TIMESTAMP,
      status INTEGER DEFAULT 0,
      view_count INTEGER DEFAULT 0,
      created_by TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    -- 投标记录表
    CREATE TABLE IF NOT EXISTS tenders (
      id TEXT PRIMARY KEY,
      announcement_id TEXT NOT NULL,
      supplier_id TEXT NOT NULL,
      total_price REAL DEFAULT 0,
      files TEXT,
      remark TEXT,
      submit_time TIMESTAMP,
      status INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (announcement_id) REFERENCES bidding_announcements(id) ON DELETE CASCADE,
      FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE CASCADE
    );

    -- 评标专家表
    CREATE TABLE IF NOT EXISTS evaluation_experts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE,
      specialty TEXT,
      qualification TEXT,
      status INTEGER DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- 评标记录表
    CREATE TABLE IF NOT EXISTS evaluations (
      id TEXT PRIMARY KEY,
      tender_id TEXT NOT NULL,
      expert_id TEXT NOT NULL,
      score REAL DEFAULT 0,
      technical_score REAL DEFAULT 0,
      business_score REAL DEFAULT 0,
      price_score REAL DEFAULT 0,
      total_score REAL DEFAULT 0,
      comment TEXT,
      created_by TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(tender_id, expert_id),
      FOREIGN KEY (tender_id) REFERENCES tenders(id) ON DELETE CASCADE,
      FOREIGN KEY (expert_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- 评标结果表
    CREATE TABLE IF NOT EXISTS evaluation_results (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      winner_id TEXT NOT NULL,
      tender_id TEXT NOT NULL,
      total_score REAL DEFAULT 0,
      win_price REAL DEFAULT 0,
      remark TEXT,
      approved_by TEXT,
      approved_at TIMESTAMP,
      status INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
      FOREIGN KEY (winner_id) REFERENCES suppliers(id) ON DELETE CASCADE,
      FOREIGN KEY (tender_id) REFERENCES tenders(id) ON DELETE CASCADE
    );

    -- 合同表
    CREATE TABLE IF NOT EXISTS contracts (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      supplier_id TEXT NOT NULL,
      contract_no TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      amount REAL DEFAULT 0,
      start_date DATE,
      end_date DATE,
      sign_date DATE,
      files TEXT,
      remark TEXT,
      status INTEGER DEFAULT 0,
      created_by TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
      FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE CASCADE
    );

    -- 合同付款表
    CREATE TABLE IF NOT EXISTS contract_payments (
      id TEXT PRIMARY KEY,
      contract_id TEXT NOT NULL,
      stage TEXT,
      amount REAL DEFAULT 0,
      plan_date DATE,
      paid_date DATE,
      status INTEGER DEFAULT 0,
      remark TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE
    );

    -- 审批流程配置表
    CREATE TABLE IF NOT EXISTS approval_flows (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      steps TEXT,
      status INTEGER DEFAULT 1,
      created_by TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- 审批记录表
    CREATE TABLE IF NOT EXISTS approval_records (
      id TEXT PRIMARY KEY,
      flow_id TEXT,
      business_id TEXT NOT NULL,
      business_type TEXT NOT NULL,
      step INTEGER DEFAULT 1,
      approver_id TEXT NOT NULL,
      status INTEGER DEFAULT 0,
      comment TEXT,
      approved_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (approver_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- 消息通知表
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT,
      type TEXT DEFAULT 'system',
      is_read INTEGER DEFAULT 0,
      link TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- 操作日志表
    CREATE TABLE IF NOT EXISTS operation_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      action TEXT NOT NULL,
      module TEXT NOT NULL,
      target_id TEXT,
      details TEXT,
      ip TEXT,
      user_agent TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `)

  // 初始化角色数据
  const roleCount = db.prepare('SELECT COUNT(*) as count FROM roles').get() as { count: number }
  if (roleCount.count === 0) {
    const insertRole = db.prepare('INSERT INTO roles (id, name, code, description) VALUES (?, ?, ?, ?)')
    insertRole.run('role-admin', '超级管理员', 'admin', '系统超级管理员，拥有所有权限')
    insertRole.run('role-bidding', '招标专员', 'bidding_staff', '负责招标业务操作')
    insertRole.run('role-expert', '评标专家', 'expert', '负责评标打分')
    insertRole.run('role-supplier', '供应商', 'supplier', '供应商用户')
    insertRole.run('role-finance', '财务人员', 'finance', '负责财务相关业务')
    insertRole.run('role-auditor', '审计人员', 'auditor', '负责审计监督')

    // 初始化管理员用户 (密码: admin123)
    const insertUser = db.prepare('INSERT INTO users (id, username, password, email, phone, real_name, role_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    const hashedPassword = bcrypt.hashSync('admin123', 10)
    insertUser.run('user-admin', 'admin', hashedPassword, 'admin@example.com', '13800138000', '系统管理员', 'role-admin', 1)

    // 初始化权限
    const insertPerm = db.prepare('INSERT INTO permissions (id, name, code, type, parent_id, path, icon, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    insertPerm.run('perm-system', '系统管理', 'system', 'menu', null, '/system', 'Setting', 1)
    insertPerm.run('perm-user', '用户管理', 'system:user', 'menu', 'perm-system', '/system/users', 'User', 1)
    insertPerm.run('perm-role', '角色管理', 'system:role', 'menu', 'perm-system', '/system/roles', 'UserFilled', 2)
    insertPerm.run('perm-bidding', '招标管理', 'bidding', 'menu', null, '/bidding', 'Briefcase', 2)
    insertPerm.run('perm-project', '项目管理', 'bidding:project', 'menu', 'perm-bidding', '/bidding/projects', 'Folder', 1)
    insertPerm.run('perm-announcement', '招标公告', 'bidding:announcement', 'menu', 'perm-bidding', '/bidding/announcements', 'Bell', 2)
    insertPerm.run('perm-supplier', '供应商管理', 'supplier', 'menu', null, '/supplier', 'OfficeBuilding', 3)
    insertPerm.run('perm-contract', '合同管理', 'contract', 'menu', null, '/contract', 'Tickets', 4)
    insertPerm.run('perm-approval', '审批中心', 'approval', 'menu', null, '/approval', 'Stamp', 5)
    insertPerm.run('perm-statistics', '统计分析', 'statistics', 'menu', null, '/statistics', 'DataAnalysis', 6)

    // 为管理员分配所有权限
    const insertRolePerm = db.prepare('INSERT INTO role_permissions (role_id, permission_id) VALUES (?, ?)')
    const perms = db.prepare('SELECT id FROM permissions').all() as { id: string }[]
    for (const perm of perms) {
      insertRolePerm.run('role-admin', perm.id)
    }

    console.log('✅ 数据库初始化完成')
  }
}

// 查询函数
export function query<T>(sql: string, params?: any[]): T {
  const stmt = db.prepare(sql)

  if (sql.trim().toUpperCase().startsWith('SELECT')) {
    if (params && params.length > 0) {
      return stmt.all(...params) as T
    }
    return stmt.all() as T
  }

  if (sql.trim().toUpperCase().startsWith('INSERT') ||
      sql.trim().toUpperCase().startsWith('UPDATE') ||
      sql.trim().toUpperCase().startsWith('DELETE')) {
    if (params && params.length > 0) {
      const result = stmt.run(...params)
      return result as T
    }
    const result = stmt.run()
    return result as T
  }

  // 对于其他语句（如 CREATE TABLE）
  if (params && params.length > 0) {
    stmt.run(...params)
  } else {
    stmt.run()
  }
  return [] as T
}

export default db
