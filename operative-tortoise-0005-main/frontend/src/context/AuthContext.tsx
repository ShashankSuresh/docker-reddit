
/**
 * @fileoverview Defines the authentication context and provider for the application.
 * It manages user state, authentication tokens, session IDs, and provides functions for login, signup, and logout.
 * It also handles session initialization and persistence of user data in localStorage.
 */

"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
import { useRouter } from 'next/router';
import api from '@/lib/api';
import { logEvent } from '@/lib/logger';
import { useQueryClient } from 'react-query';
import { User } from '@/models/User';
import { v4 as uuidv4 } from 'uuid';

/**
 * The base URL for the API.
 */
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

/**
 * Defines the shape of the authenticated user object.
 */
interface AuthUser {
  id: number;
  username: string;
}

/**
 * Defines the shape of the authentication context.
 */
interface AuthContextType {
  /** The currently authenticated user, or null if not authenticated. */
  user: User | null;
  /** The current session ID. */
  sessionId: string | null;
  /** The authentication token. */
  token: string | null;
  /** Function to handle user login. */
  login: (loginResponse: { user: User; access_token: string; }) => void;
  /** Function to handle user signup. */
  signup: (email: string, username: string, password?: string) => Promise<void>;
  /** Function to handle user logout. */
  logout: () => void;
  /** A boolean indicating if the user is authenticated. */
  isAuthenticated: boolean;
  /** A boolean indicating if the authentication state is being loaded. */
  isLoading: boolean;
  /** Optional function to close the authentication modal. */
  closeAuthModal?: () => void;
  /** Function to start a new session. */
  newSession: () => Promise<void>;
}

/**
 * Props for the AuthProvider component.
 */
interface AuthProviderProps {
  children: ReactNode;
  /** Optional function to close the authentication modal. */
  closeAuthModal?: () => void;
}

/**
 * The authentication context.
 */
export const AuthContext = createContext<AuthContextType | null>(null);

/**
 * The authentication provider component.
 * It wraps the application and provides authentication state and functions to its children.
 *
 * @param {AuthProviderProps} props - The props for the component.
 * @returns {JSX.Element} The rendered provider.
 */
export const AuthProvider: React.FC<AuthProviderProps> = ({ children, closeAuthModal }) => {
  const [user, setUser] = useState<User | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const queryClient = useQueryClient();

  const userRef = useRef(user);
  userRef.current = user;

  const sessionIdRef = useRef(sessionId);
  sessionIdRef.current = sessionId;

  /**
   * Starts a new session by fetching a session ID from the backend or generating a fallback UUID.
   */
  const newSession = useCallback(async () => {
    try {
      const response = await api.post('/_synthetic/new_session');
      if (response.data && response.data.session_id) {
        const newSessionId = response.data.session_id;
        setSessionId(newSessionId);
        localStorage.setItem('session_id', newSessionId);
        
      }
    } catch (error) {
      console.error("Failed to initialize new session:", error);
      // Fallback to generating a UUID if the API call fails
      const fallbackSessionId = uuidv4();
      setSessionId(fallbackSessionId);
      localStorage.setItem('session_id', fallbackSessionId);
      
    }
  }, []);

  /**
   * Logs out the current user, clears user data from state and localStorage, and starts a new session.
   */
  const logout = useCallback(async () => {
    if (sessionIdRef.current && userRef.current) {
      await logEvent({
        actionType: 'CUSTOM',
        payload: {
          custom_action: 'logout',
          text: `User ${userRef.current.username} logged out`,
          page_url: window.location.href,
          data: {
            userId: userRef.current.id,
            username: userRef.current.username,
          },
        },
      }, sessionIdRef.current);
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('access_token');
    localStorage.removeItem('session_id');
    await newSession();
    router.push('/');
  }, [newSession, router]);

  useEffect(() => {
    
    // Attempt to load user and token from localStorage on initial render.
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('access_token');
    
    

    if (storedUser && storedToken) {
      try {
        const parsedUser = JSON.parse(storedUser);
        
        setUser(parsedUser);
        setToken(storedToken);
        api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      } catch (error) {
        console.error("AuthProvider useEffect: Error parsing user from localStorage:", error);
        logout();
      }
    }
    
    // Initialize session ID
    const initializeSession = async () => {
      let sid = localStorage.getItem('session_id');
      if (!sid) {
        
        await newSession();
      } else {
        setSessionId(sid);
        
      }
    };
    
    initializeSession();
    setIsLoading(false);
  }, [logout, newSession]);

  /**
   * Handles the login process by setting user data and token in state and localStorage.
   * @param {object} loginResponse - The response object from the login API call.
   * @param {User} loginResponse.user - The user object.
   * @param {string} loginResponse.access_token - The authentication token.
   */
  const login = async (loginResponse: { user: User, access_token: string }) => {
    
    const { user: userData, access_token: tokenData } = loginResponse;
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('access_token', tokenData);
    api.defaults.headers.common['Authorization'] = `Bearer ${tokenData}`;
    
    setUser(userData);
    setToken(tokenData);
    router.push('/');
  };

  /**
   * Handles the signup process.
   * @param {string} email - The user's email.
   * @param {string} username - The user's chosen username.
   * @param {string} [password] - The user's password.
   * @throws {Error} If the signup fails.
   */
  const signup = async (email: string, username: string, password?: string): Promise<void> => {
    
    try {
      const response = await api.post('/auth/signup', { email, username, password });
      

      const { user: userData, access_token } = response.data;

      
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('access_token', access_token);
      
      setUser(userData);
      setToken(access_token);

      if (closeAuthModal) {
        closeAuthModal();
      }
      
      router.push('/');
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || 'An unexpected error occurred.';
      console.error("Signup failed:", errorMessage, error.response || error);
      throw new Error(errorMessage);
    }
  };

  return (
    <AuthContext.Provider value={{ user, sessionId, token, login, signup, logout, isAuthenticated: !!user, isLoading, closeAuthModal, newSession }}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * A custom hook to access the authentication context.
 * @throws {Error} If used outside of an AuthProvider.
 * @returns {AuthContextType} The authentication context.
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 