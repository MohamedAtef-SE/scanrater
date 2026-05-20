import React, { useState } from 'react';
import type { Product } from '../utils/api';
import { ReviewForm } from './ReviewForm';
import { ArrowLeft, MessageSquare, Barcode, ShieldAlert, Heart, Calendar } from 'lucide-react';

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  onSubmitReview: (reviewData: { rating: number; comment: string; userName: string; tags: string }) => void;
  submittingReview: boolean;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({
  product,
  onBack,
  onSubmitReview,
  submittingReview,
}) => {
  // Simple state to render a "Favorites" heart toggle for premium visual flair
  const [isFavorite, setIsFavorite] = useState(false);

  // Format Date safely
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (e) {
      return 'Recently';
    }
  };

  // Helper to draw filled / empty stars
  const renderStars = (rating: number) => {
    return (
      <div className="stars-display">
        {[1, 2, 3, 4, 5].map((index) => (
          <span key={index} className={index <= rating ? 'star-filled' : ''}>
            ★
          </span>
        ))}
      </div>
    );
  };

  const getNutriScoreBadge = (score?: string) => {
    if (!score) return null;
    const letter = score.toUpperCase();
    return (
      <span className={`nutriscore-badge nutri-${letter.toLowerCase()}`} style={{ position: 'static', padding: '6px 12px', fontSize: '0.9rem', width: 'fit-content' }}>
        Nutri-Score {letter}
      </span>
    );
  };

  return (
    <div style={{ width: '100%' }}>
      {/* Back Navigation Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div className="back-link" onClick={onBack} style={{ marginBottom: 0 }}>
          <ArrowLeft size={18} />
          Back to Products List
        </div>

        <button
          onClick={() => setIsFavorite(!isFavorite)}
          className="btn-secondary"
          style={{ padding: '0.5rem 0.8rem', borderRadius: '12px', borderColor: isFavorite ? 'var(--accent)' : 'var(--glass-border)' }}
        >
          <Heart size={16} fill={isFavorite ? 'var(--accent)' : 'none'} color={isFavorite ? 'var(--accent)' : 'currentColor'} />
          {isFavorite ? 'Saved to Favorites' : 'Favorite'}
        </button>
      </div>

      <div className="product-detail-layout">
        {/* SIDEBAR: Image, Score details, and Statistics */}
        <div className="product-detail-sidebar">
          {/* Main Hero Image */}
          <div className="product-detail-image-box">
            <img
              src={product.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400'}
              alt={product.name}
              className="product-detail-image"
            />
          </div>

          {/* Rating Summary Block */}
          <div className="glass-panel rating-summary-box">
            <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>
              Shopper Rating
            </h4>
            <div className="large-rating-number">{product.avgRating > 0 ? product.avgRating : 'N/A'}</div>
            
            <div style={{ display: 'flex', justifyContent: 'center', margin: '0.5rem 0' }}>
              {renderStars(Math.round(product.avgRating))}
            </div>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Based on {product.reviewCount} {product.reviewCount === 1 ? 'global review' : 'global reviews'}
            </p>
          </div>

          {/* Badges / Specifications Card */}
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Product Specifications
            </h4>
            
            {/* Barcode */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Barcode ID:</span>
              <span className="barcode-badge" style={{ padding: '2px 8px', fontSize: '0.75rem' }}>
                <Barcode size={12} />
                {product.barcode}
              </span>
            </div>

            {/* Category */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Category:</span>
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{product.category}</span>
            </div>

            {/* Nutri-Score */}
            {product.nutriScore && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Dietary Impact:</span>
                {getNutriScoreBadge(product.nutriScore)}
              </div>
            )}
          </div>
        </div>

        {/* MAIN BODY: Product Description, Review timeline, and review form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Main Info Box */}
          <div className="glass-panel">
            <span style={{ display: 'inline-block', background: 'var(--primary-glow)', color: 'var(--primary)', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              {product.brand}
            </span>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, lineHeight: '1.2', marginBottom: '0.75rem' }}>
              {product.name}
            </h1>
            
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: '1.6' }}>
              {product.description || 'No description is available for this product yet. Be the first to scan and write reviews to build the encyclopedia!'}
            </p>
          </div>

          {/* Add Rating and Review form */}
          <ReviewForm onSubmit={onSubmitReview} loading={submittingReview} />

          {/* Chronological Review Timeline */}
          <div className="glass-panel">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.75rem' }}>
              <MessageSquare size={18} style={{ color: 'var(--secondary)' }} />
              Global Reviews ({product.reviews?.length || 0})
            </h3>

            {product.reviews && product.reviews.length > 0 ? (
              <div className="reviews-timeline">
                {product.reviews.map((review) => (
                  <div key={review.id} className="review-card">
                    {/* Review Header */}
                    <div className="review-header">
                      <div className="reviewer-name">
                        <div style={{ background: 'rgba(255,255,255,0.05)', height: '28px', width: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', border: '1px solid var(--glass-border)', color: 'var(--secondary)' }}>
                          {review.userName.charAt(0).toUpperCase()}
                        </div>
                        {review.userName}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                        {renderStars(review.rating)}
                        <span className="review-date" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Calendar size={10} />
                          {formatDate(review.createdAt)}
                        </span>
                      </div>
                    </div>

                    {/* Review Opinion Tags */}
                    {review.tags && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.6rem' }}>
                        {review.tags.split(',').map((tag, idx) => (
                          <span
                            key={idx}
                            style={{
                              background: 'rgba(0, 242, 254, 0.05)',
                              border: '1px solid rgba(0, 242, 254, 0.15)',
                              padding: '2px 8px',
                              borderRadius: '12px',
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              color: '#00f2fe',
                            }}
                          >
                            {tag.trim()}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Review Comment Content */}
                    <p className="review-comment">{review.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem 1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                <ShieldAlert size={36} style={{ color: 'var(--text-muted)' }} />
                <p style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>No reviews exist yet for this product.</p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Write a review above to kick off the global review timeline!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
