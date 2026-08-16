'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Container from '../../components/layout/Container';
import Breadcrumb from '../../components/navigation/Breadcrumb';
import Button from '../../components/buttons/Button';
import Card, { CardBody } from '../../components/cards/Card';
import Alert from '../../components/alerts/Alert';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useNotification } from '../../context/NotificationContext';
import { 
  User, 
  ShoppingBag, 
  Heart, 
  MapPin, 
  Lock, 
  Bell, 
  LogOut, 
  ShieldCheck, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Key, 
  ShieldAlert 
} from 'lucide-react';

export default function AccountPage() {
  const router = useRouter();
  const { 
    user, 
    isAuthenticated, 
    isLoading, 
    logout, 
    updateProfile, 
    changePassword, 
    addresses, 
    addAddress, 
    editAddress, 
    removeAddress, 
    makeDefaultAddress 
  } = useAuth();
  
  const { wishlistCount } = useWishlist();
  const { showNotification } = useNotification();

  const [activeTab, setActiveTab] = useState('overview');

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    avatarUrl: ''
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Password Change Form State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState(null);

  // Address Modal State
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState({
    label: 'Home',
    firstName: '',
    lastName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    isDefault: false
  });
  const [isSavingAddress, setIsSavingAddress] = useState(false);

  // Sync profile form when user object loads
  useEffect(() => {
    if (user) {
      setProfileForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        avatarUrl: user.avatarUrl || ''
      });
    }
  }, [user]);

  // Handle unauthenticated state
  if (isLoading) {
    return (
      <Container className="py-16 text-center bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mb-4" />
        <p className="text-xs text-slate-500">Restoring authenticated session...</p>
      </Container>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <Container className="py-16 flex items-center justify-center min-h-[60vh] bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <Card className="max-w-md w-full text-center">
          <CardBody className="p-8 space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 mx-auto flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">
                Sign In Required
              </h2>
              <p className="text-xs text-slate-500">
                Please sign in to access your customer dashboard, address book, and security settings.
              </p>
            </div>
            <Link href="/login?returnUrl=/account" className="block">
              <Button size="lg" className="w-full bg-teal-600 hover:bg-teal-500 text-white">
                Sign In to Account
              </Button>
            </Link>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Don&apos;t have an account?{' '}
              <Link href="/register?returnUrl=/account" className="text-teal-600 dark:text-teal-400 font-semibold hover:underline">
                Create one now
              </Link>
            </p>
          </CardBody>
        </Card>
      </Container>
    );
  }

  // Profile Save Handler
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSavingProfile(true);
    await updateProfile(profileForm);
    setIsSavingProfile(false);
  };

  // Password Change Handler
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError(null);

    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }

    setIsChangingPassword(true);
    const result = await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
    setIsChangingPassword(false);

    if (result.success) {
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      router.push('/login');
    } else {
      setPasswordError(result.message || 'Failed to update password.');
    }
  };

  // Open Address Modal for New Address
  const handleOpenNewAddress = () => {
    setEditingAddressId(null);
    setAddressForm({
      label: 'Home',
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      phone: user.phone || '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'United States',
      isDefault: addresses.length === 0
    });
    setIsAddressModalOpen(true);
  };

  // Open Address Modal for Edit
  const handleOpenEditAddress = (addr) => {
    setEditingAddressId(addr.id);
    setAddressForm({
      label: addr.label || 'Home',
      firstName: addr.first_name || addr.firstName || '',
      lastName: addr.last_name || addr.lastName || '',
      phone: addr.phone || '',
      addressLine1: addr.address_line_1 || addr.addressLine1 || '',
      addressLine2: addr.address_line_2 || addr.addressLine2 || '',
      city: addr.city || '',
      state: addr.state || '',
      postalCode: addr.postal_code || addr.postalCode || '',
      country: addr.country || 'United States',
      isDefault: Boolean(addr.is_default ?? addr.isDefault)
    });
    setIsAddressModalOpen(true);
  };

  // Save Address (Create or Edit)
  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setIsSavingAddress(true);

    if (editingAddressId) {
      await editAddress(editingAddressId, addressForm);
    } else {
      await addAddress(addressForm);
    }

    setIsSavingAddress(false);
    setIsAddressModalOpen(false);
  };

  const navItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: User },
    { id: 'profile', label: 'Personal Information', icon: Edit3 },
    { id: 'addresses', label: 'Address Book', icon: MapPin },
    { id: 'security', label: 'Security & Password', icon: Key },
    { id: 'notifications', label: 'Notification Settings', icon: Bell }
  ];

  const defaultAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80';

  return (
    <Container className="py-8 space-y-8 bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen transition-colors">
      <Breadcrumb items={[{ label: 'Customer Account', href: '/account' }]} />

      {/* Account Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-4">
          <img
            src={user.avatarUrl || defaultAvatar}
            alt="Customer Avatar"
            onError={(e) => { e.currentTarget.src = defaultAvatar; }}
            className="w-14 h-14 rounded-2xl object-cover border-2 border-teal-500 shadow-md"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-serif">
                {user.firstName} {user.lastName}
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                {user.role}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {user.email} • {user.emailVerified ? 'Verified Account' : 'Pending Verification'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/orders">
            <Button size="sm" variant="outline" icon={ShoppingBag}>
              Orders
            </Button>
          </Link>
          <Button size="sm" variant="danger" icon={LogOut} onClick={logout}>
            Sign Out
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Sidebar Navigation */}
        <aside className="lg:col-span-4 space-y-2">
          <div className="p-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  type="button"
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <Link
                href="/wishlist"
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span className="flex items-center gap-3">
                  <Heart className="w-4 h-4 text-rose-500" />
                  <span>Saved Wishlist</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold">
                  {wishlistCount}
                </span>
              </Link>
            </div>
          </div>
        </aside>

        {/* Right Tab Content Area */}
        <div className="lg:col-span-8 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] space-y-1">
                  <span className="text-xs text-slate-400 font-medium">Account ID</span>
                  <p className="text-sm font-mono font-bold text-slate-900 dark:text-white truncate">
                    {user.publicId || user.id}
                  </p>
                </div>
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] space-y-1">
                  <span className="text-xs text-slate-400 font-medium">Saved Addresses</span>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white font-display">
                    {addresses.length}
                  </p>
                </div>
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] space-y-1">
                  <span className="text-xs text-slate-400 font-medium">Role & Status</span>
                  <p className="text-2xl font-bold text-teal-600 dark:text-teal-400 font-display">
                    {user.role}
                  </p>
                </div>
              </div>

              {/* Account Quick Info */}
              <Card>
                <CardBody className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    PostgreSQL Authentication Status
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-1">
                      <span className="text-slate-400">Email Address:</span>
                      <p className="font-semibold">{user.email}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-1">
                      <span className="text-slate-400">Member Since:</span>
                      <p className="font-semibold">
                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Active Member'}
                      </p>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </div>
          )}

          {/* TAB 2: PROFILE FORM */}
          {activeTab === 'profile' && (
            <Card>
              <CardBody className="space-y-4">
                <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                    Personal Information
                  </h3>
                  <p className="text-xs text-slate-500">
                    Updates will be validated and persisted directly to PostgreSQL.
                  </p>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                        First Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.firstName}
                        onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.lastName}
                        onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Email Address (Primary Identity)
                    </label>
                    <input
                      type="email"
                      disabled
                      value={user.email}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/60 text-slate-500 cursor-not-allowed"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Email address changes require identity re-verification.
                    </p>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Avatar Image URL
                    </label>
                    <input
                      type="url"
                      value={profileForm.avatarUrl}
                      onChange={(e) => setProfileForm({ ...profileForm, avatarUrl: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <Button type="submit" size="md" loading={isSavingProfile} className="bg-teal-600 text-white">
                    Save Changes to Database
                  </Button>
                </form>
              </CardBody>
            </Card>
          )}

          {/* TAB 3: ADDRESS BOOK */}
          {activeTab === 'addresses' && (
            <Card>
              <CardBody className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                      Address Book
                    </h3>
                    <p className="text-xs text-slate-500">
                      Manage shipping destinations with PostgreSQL relational persistence and IDOR protection.
                    </p>
                  </div>
                  <Button size="sm" variant="outline" icon={Plus} onClick={handleOpenNewAddress}>
                    Add New Address
                  </Button>
                </div>

                {addresses.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-500 space-y-3">
                    <MapPin className="w-8 h-8 text-slate-400 mx-auto" />
                    <p>You have no saved addresses yet.</p>
                    <Button size="sm" variant="secondary" onClick={handleOpenNewAddress}>
                      Add Your First Address
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className={`p-4 rounded-xl border transition-all text-xs space-y-2 relative ${
                          addr.is_default
                            ? 'border-teal-500 bg-teal-50/20 dark:bg-teal-950/20 shadow-sm'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            {addr.label || 'Home'}
                            {(addr.is_default || addr.isDefault) && (
                              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-teal-600 text-white">
                                Default
                              </span>
                            )}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenEditAddress(addr)}
                              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                              title="Edit Address"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeAddress(addr.id)}
                              className="p-1 text-rose-400 hover:text-rose-600"
                              title="Delete Address"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                          <strong>{addr.first_name || addr.firstName} {addr.last_name || addr.lastName}</strong><br />
                          {addr.address_line_1 || addr.addressLine1}<br />
                          {(addr.address_line_2 || addr.addressLine2) && <>{addr.address_line_2 || addr.addressLine2}<br /></>}
                          {addr.city}, {addr.state} {addr.postal_code || addr.postalCode}<br />
                          {addr.country}
                          {addr.phone && <><br />Phone: {addr.phone}</>}
                        </p>

                        {!(addr.is_default || addr.isDefault) && (
                          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                            <button
                              type="button"
                              onClick={() => makeDefaultAddress(addr.id)}
                              className="text-[11px] font-semibold text-teal-600 dark:text-teal-400 hover:underline"
                            >
                              Set as Default Address
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>
          )}

          {/* TAB 4: SECURITY */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              {/* Password Change Card */}
              <Card>
                <CardBody className="space-y-4">
                  <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                      Change Account Password
                    </h3>
                    <p className="text-xs text-slate-500">
                      Passwords are hashed with Argon2id. Changing password will invalidate other active sessions.
                    </p>
                  </div>

                  {passwordError && (
                    <Alert variant="danger" title="Password Error">
                      {passwordError}
                    </Alert>
                  )}

                  <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                        Current Password *
                      </label>
                      <input
                        type="password"
                        required
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                          New Password *
                        </label>
                        <input
                          type="password"
                          required
                          placeholder="Min 8 characters"
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                          Confirm New Password *
                        </label>
                        <input
                          type="password"
                          required
                          value={passwordForm.confirmNewPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, confirmNewPassword: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <Button type="submit" size="md" loading={isChangingPassword} icon={Key} className="bg-teal-600 text-white">
                      Update Password
                    </Button>
                  </form>
                </CardBody>
              </Card>

              {/* Security Telemetry */}
              <Card>
                <CardBody className="space-y-3 text-xs">
                  <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Cybersecurity Architecture Status
                  </h4>
                  <div className="space-y-2">
                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                      <div>
                        <p className="font-bold">Argon2id Key Derivation</p>
                        <p className="text-slate-500">RFC 9106 password hashing (64MB memory cost, 3 iterations, 4 parallelism).</p>
                      </div>
                      <ShieldCheck className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                      <div>
                        <p className="font-bold">Token Session Security</p>
                        <p className="text-slate-500">Memory-only JWT access tokens with rotated HttpOnly refresh cookies in PostgreSQL.</p>
                      </div>
                      <ShieldCheck className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                    </div>
                  </div>
                </CardBody>
              </Card>
            </div>
          )}

          {/* TAB 5: NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <Card>
              <CardBody className="space-y-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                  Notification Preferences
                </h3>
                <div className="space-y-3 text-xs">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded text-teal-600" />
                    <span>Order Dispatch & Tracking Alerts (SMS & Email)</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded text-teal-600" />
                    <span>Price Drop Notifications on Wishlist Items</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" className="rounded text-teal-600" />
                    <span>Weekly Next-Gen Technology Newsletter</span>
                  </label>
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      </div>

      {/* Address Book Modal (Create & Edit) */}
      {isAddressModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
                {editingAddressId ? 'Edit Address' : 'Add New Address'}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddressModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAddress} className="p-4 sm:p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={addressForm.firstName}
                    onChange={(e) => setAddressForm({ ...addressForm, firstName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={addressForm.lastName}
                    onChange={(e) => setAddressForm({ ...addressForm, lastName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Address Label</label>
                  <input
                    type="text"
                    value={addressForm.label}
                    onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                    placeholder="Home, Office, Warehouse"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={addressForm.phone}
                    onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1">Street Address Line 1 *</label>
                <input
                  type="text"
                  required
                  placeholder="123 Main Street"
                  value={addressForm.addressLine1}
                  onChange={(e) => setAddressForm({ ...addressForm, addressLine1: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Apartment, Suite, Unit (Optional)</label>
                <input
                  type="text"
                  placeholder="Suite 400"
                  value={addressForm.addressLine2}
                  onChange={(e) => setAddressForm({ ...addressForm, addressLine2: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold block mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={addressForm.state}
                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Postal Code *</label>
                  <input
                    type="text"
                    required
                    value={addressForm.postalCode}
                    onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={addressForm.isDefault}
                    onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                    className="rounded text-teal-600"
                  />
                  <span>Set as primary default shipping address</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddressModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  loading={isSavingAddress}
                  className="bg-teal-600 text-white"
                >
                  Save Address
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Container>
  );
}
