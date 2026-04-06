"use client";

import { FormEvent, useEffect, useState } from "react";

type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  saved_number: number | null;
  created_at: string;
  updated_at: string;
};

async function parseError(response: Response): Promise<string> {
  const payload = (await response.json().catch(() => null)) as
    | { error?: string }
    | null;
  return payload?.error ?? `Request failed (${response.status})`;
}

export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [numberInput, setNumberInput] = useState("");
  const [status, setStatus] = useState<string>("");
  const [statusType, setStatusType] = useState<"success" | "error" | "">("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  async function loadProfile() {
    const response = await fetch("/api/me", { method: "GET" });
    if (!response.ok) {
      if (response.status === 401) {
        setProfile(null);
        return;
      }
      throw new Error(await parseError(response));
    }

    const data = (await response.json()) as { profile: Profile };
    setProfile(data.profile);
    setNumberInput(
      data.profile.saved_number === null ? "" : String(data.profile.saved_number)
    );
  }

  useEffect(() => {
    loadProfile()
      .catch((error) => showStatus(`Failed to load profile: ${error.message}`, "error"))
      .finally(() => setInitialLoading(false));
  }, []);

  function showStatus(message: string, type: "success" | "error") {
    setStatus(message);
    setStatusType(type);
  }

  function clearStatus() {
    setStatus("");
    setStatusType("");
  }

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    clearStatus();

    try {
      const response = await fetch("/api/auth/sign-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error(await parseError(response));
      }

      await loadProfile();
      showStatus("Signed in.", "success");
    } catch (error) {
      showStatus(error instanceof Error ? error.message : "Sign in failed", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    clearStatus();

    try {
      const response = await fetch("/api/auth/sign-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error(await parseError(response));
      }

      showStatus("Account created. You can now sign in.", "success");
    } catch (error) {
      showStatus(error instanceof Error ? error.message : "Sign up failed", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveNumber(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;

    setLoading(true);
    clearStatus();

    try {
      const trimmed = numberInput.trim();
      const savedNumber = trimmed === "" ? null : Number(trimmed);
      if (savedNumber !== null && !Number.isInteger(savedNumber)) {
        throw new Error("Please enter a valid integer.");
      }

      const response = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ savedNumber }),
      });

      if (!response.ok) {
        throw new Error(await parseError(response));
      }

      const data = (await response.json()) as { profile: Profile };
      setProfile(data.profile);
      showStatus("Number saved.", "success");
    } catch (error) {
      showStatus(error instanceof Error ? error.message : "Save failed", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    setLoading(true);
    clearStatus();

    try {
      const response = await fetch("/api/auth/sign-out", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error(await parseError(response));
      }

      setProfile(null);
      setNumberInput("");
      showStatus("Signed out.", "success");
    } catch (error) {
      showStatus(error instanceof Error ? error.message : "Sign out failed", "error");
    } finally {
      setLoading(false);
    }
  }

  if (initialLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500 dark:text-gray-400">Loading...</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-start justify-center px-4 pt-24">
      <div className="w-full max-w-md">
        <h1 className="mb-8 text-center text-3xl font-bold tracking-tight">
          Account Number Demo
        </h1>

        {profile === null ? (
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <p className="mb-6 text-center text-gray-600 dark:text-gray-400">
              Sign in and save a number to your account.
            </p>

            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label htmlFor="email" className="mb-1 block text-sm font-medium">
                  Email
                </label>
                <input
                  id="email"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-1 block text-sm font-medium">
                  Password
                </label>
                <input
                  id="password"
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800"
                  placeholder="Min. 8 characters"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? "Working..." : "Sign In"}
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={(e) => {
                    const form = (e.target as HTMLElement).closest("form");
                    if (form && form.reportValidity()) {
                      handleSignUp(
                        new Event("submit", { cancelable: true }) as unknown as FormEvent<HTMLFormElement>
                      );
                    }
                  }}
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium transition hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800 disabled:opacity-50"
                >
                  {loading ? "Working..." : "Create Account"}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Signed in as <span className="font-medium text-gray-900 dark:text-gray-100">{profile.email}</span>
                </p>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={loading}
                  className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium transition hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800 disabled:opacity-50"
                >
                  Sign Out
                </button>
              </div>

              <div className="rounded-lg bg-gray-50 p-4 text-center dark:bg-gray-800">
                <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Saved Number
                </p>
                <p className="text-4xl font-bold tabular-nums">
                  {profile.saved_number === null ? (
                    <span className="text-gray-400 dark:text-gray-500">&mdash;</span>
                  ) : (
                    profile.saved_number
                  )}
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSaveNumber}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <label htmlFor="number" className="mb-1 block text-sm font-medium">
                Enter a number
              </label>
              <div className="flex gap-3">
                <input
                  id="number"
                  type="number"
                  value={numberInput}
                  onChange={(e) => setNumberInput(e.target.value)}
                  className="flex-1 rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800"
                  placeholder="e.g. 42"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        )}

        {status && (
          <p
            className={`mt-4 rounded-lg px-4 py-2 text-center text-sm ${
              statusType === "error"
                ? "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                : "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400"
            }`}
          >
            {status}
          </p>
        )}
      </div>
    </main>
  );
}
