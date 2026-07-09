import { FaStar, FaRegStar, FaStarHalfAlt } from "react-icons/fa";

export default function RatingStars({ rating = 0, size = 14 }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-primary" dir="ltr">
      {[1, 2, 3, 4, 5].map((star) => {
        if (rating >= star - 0.25) {
          return <FaStar key={star} size={size} />;
        }
        if (rating >= star - 0.75) {
          return <FaStarHalfAlt key={star} size={size} />;
        }
        return <FaRegStar key={star} size={size} />;
      })}
    </span>
  );
}
