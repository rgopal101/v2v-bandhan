import { useEffect, useState } from "react";
import {
  Pencil,
  BadgeCheck,
  CalendarDays,
  Globe2,
  Languages,
  Users,
  Heart,
  Mail,
  Phone,
  ShieldCheck,
  Clock3,
  UserRound,
  X,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { FlatpickrInput } from "@/components/ui/flatpickr-input";
import { photoUrl } from '@/lib/member-gallery';
import Swal from "sweetalert2";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { myProfile_Api,filter_Api,get_tags, country as country_Api,updateProfile_Api } from "@/api/Index";

function MyProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
const userId = sessionStorage.getItem("user_id");
  // const location = useLocation();
  // const userId = location.state?.user_id;

  useEffect(() => {
    const getMyProfile = async () => {
      if (!userId) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${myProfile_Api}?id=${userId}`);

        if (!res.ok) {
          throw new Error("Failed to fetch profile");
        }

        const result = await res.json();

        console.log("MY PROFILE:", result);

        setProfile(result?.data || null);
      } catch (error) {
        console.error("Profile error:", error);
      } finally {
        setLoading(false);
      }
    };

    getMyProfile();
  }, [userId]);

  if (loading) {
    return (
      <SiteLayout>
        <div className="container-page py-10">
          <ProfileSkeleton />
        </div>
      </SiteLayout>
    );
  }

  if (!profile) {
    return (
      <SiteLayout>
        <div className="container-page py-24">
          <div className="mx-auto max-w-md text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent">
              <UserRound className="h-7 w-7 text-primary" />
            </div>

            <h1 className="mt-5 font-display text-2xl font-bold">
              {userId ? "Profile not available" : "Sign in to view your profile"}
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              {userId ? "We couldn't load your profile information. Please try again later." : "Please sign in to view and manage your profile."}
            </p>
            {!userId && <Button className="mt-5" asChild><Link to="/login">Sign in</Link></Button>}
          </div>
        </div>
      </SiteLayout>
    );
  }

  const p = profile;

  const fullName = [p.first_name, p.last_name]
    .filter(Boolean)
    .join(" ");

  return (
    <SiteLayout>
      <PageHeader
        title="My Profile"
        subtitle="View and manage your profile"
        breadcrumb={[
          { label: "Home", to: "/" },
          { label: "My Profile" },
        ]}
      />

      <main className="container-page py-8 ">

        {/* =====================================================
            PROFILE HEADER
        ===================================================== */}

        <section className="overflow-hidden rounded-[28px] border border-border bg-card shadow-elegant">

          {/* Cover */}
          <div className="relative h-40 overflow-hidden bg-gradient-to-br from-primary/20 via-accent to-primary/5 md:h-48">

            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />

            <div className="absolute -bottom-24 left-20 h-64 w-64 rounded-full bg-rose-200/20 blur-3xl" />

           
          </div>


          {/* Header */}
          <div className="px-5 pb-7 md:px-8">

            <div className="-mt-16 flex flex-col gap-5 sm:-mt-20 md:flex-row md:items-end md:justify-between">

              {/* Avatar + Name */}
              <div className="flex items-end gap-5">

                {/* Avatar */}
                <div className="relative shrink-0">

                  <div className="grid h-32 w-32 place-items-center rounded-full border-[6px] border-card bg-accent shadow-xl md:h-40 md:w-40">

                    {photoUrl(p.profile_photo) ? <img src={photoUrl(p.profile_photo)} alt={fullName} className="h-full w-full rounded-full object-cover" onError={event=>{event.currentTarget.style.display='none';event.currentTarget.nextElementSibling?.classList.remove('hidden');}}/> : null}
                    <span className={`${photoUrl(p.profile_photo)?'hidden ':''}font-display text-4xl font-bold uppercase text-primary md:text-5xl`}>
                      {getInitials(fullName)}
                    </span>

                  </div>

                  <div className="absolute bottom-2 right-2 grid h-8 w-8 place-items-center rounded-full border-4 border-card bg-emerald-500">
                    <span className="sr-only">Active</span>
                  </div>

                </div>


                {/* Name */}
                <div className="pb-1">

                  <div className="flex flex-wrap items-center gap-2">

                    <h1 className="font-display text-2xl font-bold md:text-3xl">
                      {fullName}
                    </h1>

                    {p.status && (
                      <BadgeCheck className="h-5 w-5 fill-primary text-primary" />
                    )}

                  </div>

                  {p.profile_id && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      Profile ID:{" "}
                      <span className="font-semibold text-foreground">
                        {p.profile_id}
                      </span>
                    </p>
                  )}

                </div>

              </div>


              {/* Edit */}
              <button
                onClick={() => setEditing(true)}
                className="inline-flex items-center justify-center gap-2 rounded-full gradient-rose px-5 py-3 text-sm font-bold text-primary-foreground shadow-card-soft transition hover:-translate-y-0.5"
              >
                <Pencil className="h-4 w-4" />
                Edit Profile
              </button>

            </div>


            {/* Badges */}
            <div className="mt-6 flex flex-wrap gap-2">

              {p.status && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-600">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {p.status}
                </span>
              )}

              {p.gender_name && (
                <span className="rounded-full bg-accent px-3.5 py-2 text-xs font-semibold text-primary">
                  {p.gender_name}
                </span>
              )}

              {p.profile_created_by_name && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3.5 py-2 text-xs font-semibold text-muted-foreground">
                  <UserRound className="h-3.5 w-3.5" />
                  Created by {p.profile_created_by_name}
                </span>
              )}

            </div>

          </div>
        </section>


        {/* =====================================================
            MAIN CONTENT
        ===================================================== */}

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.85fr]">

          {/* ===================================================
              LEFT
          =================================================== */}

          <div className="space-y-6">

            {/* Personal Information */}
            <ProfileCard
              title="Personal Information"
              icon={<UserRound className="h-5 w-5" />}
              onEdit={() => setEditing(true)}
            >

              <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">

                {p.first_name && (
                  <Detail
                    icon={UserRound}
                    label="First Name"
                    value={p.first_name}
                  />
                )}

                {p.last_name && (
                  <Detail
                    icon={UserRound}
                    label="Last Name"
                    value={p.last_name}
                  />
                )}

                {p.gender_name && (
                  <Detail
                    icon={UserRound}
                    label="Gender"
                    value={p.gender_name}
                  />
                )}

                {p.dob && (
                  <Detail
                    icon={CalendarDays}
                    label="Date of Birth"
                    value={formatDate(p.dob)}
                  />
                )}

                

              </div>

            </ProfileCard>


            {/* Religion & Community */}
            <ProfileCard
              title="Religion & Community"
              icon={<Heart className="h-5 w-5" />}
              onEdit={() => setEditing(true)}
            >

              <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">

                {p.religion_name && (
                  <Detail
                    icon={Heart}
                    label="Religion"
                    value={p.religion_name}
                  />
                )}

                {p.community_name && (
                  <Detail
                    icon={Users}
                    label="Community"
                    value={p.community_name}
                  />
                )}

                {p.mother_tongue_name && (
                  <Detail
                    icon={Languages}
                    label="Mother Tongue"
                    value={p.mother_tongue_name}
                  />
                )}

              </div>

            </ProfileCard>


            {/* Contact */}
            <ProfileCard
              title="Contact Information"
              icon={<Phone className="h-5 w-5" />}
              onEdit={() => setEditing(true)}
            >

              <div className="grid gap-4 sm:grid-cols-2">

                {p.mobile && (
                  <ContactCard
                    icon={Phone}
                    label="Mobile Number"
                    value={p.mobile}
                  />
                )}

                {p.email && (
                  <ContactCard
                    icon={Mail}
                    label="Email Address"
                    value={p.email}
                  />
                )}

              </div>

            </ProfileCard>

          </div>


          {/* ===================================================
              RIGHT
          =================================================== */}

          <div className="space-y-6">

            {/* Location */}
            {p.country_name && (
              <ProfileCard
                title="Location"
                icon={<Globe2 className="h-5 w-5" />}
              >

                <div className="flex items-center gap-4 rounded-2xl border border-border bg-muted/20 p-4">

                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                    <Globe2 className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Country
                    </p>

                    <p className="mt-1 text-base font-bold">
                      {p.country_name}
                    </p>
                  </div>

                </div>

              </ProfileCard>
            )}

            {/* Account Activity */}
            <ProfileCard
              title="Account Activity"
              icon={<Clock3 className="h-5 w-5" />}
            >

              <div className="space-y-5">

                {p.created_at && (
                  <ActivityItem
                    icon={CalendarDays}
                    label="Profile Created"
                    value={formatDateTime(p.created_at)}
                  />
                )}

                {p.updated_at && (
                  <ActivityItem
                    icon={Pencil}
                    label="Last Updated"
                    value={formatDateTime(p.updated_at)}
                  />
                )}

                {p.last_login && (
                  <ActivityItem
                    icon={Clock3}
                    label="Last Login"
                    value={formatDateTime(p.last_login)}
                  />
                )}

              </div>

            </ProfileCard>

          </div>

        </div>

      </main>


      {/* =====================================================
          EDIT MODAL
      ===================================================== */}

      {editing && (
        <EditProfileModal
          profile={p}
          onClose={() => setEditing(false)}
          onSaved={(updatedProfile) => {
            setProfile(updatedProfile);
            setEditing(false);
          }}
        />
      )}

    </SiteLayout>
  );
}
/* ============================================================
   PROFILE CARD
============================================================ */
function ProfileCard({
  title,
  icon,
  children,
  onEdit,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  onEdit?: () => void;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-card-soft md:p-6">

      <div className="flex items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent text-primary">
            {icon}
          </div>

          <h2 className="font-display text-lg font-bold">
            {title}
          </h2>

        </div>

        {onEdit && (
          <button
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-muted-foreground transition hover:bg-accent hover:text-foreground"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
        )}

      </div>

      <div className="mt-6">
        {children}
      </div>

    </section>
  );
}


/* ============================================================
   DETAIL
============================================================ */

function Detail({
  icon: Icon,
  label,
  value,
}: {
  icon: any;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">

      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-muted text-primary">
        <Icon className="h-4 w-4" />
      </div>

      <div className="min-w-0">

        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold">
          {value}
        </p>

      </div>

    </div>
  );
}


/* ============================================================
   CONTACT CARD
============================================================ */

function ContactCard({
  icon: Icon,
  label,
  value,
}: {
  icon: any;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border bg-muted/20 p-4">

      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent text-primary">
        <Icon className="h-5 w-5" />
      </div>

      <div className="min-w-0">

        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>

        <p className="mt-1 break-all text-sm font-semibold">
          {value}
        </p>

      </div>

    </div>
  );
}


/* ============================================================
   SUMMARY ROW
============================================================ */

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border pb-3 last:border-0 last:pb-0">

      <span className="text-xs font-semibold text-muted-foreground">
        {label}
      </span>

      <span className="max-w-[60%] truncate text-right text-sm font-bold">
        {value}
      </span>

    </div>
  );
}


/* ============================================================
   ACTIVITY
============================================================ */

function ActivityItem({
  icon: Icon,
  label,
  value,
}: {
  icon: any;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">

      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted text-primary">
        <Icon className="h-4 w-4" />
      </div>

      <div>

        <p className="text-xs font-semibold text-muted-foreground">
          {label}
        </p>

        <p className="mt-1 text-sm font-semibold">
          {value}
        </p>

      </div>

    </div>
  );
}


/* ============================================================
   INITIALS
============================================================ */

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("");
}


/* ============================================================
   DATE
============================================================ */

function formatDate(date: string) {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return date;
  }

  return value.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}


/* ============================================================
   DATE TIME
============================================================ */

function formatDateTime(date: string) {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return date;
  }

  return value.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}


/* ============================================================
   SKELETON
============================================================ */

function ProfileSkeleton() {
  return (
    <div className="animate-pulse space-y-6">

      <div className="overflow-hidden rounded-[28px] border border-border">

        <div className="h-48 bg-muted" />

        <div className="p-8">

          <div className="-mt-20 h-40 w-40 rounded-full bg-muted" />

          <div className="mt-5 h-8 w-64 rounded-lg bg-muted" />

          <div className="mt-3 h-4 w-40 rounded bg-muted" />

          <div className="mt-6 h-10 w-48 rounded-full bg-muted" />

        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">

        <div className="h-64 rounded-2xl bg-muted" />

        <div className="h-64 rounded-2xl bg-muted" />

      </div>

    </div>
  );
}


/* ============================================================
   EDIT PROFILE MODAL
============================================================ */


function EditProfileModal({
  profile,
  onClose,
  onSaved,
}: {
  profile: any;
  onClose: () => void;
  onSaved: (profile: any) => void;
}) {
  const [form, setForm] = useState({
    profile_created_by: profile?.profile_created_by
      ? String(profile.profile_created_by)
      : "",

    gender: profile?.gender
      ? String(profile.gender)
      : "",

    first_name: profile?.first_name || "",
    last_name: profile?.last_name || "",
    dob: profile?.dob || "",

    religion_id: profile?.religion_id
      ? String(profile.religion_id)
      : "",

    community_id: profile?.community_id
      ? String(profile.community_id)
      : "",

    mother_tongue_id: profile?.mother_tongue_id
      ? String(profile.mother_tongue_id)
      : "",

    country_id: profile?.country_id
      ? String(profile.country_id)
      : "",

    mobile: profile?.mobile || "",
    email: profile?.email || "",

    country_code: profile?.country_code || "",
  });

  const [religions, setReligions] = useState<any[]>([]);
  const [gender, setGender] = useState<any[]>([]);
  const [communities, setCommunities] = useState<any[]>([]);
  const [country, setCountry] = useState<any[]>([]);
  const [motherTounge, setMotherToungue] = useState<any[]>([]);
  const [profileCreate, setProfileCreate] = useState<any[]>([]);

  const [saving, setSaving] = useState(false);


  /* ============================================================
     FETCH DROPDOWN DATA
  ============================================================ */

  useEffect(() => {
    const getData = async () => {
      try {
        const [
          filterRes,
          countryRes,
          profileRes,
          motherTongueRes,
        ] = await Promise.all([
          fetch(filter_Api),
          fetch(country_Api),
          fetch(`${get_tags}?idtp=562`),
          fetch(`${get_tags}?idtp=558`),
        ]);

        if (!filterRes.ok) {
          throw new Error("Failed to fetch filter data");
        }

        if (!countryRes.ok) {
          throw new Error("Failed to fetch country data");
        }

        if (!profileRes.ok) {
          throw new Error("Failed to fetch profile created by data");
        }

        if (!motherTongueRes.ok) {
          throw new Error("Failed to fetch mother tongue data");
        }

        const filterData = await filterRes.json();
        const countryData = await countryRes.json();
        const profileData = await profileRes.json();
        const motherTongueData = await motherTongueRes.json();

        setGender(filterData?.data?.gender || []);
        setReligions(filterData?.data?.religion || []);
        setCommunities(filterData?.data?.caste || []);

        setProfileCreate(profileData?.data || []);

        setMotherToungue(
          motherTongueData?.data || []
        );

        setCountry(
          countryData?.data || []
        );

      } catch (error) {
        console.error("Dropdown API error:", error);
      }
    };

    getData();
  }, []);


  /* ============================================================
     UPDATE FORM
  ============================================================ */

  const update = (
    key: string,
    value: string
  ) => {
    setForm((old) => ({
      ...old,
      [key]: value,
    }));
  };


  /* ============================================================
     SUBMIT
  ============================================================ */

const submit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (saving) return;

  try {
    setSaving(true);

    const payload = {
      id: profile.id,
      profile_created_by: form.profile_created_by,
      gender: form.gender,
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      dob: form.dob,
      religion_id: form.religion_id,
      community_id: form.community_id,
      mother_tongue_id: form.mother_tongue_id,
      country_id: form.country_id,
      mobile: form.mobile.trim(),
      email: form.email.trim(),
      country_code: form.country_code,
    };

    console.log("UPDATE PROFILE PAYLOAD:", payload);

    // ================================
    // UPDATE PROFILE
    // ================================

    const res = await fetch(
      `${updateProfile_Api}?id=${profile.id}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const result = await res.json();

    console.log("UPDATE PROFILE RESPONSE:", result);

    if (!res.ok || result?.status === false) {
      throw new Error(
        result?.message || "Failed to update profile"
      );
    }

    // ================================
    // FETCH UPDATED PROFILE
    // ================================

    const profileRes = await fetch(
      `${myProfile_Api}?id=${profile.id}`
    );

    if (!profileRes.ok) {
      throw new Error(
        "Profile updated, but failed to refresh profile data"
      );
    }

    const profileResult = await profileRes.json();

    console.log("UPDATED PROFILE:", profileResult);

    // ================================
    // UPDATE PARENT PROFILE STATE
    // ================================

    const updatedProfile = profileResult?.data;

    if (updatedProfile) {
      onSaved(updatedProfile);
    } else {
      onSaved({
        ...profile,
        ...payload,
      });
    }

    // ================================
    // SUCCESS SWAL
    // ================================

    await Swal.fire({
      icon: "success",
      title: "Profile Updated!",
      text: "Your profile has been updated successfully.",
      confirmButtonText: "OK",
      timer: 1800,
      timerProgressBar: true,
    });

  } catch (error: any) {
    console.error("Update profile error:", error);

    // ================================
    // ERROR SWAL
    // ================================

    Swal.fire({
      icon: "error",
      title: "Update Failed",
      text:
        error?.message ||
        "Unable to update profile. Please try again.",
      confirmButtonText: "OK",
    });

  } finally {
    setSaving(false);
  }
};
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">

      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-elegant">


        {/* ======================================================
            HEADER
        ====================================================== */}

        <div className="flex shrink-0 items-center justify-between border-b border-border bg-card px-6 py-5">

          <div>

            <h2 className="font-display text-xl font-bold">
              Edit Profile
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Update your profile information
            </p>

          </div>


          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full transition hover:bg-accent"
          >
            <X className="h-4 w-4" />
          </button>

        </div>


        {/* ======================================================
            SCROLLABLE FORM
        ====================================================== */}

        <div className="min-h-0 flex-1 overflow-y-auto">

          <form
            id="edit-profile-form"
            onSubmit={submit}
            className="space-y-7 p-6"
          >


            {/* ==================================================
                PERSONAL INFORMATION
            ================================================== */}

            <div>

              <div className="mb-4 flex items-center gap-3">

                <div className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-primary">
                  <UserRound className="h-4 w-4" />
                </div>

                <div>

                  <h3 className="text-sm font-bold">
                    Personal Information
                  </h3>

                  <p className="text-xs text-muted-foreground">
                    Basic profile information
                  </p>

                </div>

              </div>


              <div className="grid gap-5 sm:grid-cols-2">


                {/* First Name */}

                <Field label="First Name">

                  <input
                    type="text"
                    value={form.first_name}
                    onChange={(e) =>
                      update(
                        "first_name",
                        e.target.value
                      )
                    }
                    className="input"
                    placeholder="First name"
                  />

                </Field>


                {/* Last Name */}

                <Field label="Last Name">

                  <input
                    type="text"
                    value={form.last_name}
                    onChange={(e) =>
                      update(
                        "last_name",
                        e.target.value
                      )
                    }
                    className="input"
                    placeholder="Last name"
                  />

                </Field>


                {/* DOB */}

                <Field label="Date of Birth">

                  <FlatpickrInput
                    pickerType="date"
                    aria-label="Date of Birth"
                    value={form.dob}
                    onChange={(value) => update("dob", value)}
                    className="input"
                  />

                </Field>


                {/* Gender */}

                <Field label="Gender">

                  <select
                    value={form.gender}
                    onChange={(e) =>
                      update(
                        "gender",
                        e.target.value
                      )
                    }
                    className="input"
                  >

                    <option value="">
                      Select Gender
                    </option>

                    {gender.map((item: any) => (
                      <option
                        key={item.id}
                        value={String(item.id)}
                      >
                        {item.name}
                      </option>
                    ))}

                  </select>

                </Field>

              </div>

            </div>


            {/* ==================================================
                CONTACT
            ================================================== */}

            <div>

              <div className="mb-4 flex items-center gap-3">

                <div className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-primary">
                  <Phone className="h-4 w-4" />
                </div>

                <div>

                  <h3 className="text-sm font-bold">
                    Contact Information
                  </h3>

                  <p className="text-xs text-muted-foreground">
                    Your contact details
                  </p>

                </div>

              </div>


              <div className="grid gap-5 sm:grid-cols-2">


                {/* Mobile */}

                <Field label="Mobile">

                  <input
                    type="tel"
                    value={form.mobile}
                    onChange={(e) =>
                      update(
                        "mobile",
                        e.target.value
                      )
                    }
                    className="input"
                    placeholder="Mobile number"
                  />

                </Field>


                {/* Email */}

                <Field label="Email">

                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      update(
                        "email",
                        e.target.value
                      )
                    }
                    className="input"
                    placeholder="Email address"
                  />

                </Field>

              </div>

            </div>


            {/* ==================================================
                RELIGION & COMMUNITY
            ================================================== */}

            <div>

              <div className="mb-4 flex items-center gap-3">

                <div className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-primary">
                  <Heart className="h-4 w-4" />
                </div>

                <div>

                  <h3 className="text-sm font-bold">
                    Religion & Community
                  </h3>

                  <p className="text-xs text-muted-foreground">
                    Your cultural information
                  </p>

                </div>

              </div>


              <div className="grid gap-5 sm:grid-cols-2">


                {/* Religion */}

                <Field label="Religion">

                  <select
                    value={form.religion_id}
                    onChange={(e) =>
                      update(
                        "religion_id",
                        e.target.value
                      )
                    }
                    className="input"
                  >

                    <option value="">
                      Select Religion
                    </option>

                    {religions.map((item: any) => (
                      <option
                        key={item.id}
                        value={String(item.id)}
                      >
                        {item.name}
                      </option>
                    ))}

                  </select>

                </Field>


                {/* Community */}

                <Field label="Community">

                  <select
                    value={form.community_id}
                    onChange={(e) =>
                      update(
                        "community_id",
                        e.target.value
                      )
                    }
                    className="input"
                  >

                    <option value="">
                      Select Community
                    </option>

                    {communities.map((item: any) => (
                      <option
                        key={item.id}
                        value={String(item.id)}
                      >
                        {item.name}
                      </option>
                    ))}

                  </select>

                </Field>


                {/* Mother Tongue */}

                <Field label="Mother Tongue">

                  <select
                    value={form.mother_tongue_id}
                    onChange={(e) =>
                      update(
                        "mother_tongue_id",
                        e.target.value
                      )
                    }
                    className="input"
                  >

                    <option value="">
                      Select Mother Tongue
                    </option>

                    {motherTounge.map((item: any) => (
                      <option
                        key={item.id}
                        value={String(item.id)}
                      >
                        {item.name}
                      </option>
                    ))}

                  </select>

                </Field>


                {/* Country */}

                <Field label="Country">

                  <select
                    value={form.country_id}
                    onChange={(e) =>
                      update(
                        "country_id",
                        e.target.value
                      )
                    }
                    className="input"
                  >

                    <option value="">
                      Select Country
                    </option>

                    {country.map((item: any) => (
                      <option
                        key={item.id}
                        value={String(item.id)}
                      >
                        {item.name}
                      </option>
                    ))}

                  </select>

                </Field>

              </div>

            </div>


            {/* ==================================================
                PROFILE INFORMATION
            ================================================== */}

            <div>

              <div className="mb-4 flex items-center gap-3">

                <div className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-primary">
                  <ShieldCheck className="h-4 w-4" />
                </div>

                <div>

                  <h3 className="text-sm font-bold">
                    Profile Information
                  </h3>

                  <p className="text-xs text-muted-foreground">
                    Profile registration details
                  </p>

                </div>

              </div>


              <div className="grid gap-5 sm:grid-cols-2">


                {/* Profile Created By */}

                <Field label="Profile Created By">

                  <select
                    value={form.profile_created_by}
                    onChange={(e) =>
                      update(
                        "profile_created_by",
                        e.target.value
                      )
                    }
                    className="input"
                  >

                    <option value="">
                      Select Profile Created By
                    </option>

                    {profileCreate.map((item: any) => (
                      <option
                        key={item.id}
                        value={String(item.id)}
                      >
                        {item.name}
                      </option>
                    ))}

                  </select>

                </Field>


                {/* Profile ID */}

                <Field label="Profile ID">

                  <input
                    type="text"
                    value={profile.profile_id || ""}
                    disabled
                    className="input cursor-not-allowed opacity-60"
                  />

                </Field>

              </div>

            </div>


            <div className="h-2" />

          </form>

        </div>


        {/* ======================================================
            FOOTER
        ====================================================== */}

        <div className="flex shrink-0 justify-end gap-3 border-t border-border bg-card px-6 py-4">

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold transition hover:bg-accent disabled:opacity-50"
          >
            Cancel
          </button>


          <button
            type="submit"
            form="edit-profile-form"
            disabled={saving}
            className="inline-flex items-center justify-center rounded-full gradient-rose px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-card-soft transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          >

            {saving ? "Saving..." : "Save Changes"}

          </button>

        </div>

      </div>


      <style>{`

        .input {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid var(--input);
          background: var(--background);
          padding: 0.7rem 0.8rem;
          font-size: 0.875rem;
          color: var(--foreground);
          outline: none;
          transition: all 0.2s ease;
        }

        .input:hover {
          border-color: hsl(var(--primary) / 0.4);
        }

        .input:focus {
          border-color: hsl(var(--primary));
          box-shadow: 0 0 0 3px hsl(var(--primary) / 0.08);
        }

        .input:disabled {
          background: hsl(var(--muted));
        }

        .overflow-y-auto {
          scrollbar-width: thin;
        }

      `}</style>

    </div>
  );
}



/* ============================================================
   FIELD
============================================================ */

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">

      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>

      <div className="mt-1.5">
        {children}
      </div>

    </label>
  );
}

export default MyProfile;