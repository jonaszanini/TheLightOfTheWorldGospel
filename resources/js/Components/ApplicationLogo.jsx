export default function ApplicationLogo(props) {
  return (
    <svg viewBox="0 0 48 48" role="img" aria-hidden="true" {...props}>
      <circle cx="24" cy="24" r="22" className="fill-sky stroke-gold" strokeWidth="2" />
      <path
        d="M24 10c-4 6-12 8-12 16 0 6 5 10 12 10s12-4 12-10c0-8-8-10-12-16z"
        className="fill-gold/90"
      />
    </svg>
  );
}