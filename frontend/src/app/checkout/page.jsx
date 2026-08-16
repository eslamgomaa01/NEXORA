'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import Container from '../../components/layout/Container';
import Breadcrumb from '../../components/navigation/Breadcrumb';
import Button from '../../components/buttons/Button';
import Card, { CardBody } from '../../components/cards/Card';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { ApiService } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { 
  ShieldCheck, 
  Truck, 
  CreditCard, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  ShoppingBag, 
  Lock, 
  Check, 
  AlertCircle,
  ExternalLink,
  RefreshCw
} from 'lucide-react';

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();
  const { user, addresses } = useAuth();
  const { showNotification } = useNotification();

  const [currentStep, setCurrentStep] = useState(1);
  const [isCompleted, setIsCompleted] = useState(false);
  const [createdOrderNumber, setCreatedOrderNumber] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [isVerifyingReturn, setIsVerifyingReturn] = useState(false);
  const [paymentCanceled, setPaymentCanceled] = useState(false);

  // Step 1: Address form state
  const [shippingAddress, setShippingAddress] = useState({
    firstName: user?.firstName || 'Alex',
    lastName: user?.lastName || 'Morgan',
    email: user?.email || 'alex.morgan@example.com',
    phone: user?.phone || '+1 (555) 234-5678',
    street: '742 Evergreen Terrace',
    city: 'Seattle',
    state: 'WA',
    zip: '98101',
    country: 'United States'
  });

  // Handle Stripe Return URL Parameters
  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    const success = searchParams.get('success');
    const canceled = searchParams.get('canceled');
    const orderNumber = searchParams.get('order_number');

    if (canceled) {
      setPaymentCanceled(true);
      showNotification({
        type: 'warning',
        title: 'Payment Cancelled',
        message: 'Your checkout session was cancelled. No charges were made.'
      });
      return;
    }

    if (success && sessionId) {
      setIsVerifyingReturn(true);
      ApiService.payments.verifySession(sessionId)
        .then((res) => {
          if (res.success && res.data?.order) {
            setConfirmedOrder(res.data.order);
            setCreatedOrderNumber(res.data.order.order_number || orderNumber || 'ORD-2026-CONFIRMED');
            setIsCompleted(true);
            clearCart();
            showNotification({
              type: 'success',
              title: 'Payment Confirmed',
              message: `Order #${res.data.order.order_number} has been verified and confirmed in PostgreSQL.`
            });
          }
        })
        .catch((err) => {
          console.error('[Checkout]: Return verification failed:', err);
        })
        .finally(() => {
          setIsVerifyingReturn(false);
        });
    }
  }, [searchParams]);

  // Dynamically update address if user logs in or addresses are loaded
  useEffect(() => {
    if (user) {
      const defaultAddr = addresses?.find((a) => a.isDefault) || addresses?.[0] || null;
      setShippingAddress((prev) => ({
        ...prev,
        firstName: user.firstName || prev.firstName,
        lastName: user.lastName || prev.lastName,
        email: user.email || prev.email,
        phone: user.phone || defaultAddr?.phone || prev.phone,
        street: defaultAddr?.street || prev.street,
        city: defaultAddr?.city || prev.city,
        state: defaultAddr?.state || prev.state,
        zip: defaultAddr?.zip || prev.zip,
        country: defaultAddr?.country || prev.country
      }));
      setCardInfo((prev) => ({
        ...prev,
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || prev.name
      }));
    }
  }, [user, addresses]);

  // Step 2: Delivery method
  const [deliveryMethod, setDeliveryMethod] = useState('standard');

  // Step 3: Payment method
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardInfo, setCardInfo] = useState({
    name: 'Alex Morgan',
    number: '•••• •••• •••• 4242',
    expiry: '12/28',
    cvv: '•••'
  });

  const deliveryOptions = [
    { id: 'standard', name: 'Free Standard Delivery', time: '3-5 Business Days', price: 0 },
    { id: 'express', name: 'Priority Express Delivery', time: '2 Business Days', price: 15.00 },
    { id: 'overnight', name: 'Overnight Air Courier', time: 'Next Business Morning', price: 25.00 }
  ];

  const selectedDelivery = deliveryOptions.find((d) => d.id === deliveryMethod) || deliveryOptions[0];
  const estimatedTax = subtotal * 0.08;
  const grandTotal = subtotal + selectedDelivery.price + estimatedTax;

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!shippingAddress.firstName || !shippingAddress.email || !shippingAddress.street) {
        showNotification({
          type: 'warning',
          title: 'Missing Required Fields',
          message: 'Please fill in your name, email, and street address.'
        });
        return;
      }
    }
    setCurrentStep((prev) => Math.min(4, prev + 1));
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  const handlePlaceOrder = async () => {
    setIsSubmittingOrder(true);
    try {
      const returnBase = typeof window !== 'undefined' ? `${window.location.origin}/checkout` : 'http://localhost:3000/checkout';
      const orderPayload = {
        shippingAddress: {
          firstName: shippingAddress.firstName,
          lastName: shippingAddress.lastName,
          email: shippingAddress.email,
          phone: shippingAddress.phone,
          street: shippingAddress.street,
          city: shippingAddress.city,
          state: shippingAddress.state,
          zip: shippingAddress.zip,
          country: shippingAddress.country
        },
        deliveryMethod: deliveryMethod.toUpperCase(),
        paymentMethod: paymentMethod.toUpperCase(),
        successUrl: `${returnBase}?success=true&session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${returnBase}?canceled=true`,
        items: items.map((item) => {
          const sku = item.selectedVariant?.sku || item.variant?.sku || item.product?.variants?.[0]?.sku || item.sku || item.product?.sku;
          return {
            sku,
            quantity: item.quantity,
            productMongoId: item.product?.id || item.product?._id,
            productTitle: item.product?.title,
            variantName: item.selectedVariant?.name || item.variant?.name,
            productImage: item.product?.images?.[0]?.url || item.product?.image,
            productSlug: item.product?.slug
          };
        })
      };

      const res = await ApiService.orders.create(orderPayload);
      if (res.success && res.data?.order) {
        const createdOrder = res.data.order;
        const orderNum = createdOrder.order_number || createdOrder.orderNumber;
        const paymentSession = createdOrder.paymentSession;

        // If Stripe Checkout URL is returned and live, redirect customer
        if (paymentSession?.checkoutUrl && paymentSession.checkoutUrl.startsWith('https://checkout.stripe.com')) {
          window.location.href = paymentSession.checkoutUrl;
          return;
        }

        // Mock / Offline Test Mode or Direct Confirmation
        setCreatedOrderNumber(orderNum);
        setConfirmedOrder(createdOrder);
        setIsCompleted(true);
        clearCart();
        showNotification({
          type: 'success',
          title: 'Order Placed',
          message: `Your order #${orderNum} has been recorded in PostgreSQL.`
        });
      } else {
        showNotification({
          type: 'error',
          title: 'Order Placement Failed',
          message: res.message || 'Could not complete order. Please check inventory.'
        });
      }
    } catch (e) {
      showNotification({
        type: 'error',
        title: 'Error',
        message: e.message || 'An error occurred during order submission.'
      });
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  // VERIFYING STRIPE RETURN
  if (isVerifyingReturn) {
    return (
      <Container className="py-16 max-w-xl text-center space-y-6 bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen">
        <div className="w-16 h-16 rounded-full bg-teal-100 dark:bg-teal-950/80 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto shadow-lg animate-spin">
          <RefreshCw className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white font-display">
            Verifying Stripe Payment...
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Confirming cryptographic webhook event and synchronizing PostgreSQL transaction ledger.
          </p>
        </div>
      </Container>
    );
  }

  // ORDER COMPLETION CONFIRMATION SCREEN
  if (isCompleted) {
    return (
      <Container className="py-12 max-w-2xl text-center space-y-6 bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen">
        <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-lg">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider">
            Order Confirmation
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white font-display">
            Thank You for Your Order!
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Order <strong className="text-slate-900 dark:text-white font-mono">{createdOrderNumber}</strong> is confirmed. A notification was sent to {shippingAddress.email}.
          </p>
        </div>

        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] text-left space-y-4 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">
            Dispatch Details
          </h3>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-slate-400">Shipping Address</p>
              <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                {shippingAddress.firstName} {shippingAddress.lastName}<br />
                {shippingAddress.street}<br />
                {shippingAddress.city}, {shippingAddress.state} {shippingAddress.zip}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Payment & Delivery</p>
              <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                Method: Stripe Secure Card<br />
                Delivery: {selectedDelivery.name}<br />
                Status: <span className="text-emerald-600 dark:text-emerald-400 font-bold">Confirmed / Paid</span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
          <Link href="/orders" className="w-full sm:w-auto">
            <Button size="md" className="w-full sm:w-auto bg-teal-600 text-white">
              View in Order History
            </Button>
          </Link>
          <Link href="/products" className="w-full sm:w-auto">
            <Button variant="outline" size="md" className="w-full sm:w-auto">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </Container>
    );
  }

  // EMPTY CART GUARD
  if (items.length === 0) {
    return (
      <Container className="py-12 max-w-xl text-center space-y-6 bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen">
        <Breadcrumb items={[{ label: 'Checkout', href: '/checkout' }]} />
        <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Your Shopping Cart is Empty</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Add items to your cart before proceeding through the checkout process.
          </p>
          <Link href="/products">
            <Button size="md" className="mt-2 bg-teal-600 text-white">Explore Products</Button>
          </Link>
        </div>
      </Container>
    );
  }

  const steps = [
    { num: 1, title: 'Shipping Address' },
    { num: 2, title: 'Delivery Method' },
    { num: 3, title: 'Payment Method' },
    { num: 4, title: 'Review & Pay' }
  ];

  return (
    <Container className="py-8 space-y-8 bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen transition-colors">
      <Breadcrumb items={[{ label: 'Cart', href: '/cart' }, { label: 'Checkout', href: '/checkout' }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif">
            Secure Multi-Step Checkout
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            End-to-end encrypted order fulfillment via PostgreSQL transactional ledger and Stripe.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/80 px-3.5 py-1.5 rounded-full border border-teal-200 dark:border-teal-800/40">
          <Lock className="w-3.5 h-3.5" /> 256-bit SSL Encrypted
        </div>
      </div>

      {paymentCanceled && (
        <Card className="border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20">
          <CardBody className="p-4 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Checkout was cancelled. Your cart items remain saved so you can retry payment.</span>
            </div>
            <button onClick={() => setPaymentCanceled(false)} className="text-slate-400 hover:text-slate-600">✕</button>
          </CardBody>
        </Card>
      )}

      {/* Step Progress Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {steps.map((s) => (
          <div
            key={s.num}
            className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 transition-all ${
              currentStep === s.num
                ? 'border-teal-600 bg-teal-50/50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 font-bold shadow-sm'
                : currentStep > s.num
                ? 'border-emerald-300 bg-emerald-50/30 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300'
                : 'border-slate-200 dark:border-slate-800 text-slate-400 bg-white dark:bg-[#0b1120]'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                currentStep === s.num
                  ? 'bg-teal-600 text-white'
                  : currentStep > s.num
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
              }`}
            >
              {currentStep > s.num ? <Check className="w-3.5 h-3.5" /> : s.num}
            </div>
            <span className="truncate">{s.title}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Multi-Step Forms (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* STEP 1: SHIPPING ADDRESS */}
          {currentStep === 1 && (
            <Card>
              <CardBody className="space-y-4 p-6">
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                  <Truck className="w-4 h-4 text-teal-600 dark:text-teal-400" /> 1. Shipping Address
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">First Name *</label>
                    <input
                      type="text"
                      value={shippingAddress.firstName}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, firstName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">Last Name *</label>
                    <input
                      type="text"
                      value={shippingAddress.lastName}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, lastName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">Email Address (for order receipts) *</label>
                    <input
                      type="email"
                      value={shippingAddress.email}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, email: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">Street Address *</label>
                    <input
                      type="text"
                      value={shippingAddress.street}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">City *</label>
                    <input
                      type="text"
                      value={shippingAddress.city}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">Postal / ZIP Code</label>
                    <input
                      type="text"
                      value={shippingAddress.zip}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, zip: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>
              </CardBody>
            </Card>
          )}

          {/* STEP 2: DELIVERY METHOD */}
          {currentStep === 2 && (
            <Card>
              <CardBody className="space-y-4 p-6">
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                  <Truck className="w-4 h-4 text-teal-600 dark:text-teal-400" /> 2. Delivery Method
                </h3>

                <div className="space-y-3">
                  {deliveryOptions.map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                        deliveryMethod === opt.id
                          ? 'border-teal-600 bg-teal-50/50 dark:bg-teal-950/30 ring-2 ring-teal-500/20'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="deliveryMethod"
                          checked={deliveryMethod === opt.id}
                          onChange={() => setDeliveryMethod(opt.id)}
                          className="text-teal-600 focus:ring-teal-500"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white">{opt.name}</p>
                          <p className="text-[11px] text-slate-500">{opt.time}</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white font-mono">
                        {opt.price === 0 ? 'FREE' : formatCurrency(opt.price)}
                      </span>
                    </label>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}

          {/* STEP 3: PAYMENT METHOD */}
          {currentStep === 3 && (
            <Card>
              <CardBody className="space-y-4 p-6">
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-teal-600 dark:text-teal-400" /> 3. Payment Gateway
                </h3>

                <div className="p-4 rounded-xl border border-teal-200 dark:border-teal-900/60 bg-teal-50/40 dark:bg-teal-950/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-teal-900 dark:text-teal-200">Stripe Payment Gateway</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-600 text-white font-mono">PCI-DSS Level 1</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    Your card credentials are tokenized directly through Stripe. No sensitive payment numbers touch our application server.
                  </p>
                </div>
              </CardBody>
            </Card>
          )}

          {/* STEP 4: REVIEW & PLACE ORDER */}
          {currentStep === 4 && (
            <Card>
              <CardBody className="space-y-6 p-6">
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" /> 4. Final Review & Confirmation
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 text-xs">
                  <div>
                    <span className="text-slate-400 block uppercase font-bold text-[10px]">Ship To</span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 mt-1">
                      {shippingAddress.firstName} {shippingAddress.lastName}<br />
                      {shippingAddress.street}, {shippingAddress.city} {shippingAddress.zip}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400 block uppercase font-bold text-[10px]">Carrier & Service</span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 mt-1">
                      {selectedDelivery.name}<br />
                      Estimated: {selectedDelivery.time}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-teal-200 dark:border-teal-900/60 bg-teal-50/30 dark:bg-teal-950/20 text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                  <span>Clicking &quot;Pay with Stripe&quot; will reserve your inventory items and initiate secure transaction verification.</span>
                </div>
              </CardBody>
            </Card>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-2">
            {currentStep > 1 ? (
              <Button
                onClick={handlePrevStep}
                variant="outline"
                size="md"
                icon={ArrowLeft}
              >
                Previous Step
              </Button>
            ) : (
              <Link href="/cart">
                <Button variant="ghost" size="md">
                  Return to Cart
                </Button>
              </Link>
            )}

            {currentStep < 4 ? (
              <Button
                onClick={handleNextStep}
                size="md"
                icon={ArrowRight}
                className="bg-teal-600 hover:bg-teal-500 text-white"
              >
                Continue to Step {currentStep + 1}
              </Button>
            ) : (
              <Button
                onClick={handlePlaceOrder}
                size="lg"
                isLoading={isSubmittingOrder}
                icon={CheckCircle2}
                className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg"
              >
                Pay with Stripe ({formatCurrency(grandTotal)})
              </Button>
            )}
          </div>
        </div>

        {/* Right Column: Order Summary Sidebar (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <Card>
            <CardBody className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display pb-2 border-b border-slate-100 dark:border-slate-800">
                Summary ({items.length} items)
              </h3>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto pr-1">
                {items.map((item, idx) => (
                  <div key={idx} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between text-xs">
                    <div className="truncate pr-2">
                      <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{item.product?.title || 'Product'}</p>
                      <p className="text-[10px] text-slate-400">Qty: {item.quantity} • {item.selectedVariant?.name || 'Standard'}</p>
                    </div>
                    <span className="font-bold text-slate-900 dark:text-white font-mono shrink-0">
                      {formatCurrency(parseFloat(item.selectedVariant?.price || item.product?.price || 0) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Delivery ({selectedDelivery.name})</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">{selectedDelivery.price === 0 ? 'FREE' : formatCurrency(selectedDelivery.price)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Estimated Tax (8%)</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">{formatCurrency(estimatedTax)}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-slate-900 dark:text-white pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span>Grand Total</span>
                  <span className="font-mono text-teal-600 dark:text-teal-400">{formatCurrency(grandTotal)}</span>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </Container>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-xs text-slate-500">Loading Checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
