"use client"
import DashboardComponent from '@/components/seller/DashboardComponent';
import React, { useState } from 'react';
import dynamic from 'next/dynamic';

const SellerCouponAnalytics = dynamic(() => import('@/components/seller/SellerCouponAnalytics'), { ssr: false });
const SellerProductCouponAnalytics = dynamic(() => import('@/components/seller/SellerProductCouponAnalytics'), { ssr: false });

const Dashboard = () => {
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showProductCouponAnalytics, setShowProductCouponAnalytics] = useState(false);

  return (
    <>
      <DashboardComponent 
        onShowCoupons={() => setShowAnalytics(true)} 
        onShowAnalytics={() => setShowAnalytics(true)}
        onShowProductCouponAnalytics={() => setShowProductCouponAnalytics(true)}
      />
      
      {showAnalytics && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl w-full relative my-8">
            <button
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 text-2xl font-bold"
              onClick={() => setShowAnalytics(false)}
              aria-label="Close"
            >
              &times;
            </button>
            <SellerCouponAnalytics />
          </div>
        </div>
      )}

      {showProductCouponAnalytics && (
        <SellerProductCouponAnalytics onClose={() => setShowProductCouponAnalytics(false)} />
      )}
    </>
  );
};

export default Dashboard;
