import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center p-6 text-center">
      <div><h1 className="text-3xl font-extrabold">Page not found</h1><Link href="/" className="btn-primary mt-6">Go home</Link></div>
    </div>
  );
}
