
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { ProfileCard, EmptyState } from "@/components/site/ProfileCard";
import { useLocalList } from "@/lib/local-store";
import { profiles } from "@/data/profiles";


function Favorites() {
  const fav = useLocalList("mp_favorites");
  const recent = useLocalList("mp_recent", 10);
  const favList = profiles.filter((p) => fav.has(p.id));
  const recentList = recent.items.map((id) => profiles.find((p) => p.id === id)).filter(Boolean);

  return (
    <SiteLayout>
      <PageHeader title="Saved & Recent" subtitle="Profiles you loved and recently viewed." breadcrumb={[{ label: "Home", to: "/" }, { label: "Favorites" }]} />
      <section className="container-page py-10">
        <h2 className="font-display text-2xl font-bold mb-6">Your favorites</h2>
        {favList.length === 0 ? <EmptyState title="No favorites yet" message="Tap the heart on any profile to save it here." /> : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">{favList.map((p) => <ProfileCard key={p.id} profile={p!} />)}</div>
        )}

        <h2 className="font-display text-2xl font-bold mt-16 mb-6">Recently viewed</h2>
        {recentList.length === 0 ? <EmptyState title="Nothing to show yet" message="Profiles you visit will appear here." /> : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">{recentList.map((p) => <ProfileCard key={p!.id} profile={p!} />)}</div>
        )}
      </section>
    </SiteLayout>
  );
}

export default Favorites;
