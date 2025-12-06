"use client";

import CouponManagement from "../../../components/admin/CouponManagement";
import AdminCouponAnalytics from "../../../components/admin/AdminCouponAnalytics";
import AdminLayout from "../../../components/admin/AdminLayout";

const AdminCouponsPage = () => {
  return (
    <AdminLayout
      title="Coupon Management"
      description="Create and manage marketplace coupons"
      breadcrumb="Coupons"
    >
      <div className="space-y-8">
        <CouponManagement />
        <AdminCouponAnalytics />
      </div>
    </AdminLayout>
  );
};

export default AdminCouponsPage;
