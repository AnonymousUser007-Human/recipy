import { getPool, qAll, qGet, qRun } from "./mysqlPool.js";

async function columnExists(tableName, columnName) {
  const rows = await qAll(
    `SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [tableName, columnName]
  );
  return rows.length > 0;
}

async function tableExists(tableName) {
  const rows = await qAll(
    `SELECT 1 FROM INFORMATION_SCHEMA.TABLES
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND TABLE_TYPE = 'BASE TABLE'`,
    [tableName]
  );
  return rows.length > 0;
}

/**
 * Creates core + RBAC tables, seeds roles/permissions, backfills users.role_id,
 * promotes a super_admin if none exists.
 */
export async function runRbacBootstrap() {
  const pool = getPool();

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS roles (
      id INT AUTO_INCREMENT PRIMARY KEY,
      slug VARCHAR(64) NOT NULL UNIQUE,
      name VARCHAR(128) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS permissions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      slug VARCHAR(128) NOT NULL UNIQUE,
      description VARCHAR(512) NULL,
      resource VARCHAR(128) NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS role_permissions (
      role_id INT NOT NULL,
      permission_id INT NOT NULL,
      PRIMARY KEY (role_id, permission_id),
      CONSTRAINT fk_rp_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
      CONSTRAINT fk_rp_perm FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS categories (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  if (!(await tableExists("users"))) {
    await pool.execute(`
      CREATE TABLE users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(191) NOT NULL,
        email VARCHAR(255) NOT NULL,
        password VARCHAR(255) NOT NULL,
        role_id INT NULL,
        UNIQUE KEY uk_users_email (email),
        CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  } else if (!(await columnExists("users", "role_id"))) {
    await pool.execute(`ALTER TABLE users ADD COLUMN role_id INT NULL`);
    try {
      await pool.execute(
        `ALTER TABLE users ADD CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE SET NULL`
      );
    } catch {
      /* constraint may already exist */
    }
  }

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS user_permissions (
      user_id INT NOT NULL,
      permission_id INT NOT NULL,
      granted TINYINT(1) NOT NULL DEFAULT 1,
      PRIMARY KEY (user_id, permission_id),
      CONSTRAINT fk_up_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      CONSTRAINT fk_up_perm FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      token_hash CHAR(64) NOT NULL,
      expires_at BIGINT NOT NULL,
      UNIQUE KEY uk_password_reset_hash (token_hash),
      CONSTRAINT fk_prt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS recipes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(500) NOT NULL,
      description TEXT NULL,
      prep_time INT NULL,
      cook_time INT NULL,
      difficulty VARCHAR(32) NULL,
      image_url VARCHAR(512) NULL,
      \`userId\` INT NOT NULL,
      category_id INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_recipes_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
      CONSTRAINT fk_recipes_user FOREIGN KEY (\`userId\`) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS ingredients (
      id INT AUTO_INCREMENT PRIMARY KEY,
      recipe_id INT NOT NULL,
      name VARCHAR(255) NOT NULL,
      quantity VARCHAR(255) NOT NULL,
      CONSTRAINT fk_ing_recipe FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS instructions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      recipe_id INT NOT NULL,
      step_number INT NOT NULL,
      instruction_text TEXT NOT NULL,
      CONSTRAINT fk_inst_recipe FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS tags (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS recipe_tags (
      recipe_id INT NOT NULL,
      tag_id INT NOT NULL,
      PRIMARY KEY (recipe_id, tag_id),
      CONSTRAINT fk_rt_recipe FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
      CONSTRAINT fk_rt_tag FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS likes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      recipe_id INT NOT NULL,
      \`userId\` INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uk_likes_recipe_user (recipe_id, \`userId\`),
      CONSTRAINT fk_likes_recipe FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
      CONSTRAINT fk_likes_user FOREIGN KEY (\`userId\`) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await qRun(`INSERT IGNORE INTO roles (id, slug, name) VALUES (1, 'user', 'User')`);
  await qRun(`INSERT IGNORE INTO roles (id, slug, name) VALUES (2, 'moderator', 'Moderator')`);
  await qRun(`INSERT IGNORE INTO roles (id, slug, name) VALUES (3, 'admin', 'Admin')`);
  await qRun(`INSERT IGNORE INTO roles (id, slug, name) VALUES (4, 'super_admin', 'Super Admin')`);

  const perms = [
    [1, "admin.dashboard", "Access admin dashboard", "admin"],
    [2, "admin.users.view", "List users", "users"],
    [3, "admin.users.edit", "Edit users", "users"],
    [4, "admin.users.delete", "Delete users", "users"],
    [5, "admin.rbac.manage", "Manage roles and per-user permissions", "rbac"],
  ];
  for (const [id, slug, desc, resource] of perms) {
    await qRun(
      `INSERT IGNORE INTO permissions (id, slug, description, resource) VALUES (?,?,?,?)`,
      [id, slug, desc, resource]
    );
  }

  const rolePermMatrix = {
    2: [1],
    3: [1, 2, 3],
    4: [1, 2, 3, 4, 5],
  };
  for (const [rid, pids] of Object.entries(rolePermMatrix)) {
    for (const pid of pids) {
      await qRun(`INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (?,?)`, [
        Number(rid),
        pid,
      ]);
    }
  }

  await qRun(`UPDATE users SET role_id = 1 WHERE role_id IS NULL`);

  const superCount = await qGet(
    `SELECT COUNT(*) AS c FROM users u JOIN roles r ON u.role_id = r.id WHERE r.slug = 'super_admin'`
  );
  if (superCount && Number(superCount.c) === 0) {
    const first = await qGet(`SELECT id FROM users ORDER BY id ASC LIMIT 1`);
    if (first) {
      await qRun(`UPDATE users SET role_id = 4 WHERE id = ?`, [first.id]);
      console.log(`[RBAC] Promoted user id=${first.id} to super_admin (no super_admin existed).`);
    }
  }

  console.log("[RBAC] MySQL bootstrap OK.");
}
