"use client";

import { deleteAccount, updateProfile } from "@/lib/actions/account";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Trash2, AlertCircle, X, Save, Eye, EyeOff, Settings } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslation } from "react-i18next";

import type { AgentRow } from "@/components/agents/agent-utils";
import { AgentLabel } from "@/components/agents/agent-label";
import { PositionsBrowser } from "@/components/agents/positions-browser";

type DashboardTab = "profile" | "favorites" | "positions";
const tabEvent = "dashboard-tab-change";
function readStoredTab(): DashboardTab {
  try {
    const value = localStorage.getItem("dashboard.activeTab");
    if (value === "favorites" || value === "positions") return value;
  } catch { /* Storage may be unavailable. */ }
  return "profile";
}
function subscribeToTab(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(tabEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(tabEvent, onChange);
  };
}
function storeTab(tab: DashboardTab) {
  try {
    if (localStorage.getItem("dashboard.activeTab") === tab) return;
    localStorage.setItem("dashboard.activeTab", tab);
    window.dispatchEvent(new Event(tabEvent));
  } catch { /* The URL still works without storage. */ }
}

/** Only the fields this page displays, taken from the server-verified session. */
export interface DashboardUser {
  id: string;
  email: string | null;
  createdAt: string | null;
  name: string | null;
}

export function DashboardClient({ lng, user, favorites = [], initialPositions }: { lng: string; user: DashboardUser; favorites?: AgentRow[]; initialPositions?: { view: "white" | "black"; page: number; perPage: number; rows: AgentRow[]; total: number; favoriteIds: number[]; counts: { white: number; black: number }; initialPages?: Partial<Record<"white" | "black", { page: number; perPage: number; rows: AgentRow[]; total: number }>>; initialExtra?: Array<{ view: "white" | "black"; page: number; perPage: number; rows: AgentRow[]; total: number }> } }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [settingsErrors, setSettingsErrors] = useState<string[]>([]);
  const [settingsSuccess, setSettingsSuccess] = useState(false);
  const [settingsWarning, setSettingsWarning] = useState<string | null>(null);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { t } = useTranslation();
  const [favList, setFavList] = useState<AgentRow[]>(favorites);
  const [favView, setFavView] = useState<"w" | "b">("w");

  const storedTab = useSyncExternalStore(subscribeToTab, readStoredTab, () => "profile" as const);
  const tabParam = searchParams.get("tab");
  const urlTab = tabParam === "profile" || tabParam === "favorites" || tabParam === "positions" ? tabParam : null;
  const activeTab = urlTab ?? storedTab;

  function selectTab(tab: DashboardTab) {
    storeTab(tab);
    const next = new URLSearchParams(searchParams.toString());
    next.set("tab", tab);
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  useEffect(() => {
    if (urlTab) storeTab(urlTab);
  }, [urlTab]);

  const displayName = user.name?.trim() || user.email || "";

  const handleDeleteClick = () => setShowConfirm(true);
  const handleCancelDelete = () => setShowConfirm(false);

  const handleConfirmDelete = async () => {
    try {
      const result = await deleteAccount();
      if (result.error) {
        setError(result.error);
      } else if (result.redirect) {
        router.push(`/${lng}${result.redirect}`);
      }
    } catch (deleteError) {
      console.error("Error deleting account:", deleteError);
      setError(t("dashboard.errors.deleteUnexpected"));
    }
  };

  const handleSettingsSubmit = async (formData: FormData) => {
    setIsUpdatingProfile(true);
    setSettingsError(null);
    setSettingsErrors([]);
    setSettingsSuccess(false);
    setSettingsWarning(null);

    const password = (formData.get("password") as string)?.trim();
    const passwordConfirm = (formData.get("passwordConfirm") as string)?.trim();
    const currentPassword = (formData.get("currentPassword") as string)?.trim();

    if (!password) {
      formData.delete("password");
    }
    if (!passwordConfirm) {
      formData.delete("passwordConfirm");
    }
    if (!currentPassword) {
      formData.delete("currentPassword");
    }

    try {
      const result = await updateProfile(formData);
      if (result.error) {
        setSettingsError(result.error);
      } else if (result.errors) {
        setSettingsErrors(result.errors);
      } else if (result.success) {
        if (result.warning) {
          setSettingsWarning(result.warning);
        }
        setSettingsSuccess(true);
        // The displayed profile comes from the server now, so it has to be
        // refetched for an edited name to show up without a manual reload.
        router.refresh();
        setTimeout(() => {
          setShowSettings(false);
          setSettingsSuccess(false);
          setSettingsWarning(null);
        }, result.warning ? 4000 : 2000);
      }
    } catch (updateError) {
      console.error("Error updating profile:", updateError);
      setSettingsError(t("dashboard.profileTab.unexpectedError", "An unexpected error occurred"));
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const openSettings = () => {
    setShowSettings(true);
    setSettingsError(null);
    setSettingsErrors([]);
    setSettingsSuccess(false);
    setSettingsWarning(null);
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  return (
    <div className="space-y-8">
      {error && (
        <div className="alert alert-error shadow-lg rounded-2xl">
          <AlertCircle className="h-5 w-5" />
          <span className="font-medium">{error}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => setError(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {/* Tabs header */}
      <div className="tabs tabs-boxed w-fit bg-base-200/50 backdrop-blur-sm p-2 rounded-2xl shadow-lg">
        <button
          className={`tab text-base font-bold ${activeTab === "profile" ? "tab-active" : ""}`}
          onClick={() => selectTab("profile")}
        >
          {t("dashboard.profile", "Profile")}
        </button>
        <button
          className={`tab text-base font-bold ${activeTab === "favorites" ? "tab-active" : ""}`}
          onClick={() => selectTab("favorites")}
        >
          {t("dashboard.favorites", "Favorites")}
        </button>
        <button
          className={`tab text-base font-bold ${activeTab === "positions" ? "tab-active" : ""}`}
          onClick={() => selectTab("positions")}
        >
          {t("positions.title", "Positions")}
        </button>
      </div>

      {/* Tab panels */}
      {activeTab === "profile" && (
        <div className="space-y-8">
          {/* Account quick stats + settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="stat bg-base-100 shadow-xl border border-base-content/5 rounded-[2rem] hover:shadow-2xl transition-shadow duration-300">
              <div className="stat-title font-bold">{t("dashboard.profileTab.emailLabel", "Email")}</div>
              <div className="stat-value text-primary text-xl break-words">{user.email}</div>
              <div className="stat-desc">{t("dashboard.profileTab.emailDesc", "Primary contact address")}</div>
            </div>
            <div className="stat bg-base-100 shadow-xl border border-base-content/5 rounded-[2rem] hover:shadow-2xl transition-shadow duration-300">
              <div className="stat-title font-bold">{t("dashboard.profileTab.memberSince", "Member Since")}</div>
              <div className="stat-value text-info text-2xl">
                {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : t("dashboard.profileTab.memberSinceUnknown", "Unknown")}
              </div>
              <div className="stat-desc">{t("dashboard.profileTab.memberSinceDesc", "Welcome back!")}</div>
            </div>
            <div className="card bg-base-100 shadow-xl border border-base-content/5 rounded-[2rem] md:col-span-2 hover:shadow-2xl transition-shadow duration-300">
              <div className="card-body">
                <button className="btn btn-primary btn-lg rounded-full" onClick={openSettings}>
                  <Settings className="h-5 w-5 mr-2" />
                  {t("dashboard.settings", "Settings")}
                </button>
              </div>
            </div>
          </div>

          {/* Profile info */}
          <div className="card bg-base-100 shadow-xl border border-base-content/5 rounded-[2rem] hover:shadow-2xl transition-shadow duration-300">
            <div className="card-body p-8 md:p-10">
              <h2 className="card-title text-2xl md:text-3xl font-black tracking-tight">{t("dashboard.profile", "Profile")}</h2>
              <p className="text-base-content/70 text-lg">{t("dashboard.profileTab.manageIntro", "Manage your personal information and preferences.")}</p>
              <div className="mt-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4 bg-base-200/50 rounded-2xl">
                  <span className="text-base-content/70 font-bold">{t("dashboard.profileTab.name", "Name")}</span>
                  <span className="font-medium break-words text-lg">{displayName}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4 bg-base-200/50 rounded-2xl">
                  <span className="text-base-content/70 font-bold">{t("dashboard.profileTab.emailLabel", "Email")}</span>
                  <span className="font-medium break-all text-lg">{user.email}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4 bg-base-200/50 rounded-2xl">
                  <span className="text-base-content/70 font-bold">{t("dashboard.profileTab.userId", "User ID")}</span>
                  <span className="font-mono text-sm break-all opacity-70">{user.id}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Danger zone */}
          <div className="card bg-error/5 shadow-xl border border-error/20 rounded-[2rem] hover:shadow-2xl transition-shadow duration-300">
            <div className="card-body p-8 md:p-10">
              <h2 className="card-title text-2xl md:text-3xl font-black tracking-tight text-error">{t("dashboard.profileTab.dangerTitle", "Danger Zone")}</h2>
              <p className="text-base-content/70 text-lg">{t("dashboard.profileTab.dangerDesc", "Delete your account and all associated data.")}</p>
              <button className="btn btn-error btn-lg rounded-full mt-4" onClick={handleDeleteClick}>
                <Trash2 className="h-5 w-5 mr-2" />
                {t("dashboard.profileTab.delete", "Delete Account")}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "favorites" && (
        <div className="card bg-base-100 shadow-xl border border-base-content/5 rounded-[2rem] hover:shadow-2xl transition-shadow duration-300">
          <div className="card-body p-8 md:p-10">
            <h2 className="card-title text-2xl md:text-3xl font-black tracking-tight mb-6">{t("dashboard.favorites", "Favorites")}</h2>
            {(() => {
              const white = favList.filter((a) => a.color === "w");
              const black = favList.filter((a) => a.color === "b");
              const countW = white.length;
              const countB = black.length;
              const items = (favView === "w" ? white : black).slice(0, 100);
              if (favList.length === 0) {
                return (
                  <div className="card bg-base-200/50 backdrop-blur-sm border border-base-content/5 p-8 md:p-12 text-center rounded-2xl">
                    <p className="text-lg md:text-xl text-base-content/70 font-medium">
                      {t("dashboard.favoritesEmpty", "No favorites yet. Browse positions to add some.")}
                    </p>
                  </div>
                );
              }
              return (
                <>
                  <div className="w-fit mb-6 flex gap-3">
                    <button
                      className={`btn btn-lg rounded-full font-bold ${favView === "w" ? "btn-primary text-primary-content" : "btn-outline"}`}
                      onClick={() => setFavView("w")}
                      type="button"
                    >
                      {t("playPage.white", "White")}
                      <span className="ml-2 badge badge-ghost">{countW}</span>
                    </button>
                    <button
                      className={`btn btn-lg rounded-full font-bold ${favView === "b" ? "btn-primary text-primary-content" : "btn-outline"}`}
                      onClick={() => setFavView("b")}
                      type="button"
                    >
                      {t("playPage.black", "Black")}
                      <span className="ml-2 badge badge-ghost">{countB}</span>
                    </button>
                  </div>
                  {items.length === 0 ? (
                    <div className="card bg-base-200/50 backdrop-blur-sm border border-base-content/5 p-8 md:p-12 text-center rounded-2xl">
                      <p className="text-lg md:text-xl text-base-content/70 font-medium">
                        {t("dashboard.favoritesSideEmpty", { defaultValue: "No favorites for this side yet." })}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3 max-h-[32rem] overflow-auto pr-2">
                      {items.map((a) => (
                        <a
                          key={`fav-${a.id}`}
                          className="inline-block align-middle link link-primary hover:scale-105 transition-transform duration-200"
                          href={`/${lng}/results/player/${a.id}`}
                          title={`${a.color}-${a.sp_id}`}
                        >
                          <AgentLabel
                            agent={a}
                            isFavorited
                            onFavoriteChange={(agentId, isFav) => {
                              if (!isFav) setFavList((prev) => prev.filter((x) => x.id !== agentId));
                            }}
                          />
                        </a>
                      ))}
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}

      {activeTab === "positions" && (
        <div className="card bg-base-100 shadow-xl border border-base-content/5 rounded-[2rem] hover:shadow-2xl transition-shadow duration-300">
          <div className="card-body p-8 md:p-10">
            <h2 className="card-title text-2xl md:text-3xl font-black tracking-tight mb-6">{t("positions.title", "Positions")}</h2>
            <PositionsBrowser
              lng={lng}
              initial={initialPositions}
              onFavoriteToggle={(agent, isFav) => {
                setFavList((prev) => {
                  const exists = prev.some((x) => x.id === agent.id);
                  if (isFav) {
                    if (exists) return prev;
                    // Prepend so newest appears first
                    return [agent, ...prev];
                  }
                  // remove
                  return prev.filter((x) => x.id !== agent.id);
                });
              }}
            />
          </div>
        </div>
      )}

      {showConfirm && (
        <div className="modal modal-open">
          <div className="modal-box rounded-[2rem] shadow-2xl border border-base-content/10">
            <h3 className="font-black text-2xl tracking-tight">{t("dashboard.profileTab.deleteConfirmTitle", "Confirm Account Deletion")}</h3>
            <p className="py-6 text-base-content/70 text-lg">
              {t("dashboard.profileTab.deleteConfirmBody", "This action will permanently remove your account and data. This cannot be undone.")}
            </p>
            <div className="modal-action gap-3">
              <button className="btn btn-ghost btn-lg rounded-full" onClick={handleCancelDelete}>
                {t("dashboard.profileTab.cancel", "Cancel")}
              </button>
              <button className="btn btn-error btn-lg rounded-full" onClick={handleConfirmDelete}>
                <Trash2 className="h-5 w-5 mr-2" />
                {t("dashboard.profileTab.delete", "Delete Account")}
              </button>
            </div>
          </div>
        </div>
      )}

      {showSettings && (
        <div className="modal modal-open">
          <div className="modal-box max-w-2xl rounded-[2rem] shadow-2xl border border-base-content/10">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl md:text-3xl font-black tracking-tight">{t("dashboard.profileTab.accountSettings", "Account Settings")}</h2>
              <button className="btn btn-ghost btn-sm btn-circle" onClick={() => setShowSettings(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            {settingsError && (
              <div className="alert alert-error shadow-lg rounded-2xl mb-6">
                <AlertCircle className="h-5 w-5" />
                <span className="font-medium">{settingsError}</span>
              </div>
            )}

            {settingsWarning && (
              <div className="alert alert-warning shadow-lg rounded-2xl mb-6">
                <AlertCircle className="h-5 w-5" />
                <span className="font-medium">{settingsWarning}</span>
              </div>
            )}

            {settingsSuccess && (
              <div className="alert alert-success shadow-lg rounded-2xl mb-6">
                <AlertCircle className="h-5 w-5" />
                <span className="font-medium">{t("dashboard.profileTab.profileUpdated", "Profile updated.")}</span>
              </div>
            )}

            {settingsErrors.length > 0 && (
              <div className="alert alert-error shadow-lg rounded-2xl mb-6">
                <AlertCircle className="h-5 w-5" />
                <div>
                  <ul className="list-disc ml-4">
                    {settingsErrors.map((message, index) => (
                      <li key={index} className="font-medium">{message}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <form action={handleSettingsSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-bold text-base-content/90 mb-2">
                  {t("dashboard.profileTab.name", "Name")}
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  defaultValue={user.name ?? ""}
                  className="input input-bordered input-lg w-full cursor-not-allowed bg-base-200 rounded-2xl"
                  required
                  readOnly
                />
              </div>

              <div className="divider font-bold">{t("dashboard.profileTab.changePassword", "Change Password (Optional)")}</div>

              <div>
                <label htmlFor="currentPassword" className="block text-sm font-bold text-base-content/90 mb-2">
                  {t("dashboard.profileTab.currentPassword", "Current Password")}
                </label>
                <div className="relative">
                  <input
                    id="currentPassword"
                    type={showCurrentPassword ? "text" : "password"}
                    name="currentPassword"
                    placeholder={t("dashboard.profileTab.currentPasswordPlaceholder", "Enter current password")}
                    className="input input-bordered input-lg w-full pr-12 rounded-2xl"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center pr-4 text-base-content/60 hover:text-base-content"
                  >
                    {showCurrentPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-bold text-base-content/90 mb-2">
                  {t("dashboard.profileTab.newPassword", "New Password")}
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showNewPassword ? "text" : "password"}
                    name="password"
                    placeholder={t("dashboard.profileTab.newPasswordPlaceholder", "Enter new password")}
                    className="input input-bordered input-lg w-full pr-12 rounded-2xl"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center pr-4 text-base-content/60 hover:text-base-content"
                  >
                    {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="passwordConfirm" className="block text-sm font-bold text-base-content/90 mb-2">
                  {t("dashboard.profileTab.confirmNewPassword", "Confirm New Password")}
                </label>
                <div className="relative">
                  <input
                    id="passwordConfirm"
                    type={showConfirmPassword ? "text" : "password"}
                    name="passwordConfirm"
                    placeholder={t("dashboard.profileTab.confirmNewPasswordPlaceholder", "Confirm new password")}
                    className="input input-bordered input-lg w-full pr-12 rounded-2xl"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center pr-4 text-base-content/60 hover:text-base-content"
                  >
                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div className="flex gap-4 pt-6">
                <button type="submit" className="btn btn-primary btn-lg rounded-full flex-1" disabled={isUpdatingProfile}>
                  {isUpdatingProfile ? (
                    <span className="loading loading-spinner loading-md"></span>
                  ) : (
                    <Save className="h-5 w-5 mr-2" />
                  )}
                  {isUpdatingProfile
                    ? t("dashboard.profileTab.submitting", "Updating...")
                    : t("dashboard.profileTab.submit", "Update Profile")}
                </button>
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="btn btn-ghost btn-lg rounded-full"
                  disabled={isUpdatingProfile}
                >
                  {t("dashboard.profileTab.cancel", "Cancel")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
