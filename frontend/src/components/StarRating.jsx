import { Star } from 'lucide-react';
import { useState } from 'react';

export default function StarRating({ value = 0, onChange, readOnly = false, size = 16 }) {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= (readOnly ? value : hover || value);
        return (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            onClick={() => !readOnly && onChange?.(star)}
            onMouseEnter={() => !readOnly && setHover(star)}
            onMouseLeave={() => !readOnly && setHover(0)}
            className={`transition-transform duration-75 ${readOnly ? 'cursor-default' : 'hover:scale-110 cursor-pointer'}`}
          >
            <Star
              size={size}
              className={`transition-colors duration-100 ${
                filled
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-transparent text-zinc-700'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
