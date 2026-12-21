export default function FormPageSection({ children, className = '' }) {
  return (
    <div
      className={`form-page-bg rounded-3xl border-2 border-bark/15 px-4 py-8 sm:px-8 sm:py-10 ${className}`.trim()}
    >
      {children}
    </div>
  );
}
