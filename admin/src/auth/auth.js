export const SUPPORTED_ROLES = [
  "admin",
  "applicant",
  "employee",
  "cardHolder",
  "superadmin",
  "staff",
  "pharmacy",
  "doctor",
  "donor",
];

export const LEGACY_AUTH_STORAGE_KEY = "jssa_auth";

/**
 * @typedef {"admin" | "applicant" | "employee" | "cardHolder" | "superadmin" | "staff" | "pharmacy" | "doctor" | "donor"} Role
 * @typedef {{ identifier: string, email?: string, phone?: string, role: Role, token: string, isPasswordSet?: boolean, loginAt: number }} AuthSession
 */

/**
 * Get storage key for a specific role
 * @param {string} role
 * @returns {string}
 */
export function getStorageKey(role) {
  if (role && SUPPORTED_ROLES.includes(role)) {
    return `jssa_auth_${role}`;
  }
  return LEGACY_AUTH_STORAGE_KEY;
}

/**
 * Safely verify if a role has a non-empty, usable token in localStorage
 * @param {"admin" | "superadmin"} role
 * @returns {boolean}
 */
export function hasValidRoleToken(role) {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(`jssa_auth_${role}`) : null;
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Boolean(
      parsed &&
      typeof parsed === "object" &&
      typeof parsed.token === "string" &&
      parsed.token.trim() !== "" &&
      parsed.token !== "undefined" &&
      parsed.token !== "null"
    );
  } catch {
    return false;
  }
}

/**
 * Authoritative, tab-isolated resolution for shared administrative routes (/admin/*)
 * Uses sessionStorage 'jssa_active_role' as primary source with strict token validation.
 * @returns {"admin" | "superadmin" | null}
 */
export function resolveAdministrativeRole() {
  if (typeof window === "undefined") return "admin";

  let activeRole = null;
  try {
    activeRole = sessionStorage.getItem("jssa_active_role");
  } catch (e) {
    void e;
  }

  // 1. If the current tab has an explicitly active role of 'admin':
  if (activeRole === "admin") {
    // Return admin; never fall back to SuperAdmin
    return "admin";
  }

  // 2. If the current tab has an explicitly active role of 'superadmin':
  if (activeRole === "superadmin") {
    // Return superadmin; never fall back to Admin
    return "superadmin";
  }

  // If the current tab has an explicitly active role of 'staff':
  if (activeRole === "staff") {
    return "staff";
  }

  // 3. Tab active role is unestablished (direct URL hit, fresh tab, or refresh):
  const adminValid = hasValidRoleToken("admin");
  const superAdminValid = hasValidRoleToken("superadmin");
  const staffValid = hasValidRoleToken("staff");

  // If only Admin session exists, safely resolve admin
  if (adminValid && !superAdminValid && !staffValid) {
    try {
      sessionStorage.setItem("jssa_active_role", "admin");
    } catch (e) {
      void e;
    }
    return "admin";
  }

  // If only SuperAdmin session exists, safely resolve superadmin
  if (superAdminValid && !adminValid && !staffValid) {
    try {
      sessionStorage.setItem("jssa_active_role", "superadmin");
    } catch (e) {
      void e;
    }
    return "superadmin";
  }

  // If only Staff session exists, safely resolve staff for shared /admin/* modules
  if (staffValid && !adminValid && !superAdminValid) {
    try {
      sessionStorage.setItem("jssa_active_role", "staff");
    } catch (e) {
      void e;
    }
    return "staff";
  }

  // If multiple administrative sessions exist without an active tab role, avoid arbitrary guessing
  if ((adminValid && superAdminValid) || (staffValid && (adminValid || superAdminValid))) {
    return null;
  }

  // Default fallback when neither session exists
  return "admin";
}

/**
 * Infer intended role from URL path
 * @param {string} pathname
 * @returns {Role | null}
 */
export function getRoleFromPath(pathname = window.location?.pathname || "") {
  if (!pathname) return null;

  // 1. Explicit Public Paths (No role required)
  if (
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/internal-login" ||
    pathname === "/admin-portal-login" ||
    pathname === "/forgot-password" ||
    pathname === "/student-register" ||
    pathname.startsWith("/job-postings/view/") ||
    pathname === "/landing" ||
    pathname === "/about" ||
    pathname === "/membership" ||
    pathname === "/services" ||
    pathname === "/jobs" ||
    pathname === "/notifications" ||
    pathname === "/gallery" ||
    pathname === "/verification" ||
    pathname === "/contacts"
  ) {
    return null;
  }

  // 2. Admin & SuperAdmin management routes
  if (
    pathname.startsWith("/admin/") ||
    pathname === "/admin" ||
    pathname === "/admin-portal-login" ||
    pathname === "/job-postings" ||
    pathname.startsWith("/job-postings/") ||
    pathname === "/question-bank" ||
    pathname === "/create-paper" ||
    pathname === "/test-result" ||
    pathname === "/re-exam" ||
    pathname === "/unassigned" ||
    pathname === "/referred-candidates" ||
    pathname === "/global-candidates" ||
    pathname === "/settings" ||
    pathname === "/scroller" ||
    pathname === "/notice" ||
    pathname === "/notifications-manage"
  ) {
    return resolveAdministrativeRole();
  }

  // 3. Applicant routes
  if (
    pathname.startsWith("/applicant/") ||
    pathname === "/applicant" ||
    pathname === "/my-exam" ||
    pathname === "/mock-test" ||
    pathname === "/transactions" ||
    pathname.startsWith("/mou/process/")
  ) {
    return "applicant";
  }

  // 3b. Donor routes
  if (pathname.startsWith("/donor/") || pathname === "/donor") {
    return "donor";
  }

  // 4. Employee routes
  if (pathname.startsWith("/employee/") || pathname === "/employee") return "employee";

  // 5. Staff routes
  if (pathname.startsWith("/staff/") || pathname === "/staff") return "staff";

  // 6. Doctor routes
  if (pathname.startsWith("/doctor/") || pathname === "/doctor") return "doctor";

  // 7. Pharmacy routes
  if (pathname.startsWith("/pharmacy/") || pathname === "/pharmacy") return "pharmacy";

  // 8. Cardholder routes
  if (
    pathname === "/my-card" ||
    pathname.startsWith("/cardholder/") ||
    pathname === "/body-calculator" ||
    pathname.startsWith("/claims") ||
    pathname === "/camp" ||
    pathname === "/policies"
  ) {
    return "cardHolder";
  }

  return null;
}

/**
 * Safely migrate legacy jssa_auth session to role-scoped key
 */
export function migrateLegacySession() {
  try {
    const rawLegacy = localStorage.getItem(LEGACY_AUTH_STORAGE_KEY);
    if (!rawLegacy) return;

    const parsed = JSON.parse(rawLegacy);
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof parsed.token === "string" &&
      parsed.token.trim() !== "" &&
      typeof parsed.identifier === "string" &&
      SUPPORTED_ROLES.includes(parsed.role)
    ) {
      const targetKey = `jssa_auth_${parsed.role}`;
      // If target key does not already exist, copy it over
      if (!localStorage.getItem(targetKey)) {
        localStorage.setItem(targetKey, rawLegacy);
        // Verify before removing legacy key
        if (localStorage.getItem(targetKey) === rawLegacy) {
          localStorage.removeItem(LEGACY_AUTH_STORAGE_KEY);
        }
      } else {
        // Target key already has an active session; clean up legacy copy
        localStorage.removeItem(LEGACY_AUTH_STORAGE_KEY);
      }
    } else {
      // Invalid/unsupported legacy entry
      localStorage.removeItem(LEGACY_AUTH_STORAGE_KEY);
    }
  } catch (err) {
    console.error("[AUTH] Legacy session migration error:", err);
  }
}

/**
 * Get session for a specific role or active route context
 * @param {Role} [role]
 * @returns {AuthSession | null}
 */
export function getSession(role) {
  try {
    migrateLegacySession();

    let storageKey = null;
    if (role && SUPPORTED_ROLES.includes(role)) {
      storageKey = `jssa_auth_${role}`;
    } else {
      // Inferred from current path if no role passed
      const inferredRole = getRoleFromPath(window.location?.pathname || "");
      if (inferredRole) {
        storageKey = `jssa_auth_${inferredRole}`;
      } else {
        // Fallback: check query param if on /login
        if (typeof window !== "undefined" && window.location?.pathname === "/login") {
          const params = new URLSearchParams(window.location.search);
          const qRole = params.get("role");
          if (qRole && SUPPORTED_ROLES.includes(qRole)) {
            storageKey = `jssa_auth_${qRole}`;
          }
        }
        
        // If still not determined, find any first active valid session
        if (!storageKey) {
          for (const r of SUPPORTED_ROLES) {
            const raw = localStorage.getItem(`jssa_auth_${r}`);
            if (raw) {
              storageKey = `jssa_auth_${r}`;
              break;
            }
          }
        }
      }
    }

    if (!storageKey) return null;

    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);

    // Force logout old sessions that don't have isPasswordSet (except admin/superadmin/applicant/employee)
    if (
      !["admin", "superadmin", "applicant", "employee"].includes(parsed.role) &&
      typeof parsed.isPasswordSet === "undefined"
    ) {
      localStorage.removeItem(storageKey);
      return null;
    }

    if (
      !parsed ||
      !SUPPORTED_ROLES.includes(parsed.role) ||
      typeof parsed.identifier !== "string" ||
      !parsed.token
    ) {
      return null;
    }
    return /** @type {AuthSession} */ (parsed);
  } catch {
    return null;
  }
}

/**
 * Get all active sessions as a role-mapped object
 * @returns {Partial<Record<Role, AuthSession>>}
 */
export function getAllSessions() {
  migrateLegacySession();
  const sessions = {};
  for (const r of SUPPORTED_ROLES) {
    const s = getSession(r);
    if (s && s.token) {
      sessions[r] = s;
    }
  }
  return sessions;
}

/**
 * Save session under its role-specific key
 * @param {{ identifier: string, email?: string, phone?: string, role: Role, token: string, isPasswordSet?: boolean }} session
 */
export function setSession(session) {
  if (!session || !session.role || !SUPPORTED_ROLES.includes(session.role)) {
    console.error("[AUTH] Cannot set session: invalid role", session?.role);
    return;
  }

  const payload = {
    identifier: session.identifier,
    email: session.email,
    phone: session.phone,
    role: session.role,
    token: session.token,
    isPasswordSet: session.isPasswordSet,
    loginAt: Date.now(),
  };

  const key = `jssa_auth_${session.role}`;
  localStorage.setItem(key, JSON.stringify(payload));
  try {
    sessionStorage.setItem("jssa_active_role", session.role);
  } catch (e) {
    void e;
  }

  // Role-specific authentication change event + generic event with role detail
  window.dispatchEvent(new CustomEvent("jssa_auth_changed", { detail: { role: session.role, action: "login" } }));
  window.dispatchEvent(new CustomEvent(`jssa_auth_changed_${session.role}`, { detail: { action: "login" } }));
}

/**
 * Clear session for a specific role without affecting others
 * @param {Role} [role]
 */
export function clearSession(role) {
  const targetRole = role || getRoleFromPath(window.location?.pathname || "") || "admin";
  const key = `jssa_auth_${targetRole}`;
  localStorage.removeItem(key);
  try {
    if (sessionStorage.getItem("jssa_active_role") === targetRole) {
      sessionStorage.removeItem("jssa_active_role");
    }
  } catch (e) {
    void e;
  }

  window.dispatchEvent(new CustomEvent("jssa_auth_changed", { detail: { role: targetRole, action: "logout" } }));
  window.dispatchEvent(new CustomEvent(`jssa_auth_changed_${targetRole}`, { detail: { action: "logout" } }));
}

/**
 * @param {Role | undefined} role
 * @param {string} [employeeStatus]
 */
export function getLoginPathForRole(role) {
  if (role === "admin" || role === "staff") {
    return `/internal-login?role=${role}`;
  }
  return role ? `/login?role=${role}` : "/login";
}

export function roleHomePath(role, employeeStatus) {
  if (role === "admin" || role === "superadmin") return "/admin/dashboard";
  if (role === "applicant") return "/applicant/dashboard";
  if (role === "employee") {
    if (employeeStatus === "Resigned") return "/employee/profile";
    return "/employee/dashboard";
  }
  if (role === "cardHolder") return "/my-card";
  if (role === "staff") return "/staff/profile";
  if (role === "pharmacy") return "/pharmacy/dashboard";
  if (role === "doctor") return "/doctor/dashboard";
  if (role === "donor") return "/donor/dashboard";
  return "/";
}
