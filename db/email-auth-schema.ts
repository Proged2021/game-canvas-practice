// メールログインの利用者・セッション・確認情報を、既存の参加情報とは別に保存する。
import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";

// ユーザーの表。メールアドレスを重複させず、登録直後は未確認として記録する。
export const emailAuthUser = sqliteTable("email_auth_users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull().default(false),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});
// ログインの表。セッションの有効期限と、どのユーザーに属するかを持つ。
export const emailAuthSession = sqliteTable("email_auth_sessions", {
  id: text("id").primaryKey(),
  token: text("token").notNull().unique(),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => emailAuthUser.id, { onDelete: "cascade" }),
}, t => [index("email_auth_sessions_user").on(t.userId)]);
// 認証情報の表。password列に保存する値は、認証ライブラリが作ったハッシュ。
export const emailAuthAccount = sqliteTable("email_auth_accounts", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => emailAuthUser.id, { onDelete: "cascade" }),
  accessToken: text("access_token"), refreshToken: text("refresh_token"), idToken: text("id_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp_ms" }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp_ms" }),
  scope: text("scope"), password: text("password"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
}, t => [index("email_auth_accounts_user").on(t.userId)]);
// 再設定などに使う一時的な確認情報と、その有効期限を持つ。
export const emailAuthVerification = sqliteTable("email_auth_verifications", {
  id: text("id").primaryKey(), identifier: text("identifier").notNull(), value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
}, t => [index("email_auth_verifications_identifier").on(t.identifier)]);
// ログインなどの試行回数と、直近のリクエスト時刻を持つ。
export const emailAuthRateLimit = sqliteTable("email_auth_rate_limits", {
  id: text("id").primaryKey(), key: text("key").notNull().unique(),
  count: integer("count").notNull(), lastRequest: integer("last_request").notNull(),
});
