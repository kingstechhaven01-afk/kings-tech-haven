import { getCurrentUser } from "@/lib/auth";
import { ProfileForm } from "./ProfileForm";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const u = (await getCurrentUser())!;
  return <ProfileForm initial={{ firstName: u.firstName, lastName: u.lastName, phone: u.phone ?? "", email: u.email }} />;
}
