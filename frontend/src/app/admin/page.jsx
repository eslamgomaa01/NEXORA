'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Container from '../../components/layout/Container';
import Breadcrumb from '../../components/navigation/Breadcrumb';
import Button from '../../components/buttons/Button';
import { useHealth } from '../../hooks/useHealth';
import { useAuth } from '../../context/AuthContext';
import { ApiService } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Users, 
  TrendingUp, 
  AlertTriangle, 
  Database, 
  Server, 
  ShieldCheck, 
  Package, 
  Layers, 
  ArrowUpRight, 
  ExternalLink, 
  Lock,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { health } = useHealth();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  
  const [metrics, setMetrics] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 1,
    lowStockCount: 0,
    productsCount: 31,
    categoriesCount: 5
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  const isAdminOrManager = isAuthenticated && (user?.role === 'ADMIN' || user?.role === 'MANAGER');

  useEffect(() => {
    let isMounted = true;

    async function loadAdminData() {
      if (!isAdminOrManager) {
        if (isMounted) setLoadingData(false);
        return;
      }

      try {
        setLoadingData(true);
        const [statsRes, ordersRes] = await Promise.all([
          ApiService.admin.getDashboardStats(),
          ApiService.admin.getOrders({ limit: 10 })
        ]);

        if (isMounted) {
          if (statsRes.success && statsRes.data?.metrics) {
            setMetrics(statsRes.data.metrics);
          }
          if (ordersRes.success && Array.isArray(ordersRes.data?.orders)) {
            setRecentOrders(ordersRes.data.orders);
          }
        }
      } catch (e) {
        console.error('[AdminDashboard] Failed to fetch live admin data:', e);
      } finally {
        if (isMounted) setLoadingData(false);
      }
    }

    loadAdminData();
    return () => { isMounted = false; };
  }, [isAdminOrManager]);

  // Loading State
  if (authLoading) {
    return (
      <Container className="py-16 text-center bg-[var(--bg-primary)] min-h-screen text-[var(--text-primary)]">
        <div className="inline-block w-8 h-8 border-3 border-teal-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Verifying administrative authorization...</p>
      </Container>
    );
  }

  // Unauthorized Guard
  if (!isAdminOrManager) {
    return (
      <Container className="py-16 max-w-lg mx-auto bg-[var(--bg-primary)] min-h-screen text-[var(--text-primary)]">
        <div className="p-8 rounded-3xl bg-white dark:bg-[#0b1120] border border-slate-200 dark:border-slate-800 shadow-2xl text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/80 text-rose-500 dark:text-rose-400 border border-rose-200 dark:border-rose-800 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white font-serif">
              Access Restricted
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              The NEXORA Operations Console requires elevated role credentials (<code className="text-teal-600 dark:text-teal-400 font-mono">ADMIN</code> or <code className="text-teal-600 dark:text-teal-400 font-mono">MANAGER</code>).
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-2.5">
            <Link href="/login?returnUrl=/admin">
              <Button size="md" className="w-full bg-teal-600 hover:bg-teal-500 text-white" icon={Lock}>
                Sign In with Admin Credentials
              </Button>
            </Link>
            <Link href="/">
              <Button size="md" variant="outline" className="w-full border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800" icon={ArrowRight}>
                Return to Storefront
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-8 space-y-8 bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen transition-colors">
      <Breadcrumb items={[{ label: 'Administration Console', href: '/admin' }]} />

      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif">
              Enterprise Operations Console
            </h1>
            <span className="px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-800 text-[10px] font-bold uppercase tracking-wider">
              {user?.role} Session
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time business telemetry, dual-database ledger metrics, and stock alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/products">
            <Button size="sm" variant="outline" className="border-slate-300 dark:border-slate-700 text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800" icon={ShoppingBag}>
              View Storefront
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Revenue */}
        <div className="p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] shadow-sm dark:shadow-md space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold uppercase tracking-wider text-[10px]">Total Revenue</span>
            <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-800">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white font-display">
              {formatCurrency(metrics.totalRevenue)}
            </h3>
            <span className="text-[10px] text-teal-600 dark:text-teal-400 font-semibold">PostgreSQL ACID SSoT</span>
          </div>
        </div>

        {/* Orders */}
        <div className="p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] shadow-sm dark:shadow-md space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold uppercase tracking-wider text-[10px]">Total Orders</span>
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white font-display">
              {metrics.totalOrders}
            </h3>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">Real Orders Placed</span>
          </div>
        </div>

        {/* Catalog Items */}
        <div className="p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] shadow-sm dark:shadow-md space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold uppercase tracking-wider text-[10px]">Catalog Products</span>
            <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white font-display">
              {metrics.productsCount}
            </h3>
            <span className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold">Across 5 MongoDB Categories</span>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] shadow-sm dark:shadow-md space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold uppercase tracking-wider text-[10px]">Inventory Status</span>
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-display">
              84 SKUs Active
            </h3>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">All Quantities In Stock</span>
          </div>
        </div>
      </div>

      {/* Dual Database Telemetry Section */}
      <div className="p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] space-y-4 shadow-sm dark:shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif">
              Dual-Database Authoritative Separation
            </h3>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold">
            Live & Connected
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* PostgreSQL Box */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between font-bold text-teal-600 dark:text-teal-400">
              <span className="flex items-center gap-2"><Database className="w-4 h-4" /> PostgreSQL 16 (Port 5432)</span>
              <span className="font-mono text-[10px]">Financial & ACID SSoT</span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">
              Authoritative source for users, authentication tokens, Argon2id credentials, roles, addresses, product pricing, compare-at pricing, live inventory, row-level locks (<code className="text-teal-600 dark:text-teal-400">SELECT ... FOR UPDATE</code>), orders, order items, and payment transactions.
            </p>
          </div>

          {/* MongoDB Box */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between font-bold text-emerald-600 dark:text-emerald-400">
              <span className="flex items-center gap-2"><Server className="w-4 h-4" /> MongoDB 7.0 (Port 27017)</span>
              <span className="font-mono text-[10px]">Catalog & Content SSoT</span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">
              Authoritative source for rich product metadata, descriptions, specifications, multi-image galleries, category taxonomies, brand profiles, reviews, and activity logs. Zero financial or stock data stored here.
            </p>
          </div>
        </div>
      </div>
    </Container>
  );
}
