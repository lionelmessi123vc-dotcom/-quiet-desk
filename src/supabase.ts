// Supabase student accounts (ready to activate).
// No keys in code: set VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY in
// Vercel env (see README + supabase/schema.sql). Without them the app
// stays in guest mode exactly as before — no crash, setup-pending note
// in Desk settings. The anon key is safe in the browser: Row Level
// Security (schema.sql) lets each student read/write ONLY their own
// user_data row. Never put the service_role key in the frontend.
import type { Session, SupabaseClient, User } from "@supabase/supabase-js";
import { exportUserData, importUserData, setSyncHandler } from "./api";

const url = (import.meta as any).env?.VITE_SUPABASE_URL as string | undefined;
const anonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabaseConfigured = Boolean(url && anonKey);
/* Lazy-loaded so guest mode / phones never pay the Supabase bundle
   cost until accounts are actually configured. */
let clientPromise: Promise<SupabaseClient> | null = null;
function getClient(): Promise<SupabaseClient | null> {
  if (!supabaseConfigured) return Promise.resolve(null);
  clientPromise ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(url!, anonKey!, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }));
  return clientPromise;
}

export type AccountState = {
  configured: boolean;
  user: User | null;
  syncStatus: "guest" | "loading" | "synced" | "saving" | "error";
  syncError: string | null;
};

let state: AccountState = {
  configured: supabaseConfigured, user: null,
  syncStatus: supabaseConfigured ? "loading" : "guest", syncError: null,
};
const listeners = new Set<(s: AccountState) => void>();
function emit(patch: Partial<AccountState>) {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn(state));
}
export function getAccountState(): AccountState { return state; }
export function onAccountChange(fn: (s: AccountState) => void): () => void {
  listeners.add(fn);
  fn(state);
  return () => listeners.delete(fn);
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let syncingFor: string | null = null;

async function pushNow() {
  const supabase = await getClient();
  if (!supabase || !state.user) return;
  emit({ syncStatus: "saving" });
  const { error } = await supabase.from("user_data").upsert({
    user_id: state.user.id,
    data: exportUserData(),
    updated_at: new Date().toISOString(),
  });
  if (error) emit({ syncStatus: "error", syncError: error.message });
  else emit({ syncStatus: "synced", syncError: null });
}
function schedulePush() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { void pushNow(); }, 1500);
}

async function onSignedIn(user: User, onDataChanged?: () => void) {
  const supabase = await getClient();
  if (!supabase || syncingFor === user.id) return;
  syncingFor = user.id;
  emit({ user, syncStatus: "loading", syncError: null });
  const { data, error } = await supabase
    .from("user_data").select("data").eq("user_id", user.id).maybeSingle();
  if (error) {
    emit({ syncStatus: "error", syncError: error.message });
    syncingFor = null;
    return;
  }
  // Load cloud data, merging any guest work from this device into it.
  importUserData((data?.data as any) ?? null);
  setSyncHandler(schedulePush);
  onDataChanged?.();
  await pushNow(); // writes merged result back (creates row on first login)
}

function onSignedOut() {
  syncingFor = null;
  if (saveTimer) clearTimeout(saveTimer);
  setSyncHandler(null);
  emit({ user: null, syncStatus: "guest", syncError: null });
  // Local guest copy stays on this device; signing back in re-merges.
}

/* Call once from App. onDataChanged = invalidate react-query caches
   after cloud data lands, so the UI shows the student's real desk. */
let started = false;
export function initAccounts(onDataChanged?: () => void) {
  if (started || !supabaseConfigured) return;
  started = true;
  void getClient().then((supabase) => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }: { data: { session: Session | null } }) => {
    if (data.session?.user) void onSignedIn(data.session.user, onDataChanged);
    else emit({ syncStatus: "guest" });
  });
  supabase.auth.onAuthStateChange((event, session) => {
    if ((event === "SIGNED_IN" || event === "TOKEN_REFRESHED") && session?.user) {
      if (state.user?.id !== session.user.id) void onSignedIn(session.user, onDataChanged);
    } else if (event === "SIGNED_OUT") onSignedOut();
    });
  });
}

export async function signUp(email: string, password: string): Promise<string | null> {
  const supabase = await getClient();
  if (!supabase) return "Accounts aren't set up yet.";
  const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
  if (error) return error.message;
  if (!data.session) return "Check your email to confirm your account, then sign in.";
  return null;
}
export async function signIn(email: string, password: string): Promise<string | null> {
  const supabase = await getClient();
  if (!supabase) return "Accounts aren't set up yet.";
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  return error ? error.message : null;
}
export async function deleteSyncedData(): Promise<string | null> {
  const supabase = await getClient();
  if (!supabase || !state.user) return "You are not signed in.";
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  setSyncHandler(null);
  const { error } = await supabase.from("user_data").delete().eq("user_id", state.user.id);
  if (error) { setSyncHandler(schedulePush); return error.message; }
  await supabase.auth.signOut();
  emit({ user: null, syncStatus: "guest", syncError: null });
  syncingFor = null;
  return null;
}
export async function signOut(): Promise<void> {
  const supabase = await getClient();
  if (!supabase) return;
  if (saveTimer) { clearTimeout(saveTimer); await pushNow(); }
  await supabase.auth.signOut();
}
