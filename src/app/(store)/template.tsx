/** Re-mounts on every navigation so each page glides in. */
export default function StoreTemplate({ children }: { children: React.ReactNode }) {
  return <div className="kth-page">{children}</div>;
}
