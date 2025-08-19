import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';

function SettingsPage() {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('profile');

  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
  });

  const [preferences, setPreferences] = useState({
    theme: user?.preferences?.theme || 'auto',
    notifications: {
      email: user?.preferences?.notifications?.email ?? true,
      push: user?.preferences?.notifications?.push ?? false,
      tradeAlerts: user?.preferences?.notifications?.tradeAlerts ?? true,
      predictionAlerts:
        user?.preferences?.notifications?.predictionAlerts ?? true,
    },
    timezone: user?.preferences?.timezone || 'UTC',
    currency: user?.preferences?.currency || 'USD',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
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
        preferences,
      });

      setMessage('Profile updated successfully!');
    } catch (err) {
      setError(
        err.response?.data?.error?.message || 'Failed to update profile'
      );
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
        newPassword: passwordData.newPassword,
      });

      setMessage('Password changed successfully!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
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
      setPreferences((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
      setPreferences((prev) => ({
        ...prev,
        [key]: value,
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
    { id: 'notifications', label: 'Notifications', icon: '🔔' },
  ];

  return (
    <>
      <Navbar />
      <div className="bg-dark-bg min-h-screen text-dark-text px-6 py-8 max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-brand-primary mb-1">Settings</h1>
          <p className="text-dark-subtext">
            Manage your account preferences and security settings
          </p>
        </div>

        {/* Message Alerts */}
        {message && (
          <div className="bg-green-700/20 border border-green-700 text-green-400 p-4 rounded mb-6">
            {message}
          </div>
        )}
        {error && (
          <div className="bg-red-700/20 border border-red-700 text-red-400 p-4 rounded mb-6">
            {error}
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-8">
          {/* Tab Navigation */}
          <nav className="flex md:flex-col gap-2 md:min-w-[180px]">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition
                  ${
                    activeTab === tab.id
                      ? 'bg-brand-primary text-white'
                      : 'text-dark-subtext hover:bg-dark-card'
                  }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>

          {/* Tab Content */}
          <div className="flex-1 space-y-6">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <Card title="Profile Information">
                <form
                  onSubmit={handleProfileUpdate}
                  className="space-y-6"
                  autoComplete="off"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block mb-2 font-semibold">First Name</label>
                      <input
                        type="text"
                        value={profileData.firstName}
                        onChange={(e) =>
                          setProfileData({ ...profileData, firstName: e.target.value })
                        }
                        required
                        className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                      />
                    </div>
                    <div>
                      <label className="block mb-2 font-semibold">Last Name</label>
                      <input
                        type="text"
                        value={profileData.lastName}
                        onChange={(e) =>
                          setProfileData({ ...profileData, lastName: e.target.value })
                        }
                        required
                        className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block mb-2 font-semibold">Email</label>
                    <input
                      type="email"
                      value={profileData.email}
                      disabled
                      className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 cursor-not-allowed text-gray-400"
                    />
                    <small className="text-dark-subtext">Email cannot be changed</small>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-brand-primary hover:bg-brand-primary-dark transition px-6 py-2 rounded text-white font-semibold disabled:opacity-50"
                  >
                    {loading ? 'Updating...' : 'Update Profile'}
                  </button>
                </form>
              </Card>
            )}

            {/* Preferences Tab */}
            {activeTab === 'preferences' && (
              <Card title="Preferences">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Theme */}
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Theme</h3>
                    <div className="flex flex-col gap-2">
                      {['light', 'dark', 'auto'].map((theme) => (
                        <label
                          key={theme}
                          className="inline-flex items-center cursor-pointer"
                        >
                          <input
                            type="radio"
                            name="theme"
                            value={theme}
                            checked={preferences.theme === theme}
                            onChange={(e) =>
                              handlePreferenceChange('theme', e.target.value)
                            }
                            className="form-radio text-brand-primary"
                          />
                          <span className="ml-2 capitalize">{theme}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Currency */}
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Currency</h3>
                    <select
                      value={preferences.currency}
                      onChange={(e) =>
                        handlePreferenceChange('currency', e.target.value)
                      }
                      className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="JPY">JPY (¥)</option>
                    </select>
                  </div>

                  {/* Timezone */}
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Timezone</h3>
                    <select
                      value={preferences.timezone}
                      onChange={(e) =>
                        handlePreferenceChange('timezone', e.target.value)
                      }
                      className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-primary"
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

                <button
                  onClick={handleProfileUpdate}
                  disabled={loading}
                  className="mt-6 bg-brand-primary hover:bg-brand-primary-dark transition px-6 py-2 rounded text-white font-semibold disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Preferences'}
                </button>
              </Card>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <Card title="Security Settings">
                <form
                  onSubmit={handlePasswordChange}
                  className="space-y-6"
                  autoComplete="off"
                >
                  <div>
                    <label className="block mb-2 font-semibold">Current Password</label>
                    <input
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) =>
                        setPasswordData({ ...passwordData, currentPassword: e.target.value })
                      }
                      required
                      className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block mb-2 font-semibold">New Password</label>
                      <input
                        type="password"
                        value={passwordData.newPassword}
                        onChange={(e) =>
                          setPasswordData({ ...passwordData, newPassword: e.target.value })
                        }
                        required
                        className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                      />
                    </div>
                    <div>
                      <label className="block mb-2 font-semibold">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={passwordData.confirmPassword}
                        onChange={(e) =>
                          setPasswordData({ ...passwordData, confirmPassword: e.target.value })
                        }
                        required
                        className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-brand-primary hover:bg-brand-primary-dark transition px-6 py-2 rounded text-white font-semibold disabled:opacity-50"
                  >
                    {loading ? 'Changing...' : 'Change Password'}
                  </button>
                </form>

                <div className="mt-8 bg-dark-card border border-dark-border rounded-lg p-6">
                  <h3 className="text-xl font-semibold mb-4">Account Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-dark-subtext">
                    <div>
                      <span className="font-semibold">Member since:</span>{' '}
                      {new Date(user?.createdAt).toLocaleDateString()}
                    </div>
                    <div>
                      <span className="font-semibold">Last login:</span>{' '}
                      {user?.lastLogin
                        ? new Date(user.lastLogin).toLocaleDateString()
                        : 'Never'}
                    </div>
                    <div>
                      <span className="font-semibold">Email verified:</span>{' '}
                      {user?.isEmailVerified ? '✅ Yes' : '❌ No'}
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <Card title="Notification Settings">
                <div className="grid grid-cols-1 gap-6">
                  {[
                    {
                      id: 'email',
                      title: 'Email Notifications',
                      description: 'Receive notifications via email',
                    },
                    {
                      id: 'push',
                      title: 'Push Notifications',
                      description: 'Receive browser push notifications',
                    },
                    {
                      id: 'tradeAlerts',
                      title: 'Trade Alerts',
                      description: 'Get notified when trading rules execute',
                    },
                    {
                      id: 'predictionAlerts',
                      title: 'Prediction Alerts',
                      description: 'Get notified when new predictions are generated',
                    },
                  ].map(({ id, title, description }) => (
                    <div
                      key={id}
                      className="flex justify-between items-center bg-dark-card border border-dark-border rounded-lg p-4"
                    >
                      <div>
                        <h3 className="text-lg font-semibold">{title}</h3>
                        <p className="text-dark-subtext">{description}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={preferences.notifications[id]}
                          onChange={(e) =>
                            handlePreferenceChange(`notifications.${id}`, e.target.checked)
                          }
                        />
                        <div className="w-11 h-6 bg-gray-700 rounded-full peer peer-checked:bg-brand-primary transition-all"></div>
                        <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full peer-checked:translate-x-5 transition-transform"></div>
                      </label>
                    </div>
                  ))}

                  <button
                    onClick={handleProfileUpdate}
                    disabled={loading}
                    className="bg-brand-primary hover:bg-brand-primary-dark transition px-6 py-2 rounded text-white font-semibold disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : 'Save Notification Settings'}
                  </button>
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* Danger Zone */}
        <Card title="Danger Zone" className="mt-12">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold text-red-500">Logout</h3>
              <p className="text-dark-subtext">Sign out of your account</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded font-semibold transition"
            >
              Logout
            </button>
          </div>
        </Card>
      </div>
    </>
  );
}

export default SettingsPage;
