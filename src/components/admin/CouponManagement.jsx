"use client";

import React, { useState, useEffect } from 'react';
import { db } from '@/firebase/config';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc,
  serverTimestamp 
} from 'firebase/firestore';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Users, 
  Package, 
  Globe, 
  Search,
  X,
  Check,
  AlertCircle 
} from 'lucide-react';
import toast from 'react-hot-toast';

const CouponManagement = () => {
  const [coupons, setCoupons] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discountType: 'percent',
    discountValue: 0,
    couponType: 'marketplace', // 'marketplace', 'seller_specific', 'product_specific'
    selectedSellers: [],
    selectedProducts: [],
    minOrderValue: 0,
    maxUses: 0,
    expiryDate: '',
    status: 'active'
  });

  // Search states for dropdowns
  const [sellerSearch, setSellerSearch] = useState('');
  const [productSearch, setProductSearch] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch coupons
      const couponsQuery = query(collection(db, 'coupons'));
      const couponsSnapshot = await getDocs(couponsQuery);
      const couponsData = couponsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setCoupons(couponsData);

      // Fetch sellers
      const sellersQuery = query(
        collection(db, 'users'),
        where('role', '==', 'seller')
      );
      const sellersSnapshot = await getDocs(sellersQuery);
      const sellersData = sellersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setSellers(sellersData);

      // Fetch products
      const productsQuery = query(collection(db, 'products'));
      const productsSnapshot = await getDocs(productsQuery);
      const productsData = productsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProducts(productsData);
      
    } catch (error) {
      // Error fetching data
      toast.error('Error loading data');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      description: '',
      discountType: 'percent',
      discountValue: 0,
      couponType: 'marketplace',
      selectedSellers: [],
      selectedProducts: [],
      minOrderValue: 0,
      maxUses: 0,
      expiryDate: '',
      status: 'active'
    });
    setSellerSearch('');
    setProductSearch('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const couponData = {
        ...formData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      if (editingCoupon) {
        await updateDoc(doc(db, 'coupons', editingCoupon.id), {
          ...couponData,
          createdAt: editingCoupon.createdAt // Preserve original creation date
        });
        toast.success('Coupon updated successfully');
      } else {
        await addDoc(collection(db, 'coupons'), couponData);
        toast.success('Coupon created successfully');
      }

      setShowCreateModal(false);
      setEditingCoupon(null);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error('Error saving coupon');
    }
  };

  const handleEdit = (coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code || '',
      description: coupon.description || '',
      discountType: coupon.discountType || 'percent',
      discountValue: coupon.discountValue || 0,
      couponType: coupon.couponType || 'marketplace',
      selectedSellers: coupon.selectedSellers || [],
      selectedProducts: coupon.selectedProducts || [],
      minOrderValue: coupon.minOrderValue || 0,
      maxUses: coupon.maxUses || 0,
      expiryDate: coupon.expiryDate ? 
        (typeof coupon.expiryDate === 'string' ? coupon.expiryDate : 
         coupon.expiryDate.toDate ? coupon.expiryDate.toDate().toISOString().split('T')[0] :
         new Date(coupon.expiryDate).toISOString().split('T')[0]) : '',
      status: coupon.status || 'active'
    });
    setShowCreateModal(true);
  };

  const handleDelete = async (couponId) => {
    if (window.confirm('Are you sure you want to delete this coupon?')) {
      try {
        await deleteDoc(doc(db, 'coupons', couponId));
        toast.success('Coupon deleted successfully');
        fetchData();
      } catch (error) {
        toast.error('Error deleting coupon');
      }
    }
  };

  const toggleSellerSelection = (seller) => {
    setFormData(prev => ({
      ...prev,
      selectedSellers: prev.selectedSellers.find(s => s.id === seller.id)
        ? prev.selectedSellers.filter(s => s.id !== seller.id)
        : [...prev.selectedSellers, { id: seller.id, name: seller.name }]
    }));
  };

  const toggleProductSelection = (product) => {
    setFormData(prev => ({
      ...prev,
      selectedProducts: prev.selectedProducts.find(p => p.id === product.id)
        ? prev.selectedProducts.filter(p => p.id !== product.id)
        : [...prev.selectedProducts, { id: product.id, title: product.title }]
    }));
  };

  const filteredSellers = sellers.filter(seller =>
    seller.name?.toLowerCase().includes(sellerSearch.toLowerCase())
  );

  const filteredProducts = products.filter(product =>
    product.title?.toLowerCase().includes(productSearch.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading coupons...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Coupon Management</h2>
        <button
          onClick={() => {
            resetForm();
            setShowCreateModal(true);
          }}
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          Create Coupon
        </button>
      </div>

      {/* Coupons List */}
      <div className="grid gap-4">
        {coupons.map((coupon) => (
          <div key={coupon.id} className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-blue-600">{coupon.code}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                    coupon.couponType === 'marketplace' ? 'bg-green-100 text-green-800' :
                    coupon.couponType === 'seller_specific' ? 'bg-blue-100 text-blue-800' :
                    coupon.couponType === 'product_specific' ? 'bg-purple-100 text-purple-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {coupon.couponType === 'marketplace' ? 'Marketplace' :
                     coupon.couponType === 'seller_specific' ? 'Seller Specific' :
                     coupon.couponType === 'product_specific' ? 'Product Specific' :
                     'Common'}
                  </span>
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                    coupon.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {coupon.status?.toUpperCase()}
                  </span>
                </div>
                
                {coupon.description && (
                  <p className="text-gray-600 mb-2">{coupon.description}</p>
                )}
                
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  <div>
                    Discount: <span className="font-semibold">
                      {coupon.discountType === 'percent' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
                    </span>
                  </div>
                  
                  {coupon.couponType === 'seller_specific' && coupon.selectedSellers && (
                    <div>
                      Sellers: <span className="font-semibold">{coupon.selectedSellers.length}</span>
                    </div>
                  )}
                  
                  {coupon.couponType === 'product_specific' && coupon.selectedProducts && (
                    <div>
                      Products: <span className="font-semibold">{coupon.selectedProducts.length}</span>
                    </div>
                  )}
                  
                  {coupon.minOrderValue > 0 && (
                    <div>Min Order: <span className="font-semibold">₹{coupon.minOrderValue}</span></div>
                  )}
                  
                  {coupon.maxUses > 0 && (
                    <div>Max Uses: <span className="font-semibold">{coupon.maxUses}</span></div>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleEdit(coupon)}
                  className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                >
                  <Edit size={18} />
                </button>
                <button
                  onClick={() => handleDelete(coupon.id)}
                  className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
        
        {coupons.length === 0 && (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <AlertCircle size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No coupons found</h3>
            <p className="text-gray-600 mb-4">Create your first coupon to get started</p>
            <button
              onClick={() => {
                resetForm();
                setShowCreateModal(true);
              }}
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={20} />
              Create Coupon
            </button>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">
                  {editingCoupon ? 'Edit Coupon' : 'Create New Coupon'}
                </h3>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingCoupon(null);
                    resetForm();
                  }}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Coupon Code *
                    </label>
                    <input
                      type="text"
                      value={formData.code}
                      onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                      placeholder="e.g., SAVE20"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Describe the coupon offer..."
                  />
                </div>

                {/* Discount Configuration */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Discount Type *
                    </label>
                    <select
                      value={formData.discountType}
                      onChange={(e) => setFormData(prev => ({ ...prev, discountType: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="percent">Percentage</option>
                      <option value="fixed">Fixed Amount</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Discount Value *
                    </label>
                    <input
                      type="number"
                      value={formData.discountValue}
                      onChange={(e) => setFormData(prev => ({ ...prev, discountValue: parseFloat(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                      min="0"
                      step="0.01"
                      placeholder={formData.discountType === 'percent' ? '20' : '100'}
                    />
                  </div>
                </div>

                {/* Coupon Type Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Coupon Type *
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, couponType: 'marketplace', selectedSellers: [], selectedProducts: [] }))}
                      className={`p-4 border-2 rounded-lg text-left transition-colors ${
                        formData.couponType === 'marketplace'
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Globe className={`h-6 w-6 mb-2 ${formData.couponType === 'marketplace' ? 'text-green-600' : 'text-gray-400'}`} />
                      <h4 className="font-medium text-gray-900">Marketplace Wide</h4>
                      <p className="text-sm text-gray-600">Available to all sellers and products</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, couponType: 'seller_specific', selectedProducts: [] }))}
                      className={`p-4 border-2 rounded-lg text-left transition-colors ${
                        formData.couponType === 'seller_specific'
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Users className={`h-6 w-6 mb-2 ${formData.couponType === 'seller_specific' ? 'text-blue-600' : 'text-gray-400'}`} />
                      <h4 className="font-medium text-gray-900">Seller Specific</h4>
                      <p className="text-sm text-gray-600">Apply to selected sellers only</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, couponType: 'product_specific', selectedSellers: [] }))}
                      className={`p-4 border-2 rounded-lg text-left transition-colors ${
                        formData.couponType === 'product_specific'
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Package className={`h-6 w-6 mb-2 ${formData.couponType === 'product_specific' ? 'text-purple-600' : 'text-gray-400'}`} />
                      <h4 className="font-medium text-gray-900">Product Specific</h4>
                      <p className="text-sm text-gray-600">Apply to selected products only</p>
                    </button>
                  </div>
                </div>

                {/* Seller Selection */}
                {formData.couponType === 'seller_specific' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Sellers
                    </label>
                    <div className="border border-gray-300 rounded-lg p-4 max-h-60 overflow-y-auto">
                      <div className="mb-3">
                        <input
                          type="text"
                          placeholder="Search sellers..."
                          value={sellerSearch}
                          onChange={(e) => setSellerSearch(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-200 rounded text-sm"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        {filteredSellers.map((seller) => (
                          <label key={seller.id} className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formData.selectedSellers.some(s => s.id === seller.id)}
                              onChange={() => toggleSellerSelection(seller)}
                              className="mr-3 h-4 w-4 text-blue-600"
                            />
                            <div className="flex-1">
                              <div className="font-medium text-sm">{seller.name || 'Unknown Seller'}</div>
                              <div className="text-xs text-gray-500">{seller.email}</div>
                            </div>
                          </label>
                        ))}
                        
                        {filteredSellers.length === 0 && (
                          <p className="text-sm text-gray-500 text-center py-2">No sellers found</p>
                        )}
                      </div>
                    </div>
                    
                    {formData.selectedSellers.length > 0 && (
                      <div className="mt-2">
                        <p className="text-sm text-gray-600">Selected: {formData.selectedSellers.length} sellers</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {formData.selectedSellers.map((seller) => (
                            <span key={seller.id} className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                              {seller.name}
                              <button
                                type="button"
                                onClick={() => toggleSellerSelection(seller)}
                                className="text-blue-600 hover:text-blue-800"
                              >
                                <X size={14} />
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Product Selection */}
                {formData.couponType === 'product_specific' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Products
                    </label>
                    <div className="border border-gray-300 rounded-lg p-4 max-h-60 overflow-y-auto">
                      <div className="mb-3">
                        <input
                          type="text"
                          placeholder="Search products..."
                          value={productSearch}
                          onChange={(e) => setProductSearch(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-200 rounded text-sm"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        {filteredProducts.map((product) => (
                          <label key={product.id} className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formData.selectedProducts.some(p => p.id === product.id)}
                              onChange={() => toggleProductSelection(product)}
                              className="mr-3 h-4 w-4 text-blue-600"
                            />
                            <div className="flex-1">
                              <div className="font-medium text-sm">{product.title || 'Unknown Product'}</div>
                              <div className="text-xs text-gray-500">₹{product.price} • {product.category}</div>
                            </div>
                          </label>
                        ))}
                        
                        {filteredProducts.length === 0 && (
                          <p className="text-sm text-gray-500 text-center py-2">No products found</p>
                        )}
                      </div>
                    </div>
                    
                    {formData.selectedProducts.length > 0 && (
                      <div className="mt-2">
                        <p className="text-sm text-gray-600">Selected: {formData.selectedProducts.length} products</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {formData.selectedProducts.slice(0, 5).map((product) => (
                            <span key={product.id} className="inline-flex items-center gap-1 bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">
                              {product.title}
                              <button
                                type="button"
                                onClick={() => toggleProductSelection(product)}
                                className="text-purple-600 hover:text-purple-800"
                              >
                                <X size={14} />
                              </button>
                            </span>
                          ))}
                          {formData.selectedProducts.length > 5 && (
                            <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs">
                              +{formData.selectedProducts.length - 5} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Additional Settings */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Minimum Order Value
                    </label>
                    <input
                      type="number"
                      value={formData.minOrderValue}
                      onChange={(e) => setFormData(prev => ({ ...prev, minOrderValue: parseFloat(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      min="0"
                      step="0.01"
                      placeholder="0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Maximum Uses (0 = unlimited)
                    </label>
                    <input
                      type="number"
                      value={formData.maxUses}
                      onChange={(e) => setFormData(prev => ({ ...prev, maxUses: parseInt(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      min="0"
                      placeholder="0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Expiry Date
                    </label>
                    <input
                      type="date"
                      value={formData.expiryDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, expiryDate: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false);
                      setEditingCoupon(null);
                      resetForm();
                    }}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    {editingCoupon ? 'Update Coupon' : 'Create Coupon'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CouponManagement;