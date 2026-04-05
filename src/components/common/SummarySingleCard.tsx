import React from "react";
import Link from "next/link";

interface CardProps {
  iconClass: string; // Font Awesome icon class
  title: string; // Title of the card
  value: string | number; // Main value to display
  description?: string; // Optional description
  percentageChange?: string; // Optional percentage change info
  isIncrease?: boolean; // Indicates if the change is positive or negative
  /** When set, the whole card navigates here (e.g. deep-link into Team Leaves). */
  href?: string;
}

const SummarySingleCard: React.FC<CardProps> = ({
  iconClass,
  title,
  value,
  description,
  percentageChange,
  isIncrease,
  href,
}) => {
  const inner = (
    <>
      <div className="flex items-center gap-[30px] maxSm:gap-5">
        <div className="card__icon">
          <span>
            <i className={iconClass}></i>
          </span>
        </div>
        <div className="card__title-wrap">
          <h6 className="card__sub-title mb-[10px]">{title}</h6>
          <div className="flex flex-wrap items-end gap-[10px]">
            <h3 className="card__title mb-0">{value}</h3>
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

  const cardClass =
    "card__wrapper" +
    (href
      ? " transition-shadow hover:shadow-md focus-within:shadow-md ring-1 ring-transparent hover:ring-primary/40 rounded-xl"
      : "");

  if (href) {
    return (
      <Link
        href={href}
        className={`${cardClass} block text-inherit no-underline cursor-pointer`}
      >
        {inner}
      </Link>
    );
  }

  return <div className="card__wrapper">{inner}</div>;
};

export default SummarySingleCard;
