import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProfileView } from "@/components/profile/profile-view";
import { getCurrentUser } from "@/lib/auth";
import { sortByDateTime, withRelations } from "@/lib/bookings";
import { readDB } from "@/lib/db";

export const metadata: Metadata = {
  title: "Mój profil",
  description: "Twoje wizyty w GoWebly Barber Club — zaplanowane i historyczne.",
};

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/logowanie?next=/profil");

  const db = await readDB();
  const mine = db.bookings
    .filter((b) => b.userId === user.id)
    .sort((a, b) => sortByDateTime(a, b, -1));

  return (
    <>
      <Navbar />
      <main className="flex-1 pt-28 pb-24 lg:pt-36">
        <ProfileView user={user} bookings={await withRelations(mine)} />
      </main>
      <Footer />
    </>
  );
}
