import React from "react";
import Link from "next/link";

interface CardProps {
  iconClass: string; // Font Awesome icon class
  title: string; // Title of the card
  value: string | number; // Main value to display
  /** Smaller line under the value (e.g. breakdown text); keeps long copy off `card__title`. */
  valueSubline?: string;
  description?: string; // Optional description
  percentageChange?: string; // Optional percentage change info
  isIncrease?: boolean; // Indicates if the change is positive or negative
  /** When set, the whole card navigates here (e.g. deep-link into Team Leaves). */
  href?: string;
  /** Opens a detail view (ignored if `href` is set). */
  onClick?: () => void;
  /** Highlights the card (e.g. current list filter). */
  isActive?: boolean;
  /** Extra classes on the outer card wrapper (e.g. min-w-0 for dense grids). */
  className?: string;
}

const SummarySingleCard: React.FC<CardProps> = ({
  iconClass,
  title,
  value,
  valueSubline,
  description,
  percentageChange,
  isIncrease,
  href,
  onClick,
  isActive = false,
  className = "",
}) => {
  const inner = (
    <>
      <div className="flex min-w-0 items-start gap-3 maxSm:gap-2.5 sm:gap-4 4xl:gap-[30px]">
        <div className="card__icon mt-0.5 shrink-0 sm:mt-1">
          <span>
            <i className={iconClass}></i>
          </span>
        </div>
        <div className="card__title-wrap min-w-0 flex-1">
          <h6 className="card__sub-title mb-[10px] leading-snug break-words">{title}</h6>
          <div className="flex min-w-0 flex-col items-start gap-0.5">
            <h3 className="card__title mb-0 max-w-full break-words text-[clamp(1.125rem,2.5vw,1.5rem)] leading-tight">
              {value}
            </h3>
            {valueSubline ? (
              <p className="mb-0 mt-0.5 max-w-full text-xs leading-snug text-body opacity-90 dark:text-body-dark dark:opacity-90 sm:text-sm">
                {valueSubline}
              </p>
            ) : null}
            {/* {description && (
              <span className="card__desc style_two">
                {percentageChange && (
                  <span
                    className={`price-${isIncrease ? "increase" : "decrease"}`}
                  >
                    <i
                      className={`fa-light ${
                        isIncrease ? "fa-arrow-up" : "fa-arrow-down"
                      }`}
                    ></i>{" "}
                    {percentageChange}
                  </span>
                )}{" "}
                {description}
              </span>
            )} */}
          </div>
        </div>
      </div>
    </>
  );

  const linkOrClickClasses =
    "transition-shadow hover:shadow-md focus-within:shadow-md rounded-xl";
  const ringIdle = "ring-1 ring-transparent hover:ring-primary/40";
  const ringActive =
    "ring-2 ring-primary shadow-md bg-primary/[0.06] dark:bg-primary/10";

  const cardClass = ["card__wrapper min-w-0 h-full", className].filter(Boolean).join(" ");
  const interactiveRing = isActive ? ringActive : ringIdle;

  if (href) {
    return (
      <Link
        href={href}
        className={`${cardClass} block text-inherit no-underline cursor-pointer ${linkOrClickClasses} ${interactiveRing}`}
        aria-current={isActive ? "true" : undefined}
      >
        {inner}
      </Link>
    );
  }

  if (onClick) {
    return (
      <div
        role="button"
        tabIndex={0}
        aria-pressed={isActive || undefined}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick();
          }
        }}
        className={`${cardClass} cursor-pointer ${linkOrClickClasses} ${interactiveRing} focus-visible:outline focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2`}
      >
        {inner}
      </div>
    );
  }

  return <div className={cardClass}>{inner}</div>;
};

export default SummarySingleCard;
