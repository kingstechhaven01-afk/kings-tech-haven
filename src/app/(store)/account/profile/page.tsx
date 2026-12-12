import { getCurrentUser } from "@/lib/auth";
import { getBirthdayForUser } from "@/lib/services/celebrations";
import { BirthdayCard } from "@/components/celebrations/BirthdayCard";
import { ProfileForm } from "./ProfileForm";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const u = (await getCurrentUser())!;
  const b = await getBirthdayForUser(u.id);
  return (
    <>
      <ProfileForm initial={{ firstName: u.firstName, lastName: u.lastName, phone: u.phone ?? "", email: u.email }} />
      <BirthdayCard initial={b ? { day: b.day, month: b.month, year: b.year } : null} />
    </>
  );
}
