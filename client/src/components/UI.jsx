import { Link } from 'react-router-dom';

export const Spinner = () => (
  <div className="flex justify-center py-16" role="status" aria-label="Loading">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-line border-t-brand" />
  </div>
);

export const Empty = ({ title, hint, to, cta }) => (
  <div className="card mx-auto max-w-md p-10 text-center">
    <h3 className="text-lg font-semibold">{title}</h3>
    {hint && <p className="mt-1 text-sm text-ink/70">{hint}</p>}
    {to && <Link to={to} className="btn-primary mt-4">{cta}</Link>}
  </div>
);

export const ErrorBox = ({ message }) => message ? (
  <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{message}</div>
) : null;

export const StatusBadge = ({ status }) => {
  const c = { Placed: 'bg-saffron-soft', Confirmed: 'bg-brand-soft', Shipped: 'bg-blue-100', Delivered: 'bg-green-100', Cancelled: 'bg-red-100' }[status] || 'bg-mist';
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${c}`}>{status}</span>;
};
