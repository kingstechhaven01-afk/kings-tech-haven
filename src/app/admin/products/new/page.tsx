import { db } from "@/lib/db";
import { AdminTitle } from "@/components/admin/ui";
import { emptyProduct, ProductForm } from "../ProductForm";

export const metadata = { title: "New product" };

export default async function NewProduct() {
  const [categories, brands] = await Promise.all([db.category.findMany({ orderBy: { name: "asc" } }), db.brand.findMany({ orderBy: { name: "asc" } })]);
  return (<><AdminTitle title="Add product" /><ProductForm initial={emptyProduct} categories={categories} brands={brands} /></>);
}
