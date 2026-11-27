import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import {
  onAuthStateChanged,
  User as FirebaseUser,
  signOut,
} from "firebase/auth";
import { auth } from "../config/firebase";
import { User, Role } from "../types";
import apiClient from "../api/axios";
import { CompanyService } from "../api/CompanyService";
import {
  DEMO_USER,
  isDemoModeActive,
  setDemoModeActive,
} from "../mock/demoData";

interface ProfileUpdateData {
  displayName?: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  companyName?: string;
  companyRole?: string;
  employeeId?: string;
  dateOfBirth?: string;
  photoURL?: string;
}

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userData: User | null;
  role: Role | null;
  loading: boolean;
  logout: () => Promise<void>;
  refreshUserData: () => Promise<void>;
  saveDisplayName: (displayName: string) => Promise<void>;
  updateProfile: (data: ProfileUpdateData) => Promise<void>;
  hasRole: (allowedRoles: Role[]) => boolean;
  isDemoMode: boolean;
  enterDemoMode: () => void;
  exitDemoMode: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const roleHierarchy: Record<Role, number> = {
  system_service_account: 5,
  super_admin: 4,
  head_office: 3,
  system_integrator: 2,
  end_user: 1,
};

// ─── Lightweight localStorage session cache ──────────────────────────────────
const CACHE_KEY = "fyrlinc_ucache_v1";

function readCachedUser(): User | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const c: User = JSON.parse(raw);
    if (!c?.uid || !c?.role) return null;
    return c;
  } catch {
    return null;
  }
}

function writeCachedUser(user: User): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(user));
  } catch {
    /* storage full or unavailable */
  }
}

function clearCachedUser(): void {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {
    /* ignore */
  }
}
// ─────────────────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => isDemoModeActive());
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(() => {
    if (isDemoModeActive()) {
      return {
        uid: DEMO_USER.uid,
        email: DEMO_USER.email,
        displayName: DEMO_USER.displayName,
      } as unknown as FirebaseUser;
    }
    return null;
  });
  const [userData, setUserData] = useState<User | null>(() => {
    if (isDemoModeActive()) return DEMO_USER;
    return readCachedUser();
  });
  const [role, setRole] = useState<Role | null>(() => {
    if (isDemoModeActive()) return DEMO_USER.role;
    return readCachedUser()?.role ?? null;
  });
  const [loading, setLoading] = useState(() => {
    if (isDemoModeActive()) return false;
    return readCachedUser() === null;
  });

  const loadUserProfile = async (
    user: FirebaseUser,
    forceRefresh = false,
    awaitRemote = false,
  ) => {
    const tokenResult = await user.getIdTokenResult(forceRefresh);
    const customClaims = tokenResult.claims;
    const isClaimsOverflow = customClaims.claimsOverflow === true;

    let assignments = (customClaims.assignments as Record<string, string[]>) || {};
    if (Object.keys(assignments).length === 0 && customClaims.companyId && !isClaimsOverflow) {
      assignments = { [customClaims.companyId as string]: (customClaims.branchIds as string[]) || [] };
    }

    const initialUserData: Partial<User> = {
      uid: user.uid,
      email: user.email || "",
      displayName: user.displayName || "User",
      role: (customClaims.role as Role) || "end_user",
      companyId: customClaims.companyId as string | undefined,
      ...(isClaimsOverflow
        ? {}
        : {
            branchIds: (customClaims.branchIds as string[]) || [],
            assignments,
          }),
      system_service_account: customClaims.system_service_account === true,
      photoURL: user.photoURL || undefined,
    };

    setUserData((prev) => {
      const merged = prev
        ? {
            ...prev,
            ...initialUserData,
            displayName: prev.displayName ?? initialUserData.displayName,
            photoURL: prev.photoURL ?? initialUserData.photoURL,
          }
        : ({
            ...initialUserData,
            branchIds: initialUserData.branchIds || [],
            assignments: initialUserData.assignments || {},
          } as User);
      writeCachedUser(merged);
      return merged;
    });
    setRole(initialUserData.role as Role);

    // Phase 2: REST sync — fetches full profile (and full assignments on claimsOverflow) from Firestore
    const remoteSync = apiClient
      .get("/me")
      .then((response) => {
        const profile = response.data;
        setUserData((prev) => {
          if (!prev) return prev;
          const updatedRole = profile.role || prev.role;
          setRole(updatedRole);
          const updated: User = {
            ...prev,
            email: user.email || profile.email || prev.email,
            displayName:
              profile.displayName || user.displayName || prev.displayName,
            role: updatedRole,
            companyId: profile.companyId || prev.companyId,
            branchIds: profile.branchIds || prev.branchIds,
            assignments: profile.assignments || prev.assignments,
            system_service_account: profile.system_service_account ?? prev.system_service_account,
            firstName: profile.firstName ?? prev.firstName,
            lastName: profile.lastName ?? prev.lastName,
            phoneNumber: profile.phoneNumber ?? prev.phoneNumber,
            companyName: profile.companyName ?? prev.companyName,
            companyRole: profile.companyRole ?? prev.companyRole,
            employeeId: profile.employeeId ?? prev.employeeId,
            dateOfBirth: profile.dateOfBirth ?? prev.dateOfBirth,
            photoURL: profile.photoURL ?? prev.photoURL,
          };
          writeCachedUser(updated);
          return updated;
        });
      })
      .catch((error) => {
        console.warn("Silent sync failed:", error);
      });

    if (awaitRemote) {
      await remoteSync;
    }
  };

  const enterDemoMode = () => {
    setDemoModeActive(true);
    setIsDemoMode(true);
    const mockUser = {
      uid: DEMO_USER.uid,
      email: DEMO_USER.email,
      displayName: DEMO_USER.displayName,
    } as unknown as FirebaseUser;
    setCurrentUser(mockUser);
    setUserData(DEMO_USER);
    setRole(DEMO_USER.role);
    setLoading(false);
  };

  const exitDemoMode = () => {
    setDemoModeActive(false);
    setIsDemoMode(false);
    clearCachedUser();
    setCurrentUser(null);
    setUserData(null);
    setRole(null);
    setLoading(false);
  };

  useEffect(() => {
    if (isDemoModeActive()) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (isDemoModeActive()) return;
      setCurrentUser(user);

      if (user) {
        try {
          await loadUserProfile(user);
        } catch (error) {
          console.error("Error loading user profile:", error);
          clearCachedUser();
          setUserData(null);
          setRole(null);
        }
      } else {
        clearCachedUser();
        setUserData(null);
        setRole(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, [isDemoMode]);

  const refreshUserData = async () => {
    if (isDemoMode) return;
    if (!auth.currentUser) return;
    await loadUserProfile(auth.currentUser, true, true);
  };

  const updateProfile = async (data: ProfileUpdateData) => {
    if (isDemoMode) {
      setUserData((prev) => (prev ? { ...prev, ...data } : null));
      return;
    }
    // Optimistic UI update to ensure instantaneous rendering before API responds
    setUserData((prev) => (prev ? { ...prev, ...data } : null));
    await apiClient.patch("/me/profile", data);
    await refreshUserData();
  };

  const saveDisplayName = async (displayName: string) => {
    const trimmed = displayName.trim();
    if (!trimmed) return;
    await updateProfile({ displayName: trimmed });
  };

  const logout = async () => {
    if (isDemoMode) {
      exitDemoMode();
      return;
    }
    clearCachedUser();
    CompanyService.invalidateCache();
    await signOut(auth);
    setCurrentUser(null);
    setUserData(null);
    setRole(null);
  };

  const hasRole = (allowedRoles: Role[]): boolean => {
    if (!role) return false;
    const userLevel = roleHierarchy[role];
    return allowedRoles.some(
      (allowedRole) => userLevel >= roleHierarchy[allowedRole],
    );
  };

  const value: AuthContextType = {
    currentUser,
    userData,
    role,
    loading,
    logout,
    refreshUserData,
    saveDisplayName,
    updateProfile,
    hasRole,
    isDemoMode,
    enterDemoMode,
    exitDemoMode,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
