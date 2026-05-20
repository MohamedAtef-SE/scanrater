import { useEffect, useState } from 'react';
import { api } from './utils/api';
import type { Product, Stats } from './utils/api';
import { Dashboard } from './components/Dashboard';
import { ScannerView } from './components/ScannerView';
import { ProductDetail } from './components/ProductDetail';
import { ManualEntry } from './components/ManualEntry';
import { Barcode, RotateCw, AlertCircle, Heart } from 'lucide-react';

type Screen = 'dashboard' | 'scanner' | 'detail' | 'manual_entry';

export default function App() {
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [stats, setStats] = useState<Stats>({ totalProducts: 0, totalReviews: 0, avgRating: 0 });
  const [selectedBarcode, setSelectedBarcode] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // Loading and Error States
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Fetch initial products and stats
  useEffect(() => {
    loadGlobalData();
  }, []);

  const loadGlobalData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [productsData, statsData] = await Promise.all([
        api.getProducts(),
        api.getStats(),
      ]);
      setProducts(productsData);
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load global data:', err);
      setErrorMsg('Cannot connect to full-stack API. Please check if backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  // Called when a barcode is scanned or entered manually
  const handleScanSuccess = async (barcode: string) => {
    setSelectedBarcode(barcode);
    setLoading(true);
    setErrorMsg('');

    try {
      // 1. Check if the barcode already exists in our global SQL database
      console.log(`[Flow] Querying local database for barcode: ${barcode}...`);
      const product = await api.getProductByBarcode(barcode);
      
      // Existing product found! Open detail screen directly
      setSelectedProduct(product);
      setScreen('detail');
      setLoading(false);
    } catch (err: any) {
      // 2. Product not found in our database. Fetch from Open Food Facts global directory!
      if (err.message === 'NOT_FOUND') {
        console.log(`[Flow] Barcode ${barcode} is new. Fetching from Open Food Facts API...`);
        try {
          const response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${barcode}.json`);
          const data = await response.json();

          if (data.status === 1 && data.product) {
            const offProduct = data.product;
            console.log('[Flow] Product found in Open Food Facts!', offProduct.product_name);
            
            // Map OFF JSON structure to our standard Product model
            const mappedProduct = {
              barcode,
              name: offProduct.product_name || offProduct.generic_name || 'Unnamed Imported Product',
              brand: offProduct.brands || 'Unknown Brand',
              category: offProduct.categories?.split(',')[0] || 'Supermarket Goods',
              imageUrl: offProduct.image_front_url || offProduct.image_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400',
              description: offProduct.ingredients_text || offProduct.description || 'Global imported food product.',
              nutriScore: offProduct.nutriscore_grade?.toUpperCase() || null,
            };

            // Register newly imported product globally in our cloud database!
            const savedProduct = await api.createProduct(mappedProduct);
            
            // Refresh main catalogue in background
            loadGlobalData();

            // Set active detail view
            setSelectedProduct({ ...savedProduct, avgRating: 0, reviewCount: 0, reviews: [] });
            setScreen('detail');
            setLoading(false);
          } else {
            // Not found in Open Food Facts either. Navigate to manual registration form
            console.log('[Flow] Barcode not in Open Food Facts. Launching fallback registry...');
            setScreen('manual_entry');
            setLoading(false);
          }
        } catch (offErr) {
          console.error('Error fetching from Open Food Facts:', offErr);
          // Network error or fetch fail, launch manual fallback
          setScreen('manual_entry');
          setLoading(false);
        }
      } else {
        console.error('Database fetch error:', err);
        setErrorMsg('Database connectivity issue. Please try again.');
        setLoading(false);
      }
    }
  };

  // Called when user submits the fallback Manual Registration Form
  const handleManualRegister = async (productData: any) => {
    setLoading(true);
    try {
      console.log('[Flow] Submitting manual product registration globally...', productData);
      const savedProduct = await api.createProduct(productData);
      
      // Update local catalog list
      await loadGlobalData();

      // Open detail view of the newly registered product
      setSelectedProduct({ ...savedProduct, avgRating: 0, reviewCount: 0, reviews: [] });
      setScreen('detail');
    } catch (err) {
      console.error('Failed to create manual product:', err);
      setErrorMsg('Failed to register product in global database. Please check connection.');
    } finally {
      setLoading(false);
    }
  };

  // Called when user submits a new rating and comment
  const handleSubmitReview = async (reviewData: { rating: number; comment: string; userName: string; tags: string }) => {
    setActionLoading(true);
    try {
      console.log(`[Flow] Posting review for barcode ${selectedBarcode}...`);
      await api.submitReview(selectedBarcode, reviewData);
      
      // Fetch latest product details with the new review and recalculated average rating
      const updatedProduct = await api.getProductByBarcode(selectedBarcode);
      setSelectedProduct(updatedProduct);

      // Refresh background catalog & stats counters
      const [productsData, statsData] = await Promise.all([
        api.getProducts(),
        api.getStats(),
      ]);
      setProducts(productsData);
      setStats(statsData);
    } catch (err) {
      console.error('Failed to submit review:', err);
      alert('Failed to submit review to the backend. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const navigateToProductDetails = async (barcode: string) => {
    setLoading(true);
    setSelectedBarcode(barcode);
    try {
      const product = await api.getProductByBarcode(barcode);
      setSelectedProduct(product);
      setScreen('detail');
    } catch (err) {
      console.error('Error opening details:', err);
      setErrorMsg('Failed to retrieve reviews details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      {/* 🚀 Header Logo Navbar */}
      <header className="app-header">
        <div className="logo-container" onClick={() => setScreen('dashboard')}>
          <div className="logo-icon">
            <Barcode size={24} color="#fff" />
          </div>
          <h1 className="logo-text">
            Scan<span>Rater</span>
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ height: '8px', width: '8px', borderRadius: '50%', background: errorMsg ? 'var(--accent)' : '#10b981', boxShadow: errorMsg ? '0 0 8px var(--accent)' : '0 0 8px rgba(16,185,129,0.5)' }}></span>
            {errorMsg ? 'Offline' : 'Connected to SQL DB'}
          </span>
        </div>
      </header>

      {/* 🛑 Central Connectivity Error Banner */}
      {errorMsg && (
        <div className="glass-panel" style={{ borderLeft: '4px solid var(--accent)', display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', background: 'rgba(230,62,17,0.05)' }}>
          <AlertCircle style={{ color: 'var(--accent)', flexShrink: 0 }} size={24} />
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>Connection Error</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{errorMsg}</p>
          </div>
          <button className="btn-secondary" onClick={loadGlobalData} style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>
            Retry Connect
          </button>
        </div>
      )}

      {/* 🌀 Central Loading Overlay */}
      {loading && screen !== 'scanner' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', gap: '1rem' }}>
          <RotateCw className="star-filled" size={40} style={{ animation: 'spin 1.5s infinite linear', color: 'var(--primary)' }} />
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>Syncing with database...</p>
        </div>
      )}

      {/* 🖥️ Screens Routing Switch */}
      {!loading && (
        <main style={{ flex: 1 }}>
          {screen === 'dashboard' && (
            <Dashboard
              products={products}
              stats={stats}
              onScanClick={() => setScreen('scanner')}
              onProductClick={navigateToProductDetails}
              loading={loading}
              onRefresh={loadGlobalData}
            />
          )}

          {screen === 'scanner' && (
            <ScannerView
              onScanSuccess={handleScanSuccess}
              onBack={() => setScreen('dashboard')}
            />
          )}

          {screen === 'manual_entry' && (
            <ManualEntry
              barcode={selectedBarcode}
              onSubmit={handleManualRegister}
              onCancel={() => setScreen('dashboard')}
            />
          )}

          {screen === 'detail' && selectedProduct && (
            <ProductDetail
              product={selectedProduct}
              onBack={() => {
                setScreen('dashboard');
                setSelectedProduct(null);
                setSelectedBarcode('');
              }}
              onSubmitReview={handleSubmitReview}
              submittingReview={actionLoading}
            />
          )}
        </main>
      )}

      {/* 🔒 Footer Banner */}
      <footer style={{ marginTop: '4rem', padding: '1.5rem 0', borderTop: '1px solid var(--glass-border)', textAlign: 'center', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          © {new Date().getFullYear()} ScanRater Full-Stack. All scans synced globally.
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
          Designed with <Heart size={10} fill="var(--accent)" color="var(--accent)" /> for smart shoppers everywhere.
        </p>
      </footer>
    </div>
  );
}
