type RuleProps = {
  variant?: "single" | "double";
  fleuron?: boolean;
  className?: string;
};

export function Rule({ variant = "single", fleuron = false, className = "" }: RuleProps) {
  return (
    <div
      className={`rule-primitive rule-primitive--${variant} ${className}`.trim()}
      aria-hidden="true"
    >
      {fleuron ? (
        <svg className="rule-primitive__fleuron" viewBox="0 0 24 24" role="presentation">
          <path
            d="M12 3c2.8 2.4 4.1 5 3.8 7.6 2.1-.5 3.7.1 4.9 1.9-1.9 1.2-3.7 1.2-5.5 0-.7 2.7-2.4 5.1-5.2 7.1.7-2.7.4-5.2-.9-7.4-1.7 1.2-3.5 1.3-5.5.3 1.1-1.9 2.8-2.6 5-2.1C8.1 7.6 9.3 5.1 12 3Z"
            fill="currentColor"
          />
        </svg>
      ) : null}
    </div>
  );
}
