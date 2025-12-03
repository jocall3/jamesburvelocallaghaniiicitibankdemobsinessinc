import React, { useState, useCallback } from 'react';
import { View, Text, Switch, Button, StyleSheet, Alert, TextInput } from 'react-native';

// Mock implementations for dependencies that would exist in a real app environment
// Since we aim for self-contained, we simulate necessary hooks/components.

interface SecuritySettings {
  twoFactorEnabled: boolean;
  biometricEnabled: boolean;
  currentPassword: string;
  newPassword: string;
}

// --- Mock Hooks/Services ---

const useSecurityService = () => {
  const [settings, setSettings] = useState<SecuritySettings>({
    twoFactorEnabled: false,
    biometricEnabled: false,
    currentPassword: '',
    newPassword: '',
  });

  const fetchSettings = useCallback(() => {
    // Simulate API fetch delay
    setTimeout(() => {
      setSettings({
        twoFactorEnabled: true, // Default to true for demonstration
        biometricEnabled: false,
        currentPassword: '',
        newPassword: '',
      });
    }, 100);
  }, []);

  const updateTwoFactor = useCallback((isEnabled: boolean) => {
    setSettings(prev => ({ ...prev, twoFactorEnabled: isEnabled }));
    Alert.alert("Success", `2FA is now ${isEnabled ? 'enabled' : 'disabled'}.`);
  }, []);

  const updateBiometric = useCallback((isEnabled: boolean) => {
    setSettings(prev => ({ ...prev, biometricEnabled: isEnabled }));
    Alert.alert("Success", `Biometric auth is now ${isEnabled ? 'enabled' : 'disabled'}.`);
  }, []);

  const changePassword = useCallback((current: string, newP: string) => {
    if (current.length < 6 || newP.length < 6) {
        Alert.alert("Error", "Passwords must be at least 6 characters long.");
        return false;
    }
    // Simulate validation and update
    console.log("Password change attempted:", { current, newP });
    Alert.alert("Success", "Password updated successfully.");
    setSettings(prev => ({ ...prev, currentPassword: '', newPassword: '' }));
    return true;
  }, []);

  return { settings, fetchSettings, updateTwoFactor, updateBiometric, changePassword };
};

// --- Components ---

interface SettingToggleProps {
  title: string;
  description: string;
  isEnabled: boolean;
  onToggle: (isEnabled: boolean) => void;
}

const SettingToggle: React.FC<SettingToggleProps> = ({ title, description, isEnabled, onToggle }) => (
  <View style={styles.settingRow}>
    <View style={styles.textContainer}>
      <Text style={styles.settingTitle}>{title}</Text>
      <Text style={styles.settingDescription}>{description}</Text>
    </View>
    <Switch
      trackColor={{ false: "#767577", true: "#81b0ff" }}
      thumbColor={isEnabled ? "#f5dd4b" : "#f4f3f4"}
      onValueChange={onToggle}
      value={isEnabled}
    />
  </View>
);

const PasswordChangeForm: React.FC<{ changePassword: (current: string, newP: string) => boolean }> = ({ changePassword }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = () => {
    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "New passwords do not match.");
      return;
    }
    changePassword(currentPassword, newPassword);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Change Password</Text>
      <TextInput
        style={styles.input}
        placeholder="Current Password"
        secureTextEntry
        value={currentPassword}
        onChangeText={setCurrentPassword}
      />
      <TextInput
        style={styles.input}
        placeholder="New Password (Min 6 chars)"
        secureTextEntry
        value={newPassword}
        onChangeText={setNewPassword}
      />
      <TextInput
        style={styles.input}
        placeholder="Confirm New Password"
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />
      <Button title="Update Password" onPress={handleSubmit} color="#007AFF" />
    </View>
  );
};


// --- Main View ---

const SecurityView: React.FC = () => {
  const { settings, fetchSettings, updateTwoFactor, updateBiometric, changePassword } = useSecurityService();

  // Simulate loading settings on mount
  React.useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Security Settings</Text>

      {/* Two-Factor Authentication */}
      <View style={styles.card}>
        <SettingToggle
          title="Two-Factor Authentication (2FA)"
          description="Require a second verification step for logins."
          isEnabled={settings.twoFactorEnabled}
          onToggle={updateTwoFactor}
        />
        {settings.twoFactorEnabled && (
            <View style={styles.detailAction}>
                <Button title="Manage 2FA Devices" onPress={() => Alert.alert("Action", "Navigating to 2FA management...")} color="#5AC8FA" />
            </View>
        )}
      </View>

      {/* Biometric Authentication */}
      <View style={styles.card}>
        <SettingToggle
          title="Biometric Authentication"
          description="Use Face ID or Fingerprint for quick access."
          isEnabled={settings.biometricEnabled}
          onToggle={updateBiometric}
        />
      </View>

      {/* Password Management */}
      <PasswordChangeForm changePassword={changePassword} />

      <View style={styles.footerSpacer} />
    </View>
  );
};

// --- Styles ---

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f0f7',
    padding: 15,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#333',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  textContainer: {
    flex: 1,
    paddingRight: 10,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  settingDescription: {
    fontSize: 13,
    color: '#777',
    marginTop: 2,
  },
  detailAction: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  input: {
    height: 45,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  footerSpacer: {
    height: 50,
  }
});

export default SecurityView;