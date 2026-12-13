const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const pool = require("../config/database");

async function loginUser({ email, password }) {
  // 1. Find user by email
  const [users] = await pool.execute(
    `SELECT
       u.id,
       u.name,
       u.email,
       u.password_hash,
       u.is_active,
       r.name AS role
     FROM users u
     INNER JOIN roles r ON r.id = u.role_id
     WHERE u.email = ?
     LIMIT 1`,
    [email],
  );

  // 2. Check user exists
  if (users.length === 0) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const user = users[0];

  // 3. Check account status
  if (!user.is_active) {
    const error = new Error("Your account is inactive");
    error.statusCode = 403;
    throw error;
  }

  // 4. Compare password with bcrypt hash
  const isPasswordValid = await bcrypt.compare(password, user.password_hash);

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // 5. Generate JWT access token
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  const accessToken = jwt.sign(
    {
      sub: String(user.id),
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      issuer: "subscription-management-api",
      audience: "subscription-management-client",
    },
  );

  // 6. Update last login
  await pool.execute("UPDATE users SET last_login_at = NOW() WHERE id = ?", [
    user.id,
  ]);

  // 7. Return safe user details
  return {
    accessToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

async function registerUser(userData) {
  const { name, email, password } = userData;

  // Step 1: Check existing email
  const [existingUsers] = await pool.execute(
    "SELECT id FROM users WHERE email = ? LIMIT 1",
    [email],
  );

  if (existingUsers.length > 0) {
    const error = new Error("Email already registered");
    error.statusCode = 409;
    throw error;
  }

  // Step 2: Get customer role
  const [roles] = await pool.execute(
    "SELECT id FROM roles WHERE name = ? LIMIT 1",
    ["customer"],
  );

  if (roles.length === 0) {
    throw new Error("Customer role is not configured");
  }

  // Step 3: Hash password
  const passwordHash = await bcrypt.hash(password, 12);

  // Step 4: Insert user
  try {
    const [result] = await pool.execute(
      `INSERT INTO users
        (name, email, password_hash, role_id)
       VALUES (?, ?, ?, ?)`,
      [name, email, passwordHash, roles[0].id],
    );

    // Step 5: Fetch created user
    const [newUsers] = await pool.execute(
      `SELECT
          u.id,
          u.name,
          u.email,
          r.name AS role,
          u.created_at
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE u.id = ?`,
      [result.insertId],
    );

    return newUsers[0];
  } catch (error) {
    // Handles simultaneous duplicate registration attempts
    if (error.code === "ER_DUP_ENTRY") {
      const duplicateError = new Error("Email already registered");
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }
}

module.exports = {
  registerUser,
  loginUser,
};
