"use client";

import React, { useState, useEffect } from 'react';
import { db } from '@/firebase/config';
import { collection, query, onSnapshot, getDocs } from 'firebase/firestore';
import { Gift, Users, TrendingUp, BarChart3, AlertCircle } from 'lucide-react';

const AdminCouponAnalytics = () => {
  const [coupons, setCoupons] = useState([]);
  const [couponStats, setCouponStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch all coupons (admin view)
    const q = query(collection(db, 'coupons'));

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const allCoupons = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      setCoupons(allCoupons);

      // Fetch usage stats for each coupon
      const statsMap = {};
      for (const coupon of allCoupons) {
        try {
          const usageQuery = query(
            collection(db, 'coupon_usages')
          );
          const usageSnap = await getDocs(usageQuery);
          
          const usedCount = usageSnap.docs.filter(doc => doc.data().couponCode === coupon.code).length;
          const usageLimit = coupon.maxUses || 0;
          const usagePercentage = usageLimit > 0 ? Math.round((usedCount / usageLimit) * 100) : 0;
          
          statsMap[coupon.code] = {
            usedCount,
            usageLimit,
            usagePercentage,
            remaining: Math.max(0, usageLimit - usedCount),
            isLimitReached: usageLimit > 0 && usedCount >= usageLimit
          };
        } catch (error) {
          statsMap[coupon.code] = {
            usedCount: 0,
            usageLimit: 0,
            usagePercentage: 0,
            remaining: 0,
            isLimitReached: false
          };
        }
      }

      setCouponStats(statsMap);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const isExpired = (expiryDate) => {
    if (!expiryDate) return false;
    
    let dateObj;
    if (typeof expiryDate === 'string') {
      dateObj = new Date(expiryDate);
    } else if (expiryDate.toDate && typeof expiryDate.toDate === 'function') {
      dateObj = expiryDate.toDate();
    } else if (expiryDate instanceof Date) {
      dateObj = expiryDate;
    }
    
    return dateObj && dateObj < new Date();
  };

  const formatDiscountDisplay = (coupon) => {
    if (coupon.discountType === 'percent') {
      return `${coupon.discountValue}% OFF`;
    }
    return `₹${coupon.discountValue} OFF`;
  };

  const getStatusColor = (coupon, stats) => {
    if (isExpired(coupon.expiryDate)) return 'bg-red-50 border-red-200';
    if (stats.isLimitReached) return 'bg-yellow-50 border-yellow-200';
    if (coupon.status !== 'active') return 'bg-gray-50 border-gray-200';
    return 'bg-green-50 border-green-200';
  };

  const getStatusBadge = (coupon, stats) => {
    if (isExpired(coupon.expiryDate)) return { label: 'EXPIRED', color: 'bg-red-100 text-red-800' };
    if (stats.isLimitReached) return { label: 'LIMIT REACHED', color: 'bg-yellow-100 text-yellow-800' };
    if (coupon.status !== 'active') return { label: coupon.status.toUpperCase(), color: 'bg-gray-100 text-gray-800' };
    return { label: 'ACTIVE', color: 'bg-green-100 text-green-800' };
  };

  if (loading) {
    return (
      <div className="bg-gray-50 rounded-lg p-8 text-center">
        <p className="text-gray-600">Loading coupon analytics...</p>
      </div>
    );
  }

  if (coupons.length === 0) {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
        <Gift size={32} className="mx-auto mb-3 text-blue-600" />
        <p className="text-gray-700 font-semibold mb-2">No coupons found</p>
        <p className="text-gray-600 text-sm">No coupons have been created yet</p>
      </div>
    );
  }

  const totalUses = Object.values(couponStats).reduce((sum, stat) => sum + stat.usedCount, 0);
  const activeCoupons = coupons.filter(c => c.status === 'active' && !isExpired(c.expiryDate)).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <BarChart3 size={24} className="text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-900">All Coupons Analytics</h2>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Coupons</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{coupons.length}</p>
            </div>
            <Gift size={32} className="text-blue-600 opacity-20" />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Uses</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{totalUses}</p>
            </div>
            <Users size={32} className="text-green-600 opacity-20" />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Active Coupons</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{activeCoupons}</p>
            </div>
            <TrendingUp size={32} className="text-orange-600 opacity-20" />
          </div>
        </div>
      </div>

      {/* Coupons List */}
      <div className="space-y-4 max-h-[600px] overflow-y-auto">
        {coupons.map((coupon) => {
          const stats = couponStats[coupon.code] || { usedCount: 0, usageLimit: 0, usagePercentage: 0, remaining: 0, isLimitReached: false };
          const statusBadge = getStatusBadge(coupon, stats);

          return (
            <div
              key={coupon.id}
              className={`border-2 rounded-lg p-4 transition-all ${getStatusColor(coupon, stats)}`}
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1">
                  {/* Code and Discount */}
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-bold text-lg text-blue-600">
                      {coupon.code}
                    </span>
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-semibold">
                      {formatDiscountDisplay(coupon)}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${statusBadge.color}`}>
                      {statusBadge.label}
                    </span>
                  </div>

                  {/* Description */}
                  {coupon.description && (
                    <p className="text-xs text-gray-700 mb-2">
                      {coupon.description}
                    </p>
                  )}

                  {/* Details */}
                  <div className="flex flex-wrap gap-3 text-xs text-gray-600">
                    {/* Coupon Type Display */}
                    <div>
                      Type: <span className="font-semibold">
                        {coupon.couponType === 'marketplace' ? 'Marketplace Wide' :
                         coupon.couponType === 'seller_specific' ? 'Seller Specific' :
                         coupon.couponType === 'product_specific' ? 'Product Specific' :
                         'Common'}
                      </span>
                    </div>
                    
                    {/* Seller/Product Information */}
                    {coupon.couponType === 'seller_specific' && coupon.selectedSellers && (
                      <div>
                        Sellers: <span className="font-semibold">
                          {coupon.selectedSellers.length === 1 
                            ? coupon.selectedSellers[0].name || 'Single Seller'
                            : `${coupon.selectedSellers.length} Sellers`}
                        </span>
                      </div>
                    )}
                    
                    {coupon.couponType === 'product_specific' && coupon.selectedProducts && (
                      <div>
                        Products: <span className="font-semibold">
                          {coupon.selectedProducts.length} Selected
                        </span>
                      </div>
                    )}
                    
                    {/* Legacy sellerId support */}
                    {coupon.sellerId && !coupon.couponType && (
                      <div>Seller: <span className="font-semibold">{coupon.sellerName || coupon.sellerId.slice(0, 8)}</span></div>
                    )}
                    
                    {coupon.minOrderValue && (
                      <div>Min: <span className="font-semibold">₹{coupon.minOrderValue}</span></div>
                    )}
                    {coupon.expiryDate && (
                      <div>Expires: <span className="font-semibold">{typeof coupon.expiryDate === 'string' ? coupon.expiryDate : coupon.expiryDate?.toDate?.().toLocaleDateString?.()}</span></div>
                    )}
                  </div>
                </div>
              </div>

              {/* Usage Stats - Compact */}
              <div className="border-t border-current border-opacity-20 pt-3 grid grid-cols-4 gap-2 text-xs">
                {/* Used Count */}
                <div className="bg-white bg-opacity-50 rounded p-2">
                  <div className="flex items-center gap-1 mb-1">
                    <Users size={12} className="text-blue-600" />
                    <p className="text-gray-600">Used</p>
                  </div>
                  <p className="text-lg font-bold text-gray-900">{stats.usedCount}</p>
                </div>

                {/* Remaining */}
                {stats.usageLimit > 0 && (
                  <div className="bg-white bg-opacity-50 rounded p-2">
                    <div className="flex items-center gap-1 mb-1">
                      <TrendingUp size={12} className="text-purple-600" />
                      <p className="text-gray-600">Left</p>
                    </div>
                    <p className="text-lg font-bold text-gray-900">{stats.remaining}</p>
                  </div>
                )}

                {/* Usage % */}
                {stats.usageLimit > 0 && (
                  <div className="bg-white bg-opacity-50 rounded p-2">
                    <div className="flex items-center gap-1 mb-1">
                      <BarChart3 size={12} className="text-green-600" />
                      <p className="text-gray-600">%</p>
                    </div>
                    <p className="text-lg font-bold text-gray-900">{stats.usagePercentage}%</p>
                  </div>
                )}

                {/* Limit Status */}
                {stats.usageLimit > 0 && (
                  <div className="bg-white bg-opacity-50 rounded p-2">
                    <div className="flex items-center gap-1 mb-1">
                      <AlertCircle size={12} className={stats.isLimitReached ? 'text-red-600' : 'text-green-600'} />
                      <p className="text-gray-600">Status</p>
                    </div>
                    <p className={`text-xs font-bold ${stats.isLimitReached ? 'text-red-600' : 'text-green-600'}`}>
                      {stats.isLimitReached ? 'Full' : 'OK'}
                    </p>
                  </div>
                )}
              </div>

              {/* Progress Bar */}
              {stats.usageLimit > 0 && (
                <div className="mt-3">
                  <div className="w-full bg-white bg-opacity-50 rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full transition-all ${
                        stats.usagePercentage >= 80 ? 'bg-red-500' : stats.usagePercentage >= 50 ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${stats.usagePercentage}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminCouponAnalytics;
