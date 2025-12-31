import React, {
  useState,
  useEffect,
  createContext,
  useContext,
  ReactNode,
} from 'react';
import { useRouter, useSegments } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApiUrl } from '../src/config/api';
import { STORAGE_KEYS } from '../src/constants';
import { logger } from '../src/utils/logger';
import { sessionExpiredEmitter } from '../src/utils/errorHandler';

const API_URL = getApiUrl();

interface User {
  id: string;
  email: string;
  role: 'student' | 'guardian' | 'admin' | 'professor';
  company_id: string;
  full_name?: string;
  phone?: string | null;
  birth_date?: string | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  medical_notes?: string | null;
  status?: 'pending' | 'active' | 'rejected' | 'suspended';
}

interface Session {
  accessToken: string;
  refreshToken: string;
  user: User;
  savedAt: string;
}

interface AuthContextType {
  user: User | null;
  avatarUrl: string | null;
  loading: boolean;
  signIn: (
    accessToken: string,
    refreshToken: string,
    userData: User
  ) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    // Load session from storage on mount
    loadSession();

    // Listen for session expiration events
    const unsubscribe = sessionExpiredEmitter.onSessionExpired(() => {
      // Clear user state immediately when session expires
      setUser(null);
      setAvatarUrl(null);
      // Navigation will be handled by the useEffect below
    });

    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    // Handle navigation based on auth state
    if (loading) return;

    const isAuthenticated = !!user;
    const currentRoute = segments[0];

    // Don't redirect if already on public screens (login, invite, etc.)
    if (
      !isAuthenticated &&
      currentRoute !== 'login' &&
      currentRoute !== 'login-otp' &&
      currentRoute !== 'user-not-found' &&
      currentRoute !== 'invite' &&
      currentRoute !== 'pending-approval'
    ) {
      // Redirect to login if not authenticated
      router.replace('/login');
    } else if (
      isAuthenticated &&
      (currentRoute === 'login' || currentRoute === 'login-otp')
    ) {
      // Redirect to appropriate home based on role
      if (user?.role === 'admin') {
        router.replace('/(admin)/dashboard');
      } else {
        router.replace('/(student)/home');
      }
    }
  }, [user, loading, segments, router]);

  const loadSession = async () => {
    try {
      const storedSession = await AsyncStorage.getItem(STORAGE_KEYS.SESSION);
      if (storedSession) {
        const session: Session = JSON.parse(storedSession);

        // Verify session is still valid by calling /auth/me
        try {
          const response = await fetch(`${API_URL}/auth/me`, {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
              'Content-Type': 'application/json',
            },
          });

          if (response.ok) {
            // Session is valid - get profile data including avatar_url
            const profile = await response.json();
            setUser({
              ...session.user,
              full_name: profile.full_name,
              phone: profile.phone,
              birth_date: profile.birth_date,
              emergency_contact_name: profile.emergency_contact_name,
              emergency_contact_phone: profile.emergency_contact_phone,
              medical_notes: profile.medical_notes,
              status: profile.status || 'active',
            });
            setAvatarUrl(profile.avatar_url || null);
          } else {
            // Session expired or invalid, clear it
            await AsyncStorage.removeItem(STORAGE_KEYS.SESSION);
            setUser(null);
            setAvatarUrl(null);
          }
        } catch (error) {
          logger.error('Error verifying session', error);
          // On error, clear session
          await AsyncStorage.removeItem(STORAGE_KEYS.SESSION);
          setUser(null);
          setAvatarUrl(null);
        }
      }
    } catch (error) {
      logger.error('Error loading session', error);
      await AsyncStorage.removeItem(STORAGE_KEYS.SESSION);
      setUser(null);
      setAvatarUrl(null);
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = async () => {
    if (!user) return;

    try {
      const storedSession = await AsyncStorage.getItem(STORAGE_KEYS.SESSION);
      if (!storedSession) return;

      const session: Session = JSON.parse(storedSession);
      const response = await fetch(`${API_URL}/auth/me`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const profile = await response.json();
        if (user) {
          setUser({
            ...user,
            full_name: profile.full_name,
            phone: profile.phone,
            birth_date: profile.birth_date,
            emergency_contact_name: profile.emergency_contact_name,
            emergency_contact_phone: profile.emergency_contact_phone,
            medical_notes: profile.medical_notes,
            status: profile.status || 'active',
          });
        }
        setAvatarUrl(profile.avatar_url || null);
      }
    } catch (error) {
      logger.error('Error refreshing user', error);
    }
  };

  const saveSession = async (
    accessToken: string,
    refreshToken: string,
    userData: User
  ) => {
    try {
      const session: Session = {
        accessToken,
        refreshToken,
        user: userData,
        savedAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    } catch (error) {
      logger.error('Error saving session', error);
    }
  };

  const signIn = async (
    accessToken: string,
    refreshToken: string,
    userData: User
  ) => {
    await saveSession(accessToken, refreshToken, userData);
    setUser(userData);

    // Fetch avatar_url after sign in
    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const profile = await response.json();
        setUser({
          ...userData,
          full_name: profile.full_name,
          phone: profile.phone,
          birth_date: profile.birth_date,
          status: profile.status || 'active',
        });
        setAvatarUrl(profile.avatar_url || null);
      }
    } catch (error) {
      console.error('Error fetching avatar after sign in:', error);
      // Don't block sign in if avatar fetch fails
    }

    // Navigation will be handled by useEffect
  };

  const signOut = async () => {
    try {
      // Call logout endpoint
      const storedSession = await AsyncStorage.getItem(STORAGE_KEYS.SESSION);
      if (storedSession) {
        const session: Session = JSON.parse(storedSession);
        try {
          await fetch(`${API_URL}/auth/logout`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
              'Content-Type': 'application/json',
            },
          });
        } catch (error) {
          logger.error('Error calling logout endpoint', error);
          // Continue with local logout even if API call fails
        }
      }

      // Clear local storage
      await AsyncStorage.removeItem(STORAGE_KEYS.SESSION);
      setUser(null);
      setAvatarUrl(null);

      // Redirect to login
      router.replace('/login');
    } catch (error) {
      console.error('Error signing out:', error);
      // Still clear local state even if API call fails
      await AsyncStorage.removeItem('@gonjiu:session');
      setUser(null);
      setAvatarUrl(null);
      router.replace('/login');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        avatarUrl,
        loading,
        signIn,
        signOut,
        refreshUser,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
