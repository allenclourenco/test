/**
 * RBAC Permission System
 *
 * Internal roles: developer | manager | coordinator | analyst
 * Client roles:   admin | analyst | custom
 *
 * Internal users can access all accounts.
 * Client users can only access their own account.
 */

export type InternalRole = "developer" | "manager" | "coordinator" | "analyst";
export type ClientRole = "admin" | "analyst" | "custom";
export type Role = InternalRole | ClientRole;
export type UserType = "internal" | "client";

export type Permission =
  | "view:analytics"
  | "view:all_accounts"
  | "manage:connections"
  | "manage:members"
  | "manage:billing"
  | "upload:csv"
  | "create:reports"
  | "access:admin_panel"
  | "trigger:sync";

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  // ── Internal ──────────────────────────────────────────────
  developer: [
    "view:analytics",
    "view:all_accounts",
    "manage:connections",
    "manage:members",
    "manage:billing",
    "upload:csv",
    "create:reports",
    "access:admin_panel",
    "trigger:sync",
  ],
  manager: [
    "view:analytics",
    "view:all_accounts",
    "manage:connections",
    "manage:members",
    "manage:billing",
    "upload:csv",
    "create:reports",
    "access:admin_panel",
    "trigger:sync",
  ],
  coordinator: [
    "view:analytics",
    "view:all_accounts",
    "manage:connections",
    "upload:csv",
    "create:reports",
    "trigger:sync",
  ],
  // analyst (internal) — read-only across accounts
  analyst: ["view:analytics", "view:all_accounts", "upload:csv", "create:reports"],

  // ── Client ────────────────────────────────────────────────
  admin: [
    "view:analytics",
    "manage:connections",
    "manage:members",
    "manage:billing",
    "upload:csv",
    "create:reports",
    "trigger:sync",
  ],
  // analyst (client) — read-only within own account
  // Note: "analyst" key is shared between internal and client roles.
  // Differentiation is done via userType in the application layer.

  // custom role: permissions are defined per-user in account_members.permissions
  // hasPermission() handles this case separately
  custom: [] as Permission[],
};

export function hasPermission(
  role: Role,
  permission: Permission,
  customPermissions?: Record<string, boolean>
): boolean {
  // Custom role: check explicit overrides first, then deny by default
  if (role === "custom") {
    return customPermissions?.[permission] === true;
  }

  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function isInternalRole(role: string): role is InternalRole {
  return ["developer", "manager", "coordinator", "analyst"].includes(role);
}

export function canAccessAllAccounts(userType: string): boolean {
  return userType === "internal";
}
