/**
 * @fileoverview Defines the settings context and provider for the application.
 * It manages user settings, including fetching, updating, and optimistic updates.
 * It also handles language changes based on user settings.
 */

import React, { createContext, useContext, ReactNode } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { getUserSettings, updateUserSettings, UserSettings } from '@/lib/api';
import { useAuth } from './AuthContext';
import { toast } from 'react-hot-toast';
import { useTranslation } from 'react-i18next';

/**
 * Defines the shape of the settings context.
 */
interface SettingsContextType {
  /** The user's settings, or null if not loaded. */
  settings: UserSettings | null;
  /** A boolean indicating if the settings are being loaded or updated. */
  isLoading: boolean;
  /** An error message if fetching settings failed. */
  error: string | null;
  /** Function to update user settings. */
  updateSettings: (settings: Partial<UserSettings>) => Promise<void>;
  /** Function to mark all messages as read. */
  markAllMessagesAsRead: () => Promise<void>;
  /** Function to manually refresh the settings. */
  refreshSettings: () => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

/**
 * Props for the SettingsProvider component.
 */
interface SettingsProviderProps {
  children: ReactNode;
}

/**
 * The settings provider component.
 * It wraps the application and provides settings state and functions to its children.
 *
 * @param {SettingsProviderProps} props - The props for the component.
 * @returns {JSX.Element} The rendered provider.
 */
export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  const { user, token } = useAuth();
  const queryClient = useQueryClient();
  const { i18n } = useTranslation();

  /**
   * react-query hook to fetch user settings.
   * Enabled only when the user is authenticated.
   */
  const {
    data: settings,
    isLoading,
    error: queryError,
    refetch: refreshSettings,
  } = useQuery<UserSettings>(
    ['userSettings', user?.id],
    async () => {
        if (!token) throw new Error("No token provided");
        const response = await getUserSettings(token);
        return response.data;
    },
    {
      enabled: !!user && !!token,
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
      onError: (error: any) => {
        toast.error('Failed to load settings');
      },
    }
  );

  /**
   * react-query mutation for updating user settings.
   * It performs an optimistic update and reverts on error.
   */
  const updateSettingsMutation = useMutation(
    (updatedSettings: Partial<UserSettings>) => {
        if (!token) throw new Error("No token provided");
        return updateUserSettings(updatedSettings, token)
    },
    {
      onMutate: async (updatedSettings) => {
        // Optimistic update
        await queryClient.cancelQueries(['userSettings', user?.id]);
        const previousSettings = queryClient.getQueryData(['userSettings', user?.id]);
        
        if (settings) {
          queryClient.setQueryData(['userSettings', user?.id], {
            ...settings,
            ...updatedSettings
          });
        }
        
        return { previousSettings };
      },
      onError: (error: any, variables, context) => {
        // Revert optimistic update on error
        queryClient.setQueryData(['userSettings', user?.id], context?.previousSettings);
        toast.error(`Failed to update settings`);
      },
      onSuccess: (data) => {
        queryClient.setQueryData(['userSettings', user?.id], data.data);
        toast.success('Settings updated successfully');
      },
      onSettled: () => {
        queryClient.invalidateQueries(['userSettings', user?.id]);
      },
    }
  );

  /**
   * A placeholder react-query mutation for marking all messages as read.
   * NOTE: The actual API call is not implemented.
   */
  const markAllMessagesAsReadMutation = useMutation(
    () => {
        if (!token) throw new Error("No token provided");
        // This is a placeholder, as markAllMessagesRead is not in api.ts
        return Promise.resolve();
    },
    {
      onSuccess: (response: any) => {
        toast.success(response.message);
      },
      onError: (error: any) => {
        toast.error('Failed to mark messages as read');
      },
    }
  );

  const contextValue: SettingsContextType = {
    settings: settings || null,
    isLoading: isLoading || updateSettingsMutation.isLoading,
    error: queryError ? (queryError as any).message : null,
    updateSettings: async (updatedSettings: Partial<UserSettings>) => {
      await updateSettingsMutation.mutateAsync(updatedSettings);
      
      if (updatedSettings.display_language) {
        i18n.changeLanguage(updatedSettings.display_language);
      }
    },
    markAllMessagesAsRead: async () => {
      // await markAllMessagesAsReadMutation.mutateAsync();
    },
    refreshSettings: () => refreshSettings(),
  };

  return (
    <SettingsContext.Provider value={contextValue}>
      {children}
    </SettingsContext.Provider>
  );
};

/**
 * A custom hook to access the settings context.
 * @throws {Error} If used outside of a SettingsProvider.
 * @returns {SettingsContextType} The settings context.
 */
export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

export default SettingsContext; 