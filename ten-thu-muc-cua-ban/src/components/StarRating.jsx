import React from 'react';

const STAR = '\u2605';
const STAR_SCORES = [1, 2, 3, 4, 5];

const clampRating = (rating = 0) => Math.max(0, Math.min(5, Number(rating) || 0));

export const StarRatingDisplay = ({ rating = 0, size = 'sm' }) => {
  const safeRating = clampRating(rating);
  const filledStars = Math.round(safeRating);

  return (
    <span className={`star-rating star-rating--${size}`} aria-label={`${safeRating.toFixed(1)} sao`}>
      {STAR_SCORES.map((score) => (
        <span key={score} className={score <= filledStars ? 'filled' : ''}>
          {STAR}
        </span>
      ))}
    </span>
  );
};

export const StarRatingInput = ({ value = 5, disabled = false, onChange }) => {
  const safeRating = clampRating(value);

  return (
    <div className="star-rating-input" role="radiogroup" aria-label="Chon so sao danh gia">
      {STAR_SCORES.map((score) => (
        <button
          key={score}
          type="button"
          className={`star-rating-input__button ${score <= safeRating ? 'active' : ''}`}
          disabled={disabled}
          aria-checked={score === safeRating}
          aria-label={`${score} sao`}
          role="radio"
          onClick={() => onChange?.(String(score))}
        >
          {STAR}
        </button>
      ))}
    </div>
  );
};

export default StarRatingDisplay;
