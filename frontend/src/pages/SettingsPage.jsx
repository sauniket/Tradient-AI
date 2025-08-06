import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';
import styles from '../styles/Settings.module.css';

function SettingsPage() {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('profile');
  
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || ''
  });

  const [preferences, setPreferences] = useState({
    theme: user?.preferences?.theme || 'auto',
    notifications: {
      email: user?.preferences?.notifications?.email ?? true,
      push: user?.preferences?.notifications?.push ?? false,
      tradeAlerts: user?.preferences?.notifications?.tradeAlerts ?? true,
      predictionAlerts: user?.preferences?.notifications?.predictionAlerts ?? true
    },
    timezone: user?.preferences?.timezone || 'UTC',
    currency: user?.preferences?.currency || 'USD'
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      await api.put('/auth/profile', {
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        preferences
      });

      setMessage('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('New passwords do not match');
      setLoading(false);
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    try {
      await api.post('/auth/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });

      setMessage('Password changed successfully!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handlePreferenceChange = (key, value) => {
    if (key.includes('.')) {
      const [parent, child] = key.split('.');
      setPreferences(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setPreferences(prev => ({
        ...prev,
        [key]: value
      }));
    }
  };

  const handleLogout = () => {
    logout();
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: '👤' },
    { id: 'preferences', label: 'Preferences', icon: '⚙️' },
    { id: 'security', label: 'Security', icon: '🔒' },
    { id: 'notifications', label: 'Notifications', icon: '🔔' }
  ];

  return (
    <>
      <Navbar />
      <div className={styles.settings}>
        <div className={styles.header}>
          <h1>Settings</h1>
          <p>Manage your account preferences and security settings</p>
        </div>

        {message && (
          <div className={styles.successAlert}>
            {message}
          </div>
        )}

        {error && (
          <div className={styles.errorAlert}>
            {error}
          </div>
        )}

        <div className={styles.settingsContainer}>
          {/* Tab Navigation */}
          <div className={styles.tabNavigation}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                className={`${styles.tabButton} ${activeTab === tab.id ? styles.activeTab : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className={styles.tabIcon}>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className={styles.tabContent}>
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <Card title="Profile Information">
                <form onSubmit={handleProfileUpdate} className={styles.form}>
                  <div className={styles.formRow}>
                    <div className={styles.formGroup}>
                      <label>First Name</label>
                      <input
                        type="text"
                        value={profileData.firstName}
                        onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Last Name</label>
                      <input
                        type="text"
                        value={profileData.lastName}
                        onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <label>Email</label>
                    <input
                      type="email"
                      value={profileData.email}
                      disabled
                      className={styles.disabledInput}
                    />
                    <small>Email cannot be changed</small>
                  </div>
                  <button type="submit" className={styles.submitButton} disabled={loading}>
                    {loading ? 'Updating...' : 'Update Profile'}
                  </button>
                </form>
              </Card>
            )}

            {/* Preferences Tab */}
            {activeTab === 'preferences' && (
              <Card title="Preferences">
                <div className={styles.preferencesGrid}>
                  <div className={styles.preferenceSection}>
                    <h3>Theme</h3>
                    <div className={styles.radioGroup}>
                      {['light', 'dark', 'auto'].map(theme => (
                        <label key={theme} className={styles.radioLabel}>
                          <input
                            type="radio"
                            name="theme"
                            value={theme}
                            checked={preferences.theme === theme}
                            onChange={(e) => handlePreferenceChange('theme', e.target.value)}
                          />
                          <span className={styles.radioText}>{theme.charAt(0).toUpperCase() + theme.slice(1)}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className={styles.preferenceSection}>
                    <h3>Currency</h3>
                    <select
                      value={preferences.currency}
                      onChange={(e) => handlePreferenceChange('currency', e.target.value)}
                      className={styles.select}
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="JPY">JPY (¥)</option>
                    </select>
                  </div>

                  <div className={styles.preferenceSection}>
                    <h3>Timezone</h3>
                    <select
                      value={preferences.timezone}
                      onChange={(e) => handlePreferenceChange('timezone', e.target.value)}
                      className={styles.select}
                    >
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">Eastern Time</option>
                      <option value="America/Chicago">Central Time</option>
                      <option value="America/Denver">Mountain Time</option>
                      <option value="America/Los_Angeles">Pacific Time</option>
                      <option value="Europe/London">London</option>
                      <option value="Europe/Paris">Paris</option>
                      <option value="Asia/Tokyo">Tokyo</option>
                    </select>
                  </div>
                </div>
                <button onClick={handleProfileUpdate} className={styles.submitButton} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Preferences'}
                </button>
              </Card>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <Card title="Security Settings">
                <form onSubmit={handlePasswordChange} className={styles.form}>
                  <div className={styles.formGroup}>
                    <label>Current Password</label>
                    <input
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                      required
                    />
                  </div>
                  <div className={styles.formRow}>
                    <div className={styles.formGroup}>
                      <label>New Password</label>
                      <input
                        type="password"
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Confirm New Password</label>
                      <input
                        type="password"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                  <button type="submit" className={styles.submitButton} disabled={loading}>
                    {loading ? 'Changing...' : 'Change Password'}
                  </button>
                </form>

                <div className={styles.securityInfo}>
                  <h3>Account Information</h3>
                  <div className={styles.infoRow}>
                    <span>Member since:</span>
                    <span>{new Date(user?.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className={styles.infoRow}>
                    <span>Last login:</span>
                    <span>{user?.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}</span>
                  </div>
                  <div className={styles.infoRow}>
                    <span>Email verified:</span>
                    <span>{user?.isEmailVerified ? '✅ Yes' : '❌ No'}</span>
                  </div>
                </div>
              </Card>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <Card title="Notification Settings">
                <div className={styles.notificationsGrid}>
                  <div className={styles.notificationSetting}>
                    <div className={styles.settingInfo}>
                      <h3>Email Notifications</h3>
                      <p>Receive notifications via email</p>
                    </div>
                    <label className={styles.switch}>
                      <input
                        type="checkbox"
                        checked={preferences.notifications.email}
                        onChange={(e) => handlePreferenceChange('notifications.email', e.target.checked)}
                      />
                      <span className={styles.slider}></span>
                    </label>
                  </div>

                  <div className={styles.notificationSetting}>
                    <div className={styles.settingInfo}>
                      <h3>Push Notifications</h3>
                      <p>Receive browser push notifications</p>
                    </div>
                    <label className={styles.switch}>
                      <input
                        type="checkbox"
                        checked={preferences.notifications.push}
                        onChange={(e) => handlePreferenceChange('notifications.push', e.target.checked)}
                      />
                      <span className={styles.slider}></span>
                    </label>
                  </div>

                  <div className={styles.notificationSetting}>
                    <div className={styles.settingInfo}>
                      <h3>Trade Alerts</h3>
                      <p>Get notified when trading rules execute</p>
                    </div>
                    <label className={styles.switch}>
                      <input
                        type="checkbox"
                        checked={preferences.notifications.tradeAlerts}
                        onChange={(e) => handlePreferenceChange('notifications.tradeAlerts', e.target.checked)}
                      />
                      <span className={styles.slider}></span>
                    </label>
                  </div>

                  <div className={styles.notificationSetting}>
                    <div className={styles.settingInfo}>
                      <h3>Prediction Alerts</h3>
                      <p>Get notified when new predictions are generated</p>
                    </div>
                    <label className={styles.switch}>
                      <input
                        type="checkbox"
                        checked={preferences.notifications.predictionAlerts}
                        onChange={(e) => handlePreferenceChange('notifications.predictionAlerts', e.target.checked)}
                      />
                      <span className={styles.slider}></span>
                    </label>
                  </div>
                </div>
                <button onClick={handleProfileUpdate} className={styles.submitButton} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Notification Settings'}
                </button>
              </Card>
            )}
          </div>
        </div>

        {/* Danger Zone */}
        <Card title="Danger Zone" className={styles.dangerZone}>
          <div className={styles.dangerActions}>
            <div className={styles.dangerAction}>
              <div>
                <h3>Logout</h3>
                <p>Sign out of your account</p>
              </div>
              <button onClick={handleLogout} className={styles.logoutButton}>
                Logout
              </button>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}

export default SettingsPage; 