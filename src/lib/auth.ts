export interface TrueVitalsUser {
  id: string;
  fullName: string;
  email: string;
  role: "Patient" | "Doctor";
}

interface StoredAccount extends TrueVitalsUser {
  password: string;
}

const ACCOUNTS_KEY = "truevitals_accounts_v1";
const SESSION_KEY = "truevitals_session_v1";
export const AUTH_CHANGE_EVENT = "truevitals-auth-change";

function getStoredAccounts(): StoredAccount[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function saveStoredAccounts(accounts: StoredAccount[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function setSession(user: TrueVitalsUser | null): void {
  if (typeof window === "undefined") return;
  if (user) {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    window.localStorage.removeItem(SESSION_KEY);
  }
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function getCurrentUser(): TrueVitalsUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as TrueVitalsUser) : null;
  } catch {
    return null;
  }
}

export function signupUser(input: {
  fullName: string;
  email: string;
  password: string;
  role: "Patient" | "Doctor";
}): { ok: true; user: TrueVitalsUser } | { ok: false; error: string } {
  const fullName = input.fullName.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (fullName.length < 2) {
    return { ok: false, error: "Please enter your full name." };
  }
  if (!email.includes("@") || !email.includes(".")) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (password.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters." };
  }

  const accounts = getStoredAccounts();
  if (accounts.some((acc) => acc.email === email)) {
    return { ok: false, error: "An account with this email already exists." };
  }

  const newAccount: StoredAccount = {
    id: `tv_${Date.now()}`,
    fullName,
    email,
    password,
    role: input.role,
  };

  saveStoredAccounts([...accounts, newAccount]);
  const sessionUser: TrueVitalsUser = {
    id: newAccount.id,
    fullName: newAccount.fullName,
    email: newAccount.email,
    role: newAccount.role,
  };
  setSession(sessionUser);
  return { ok: true, user: sessionUser };
}

export function loginUser(input: {
  email: string;
  password: string;
}): { ok: true; user: TrueVitalsUser } | { ok: false; error: string } {
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  const accounts = getStoredAccounts();
  const match = accounts.find(
    (acc) => acc.email === email && acc.password === password
  );

  if (!match) {
    return {
      ok: false,
      error: "Invalid email or password. Create an account or use Demo Sign In.",
    };
  }

  const sessionUser: TrueVitalsUser = {
    id: match.id,
    fullName: match.fullName,
    email: match.email,
    role: match.role,
  };
  setSession(sessionUser);
  return { ok: true, user: sessionUser };
}

export function loginDemoUser(role: "Patient" | "Doctor" = "Patient"): TrueVitalsUser {
  const demoUser: TrueVitalsUser =
    role === "Doctor"
      ? {
          id: "tv_demo_doctor",
          fullName: "Dr. Aarav Sharma",
          email: "doctor@truevitals.ai",
          role: "Doctor",
        }
      : {
          id: "tv_demo_patient",
          fullName: "Hirendra Bhatta",
          email: "patient@truevitals.ai",
          role: "Patient",
        };
  setSession(demoUser);
  return demoUser;
}

export function logoutUser(): void {
  setSession(null);
}
