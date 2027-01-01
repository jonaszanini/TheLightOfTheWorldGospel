export default function FormPageSection({ children, className = '' }) {
  return (
    <div
      className={`form-page-bg rounded-3xl border border-[#E3D7C3]/15 px-4 py-8 sm:px-8 sm:py-10 ${className}`.trim()}
    >
      {children}
    </div>
  );
}
