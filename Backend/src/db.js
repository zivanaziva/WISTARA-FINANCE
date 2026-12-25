// SPDX-License-Identifier: AGPL-3.0-or-later
import mysql from "mysql2/promise";

export const pool = mysql.createPool({
  host: process.env.DB_HOST || "mariadb",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // TiDB Cloud Starter/Essential requires TLS on public connections.
  // Keep this opt-in so local MariaDB development remains unchanged.
  ssl: String(process.env.DB_SSL || "").toLowerCase() === "true"
    ? { minVersion: "TLSv1.2" }
    : undefined,
  waitForConnections: true,
  connectionLimit: 10,
  decimalNumbers: true,
  dateStrings: true,
});

export async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

export async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  return rows[0] || null;
}