import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";

export default function NotFound() {
  return <div className="container-x py-16"><EmptyState icon={<SearchX size={28} />} title="Page not found" body="The page you're looking for doesn't exist or has moved." cta={{ href: "/shop", label: "Browse products" }} /></div>;
}
