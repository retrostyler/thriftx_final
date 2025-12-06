"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Eye } from "lucide-react";
import { getAllOrders } from "@/lib/adminService";

// Dummy components — replace with your actual ones
const StatusBadge = ({ status, children }) => (
  <span className="px-2 py-1 rounded bg-gray-100 border text-sm">{children}</span>
);

const ActionButton = ({ children, className }) => (
  <button className={`rounded bg-gray-200 hover:bg-gray-300 ${className}`}>
    {children}
  </button>
);

export default function OrdersVendorsPage({ fetchedVendors = [] }) {
  const [orders, setOrders] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const realOrders = await getAllOrders();
        setOrders(realOrders);
      } catch (error) {
        // Error fetching orders
      }
    };

    fetchOrders();
  }, []);

  // ---------------------------------------------
  // ✅ FILTER ORDERS SAFELY
  // ---------------------------------------------
  const filteredOrders = useMemo(() => {
    const q = searchQuery.toLowerCase();

    return orders.filter(order => {
      const idMatch = order?.id?.toLowerCase().includes(q);
      const nameMatch = order?.customerName?.toLowerCase().includes(q);
      return idMatch || nameMatch;
    });
  }, [orders, searchQuery]);

  // ---------------------------------------------
  // ✅ CLEAN VENDOR DATA (fix NaN & invalid dates)
  // ---------------------------------------------
  const vendors = useMemo(() => {
    return fetchedVendors.map(vendor => {
      let joinedDate = "Unknown";

      if (vendor.createdAt) {
        const date = new Date(vendor.createdAt);
        joinedDate = !isNaN(date.getTime())
          ? date.toLocaleDateString()
          : "Unknown";
      }

      return {
        ...vendor,
        joinedDate,
        responseTime: vendor.responseTime || "N/A"
      };
    });
  }, [fetchedVendors]);

  return (
    <div className="p-6 space-y-10">

      {/* -----------------------------------------
          🔎 SEARCH BAR
      ------------------------------------------ */}
      <input
        type="text"
        placeholder="Search orders by ID or customer..."
        value={searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
        className="border p-2 rounded w-full"
      />

      {/* -----------------------------------------
          📦 ORDERS TABLE
      ------------------------------------------ */}
      <div className="bg-white rounded-xl overflow-hidden border border-gray-200 shadow-sm">
        <div className="grid grid-cols-5 gap-4 p-4 bg-gray-50 border-b border-gray-200 font-semibold text-gray-700">
          <div>Order ID</div>
          <div>Customer</div>
          <div>Total</div>
          <div>Status</div>
          <div className="text-right pr-4">Actions</div>
        </div>

        {filteredOrders.map(order => (
          <div
            key={order.id}
            className="grid grid-cols-5 gap-4 p-4 border-b border-gray-100 items-center hover:bg-gray-50"
          >
            <div className="text-gray-800 truncate">
              {order.id?.slice(-8) || "N/A"}
            </div>

            <div className="text-gray-800 truncate">
              {order.customerName || "N/A"}
            </div>

            <div className="text-gray-800">
              ₹{order.total ? order.total.toLocaleString() : "0"}
            </div>

            <div>
              <StatusBadge status={order.status}>{order.status || "N/A"}</StatusBadge>
            </div>

            <div className="flex justify-end gap-2 text-right">
              <ActionButton className="secondary p-2 px-3">
                <Eye size={18} />
              </ActionButton>

              
            </div>
          </div>
        ))}

        {!filteredOrders.length && (
          <div className="p-4 text-center text-gray-500">
            No orders found matching the filter.
          </div>
        )}
      </div>

      {/* -----------------------------------------
          🧑‍💼 VENDORS LIST
      ------------------------------------------ */}
      <div className="vendor-container bg-white p-6 rounded-xl border shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Vendors</h2>

        <div className="vendor-list grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vendors.map(vendor => (
            <div
              key={vendor.id}
              className="vendor-card p-4 border rounded-lg shadow-sm bg-gray-50"
            >
              <h3 className="text-lg font-semibold">{vendor.name}</h3>
              <p className="text-gray-700">{vendor.email}</p>
              <p className="text-gray-600">Joined: {vendor.joinedDate}</p>
              <p className="text-gray-600">Response Time: {vendor.responseTime}</p>

              <div className="actions flex gap-3 mt-3">
                <button className="ban-button px-3 py-1 rounded bg-red-500 text-white hover:bg-red-600">
                  Ban
                </button>

                <button className="details-button px-3 py-1 rounded bg-blue-500 text-white hover:bg-blue-600">
                  View Details
                </button>
              </div>
            </div>
          ))}

          {!vendors.length && (
            <div className="text-center col-span-full text-gray-500">
              No vendors found.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
