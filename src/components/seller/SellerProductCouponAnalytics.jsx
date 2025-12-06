"use client";

import React, { useState, useEffect } from 'react';
import { db } from '@/firebase/config';
import { collection, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { X, Package, Tag, TrendingUp, Users, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

const SellerProductCouponAnalytics = ({ onClose }) => {
  const { currentUser } = useAuth();
  const [productCouponData, setProductCouponData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    if (!currentUser) return;

    const fetchProductCouponData = async () => {
      try {
        setLoading(true);

        // Fetch all seller's products first
        const productsRef = collection(db, 'products');
        const productsQuery = query(productsRef, where('sellerId', '==', currentUser.uid));
        const productsSnap = await getDocs(productsQuery);

        const products = productsSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        // For each product, get coupon usage data
        const productCouponMap = {};

        for (const product of products) {
          const usageRef = collection(db, 'product_coupon_usages');
          const usageQuery = query(usageRef, where('productId', '==', product.id));

          const unsubscribe = onSnapshot(usageQuery, (snap) => {
            const usages = snap.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
            }));

            productCouponMap[product.id] = {
              product,
              usages,
              totalCouponUses: usages.length,
              uniqueCoupons: new Set(usages.map(u => u.couponCode)).size,
              totalCustomersUsing: new Set(usages.map(u => u.userId)).size,
            };

            // Group by coupon for display
            const couponBreakdown = {};
            usages.forEach(usage => {
              if (!couponBreakdown[usage.couponCode]) {
                couponBreakdown[usage.couponCode] = {
                  code: usage.couponCode,
                  discountType: usage.discountType,
                  discountValue: usage.discountValue,
                  count: 0,
                  totalDiscount: 0,
                };
              }
              couponBreakdown[usage.couponCode].count += 1;
              couponBreakdown[usage.couponCode].totalDiscount +=
                usage.discountType === 'percent'
                  ? 0 // Can't calculate without order value
                  : usage.discount || 0;
            });

            productCouponMap[product.id].couponBreakdown = Object.values(couponBreakdown);

            setProductCouponData(
              Object.values(productCouponMap).filter(item => item.totalCouponUses > 0)
            );
          });

          return unsubscribe;
        }
      } catch (error) {
        console.error('Error fetching product coupon data:', error);
        toast.error('Failed to load product coupon analytics');
      } finally {
        setLoading(false);
      }
    };

    fetchProductCouponData();
  }, [currentUser]);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-1000">
        <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-1000">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Package size={28} className="text-indigo-600" />
            Product Coupon Analytics
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X size={24} />
          </button>
        </div>

        {productCouponData.length === 0 ? (
          <div className="text-center py-12">
            <Package size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600 text-lg">No coupon usage on your products yet.</p>
            <p className="text-gray-500 text-sm mt-2">
              Coupons applied to orders will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {productCouponData.map((item) => (
              <div
                key={item.product.id}
                className="border border-gray-200 rounded-lg p-4 hover:border-indigo-400 transition"
              >
                {/* Product Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                      <Package size={20} className="text-indigo-600" />
                      {item.product.title}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Product ID: {item.product.id}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedProduct(selectedProduct?.id === item.product.id ? null : item.product.id)}
                    className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm transition"
                  >
                    {selectedProduct?.id === item.product.id ? 'Hide Details' : 'View Details'}
                  </button>
                </div>

                {/* Product Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  <div className="bg-blue-50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {item.totalCouponUses}
                    </div>
                    <div className="text-xs text-blue-700 font-medium flex items-center justify-center gap-1 mt-1">
                      <TrendingUp size={14} />
                      Total Uses
                    </div>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {item.uniqueCoupons}
                    </div>
                    <div className="text-xs text-purple-700 font-medium flex items-center justify-center gap-1 mt-1">
                      <Tag size={14} />
                      Unique Coupons
                    </div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {item.totalCustomersUsing}
                    </div>
                    <div className="text-xs text-green-700 font-medium flex items-center justify-center gap-1 mt-1">
                      <Users size={14} />
                      Customers
                    </div>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      ₹{item.couponBreakdown.reduce((sum, c) => sum + c.totalDiscount, 0)}
                    </div>
                    <div className="text-xs text-orange-700 font-medium flex items-center justify-center gap-1 mt-1">
                      <Zap size={14} />
                      Flat Savings
                    </div>
                  </div>
                </div>

                {/* Expandable Coupon Breakdown */}
                {selectedProduct?.id === item.product.id && (
                  <div className="border-t pt-4 mt-4">
                    <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <Tag size={16} />
                      Coupons Applied to This Product
                    </h4>
                    <div className="space-y-2">
                      {item.couponBreakdown.map((coupon) => (
                        <div
                          key={coupon.code}
                          className="bg-gray-50 rounded p-3 flex items-center justify-between"
                        >
                          <div className="flex-1">
                            <div className="font-semibold text-gray-800">
                              {coupon.code}
                            </div>
                            <div className="text-sm text-gray-600">
                              {coupon.discountType === 'percent'
                                ? `${coupon.discountValue}% off`
                                : `₹${coupon.discountValue} off`}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-indigo-600">
                              {coupon.count} time{coupon.count !== 1 ? 's' : ''}
                            </div>
                            {coupon.totalDiscount > 0 && (
                              <div className="text-sm text-gray-600">
                                ₹{coupon.totalDiscount} saved
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerProductCouponAnalytics;
