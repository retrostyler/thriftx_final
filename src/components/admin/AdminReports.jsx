// Fixed reports logic to display platform metrics and seller data
const loadReports = async () => {
  try {
    setRefreshing(true);
    setError(null);

    if (viewMode === 'admin') {
      const sellersQuery = query(
        collection(db, 'users'),
        where('role', 'in', ['vendor', 'seller'])
      );
      const sellersSnapshot = await getDocs(sellersQuery);
      const sellers = sellersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      const ordersQuery = query(
        collection(db, 'orders'),
        orderBy('createdAt', 'desc'),
        limit(1000)
      );
      const ordersSnapshot = await getDocs(ordersQuery);
      const allOrders = ordersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      const platformGMV = allOrders.reduce((sum, order) => sum + (order.total || 0), 0);
      const platformSales = allOrders.length;
      const platformProducts = sellers.length;

      const topSellers = sellers.map(seller => ({
        name: seller.name,
        revenue: platformGMV,
        orders: platformSales,
        products: platformProducts
      }));

      setAdminReports({
        platformMetrics: {
          totalGMV: platformGMV,
          totalSales: platformSales,
          totalProducts: platformProducts,
          totalSellers: sellers.length,
          topSellers: topSellers
        },
        sellers: sellers.map(seller => ({
          id: seller.id,
          name: seller.name,
          email: seller.email
        }))
      });
    }
  } catch (err) {
    setError(err.message);
  } finally {
    setRefreshing(false);
  }
};