import User from "../model/User.js";
import app from "./RouteConfig.js";
import Joi from "joi";
import {
  authenticateJwt,
  attachRbac,
  requirePermission,
} from "../middleware/authMiddleware.js";
import BetterSqlite3 from "better-sqlite3";
import { DB_PATH } from "../database/rbacBootstrap.js";
import {
  createRawToken,
  getUserIdByEmail,
  hashResetToken,
  storeResetToken,
  consumeResetToken,
  TOKEN_TTL_MS,
} from "../services/passwordResetService.js";
import { sendPasswordResetEmail } from "../services/sendPasswordResetEmail.js";

const user = new User();

function sanitizeUser(u) {
  if (!u) return u;
  const { password, ...rest } = u;
  return rest;
}

const UserRoutes = () => {
  app.get(
    "/api/user",
    authenticateJwt,
    attachRbac,
    requirePermission("admin.users.view"),
    async (req, res) => {
      try {
        await user.init();
        const users = await user.getAll();
        res.status(200).json(users.map(sanitizeUser));
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error retrieving users" });
      }
    }
  );

  app.post("/api/user", async (req, res) => {
    const schema = Joi.object().keys({
      username: Joi.string()
        .min(3)
        .max(30)
        .required()
        .custom((value, helpers) => {
          if (!/^[a-zA-Z0-9 ]*$/.test(value)) {
            return helpers.error("any.invalid", {
              message:
                "Username can only contain letters, numbers, and spaces.",
            });
          }
          return value;
        }),
      email: Joi.string().email().required(),
      password: Joi.string().min(8).required(),
    });

    const { username, email, password } = req.body;
    const result = schema.validate({ username, email, password });

    if (result.error) {
      return res.status(400).json({
        message: `Invalid request dude`,
        error: result.error.details,
      });
    }

    try {
      await user.init();
      await user.store({ username, email, password });
      res.status(201).json({ message: "User  successfully created", isCreated: true });
    } catch (error) {
      console.error("Error while adding new user:", error);
      res.status(500).json({ message: "Error while adding new user", error: error.message });
    }
  });

  app.put("/api/user/updateUser", async (req, res) => {
    const { username, email, id } = req.body;
    try {
      await user.init();
      await user.updateUser(username, email, id);
      res.status(200).json({ message: "Mise à jour effectuée avec succès", userUpdated: true });
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ error: `Failed to update user ${error}` });
    }
  });

  app.get("/api/user/me", authenticateJwt, attachRbac, async (req, res) => {
    try {
      const u = new User();
      await u.init();
      const userData = await u.getById(req.userId);
      if (!userData) {
        return res.status(404).json({ error: "User not found" });
      }
      const safe = sanitizeUser(userData);
      res.status(200).json({
        ...safe,
        role: req.userRole,
        permissions: req.userPermissions,
      });
    } catch (error) {
      console.error("Error getting /api/user/me:", error);
      res.status(500).json({ error: `Failed to retrieve user: ${error}` });
    }
  });

  app.get("/api/user/:id", async (req, res) => {
    try {
      const userId = req.params.id;
      await user.init();
      const userData = await user.getById(userId);
      if (!userData) {
        return res.status(404).json({ error: "User not found" });
      }
      res.status(200).json(sanitizeUser(userData));
    } catch (error) {
      console.error("Error getting user:", error);
      res.status(500).json({ error: `Failed to retrieve user due to: ${error}` });
    }
  });

  app.delete(
    "/api/user/delete/:id",
    authenticateJwt,
    attachRbac,
    requirePermission("admin.users.delete"),
    async (req, res) => {
      const userId = Number(req.params.id);
      if (!Number.isFinite(userId)) {
        return res.status(400).json({ message: "Invalid user id" });
      }
      const db = new BetterSqlite3(DB_PATH);
      try {
        const row = db
          .prepare(
            `SELECT r.slug FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ?`
          )
          .get(userId);
        if (!row) {
          return res.status(404).json({ message: "User not found" });
        }
        if (row.slug === "super_admin") {
          const superCount = db
            .prepare(
              `SELECT COUNT(*) as c FROM users u
               JOIN roles r ON u.role_id = r.id WHERE r.slug = 'super_admin'`
            )
            .get().c;
          if (superCount <= 1) {
            return res
              .status(400)
              .json({ message: "Cannot delete the last super_admin" });
          }
        }
      } finally {
        db.close();
      }

      try {
        await user.delete(userId);
        res.status(200).json({ message: `User with ID ${userId} deleted successfully` });
      } catch (error) {
        console.error("Error deleting user:", error);
        res.status(500).json({ message: "Error deleting user" });
      }
    }
  );

  app.post("/api/user/forgot-password", async (req, res) => {
    const schema = Joi.object({
      email: Joi.string().email().required(),
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ ok: false });
    }
    const { email } = value;
    const generic = {
      ok: true,
      message: "If an account exists for this email, you will receive instructions shortly.",
    };

    try {
      const userId = getUserIdByEmail(email);
      if (!userId) {
        return res.status(200).json(generic);
      }

      const rawToken = createRawToken();
      storeResetToken(userId, hashResetToken(rawToken), Date.now() + TOKEN_TTL_MS);

      const uModel = new User();
      await uModel.init();
      const userData = await uModel.getById(userId);
      if (!userData?.email) {
        return res.status(200).json(generic);
      }

      const base = (
        process.env.CLIENT_URL ||
        process.env.FRONTEND_URL ||
        "http://localhost:5173"
      ).replace(/\/$/, "");
      const resetUrl = `${base}/reset-password?token=${encodeURIComponent(rawToken)}`;

      const result = await sendPasswordResetEmail({
        to: userData.email,
        resetUrl,
      });
      if (!result.sent && result.error) {
        console.error("[password-reset] Send failed:", result.error);
      }
    } catch (err) {
      console.error("[password-reset]", err);
    }

    return res.status(200).json(generic);
  });

  app.post("/api/user/reset-password", async (req, res) => {
    const schema = Joi.object({
      token: Joi.string().min(20).required(),
      password: Joi.string().min(8).required(),
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        ok: false,
        error: "validation_error",
        details: error.details,
      });
    }
    const { token, password } = value;
    try {
      const userId = consumeResetToken(token);
      if (!userId) {
        return res.status(400).json({
          ok: false,
          error: "invalid_or_expired_token",
        });
      }
      const uModel = new User();
      await uModel.updatePasswordById(userId, password);
      return res.status(200).json({ ok: true, message: "Password updated" });
    } catch (err) {
      console.error("[reset-password]", err);
      return res.status(500).json({ ok: false, error: "server_error" });
    }
  });

  app.post("/api/user/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: "Username and password are required" });
      }

      const authUser = await new User().login(email, password);

      if (authUser.invalidPassword) {
        return res.json({
          message: "Password invalid",
          invalidPassword: true,
        });
      }

      if (authUser.userNotFound) {
        return res.json({
          userNotFound: true,
          message: authUser.message,
        });
      }

      if (authUser) {
        return res.json({
          message: `User  successfully found`,
          user: authUser,
          isLoggedIn: true,
        });
      }
      return res.status(401).json({ error: "Invalid username or password" });
    } catch (error) {
      return res.status(500).json({ error: `Internal Server Error : ${error}` });
    }
  });
};

export default UserRoutes;
