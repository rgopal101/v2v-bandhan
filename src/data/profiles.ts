export type Profile = {
  id: string;
  user_id: string;
  preference: string;
  name: string;
  photo_privacy: string;
  photo_class: string;
  first_name: string;
  last_name: string;
  age: number;
  gender: string;
  religion: string;
  caste: string;
  sub_caste: string | null;
  education: string;
  occupation: string;
  height: string;
  marital_status: string;
  mother_tongue: string;
  diet: string;
  smoking: string;
  drinking: string;
  family_status: string;
  employed_in: string;
  body_type: string;
  physical_status: string;
  complexion: string;
  dosh_type: string;
  country: string;
  state: string;
  city: string;
  profile_photo: string;
  status: string;
  created_at: string;
};

const portraits = [
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=600&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&q=80",
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=600&q=80",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&q=80",
  "https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=600&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&q=80",
  "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=600&q=80",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&q=80",
  "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=600&q=80",
];

const names = {
  Female: ["Ananya Sharma","Priya Verma","Sneha Kapoor","Riya Iyer","Pooja Reddy","Neha Singh","Aditi Joshi","Kavya Menon","Isha Patel","Meera Nair","Diya Agarwal","Tanvi Desai"],
  Male: ["Arjun Mehta","Rohan Gupta","Aditya Rao","Vikram Khanna","Karan Malhotra","Rahul Bansal","Sahil Kumar","Nikhil Shetty","Yash Pandey","Aryan Saxena","Devansh Bhatt","Manav Chopra"],
};

const cities = [
  ["Maharashtra","Mumbai"],["Delhi","New Delhi"],["Karnataka","Bengaluru"],["Tamil Nadu","Chennai"],
  ["Telangana","Hyderabad"],["Gujarat","Ahmedabad"],["West Bengal","Kolkata"],["Punjab","Chandigarh"],
];
const religions = ["Hindu","Muslim","Sikh","Christian","Jain"];
const castes = ["Brahmin","Kshatriya","Khatri","Agarwal","Rajput","Maratha","Reddy","Iyer","Nair","Sunni"];
const tongues = ["Hindi","English","Marathi","Tamil","Telugu","Bengali","Gujarati","Punjabi","Kannada","Malayalam"];
const educations = ["B.Tech","M.Tech","MBA","MBBS","CA","B.Com","M.A.","Ph.D","B.Arch","LLB"];
const occupations = ["Software Engineer","Doctor","Architect","Chartered Accountant","Product Manager","Designer","Civil Engineer","Teacher","Marketing Manager","Entrepreneur"];
const statuses = ["Never Married","Divorced","Widowed"];

function pick<T>(arr: T[], i: number): T { return arr[i % arr.length]; }

export const profiles: Profile[] = Array.from({ length: 24 }).map((_, i) => {
  const gender: "Male" | "Female" = i % 2 === 0 ? "Female" : "Male";
  const name = pick(names[gender], Math.floor(i / 2));
  const age = 24 + (i % 12);
  const [state, city] = pick(cities, i);
  const heightCm = 150 + (i * 3) % 35;
  const photo = portraits[(gender === "Female" ? i : i + 6) % portraits.length];

  return {
    id: `MP${1001 + i}`,
    user_id: "",
    preference: "",
    name,
    photo_privacy: "",
    photo_class: "",
    first_name: name.split(" ")[0],
    last_name: name.split(" ")[1] ?? "",
    age,
    gender,
    religion: pick(religions, i),
    caste: pick(castes, i + 1),
    sub_caste: null,
    education: pick(educations, i),
    occupation: pick(occupations, i),
    height: `${Math.floor(heightCm / 30.48)}'${Math.round((heightCm % 30.48) / 2.54)}"`,
    marital_status: pick(statuses, i % 5 === 0 ? 1 : 0),
    mother_tongue: pick(tongues, i),
    diet: "",
    smoking: "",
    drinking: "",
    family_status: "",
    employed_in: "",
    body_type: "",
    physical_status: "",
    complexion: "",
    dosh_type: "",
    country: "India",
    state,
    city,
    profile_photo: photo,
    status: "active",
    created_at: new Date().toISOString(),
  };
});

export const successStories = [
  { id: "s1", couple: "Ananya & Arjun", year: 2025, city: "Mumbai", image: "https://images.unsplash.com/photo-1519741497674-611481863552?w=900&q=80", quote: "We connected on V2V Bandhan and instantly knew. Six months later, we said yes for life." },
  { id: "s2", couple: "Priya & Rohan", year: 2024, city: "Bengaluru", image: "https://images.unsplash.com/photo-1606800052052-a08af7148866?w=900&q=80", quote: "The matching felt thoughtful, not random. Thank you for our happily ever after." },
  { id: "s3", couple: "Sneha & Vikram", year: 2024, city: "Delhi", image: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=900&q=80", quote: "Two families, one beautiful beginning. Forever grateful to V2V Bandhan." },
  { id: "s4", couple: "Riya & Karan", year: 2023, city: "Pune", image: "https://images.unsplash.com/photo-1529635340373-89bb3b1c5dc1?w=900&q=80", quote: "From first message to mandap in under a year. The journey was magical." },
  { id: "s5", couple: "Meera & Aditya", year: 2025, city: "Chennai", image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=900&q=80", quote: "Verified profiles and lovely community. We met the right person at the right time." },
  { id: "s6", couple: "Kavya & Yash", year: 2024, city: "Hyderabad", image: "https://images.unsplash.com/photo-1525258946800-98cfd641d0de?w=900&q=80", quote: "Trusted, premium, and personal. Our families loved the experience." },
];

export const testimonials = [
  { name: "Anjali R.", text: "The most respectful matrimony platform I have used. Verified profiles made the search safe.", role: "Member, 2025" },
  { name: "Rahul S.", text: "Premium membership was worth every rupee. Got genuine matches within weeks.", role: "Gold Member" },
  { name: "Pooja K.", text: "Beautiful UI and incredible filters. Felt like a concierge service.", role: "Platinum Member" },
  { name: "Vikram J.", text: "Customer support is outstanding. Helped us through every step.", role: "Member, 2024" },
];
