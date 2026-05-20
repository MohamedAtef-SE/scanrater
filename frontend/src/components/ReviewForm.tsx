import React, { useState } from 'react';
import { Star, Tag, User, MessageSquare, Send } from 'lucide-react';

interface ReviewFormProps {
  onSubmit: (reviewData: {
    rating: number;
    comment: string;
    userName: string;
    tags: string;
  }) => void;
  loading?: boolean;
}

const PRESET_TAGS = [
  'Delicious',
  'Great Value',
  'Healthy',
  'Organic',
  'Sweet',
  'Salty',
  'Savory',
  'Refreshing',
  'Disappointing',
  'Overpriced',
  'Highly Recommend',
];

export const ReviewForm: React.FC<ReviewFormProps> = ({ onSubmit, loading = false }) => {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [userName, setUserName] = useState<string>('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Pre-generate a funny shopper name as default
  const generateDefaultName = () => {
    const adjectives = ['Super', 'Smart', 'Organic', 'Crunchy', 'Quick', 'Eco', 'Frugal'];
    const nouns = ['Shopper', 'Scanner', 'CartRider', 'Foodie', 'Critic', 'BargainHunter'];
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    return `${adj}${noun}_${randomNum}`;
  };

  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0 || !comment.trim()) return;

    // Use customized username or assign a random cool default
    const finalUserName = userName.trim() || generateDefaultName();
    const finalTags = selectedTags.join(', ');

    onSubmit({
      rating,
      comment: comment.trim(),
      userName: finalUserName,
      tags: finalTags,
    });

    // Reset Form
    setComment('');
    setSelectedTags([]);
  };

  return (
    <div className="glass-panel" style={{ background: 'rgba(255,255,255,0.015)' }}>
      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Star className="star-filled" size={20} />
        Write a Global Review
      </h3>

      <form onSubmit={handleSubmit}>
        {/* Star Rating Selector */}
        <div className="form-group" style={{ alignItems: 'center', marginBottom: '1.5rem' }}>
          <label className="form-label">Tap to Rate</label>
          <div className="stars-editor">
            {[1, 2, 3, 4, 5].map((index) => {
              const active = hoverRating ? index <= hoverRating : index <= rating;
              return (
                <button
                  key={index}
                  type="button"
                  className="star-btn"
                  onClick={() => setRating(index)}
                  onMouseEnter={() => setHoverRating(index)}
                  onMouseLeave={() => setHoverRating(0)}
                >
                  <Star
                    size={32}
                    fill={active ? 'var(--star-gold)' : 'none'}
                    className={active ? 'star-btn-filled' : ''}
                  />
                </button>
              );
            })}
          </div>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
            {rating === 1 && '😠 Awful'}
            {rating === 2 && '😕 Disappointing'}
            {rating === 3 && '😐 Average'}
            {rating === 4 && '😋 Delicious / Good'}
            {rating === 5 && '🤩 Spectacular / Perfect!'}
          </span>
        </div>

        {/* Username */}
        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <User size={14} style={{ color: 'var(--secondary)' }} />
            Shopper Nickname
          </label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. SnackLover (leave empty for auto-generated name)"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
          />
        </div>

        {/* Opinion Tags */}
        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Tag size={14} style={{ color: 'var(--secondary)' }} />
            Quick Opinions (Select all that apply)
          </label>
          <div className="tags-container">
            {PRESET_TAGS.map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <span
                  key={tag}
                  className={`tag-badge ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleTagToggle(tag)}
                >
                  {tag}
                </span>
              );
            })}
          </div>
        </div>

        {/* Comment */}
        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <MessageSquare size={14} style={{ color: 'var(--secondary)' }} />
            Detailed Review *
          </label>
          <textarea
            required
            className="form-textarea"
            placeholder="Describe the taste, value, packaging, ingredients, or overall quality..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            style={{ minHeight: '80px' }}
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="btn-primary"
          disabled={loading || !comment.trim()}
          style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }}
        >
          <Send size={16} />
          {loading ? 'Submitting...' : 'Post Review Globally'}
        </button>
      </form>
    </div>
  );
};
