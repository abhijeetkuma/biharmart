import { StarIcon } from "@/components/icons";

export default function ReviewStars({
  rating,
  className = "h-4 w-4",
}: {
  rating: number;
  className?: string;
}) {
  const rounded = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon
          key={star}
          filled={star <= rounded}
          className={`${className} ${star <= rounded ? "text-amber-500" : "text-gray-300"}`}
        />
      ))}
    </span>
  );
}
