export enum UserRole {
  User = "user",
  Admin = "admin"
}

export const roles = [
  { value: UserRole.Admin, label: "Admin" },
  { value: UserRole.User, label: "User" }
] satisfies { value: UserRole; label: string }[];

/** Better Auth stores roles as one comma-separated string. */
export const parseRoles = (role?: string | null) => (role ? role.split(",") : []);

export const isAdmin = (user?: { role?: string | null }) => parseRoles(user?.role).includes(UserRole.Admin);
