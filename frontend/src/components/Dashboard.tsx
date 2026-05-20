import React, { useState } from 'react';
import type { Product, Stats } from '../utils/api';
import { Search, ScanBarcode, Flame, RotateCw, Barcode, HelpCircle, Download } from 'lucide-react';

interface DashboardProps {
  products: Product[];
  stats: Stats;
  onScanClick: () => void;
  onProductClick: (barcode: string) => void;
  loading: boolean;
  onRefresh: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  products,
  stats,
  onScanClick,
  onProductClick,
  loading,
  onRefresh,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter products by search query (checks name, brand, category, or barcode)
  const filteredProducts = products.filter((p) => {
    const query = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(query) ||
      p.brand.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query) ||
      p.barcode.includes(query)
    );
  });

  // Render score letters safely
  const getNutriScoreClass = (score?: string) => {
    if (!score) return '';
    return `nutri-${score.toLowerCase()}`;
  };

  // Quick helper to draw stars
  const renderStars = (rating: number) => {
    const rounded = Math.round(rating);
    return (
      <div className="stars-display" style={{ fontSize: '0.9rem' }}>
        {[1, 2, 3, 4, 5].map((index) => (
          <span key={index} className={index <= rounded ? 'star-filled' : ''}>
            ★
          </span>
        ))}
      </div>
    );
  };

  // Data Portability: Back up database as a JSON download
  const handleExportData = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify({ products, stats }));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `scanrater_global_db_backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div style={{ width: '100%' }}>
      {/* 1. Welcoming Hero Banner */}
      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', background: 'linear-gradient(135deg, rgba(125, 95, 255, 0.08), rgba(0, 242, 254, 0.03))' }}>
        <div style={{ maxWidth: '650px' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'var(--primary-glow)', color: 'var(--primary)', padding: '5px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '0.75rem' }}>
            <Flame size={12} fill="currentColor" /> Live Supermarket Review Engine
          </span>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 900, marginBottom: '0.5rem', lineHeight: '1.2' }}>
            Scan. Discover. Rate.
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.5' }}>
            Scan any supermarket barcode using your phone camera. If it is new, it fetches details from global databases to let you rate it. If it already exists, review and share your opinion with the world!
          </p>
        </div>

        <button className="btn-primary" onClick={onScanClick} style={{ padding: '1.2rem 2.5rem', borderRadius: '18px', fontSize: '1rem', border: '1px solid rgba(255,255,255,0.1)' }}>
          <ScanBarcode size={22} />
          Scan Product Barcode
        </button>
      </div>

      {/* 2. Live Global Statistics */}
      <div className="stats-grid">
        <div className="glass-panel stat-item">
          <div className="stat-icon" style={{ color: 'var(--primary)' }}>
            <Barcode size={24} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{stats.totalProducts}</div>
            <div className="stat-label">Global Scanned Items</div>
          </div>
        </div>

        <div className="glass-panel stat-item">
          <div className="stat-icon" style={{ color: 'var(--accent)' }}>
            <Flame size={24} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{stats.totalReviews}</div>
            <div className="stat-label">Shopper Reviews</div>
          </div>
        </div>

        <div className="glass-panel stat-item">
          <div className="stat-icon" style={{ color: 'var(--secondary)' }}>
            <span style={{ fontSize: '1.3rem', fontWeight: 800 }}>★</span>
          </div>
          <div className="stat-info">
            <div className="stat-value">{stats.avgRating > 0 ? `${stats.avgRating} / 5` : 'N/A'}</div>
            <div className="stat-label">Average Global Rating</div>
          </div>
        </div>
      </div>

      {/* 3. Search and Quick Controls Bar */}
      <div className="actions-row">
        <div className="search-container">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            className="search-input"
            placeholder="Search by product name, brand, category, or barcode..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn-secondary" onClick={onRefresh} disabled={loading} style={{ padding: '0.8rem 1rem' }}>
            <RotateCw size={18} className={loading ? 'star-filled' : ''} style={{ animation: loading ? 'spin 1s infinite linear' : 'none' }} />
          </button>
          
          <button className="btn-secondary" onClick={handleExportData} style={{ padding: '0.8rem 1rem' }} title="Backup Global Database">
            <Download size={18} />
          </button>
        </div>
      </div>

      {/* 4. Products Grid */}
      <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        🛒 Supermarket Catalogue ({filteredProducts.length})
      </h2>

      {filteredProducts.length > 0 ? (
        <div className="products-grid">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="glass-panel product-card"
              onClick={() => onProductClick(product.barcode)}
              style={{ cursor: 'pointer' }}
            >
              {/* Product Card Image Wrapper */}
              <div className="product-image-container">
                <img
                  src={product.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400'}
                  alt={product.name}
                  className="product-card-img"
                  loading="lazy"
                />
                {product.nutriScore && (
                  <span className={`nutriscore-badge ${getNutriScoreClass(product.nutriScore)}`}>
                    {product.nutriScore.toUpperCase()}
                  </span>
                )}
              </div>

              {/* Card Meta */}
              <span style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {product.brand}
              </span>
              <h3 className="product-card-title">{product.name}</h3>
              <p className="product-card-brand">{product.category}</p>

              {/* Card Barcode Footer */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1rem', fontFamily: 'monospace' }}>
                <Barcode size={10} />
                {product.barcode}
              </div>

              {/* Star Rating Info */}
              <div className="product-rating-row">
                {renderStars(product.avgRating)}
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginLeft: 'auto' }}>
                  <span className="rating-avg-number">
                    {product.avgRating > 0 ? product.avgRating : 'New'}
                  </span>
                  <span className="rating-count-text">
                    ({product.reviewCount})
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <HelpCircle size={48} style={{ color: 'var(--text-muted)' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No products found</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto' }}>
            {searchQuery
              ? `No registered supermarket items match "${searchQuery}". Clear your search query or scan it now to add it!`
              : 'Our global catalogue is currently empty. Tap the "Scan Product Barcode" button to add the first supermarket item!'}
          </p>
          {searchQuery && (
            <button className="btn-secondary" onClick={() => setSearchQuery('')}>
              Clear Search Query
            </button>
          )}
        </div>
      )}

      {/* Embedded CSS animation for spin */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
