import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getPlanAccess, getVisibleProfileIds } from "@/lib/ratna-data";

export interface DemoMessage {
  id: string;
  profileId: string;
  from: "me" | "them";
  text: string;
  createdAt: string;
}

export interface DemoUser {
  id: string;
  profileId: string;
  fullName: string;
  age: number;
  gender: "Male" | "Female";
  dateOfBirth: string;
  religion: string;
  community: string;
  subCaste: string;
  maritalStatus: string;
  height: string;
  city: string;
  state: string;
  country: string;
  education: string;
  occupation: string;
  company: string;
  income: string;
  mobile: string;
  whatsapp: string;
  email: string;
  creator: string;
  passwordSalt: string;
  passwordHash: string;
  cvName: string | null;
  cvStatus: "Uploaded" | "Not Uploaded";
  biodataStatus: "Received" | "Pending";
  completion: number;
  details: Record<string, string>;
  membershipPlanId: string | null;
  membershipActivatedAt: string | null;
  viewedProfileIds: string[];
  shortlistedIds: string[];
  interestsSent: string[];
  messages?: DemoMessage[];
  createdAt: string;
}

export interface DemoSession {
  role: "user" | "developer";
  userId: string | null;
}

export interface SubscriptionRecord {
  id: string;
  userId: string;
  planId: string;
  createdAt: string;
  action: "activated" | "reset";
}

interface PersistedState {
  users: DemoUser[];
  subscriptionHistory: SubscriptionRecord[];
}

interface DemoState extends PersistedState {
  session: DemoSession | null;
  hydrated: boolean;
  filters: MatchFilters;
}

export interface RegistrationInput {
  fullName: string;
  age: number;
  gender: "Male" | "Female";
  dateOfBirth: string;
  religion: string;
  community: string;
  subCaste: string;
  maritalStatus: string;
  height: string;
  city: string;
  state: string;
  country: string;
  education: string;
  occupation: string;
  company: string;
  income: string;
  mobile: string;
  whatsapp: string;
  email: string;
  creator: string;
  password: string;
  cvName: string | null;
}

export interface MatchFilters {
  gender: string;
  minAge: number;
  maxAge: number;
  religion: string;
  community: string;
  location: string;
}

const EMPTY_FILTERS: MatchFilters = { gender: "", minAge: 22, maxAge: 36, religion: "", community: "", location: "" };

const DATA_KEY = "ratna-matrimony-demo-v1";
const SESSION_KEY = "ratna-matrimony-session-v1";

function demoUser(): DemoUser {
  return {
    id: "demo-meera",
    profileId: "RTN-10519",
    fullName: "Meera Iyer",
    age: 28,
    gender: "Female",
    dateOfBirth: "1998-06-14",
    religion: "Hindu",
    community: "Tamil Iyer",
    subCaste: "",
    maritalStatus: "Never married",
    height: "5' 3\"",
    city: "Chennai",
    state: "Tamil Nadu",
    country: "India",
    education: "MSc, University of Madras",
    occupation: "UX Researcher",
    company: "Design Studio",
    income: "₹14–20 lakh",
    mobile: "+91 90000 10019",
    whatsapp: "",
    email: "meera@example.demo",
    creator: "Self",
    passwordSalt: "",
    passwordHash: "",
    cvName: null,
    cvStatus: "Not Uploaded",
    biodataStatus: "Pending",
    completion: 60,
    details: {},
    membershipPlanId: null,
    membershipActivatedAt: null,
    viewedProfileIds: [],
    shortlistedIds: [],
    interestsSent: [],
    messages: [],
    createdAt: "2026-01-10T09:30:00.000Z",
  };
}

function initialPersistedState(): PersistedState {
  return { users: [demoUser()], subscriptionHistory: [] };
}

export function canViewCompleteProfile(user: DemoUser, profileId: string): boolean {
  return getVisibleProfileIds(user.membershipPlanId, user.profileId).includes(profileId);
}

export function getCompletionFromDetails(details: Record<string, string>): number {
  const completed = Object.values(details).filter((value) => value.trim().length > 0).length;
  return Math.min(100, 40 + Math.round((completed / 12) * 60));
}

async function digestPassword(password: string, salt: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations: 120_000, hash: "SHA-256" }, key, 256);
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function makeId(): string {
  return `rtn-${crypto.randomUUID().slice(0, 8)}`;
}

function persist(next: DemoState) {
  const data: PersistedState = { users: next.users, subscriptionHistory: next.subscriptionHistory };
  localStorage.setItem(DATA_KEY, JSON.stringify(data));
  if (next.session) localStorage.setItem(SESSION_KEY, JSON.stringify(next.session));
  else localStorage.removeItem(SESSION_KEY);
}

interface DemoContextValue extends DemoState {
  currentUser: DemoUser | null;
  cvFiles: ReadonlyMap<string, File>;
  register: (input: RegistrationInput, cvFile: File | null) => Promise<DemoUser>;
  login: (identifier: string, password: string) => Promise<boolean>;
  resetPassword: (email: string, password: string) => Promise<boolean>;
  enterDemoUser: () => void;
  enterDemoDeveloper: () => void;
  logout: () => void;
  updateUser: (userId: string, changes: Partial<DemoUser>) => void;
  openProfile: (profileId: string) => boolean;
  toggleShortlist: (profileId: string) => void;
  sendInterest: (profileId: string) => void;
  sendMessage: (profileId: string, text: string) => void;
  activatePlan: (userId: string, planId: string) => void;
  resetMembership: (userId: string) => void;
  resetViewCount: (userId: string) => void;
  resetAllDemoData: () => void;
  setFilters: (filters: MatchFilters) => void;
  replaceCvFile: (userId: string, file: File | null) => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>({
    ...initialPersistedState(),
    session: null,
    hydrated: false,
    filters: EMPTY_FILTERS,
  });
  const [cvFiles, setCvFiles] = useState<Map<string, File>>(() => new Map());

  useEffect(() => {
    let restored = initialPersistedState();
    try {
      const saved = localStorage.getItem(DATA_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PersistedState>;
        if (Array.isArray(parsed.users) && Array.isArray(parsed.subscriptionHistory)) {
          restored = { users: parsed.users, subscriptionHistory: parsed.subscriptionHistory };
        }
      }
    } catch {
      localStorage.removeItem(DATA_KEY);
    }
    let session: DemoSession | null = null;
    try {
      const rawSession = localStorage.getItem(SESSION_KEY);
      if (rawSession) {
        const candidate = JSON.parse(rawSession) as DemoSession;
        if (candidate.role === "developer" || (candidate.role === "user" && restored.users.some((user) => user.id === candidate.userId))) session = candidate;
      }
    } catch {
      localStorage.removeItem(SESSION_KEY);
    }
    if (restored.users.length === 0) restored = initialPersistedState();
    const next: DemoState = { ...restored, session, hydrated: true, filters: EMPTY_FILTERS };
    persist(next);
    setState(next);

    const onStorage = (event: StorageEvent) => {
      if (event.key !== DATA_KEY || !event.newValue) return;
      try {
        const latest = JSON.parse(event.newValue) as PersistedState;
        if (Array.isArray(latest.users) && Array.isArray(latest.subscriptionHistory)) {
          setState((current) => ({ ...current, ...latest }));
        }
      } catch {
        // Ignore an incomplete write from another tab; the local demo remains available.
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const commit = useCallback((changes: Partial<DemoState>) => {
    setState((current) => {
      const next = { ...current, ...changes };
      persist(next);
      return next;
    });
  }, []);

  const register = useCallback(async (input: RegistrationInput, cvFile: File | null) => {
    const email = input.email.trim().toLowerCase();
    if (state.users.some((user) => user.email.toLowerCase() === email || user.mobile.replace(/\D/g, "") === input.mobile.replace(/\D/g, ""))) {
      throw new Error("An account with that email or mobile number already exists. Please sign in instead.");
    }
    const salt = crypto.randomUUID();
    const passwordHash = await digestPassword(input.password, salt);
    const user: DemoUser = {
      id: makeId(),
      profileId: `RTN-${Math.floor(10000 + Math.random() * 89999)}`,
      fullName: input.fullName.trim(),
      age: input.age,
      gender: input.gender,
      dateOfBirth: input.dateOfBirth,
      religion: input.religion,
      community: input.community,
      subCaste: input.subCaste,
      maritalStatus: input.maritalStatus,
      height: input.height,
      city: input.city,
      state: input.state,
      country: input.country,
      education: input.education,
      occupation: input.occupation,
      company: input.company,
      income: input.income,
      mobile: input.mobile.trim(),
      whatsapp: input.whatsapp.trim(),
      email,
      creator: input.creator,
      passwordSalt: salt,
      passwordHash,
      cvName: input.cvName,
      cvStatus: input.cvName ? "Uploaded" : "Not Uploaded",
      biodataStatus: input.cvName ? "Received" : "Pending",
      completion: 40,
      details: {},
      membershipPlanId: null,
      membershipActivatedAt: null,
      viewedProfileIds: [],
      shortlistedIds: [],
      interestsSent: [],
      messages: [],
      createdAt: new Date().toISOString(),
    };
    const nextUsers = [...state.users, user];
    if (cvFile) setCvFiles((files) => new Map(files).set(user.id, cvFile));
    commit({ users: nextUsers, session: { role: "user", userId: user.id } });
    return user;
  }, [commit, state.users]);

  const login = useCallback(async (identifier: string, password: string) => {
    const normalized = identifier.trim().toLowerCase();
    const user = state.users.find((candidate) => candidate.email.toLowerCase() === normalized || candidate.mobile.replace(/\D/g, "") === identifier.replace(/\D/g, ""));
    if (!user || !user.passwordSalt || !user.passwordHash) return false;
    const attempt = await digestPassword(password, user.passwordSalt);
    if (attempt !== user.passwordHash) return false;
    commit({ session: { role: "user", userId: user.id } });
    return true;
  }, [commit, state.users]);

  const resetPassword = useCallback(async (email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    const user = state.users.find((candidate) => candidate.email.toLowerCase() === normalized);
    if (!user || !password) return false;
    const salt = crypto.randomUUID();
    const passwordHash = await digestPassword(password, salt);
    const users = state.users.map((candidate) => candidate.id === user.id ? { ...candidate, passwordSalt: salt, passwordHash } : candidate);
    commit({ users });
    return true;
  }, [commit, state.users]);

  const enterDemoUser = useCallback(() => commit({ session: { role: "user", userId: "demo-meera" } }), [commit]);
  const enterDemoDeveloper = useCallback(() => commit({ session: { role: "developer", userId: null } }), [commit]);
  const logout = useCallback(() => commit({ session: null }), [commit]);

  const updateUser = useCallback((userId: string, changes: Partial<DemoUser>) => {
    const users = state.users.map((user) => user.id === userId ? { ...user, ...changes } : user);
    commit({ users });
  }, [commit, state.users]);

  const openProfile = useCallback((profileId: string) => {
    const user = state.session?.role === "user" ? state.users.find((candidate) => candidate.id === state.session?.userId) : null;
    if (!user) return state.session?.role === "developer" || getVisibleProfileIds(null).includes(profileId);
    if (!canViewCompleteProfile(user, profileId)) return false;
    if (!user.viewedProfileIds.includes(profileId)) updateUser(user.id, { viewedProfileIds: [...user.viewedProfileIds, profileId] });
    return true;
  }, [state.session, state.users, updateUser]);

  const toggleShortlist = useCallback((profileId: string) => {
    const user = state.users.find((candidate) => candidate.id === state.session?.userId);
    if (!user) return;
    const shortlistedIds = user.shortlistedIds.includes(profileId) ? user.shortlistedIds.filter((id) => id !== profileId) : [...user.shortlistedIds, profileId];
    updateUser(user.id, { shortlistedIds });
  }, [state.session, state.users, updateUser]);

  const sendInterest = useCallback((profileId: string) => {
    const user = state.users.find((candidate) => candidate.id === state.session?.userId);
    if (!user || user.interestsSent.includes(profileId)) return;
    updateUser(user.id, { interestsSent: [...user.interestsSent, profileId] });
  }, [state.session, state.users, updateUser]);

  const sendMessage = useCallback((profileId: string, text: string) => {
    const trimmed = text.trim();
    const user = state.users.find((candidate) => candidate.id === state.session?.userId);
    if (!trimmed || !user) return;
    if (!getPlanAccess(user.membershipPlanId).canMessage) return;
    if (!canViewCompleteProfile(user, profileId)) return;
    const message: DemoMessage = { id: makeId(), profileId, from: "me", text: trimmed, createdAt: new Date().toISOString() };
    updateUser(user.id, { messages: [...(user.messages ?? []), message] });
  }, [state.session, state.users, updateUser]);

  const activatePlan = useCallback((userId: string, planId: string) => {
    const user = state.users.find((candidate) => candidate.id === userId);
    if (!user) return;
    const users = state.users.map((candidate) => candidate.id === userId ? { ...candidate, membershipPlanId: planId, membershipActivatedAt: new Date().toISOString() } : candidate);
    const record: SubscriptionRecord = { id: makeId(), userId, planId, createdAt: new Date().toISOString(), action: "activated" };
    commit({ users, subscriptionHistory: [record, ...state.subscriptionHistory] });
  }, [commit, state.subscriptionHistory, state.users]);

  const resetMembership = useCallback((userId: string) => {
    const user = state.users.find((candidate) => candidate.id === userId);
    if (!user) return;
    const users = state.users.map((candidate) => candidate.id === userId ? { ...candidate, membershipPlanId: null, membershipActivatedAt: null } : candidate);
    const record: SubscriptionRecord = { id: makeId(), userId, planId: user.membershipPlanId ?? "free", createdAt: new Date().toISOString(), action: "reset" };
    commit({ users, subscriptionHistory: [record, ...state.subscriptionHistory] });
  }, [commit, state.subscriptionHistory, state.users]);

  const resetViewCount = useCallback((userId: string) => updateUser(userId, { viewedProfileIds: [] }), [updateUser]);

  const setFilters = useCallback((filters: MatchFilters) => setState((current) => ({ ...current, filters })), []);
  const replaceCvFile = useCallback((userId: string, file: File | null) => {
    setCvFiles((files) => {
      const next = new Map(files);
      if (file) next.set(userId, file);
      else next.delete(userId);
      return next;
    });
    const user = state.users.find((candidate) => candidate.id === userId);
    if (user) updateUser(userId, { cvName: file?.name ?? null, cvStatus: file ? "Uploaded" : "Not Uploaded", biodataStatus: file ? "Received" : "Pending" });
  }, [state.users, updateUser]);

  const resetAllDemoData = useCallback(() => {
    const next: DemoState = { ...initialPersistedState(), session: null, hydrated: true, filters: EMPTY_FILTERS };
    setCvFiles(new Map());
    persist(next);
    setState(next);
  }, []);

  const currentUser = useMemo(() => state.users.find((user) => user.id === state.session?.userId) ?? null, [state.session, state.users]);
  const value = useMemo<DemoContextValue>(() => ({
    ...state, currentUser, cvFiles, register, login, resetPassword, enterDemoUser, enterDemoDeveloper, logout, updateUser,
    openProfile, toggleShortlist, sendInterest, sendMessage, activatePlan, resetMembership, resetViewCount, resetAllDemoData, setFilters, replaceCvFile,
  }), [state, currentUser, cvFiles, register, login, resetPassword, enterDemoUser, enterDemoDeveloper, logout, updateUser, openProfile, toggleShortlist, sendInterest, sendMessage, activatePlan, resetMembership, resetViewCount, resetAllDemoData, setFilters, replaceCvFile]);

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("useDemo must be used inside DemoProvider");
  return value;
}