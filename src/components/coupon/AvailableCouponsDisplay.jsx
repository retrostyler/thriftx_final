"use client";

import React, { useState, useEffect } from 'react';
import { db } from '@/firebase/config';
import { collection, query, where, onSnapshot, getDocs } from 'firebase/firestore';
import { Gift, Users, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';

const AvailableCouponsDisplay = ({ onSelectCoupon }) => {
  const [coupons, setCoupons] = useState([]);
  const [couponUsage, setCouponUsage] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch active coupons
    const q = query(
      collection(db, 'coupons'),
      where('status', '==', 'active')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const activeCoupons = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      setCoupons(activeCoupons);

      // Fetch usage count for each coupon
      const usageMap = {};
      for (const coupon of activeCoupons) {
        try {
          const usageQuery = query(
            collection(db, 'coupon_usages'),
            where('couponCode', '==', coupon.code)
          );
          const usageSnap = await getDocs(usageQuery);
          usageMap[coupon.code] = usageSnap.size;
        } catch (error) {
          console.error(`Error fetching usage for ${coupon.code}:`, error);
          usageMap[coupon.code] = 0;
        }
      }

      setCouponUsage(usageMap);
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

  if (loading) {
    return (
      <div className="bg-gray-50 rounded-lg p-4 text-center">
        <p className="text-gray-600">Loading available coupons...</p>
      </div>
    );
  }

  if (coupons.length === 0) {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
        <Gift size={24} className="mx-auto mb-2 text-blue-600" />
        <p className="text-gray-700">No active coupons available at the moment</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Gift size={20} className="text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Available Coupons</h3>
      </div>

      <div className="grid gap-3">
        {coupons.map((coupon) => {
          const usageCount = couponUsage[coupon.code] || 0;
          const expired = isExpired(coupon.expiryDate);

          return (
            <div
              key={coupon.id}
              className={`border rounded-lg p-4 transition-all ${
                expired
                  ? 'bg-gray-100 border-gray-200 opacity-50'
                  : 'bg-white border-blue-200 hover:shadow-md'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  {/* Code and Discount */}
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-bold text-lg text-blue-600">
                      {coupon.code}
                    </span>
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-sm font-semibold">
                      {formatDiscountDisplay(coupon)}
                    </span>
                  </div>

                  {/* Description */}
                  {coupon.description && (
                    <p className="text-sm text-gray-600 mb-2">
                      {coupon.description}
                    </p>
                  )}

                  {/* Min Order Value */}
                  {coupon.minOrderValue && (
                    <p className="text-xs text-gray-500 mb-2">
                      Min. order: ₹{coupon.minOrderValue}
                    </p>
                  )}

                  {/* Usage Stats */}
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-1 text-sm">
                      <Users size={14} className="text-blue-600" />
                      <span className="font-semibold text-gray-700">
                        {usageCount}
                      </span>
                      <span className="text-gray-600">used</span>
                    </div>

                    {coupon.maxUses && (
                      <div className="flex items-center gap-1 text-sm">
                        <TrendingUp size={14} className="text-purple-600" />
                        <span className="text-gray-600">
                          {coupon.maxUses - usageCount} remaining
                        </span>
                      </div>
                    )}

                    {expired && (
                      <span className="text-xs text-red-600 font-semibold">
                        EXPIRED
                      </span>
                    )}
                  </div>
                </div>

                {/* Apply Button */}
                {!expired && (
                  <button
                    onClick={() => {
                      onSelectCoupon(coupon.code);
                      toast.success(`Coupon ${coupon.code} copied to clipboard!`);
                    }}
                    className="px-3 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition whitespace-nowrap"
                  >
                    Use
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-gray-700">
        <p>
          <strong>Tip:</strong> Click "Use" to apply a coupon. You can see how many customers have used each coupon to pick the most popular deals!
        </p>
      </div>
    </div>
  );
};

export default AvailableCouponsDisplay;
