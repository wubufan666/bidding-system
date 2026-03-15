-- 招标管理系统数据库初始化脚本
-- 创建数据库
CREATE DATABASE IF NOT EXISTS bidding_system DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE bidding_system;

-- =============================================
-- 1. 用户与权限表
-- =============================================

-- 权限表
CREATE TABLE IF NOT EXISTS permissions (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(50) NOT NULL COMMENT '权限名称',
    code VARCHAR(100) NOT NULL UNIQUE COMMENT '权限代码',
    type ENUM('menu', 'button', 'api') NOT NULL COMMENT '权限类型',
    parent_id VARCHAR(36) DEFAULT NULL COMMENT '父权限ID',
    path VARCHAR(255) DEFAULT NULL COMMENT '路由路径',
    icon VARCHAR(50) DEFAULT NULL COMMENT '图标',
    sort_order INT DEFAULT 0 COMMENT '排序',
    status TINYINT DEFAULT 1 COMMENT '状态: 0-禁用 1-启用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_parent_id (parent_id),
    INDEX idx_code (code)
) ENGINE=InnoDB COMMENT='权限表';

-- 角色表
CREATE TABLE IF NOT EXISTS roles (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(50) NOT NULL COMMENT '角色名称',
    code VARCHAR(50) NOT NULL UNIQUE COMMENT '角色代码',
    description VARCHAR(255) DEFAULT NULL COMMENT '角色描述',
    status TINYINT DEFAULT 1 COMMENT '状态: 0-禁用 1-启用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_code (code)
) ENGINE=InnoDB COMMENT='角色表';

-- 角色权限关联表
CREATE TABLE IF NOT EXISTS role_permissions (
    role_id VARCHAR(36) NOT NULL,
    permission_id VARCHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='角色权限关联表';

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
    password VARCHAR(255) NOT NULL COMMENT '密码',
    email VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
    phone VARCHAR(20) DEFAULT NULL COMMENT '手机号',
    real_name VARCHAR(50) DEFAULT NULL COMMENT '真实姓名',
    avatar VARCHAR(255) DEFAULT NULL COMMENT '头像',
    role_id VARCHAR(36) DEFAULT NULL COMMENT '角色ID',
    status TINYINT DEFAULT 1 COMMENT '状态: 0-禁用 1-启用',
    last_login_at TIMESTAMP NULL COMMENT '最后登录时间',
    last_login_ip VARCHAR(50) DEFAULT NULL COMMENT '最后登录IP',
    created_by VARCHAR(36) DEFAULT NULL COMMENT '创建人',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_phone (phone),
    INDEX idx_role_id (role_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE SET NULL
) ENGINE=InnoDB COMMENT='用户表';

-- =============================================
-- 2. 供应商管理表
-- =============================================

-- 供应商表
CREATE TABLE IF NOT EXISTS suppliers (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL COMMENT '供应商名称',
    code VARCHAR(50) NOT NULL UNIQUE COMMENT '供应商编码',
    type VARCHAR(50) DEFAULT NULL COMMENT '供应商类型',
    contact_person VARCHAR(50) DEFAULT NULL COMMENT '联系人',
    phone VARCHAR(20) DEFAULT NULL COMMENT '联系电话',
    email VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
    address VARCHAR(255) DEFAULT NULL COMMENT '地址',
    bank_name VARCHAR(100) DEFAULT NULL COMMENT '开户银行',
    bank_account VARCHAR(50) DEFAULT NULL COMMENT '银行账号',
    tax_number VARCHAR(50) DEFAULT NULL COMMENT '税号',
    qualification TEXT DEFAULT NULL COMMENT '资质信息JSON',
    status TINYINT DEFAULT 0 COMMENT '状态: 0-待审核 1-审核通过 2-审核拒绝',
    audit_by VARCHAR(36) DEFAULT NULL COMMENT '审核人',
    audit_at TIMESTAMP NULL COMMENT '审核时间',
    audit_remark VARCHAR(255) DEFAULT NULL COMMENT '审核备注',
    created_by VARCHAR(36) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_code (code),
    INDEX idx_status (status),
    FOREIGN KEY (audit_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB COMMENT='供应商表';

-- 供应商资质表
CREATE TABLE IF NOT EXISTS supplier_qualifications (
    id VARCHAR(36) PRIMARY KEY,
    supplier_id VARCHAR(36) NOT NULL COMMENT '供应商ID',
    type VARCHAR(50) NOT NULL COMMENT '资质类型',
    name VARCHAR(100) NOT NULL COMMENT '资质名称',
    file_url VARCHAR(255) NOT NULL COMMENT '文件路径',
    expire_date DATE DEFAULT NULL COMMENT '过期日期',
    status TINYINT DEFAULT 1 COMMENT '状态: 0-无效 1-有效',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_supplier_id (supplier_id),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='供应商资质表';

-- =============================================
-- 3. 招标业务表
-- =============================================

-- 项目表
CREATE TABLE IF NOT EXISTS projects (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL COMMENT '项目名称',
    code VARCHAR(50) NOT NULL UNIQUE COMMENT '项目编号',
    type VARCHAR(50) DEFAULT NULL COMMENT '项目类型',
    budget DECIMAL(15,2) DEFAULT 0 COMMENT '预算金额',
    description TEXT DEFAULT NULL COMMENT '项目描述',
    manager_id VARCHAR(36) DEFAULT NULL COMMENT '项目负责人',
    start_date DATE DEFAULT NULL COMMENT '开始日期',
    end_date DATE DEFAULT NULL COMMENT '结束日期',
    status TINYINT DEFAULT 0 COMMENT '状态: 0-草稿 1-进行中 2-已完成 3-已取消',
    created_by VARCHAR(36) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_code (code),
    INDEX idx_status (status),
    INDEX idx_manager_id (manager_id),
    FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB COMMENT='项目表';

-- 招标公告表
CREATE TABLE IF NOT EXISTS bidding_announcements (
    id VARCHAR(36) PRIMARY KEY,
    project_id VARCHAR(36) NOT NULL COMMENT '项目ID',
    title VARCHAR(200) NOT NULL COMMENT '公告标题',
    content TEXT DEFAULT NULL COMMENT '公告内容',
    requirements TEXT DEFAULT NULL COMMENT '投标要求',
    publish_date TIMESTAMP NULL COMMENT '发布时间',
    deadline TIMESTAMP NULL COMMENT '投标截止时间',
    open_date TIMESTAMP NULL COMMENT '开标时间',
    status TINYINT DEFAULT 0 COMMENT '状态: 0-草稿 1-已发布 2-已截止 3-已取消',
    view_count INT DEFAULT 0 COMMENT '浏览次数',
    created_by VARCHAR(36) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_project_id (project_id),
    INDEX idx_status (status),
    INDEX idx_deadline (deadline),
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='招标公告表';

-- 投标记录表
CREATE TABLE IF NOT EXISTS tenders (
    id VARCHAR(36) PRIMARY KEY,
    announcement_id VARCHAR(36) NOT NULL COMMENT '招标公告ID',
    supplier_id VARCHAR(36) NOT NULL COMMENT '供应商ID',
    total_price DECIMAL(15,2) DEFAULT 0 COMMENT '投标总价',
    files TEXT DEFAULT NULL COMMENT '投标文件JSON',
    remark TEXT DEFAULT NULL COMMENT '备注说明',
    submit_time TIMESTAMP NULL COMMENT '提交时间',
    status TINYINT DEFAULT 0 COMMENT '状态: 0-草稿 1-已提交 2-已撤回 3-已废标',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_announcement_id (announcement_id),
    INDEX idx_supplier_id (supplier_id),
    INDEX idx_status (status),
    FOREIGN KEY (announcement_id) REFERENCES bidding_announcements(id) ON DELETE CASCADE,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='投标记录表';

-- 评标专家表
CREATE TABLE IF NOT EXISTS evaluation_experts (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL COMMENT '用户ID',
    specialty VARCHAR(100) DEFAULT NULL COMMENT '专业领域',
    qualification VARCHAR(100) DEFAULT NULL COMMENT '资质',
    status TINYINT DEFAULT 1 COMMENT '状态: 0-禁用 1-启用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_id (user_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='评标专家表';

-- 评标记录表
CREATE TABLE IF NOT EXISTS evaluations (
    id VARCHAR(36) PRIMARY KEY,
    tender_id VARCHAR(36) NOT NULL COMMENT '投标ID',
    expert_id VARCHAR(36) NOT NULL COMMENT '专家ID',
    technical_score DECIMAL(5,2) DEFAULT 0 COMMENT '技术得分',
    business_score DECIMAL(5,2) DEFAULT 0 COMMENT '商务得分',
    price_score DECIMAL(5,2) DEFAULT 0 COMMENT '价格得分',
    total_score DECIMAL(5,2) DEFAULT 0 COMMENT '总得分',
    comment TEXT DEFAULT NULL COMMENT '评标意见',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_tender_expert (tender_id, expert_id),
    INDEX idx_tender_id (tender_id),
    INDEX idx_expert_id (expert_id),
    FOREIGN KEY (tender_id) REFERENCES tenders(id) ON DELETE CASCADE,
    FOREIGN KEY (expert_id) REFERENCES evaluation_experts(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='评标记录表';

-- 评标结果表
CREATE TABLE IF NOT EXISTS evaluation_results (
    id VARCHAR(36) PRIMARY KEY,
    project_id VARCHAR(36) NOT NULL COMMENT '项目ID',
    winner_id VARCHAR(36) NOT NULL COMMENT '中标供应商ID',
    tender_id VARCHAR(36) NOT NULL COMMENT '中标投标ID',
    total_score DECIMAL(5,2) DEFAULT 0 COMMENT '中标得分',
    win_price DECIMAL(15,2) DEFAULT 0 COMMENT '中标金额',
    remark TEXT DEFAULT NULL COMMENT '备注',
    approved_by VARCHAR(36) DEFAULT NULL COMMENT '审批人',
    approved_at TIMESTAMP NULL COMMENT '审批时间',
    status TINYINT DEFAULT 0 COMMENT '状态: 0-待审批 1-已审批',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_project_id (project_id),
    INDEX idx_winner_id (winner_id),
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (winner_id) REFERENCES suppliers(id) ON DELETE CASCADE,
    FOREIGN KEY (tender_id) REFERENCES tenders(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='评标结果表';

-- =============================================
-- 4. 合同管理表
-- =============================================

-- 合同表
CREATE TABLE IF NOT EXISTS contracts (
    id VARCHAR(36) PRIMARY KEY,
    project_id VARCHAR(36) NOT NULL COMMENT '项目ID',
    supplier_id VARCHAR(36) NOT NULL COMMENT '供应商ID',
    contract_no VARCHAR(50) NOT NULL UNIQUE COMMENT '合同编号',
    name VARCHAR(100) NOT NULL COMMENT '合同名称',
    amount DECIMAL(15,2) DEFAULT 0 COMMENT '合同金额',
    start_date DATE DEFAULT NULL COMMENT '开始日期',
    end_date DATE DEFAULT NULL COMMENT '结束日期',
    sign_date DATE DEFAULT NULL COMMENT '签订日期',
    files TEXT DEFAULT NULL COMMENT '合同文件JSON',
    status TINYINT DEFAULT 0 COMMENT '状态: 0-草稿 1-待审批 2-已签订 3-履行中 4-已完成 5-已终止',
    created_by VARCHAR(36) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_project_id (project_id),
    INDEX idx_supplier_id (supplier_id),
    INDEX idx_contract_no (contract_no),
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='合同表';

-- 合同付款表
CREATE TABLE IF NOT EXISTS contract_payments (
    id VARCHAR(36) PRIMARY KEY,
    contract_id VARCHAR(36) NOT NULL COMMENT '合同ID',
    stage VARCHAR(50) DEFAULT NULL COMMENT '付款阶段',
    amount DECIMAL(15,2) DEFAULT 0 COMMENT '付款金额',
    plan_date DATE DEFAULT NULL COMMENT '计划付款日期',
    paid_date DATE DEFAULT NULL COMMENT '实际付款日期',
    status TINYINT DEFAULT 0 COMMENT '状态: 0-待付款 1-已付款',
    remark VARCHAR(255) DEFAULT NULL COMMENT '备注',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_contract_id (contract_id),
    FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='合同付款表';

-- =============================================
-- 5. 审批流程表
-- =============================================

-- 审批流程配置表
CREATE TABLE IF NOT EXISTS approval_flows (
    id VARCHAR(36) PRIMARY KEY,
    type VARCHAR(50) NOT NULL COMMENT '业务类型',
    name VARCHAR(100) NOT NULL COMMENT '流程名称',
    steps JSON DEFAULT NULL COMMENT '审批步骤配置',
    status TINYINT DEFAULT 1 COMMENT '状态: 0-禁用 1-启用',
    created_by VARCHAR(36) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_type (type)
) ENGINE=InnoDB COMMENT='审批流程配置表';

-- 审批记录表
CREATE TABLE IF NOT EXISTS approval_records (
    id VARCHAR(36) PRIMARY KEY,
    flow_id VARCHAR(36) DEFAULT NULL COMMENT '流程ID',
    business_id VARCHAR(36) NOT NULL COMMENT '业务ID',
    business_type VARCHAR(50) NOT NULL COMMENT '业务类型',
    step INT DEFAULT 1 COMMENT '当前步骤',
    approver_id VARCHAR(36) NOT NULL COMMENT '审批人ID',
    status TINYINT DEFAULT 0 COMMENT '状态: 0-待审批 1-已通过 2-已拒绝',
    comment VARCHAR(500) DEFAULT NULL COMMENT '审批意见',
    approved_at TIMESTAMP NULL COMMENT '审批时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_business (business_id, business_type),
    INDEX idx_approver_id (approver_id),
    INDEX idx_status (status),
    FOREIGN KEY (approver_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='审批记录表';

-- =============================================
-- 6. 消息与日志表
-- =============================================

-- 消息通知表
CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL COMMENT '接收用户ID',
    title VARCHAR(200) NOT NULL COMMENT '消息标题',
    content TEXT DEFAULT NULL COMMENT '消息内容',
    type VARCHAR(50) DEFAULT 'system' COMMENT '消息类型',
    is_read TINYINT DEFAULT 0 COMMENT '是否已读: 0-未读 1-已读',
    link VARCHAR(255) DEFAULT NULL COMMENT '相关链接',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_is_read (is_read),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='消息通知表';

-- 操作日志表
CREATE TABLE IF NOT EXISTS operation_logs (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) DEFAULT NULL COMMENT '操作用户ID',
    action VARCHAR(50) NOT NULL COMMENT '操作动作',
    module VARCHAR(50) NOT NULL COMMENT '操作模块',
    target_id VARCHAR(36) DEFAULT NULL COMMENT '目标ID',
    details TEXT DEFAULT NULL COMMENT '操作详情JSON',
    ip VARCHAR(50) DEFAULT NULL COMMENT 'IP地址',
    user_agent VARCHAR(500) DEFAULT NULL COMMENT '用户代理',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_module (module),
    INDEX idx_action (action),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB COMMENT='操作日志表';

-- =============================================
-- 7. 初始化数据
-- =============================================

-- 插入角色
INSERT INTO roles (id, name, code, description) VALUES
('role-admin', '超级管理员', 'admin', '系统超级管理员，拥有所有权限'),
('role-bidding', '招标专员', 'bidding_staff', '负责招标业务操作'),
('role-expert', '评标专家', 'expert', '负责评标打分'),
('role-supplier', '供应商', 'supplier', '供应商用户'),
('role-finance', '财务人员', 'finance', '负责财务相关业务'),
('role-auditor', '审计人员', 'auditor', '负责审计监督');

-- 插入默认管理员用户 (密码: admin123)
INSERT INTO users (id, username, password, email, phone, real_name, role_id, status) VALUES
('user-admin', 'admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', 'admin@example.com', '13800138000', '系统管理员', 'role-admin', 1);

-- 插入权限
INSERT INTO permissions (id, name, code, type, parent_id, path, icon, sort_order) VALUES
-- 系统管理
('perm-system', '系统管理', 'system', 'menu', NULL, '/system', 'Setting', 1),
('perm-user', '用户管理', 'system:user', 'menu', 'perm-system', '/system/users', 'User', 1),
('perm-role', '角色管理', 'system:role', 'menu', 'perm-system', '/system/roles', 'UserFilled', 2),
('perm-permission', '权限管理', 'system:permission', 'menu', 'perm-system', '/system/permissions', 'Lock', 3),
('perm-log', '操作日志', 'system:log', 'menu', 'perm-system', '/system/logs', 'Document', 4),
-- 招标管理
('perm-bidding', '招标管理', 'bidding', 'menu', NULL, '/bidding', 'Briefcase', 2),
('perm-project', '项目管理', 'bidding:project', 'menu', 'perm-bidding', '/bidding/projects', 'Folder', 1),
('perm-announcement', '招标公告', 'bidding:announcement', 'menu', 'perm-bidding', '/bidding/announcements', 'Bell', 2),
('perm-tender', '投标管理', 'bidding:tender', 'menu', 'perm-bidding', '/bidding/tenders', 'Document', 3),
('perm-evaluation', '评标管理', 'bidding:evaluation', 'menu', 'perm-bidding', '/bidding/evaluations', 'Star', 4),
-- 供应商管理
('perm-supplier', '供应商管理', 'supplier', 'menu', NULL, '/supplier', 'OfficeBuilding', 3),
('perm-supplier-list', '供应商列表', 'supplier:list', 'menu', 'perm-supplier', '/supplier/list', 'List', 1),
('perm-supplier-audit', '供应商审核', 'supplier:audit', 'menu', 'perm-supplier', '/supplier/audit', 'Checked', 2),
-- 合同管理
('perm-contract', '合同管理', 'contract', 'menu', NULL, '/contract', 'Tickets', 4),
('perm-contract-list', '合同列表', 'contract:list', 'menu', 'perm-contract', '/contract/list', 'List', 1),
('perm-contract-payment', '付款管理', 'contract:payment', 'menu', 'perm-contract', '/contract/payment', 'Money', 2),
-- 审批中心
('perm-approval', '审批中心', 'approval', 'menu', NULL, '/approval', 'Stamp', 5),
('perm-approval-todo', '待审批', 'approval:todo', 'menu', 'perm-approval', '/approval/todo', 'Clock', 1),
('perm-approval-done', '已审批', 'approval:done', 'menu', 'perm-approval', '/approval/done', 'CircleCheck', 2),
-- 统计分析
('perm-statistics', '统计分析', 'statistics', 'menu', NULL, '/statistics', 'DataAnalysis', 6),
('perm-statistics-overview', '数据概览', 'statistics:overview', 'menu', 'perm-statistics', '/statistics/overview', 'DataBoard', 1);

-- 为管理员角色分配所有权限
INSERT INTO role_permissions (role_id, permission_id)
SELECT 'role-admin', id FROM permissions;

-- 完成提示
SELECT '数据库初始化完成!' as message;
