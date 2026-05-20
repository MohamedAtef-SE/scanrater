import React, { useState } from 'react';
import { ArrowLeft, Sparkles, Tag, Layers, Globe, AlignLeft } from 'lucide-react';

interface ManualEntryProps {
  barcode: string;
  onSubmit: (productData: {
    barcode: string;
    name: string;
    brand: string;
    category: string;
    imageUrl?: string;
    description?: string;
    nutriScore?: string;
  }) => void;
  onCancel: () => void;
}

export const ManualEntry: React.FC<ManualEntryProps> = ({ barcode, onSubmit, onCancel }) => {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [nutriScore, setNutriScore] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !brand.trim() || !category.trim()) return;

    onSubmit({
      barcode,
      name: name.trim(),
      brand: brand.trim(),
      category: category.trim(),
      imageUrl: imageUrl.trim() || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400',
      description: description.trim() || undefined,
      nutriScore: nutriScore || undefined,
    });
  };

  const handleQuickImage = (categoryName: string) => {
    const defaultImages: Record<string, string> = {
      beverages: 'https://images.unsplash.com/photo-1527960659564-77b958c6df47?auto=format&fit=crop&q=80&w=400',
      snacks: 'https://images.unsplash.com/photo-1599490659283-44f1b8a1c632?auto=format&fit=crop&q=80&w=400',
      electronics: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?auto=format&fit=crop&q=80&w=400',
      fresh: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400',
    };
    
    const key = categoryName.toLowerCase();
    if (key.includes('drink') || key.includes('bev') || key.includes('soda') || key.includes('juice')) {
      setImageUrl(defaultImages.beverages);
    } else if (key.includes('snack') || key.includes('chips') || key.includes('cookie') || key.includes('candy')) {
      setImageUrl(defaultImages.snacks);
    } else if (key.includes('elec') || key.includes('gadg') || key.includes('phone')) {
      setImageUrl(defaultImages.electronics);
    } else {
      setImageUrl(defaultImages.fresh);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="back-link" onClick={onCancel}>
        <ArrowLeft size={18} />
        Cancel & Exit
      </div>

      <div className="glass-panel">
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles className="star-filled" size={24} />
          Register New Product
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
          This barcode is not registered in our global database. Register it below to write the very first review!
        </p>

        <form onSubmit={handleSubmit}>
          {/* Barcode Badge (Read-Only) */}
          <div className="form-group">
            <label className="form-label">Locked Barcode ID</label>
            <div className="barcode-badge" style={{ fontSize: '1.1rem', padding: '0.75rem', display: 'flex', background: 'rgba(0,0,0,0.3)', width: 'fit-content' }}>
              📟 {barcode}
            </div>
          </div>

          {/* Product Name */}
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Tag size={14} style={{ color: 'var(--secondary)' }} />
              Product Name *
            </label>
            <input
              type="text"
              required
              className="form-input"
              placeholder="e.g. Organic Almond Milk"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Brand */}
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Globe size={14} style={{ color: 'var(--secondary)' }} />
              Brand / Manufacturer *
            </label>
            <input
              type="text"
              required
              className="form-input"
              placeholder="e.g. Silk or Apple"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            />
          </div>

          {/* Category */}
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Layers size={14} style={{ color: 'var(--secondary)' }} />
              Category *
            </label>
            <input
              type="text"
              required
              className="form-input"
              placeholder="e.g. Beverages, Snacks, Electronics, Cosmetics"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                handleQuickImage(e.target.value);
              }}
            />
          </div>

          {/* Image URL */}
          <div className="form-group">
            <label className="form-label">Image URL</label>
            <input
              type="url"
              className="form-input"
              placeholder="Paste a link to a product image (optional)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.2rem' }}>
              Tip: We pre-fill a category photo for you when you type in a category!
            </p>
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <AlignLeft size={14} style={{ color: 'var(--secondary)' }} />
              Product Description
            </label>
            <textarea
              className="form-textarea"
              placeholder="Brief details about the ingredients, features, or size (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Nutri-Score Selection */}
          <div className="form-group">
            <label className="form-label">Nutritional Score (If applicable)</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {['A', 'B', 'C', 'D', 'E'].map((score) => (
                <button
                  key={score}
                  type="button"
                  onClick={() => setNutriScore(nutriScore === score ? '' : score)}
                  className={`nutriscore-badge nutri-${score.toLowerCase()}`}
                  style={{
                    position: 'relative',
                    bottom: 0,
                    left: 0,
                    cursor: 'pointer',
                    opacity: nutriScore === score ? 1.0 : 0.35,
                    transform: nutriScore === score ? 'scale(1.15)' : 'scale(1)',
                    border: nutriScore === score ? '2px solid #fff' : 'none',
                    boxShadow: nutriScore === score ? '0 0 10px rgba(255,255,255,0.4)' : 'none',
                    transition: 'var(--transition)',
                    height: '35px',
                    width: '35px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {score}
                </button>
              ))}
            </div>
          </div>

          {/* Submit Row */}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={onCancel}
              style={{ flex: 1, justifyContent: 'center' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              style={{ flex: 2, justifyContent: 'center' }}
            >
              Save & Start Review
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
