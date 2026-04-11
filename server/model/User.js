import bcrypt from "bcrypt";
import Database from "../database/Database.js";
import { signToken } from "../config/jwt.js";
import { getEffectivePermissions, getUserRoleSlug } from "../services/rbacService.js";

class User {
  constructor() {
    this.data = {
      username: "",
      email: "",
      password: "",
    };
    this.db = new Database();
  }

  async init() {
    if (!this.db) {
      throw new Error("Database connection is not established");
    }
    await this.db.connect();
  }

  async store(data) {
    this.data = data;
    const saltRound = 10;
    this.data.password = await bcrypt.hash(this.data.password, saltRound);

    try {
      await this.init();
      await this.db.run(`INSERT INTO users (username, email, password, role_id) VALUES (?, ?, ?, 1)`, [
        this.data.username,
        this.data.email,
        this.data.password,
      ]);
    } catch (error) {
      console.error("Error signing up user:", error);
      throw new Error(`Could not sign up user: ${error}`);
    }
  }

  async getAll() {
    try {
      await this.init();
      return await this.db.all(`SELECT * FROM users`);
    } catch (error) {
      console.error("Error getting users:", error);
      throw new Error(`Could not get users: ${error}`);
    }
  }

  async getById(id) {
    try {
      await this.init();
      return await this.db.get(`SELECT * FROM users WHERE id = ?`, [id]);
    } catch (error) {
      console.error("Error getting user by id:", error);
      throw new Error(`Could not get user by id: ${error}`);
    }
  }

  async delete(id) {
    try {
      await this.init();
      await this.db.run(`DELETE FROM users WHERE id = ?`, [id]);
    } catch (error) {
      console.error("Error deleting user by id:", error);
      throw new Error(`Could not delete user by id: ${error}`);
    }
  }

  async updateUser(username, email, id) {
    try {
      await this.init();
      await this.db.run("UPDATE users SET username = ?, email = ? WHERE id = ?", [username, email, id]);
    } catch (error) {
      console.error(`Error updateUser : ${error}`);
      throw new Error(`Couldn't updateUser : ${error}`);
    }
  }

  async login(email, password) {
    try {
      await this.init();
      const user = await this.db.get(`SELECT id, username, email, password FROM users WHERE email = ?`, [
        email,
      ]);

      if (!user) {
        return { userNotFound: true, message: "User not found with this email" };
      }

      const isValidPassword = await bcrypt.compare(password, user.password);

      if (!isValidPassword) {
        return { invalidPassword: true, message: "Invalid password" };
      }

      const roleSlug = await getUserRoleSlug(user.id);
      const permissions = await getEffectivePermissions(user.id);
      const token = signToken({ sub: user.id, role: roleSlug });

      return {
        username: user.username,
        email: user.email,
        id: user.id,
        role: roleSlug,
        permissions,
        token,
      };
    } catch (error) {
      console.error("Error logging in user:", error);
      throw new Error(`Could not log in user: ${error}`);
    }
  }

  async close() {
    await this.db.close();
  }

  async updatePasswordById(id, plainPassword) {
    try {
      await this.init();
      const saltRound = 10;
      const hashed = await bcrypt.hash(plainPassword, saltRound);
      await this.db.run(`UPDATE users SET password = ? WHERE id = ?`, [hashed, id]);
    } catch (error) {
      console.error("Error updatePasswordById:", error);
      throw error;
    }
  }
}

export default User;
