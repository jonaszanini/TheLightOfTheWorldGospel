export default function FormPageSection({ children, className = '' }) {
  return (
    <div
      className={`form-page-bg -mx-4 w-auto rounded-2xl px-4 py-8 sm:-mx-6 sm:px-6 sm:py-10 ${className}`.trim()}
    >
      {children}
    </div>
  );
}