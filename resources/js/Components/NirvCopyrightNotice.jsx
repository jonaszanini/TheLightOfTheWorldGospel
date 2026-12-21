export default function NirvCopyrightNotice({ className = '' }) {
  return (
    <p className={`text-xs font-semibold leading-relaxed text-barksoft ${className}`.trim()}>
      Scripture quotations marked (NIrV) are from the Holy Bible, New International Reader&apos;s Version (NIrV).
      Copyright &copy; 1995, 1996, 1998, 2014 by Biblica, Inc. Used by permission. All rights reserved worldwide.
    </p>
  );
}
