import { Link } from "react-router-dom";
import { Heart, MapPin, Briefcase, GraduationCap, BadgeCheck, Crown } from "lucide-react";
import type { Profile } from "@/data/profiles";
import { useLocalList } from "@/lib/local-store";
import { cn } from "@/lib/utils";
import { photoUrl } from "@/lib/member-gallery";
import placeholder from '@/assets/placeholder.jpg';
export function ProfileCard({ profile }: { profile: Profile }) {
  const fav = useLocalList("mp_favorites");
  const isFav = fav.has(profile.id);

  return (
    <div className="group relative overflow-hidden rounded-2xl bg-card border border-border shadow-card-soft hover:shadow-elegant transition-all hover:-translate-y-1">
     <div className="relative aspect-[4/5] overflow-hidden bg-muted">

  <Link
    to={`/profiles/${profile.id}`}
    className="absolute inset-0 z-10 block cursor-pointer"
  >

    {profile.photo_privacy === "private" ? (
      <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-muted to-background text-muted-foreground">
        <div className="h-20 w-20 rounded-full bg-background/80 flex items-center justify-center shadow">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-10 w-10"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2h-1V7a5 5 0 00-10 0v4H6a2 2 0 00-2 2v6a2 2 0 002 2z"
            />
          </svg>
        </div>
        <p className="mt-4 font-semibold text-sm">
          Photo Private
        </p>

        <p className="text-xs opacity-70 mt-1">
          This user's photo is hidden
        </p>
      </div>
    ) : (
      <img
        src={photoUrl(profile.profile_photo) || placeholder}
        onError={event=>{event.currentTarget.onerror=null;event.currentTarget.src=placeholder;}}
        alt={profile.name}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    )}


    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />


    <div className="absolute bottom-3 left-3 right-3 text-primary-foreground">
      <h3 className="font-display text-lg font-bold leading-tight">
        {profile.name}
      </h3>

      <p className="text-xs opacity-90">
        {profile.id} · {profile.age} yrs · {profile.height?.split(" ")[0] || 0}
      </p>
    </div>

  </Link>


  <button
    onClick={(e) => {
      e.preventDefault();
      e.stopPropagation();
      fav.toggle(profile.id);
    }}
    className={cn(
      "absolute right-3 top-3 z-20 grid h-9 w-9 place-items-center rounded-full bg-background/80 backdrop-blur transition",
      isFav && "gradient-rose text-primary-foreground"
    )}
    aria-label="Favorite"
  >
    <Heart className={cn("h-4 w-4", isFav && "fill-current")} />
  </button>

</div>
      <div className="p-4 space-y-2 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground"><Briefcase className="h-3.5 w-3.5" /> {profile.occupation}</div>
        <div className="flex items-center gap-2 text-muted-foreground"><GraduationCap className="h-3.5 w-3.5" /> {profile.education}</div>
        <div className="flex items-center gap-2 text-muted-foreground"><MapPin className="h-3.5 w-3.5" />  {profile?.state}, {profile?.country}</div>
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-muted-foreground">{profile.religion} · {profile.caste}</span>
          <Link to={`/profiles/${profile.id}`} className="text-xs font-semibold text-primary hover:underline">View Profile →</Link>
        </div>
   
       </div>
    </div>
  );
}

export function ProfileCardSkeleton() {
  return (
    <div className="rounded-2xl bg-card border border-border overflow-hidden animate-pulse">
      <div className="aspect-[4/5] bg-muted" />
      <div className="p-4 space-y-2">
        <div className="h-3 bg-muted rounded w-3/4" />
        <div className="h-3 bg-muted rounded w-1/2" />
        <div className="h-3 bg-muted rounded w-2/3" />
      </div>
    </div>
  );
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-border p-12 text-center">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full gradient-rose/10 bg-accent">
        <Heart className="h-7 w-7 text-primary" />
      </div>
      <h3 className="mt-4 font-display text-xl font-bold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
