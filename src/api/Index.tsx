const API_BASE = import.meta.env.VITE_API_BASE_URL || "https://api.v2vbandhan.com/api";

// All public/member website requests now target the Node.js REST API.
export const register = `${API_BASE}/public/register`;
export const get_tags = `${API_BASE}/public/tags`;
export const country = `${API_BASE}/public/countries`;
export const featured_profile = `${API_BASE}/public/profiles/featured`;
export const latest_profile = `${API_BASE}/public/profiles/latest`;
export const profile_detail = `${API_BASE}/public/profiles/detail`;
export const browse_profile = `${API_BASE}/public/profiles/search`;
export const save_contact = `${API_BASE}/public/contact`;
export const get_page = `${API_BASE}/public/pages`;
export const state_city = `${API_BASE}/public/locations`;
export const filter_Api = `${API_BASE}/public/filters`;
export const login = `${API_BASE}/public/member-login`;
export const testimonial = `${API_BASE}/public/testimonials`;
export const memebership = `${API_BASE}/public/memberships`;
export const myProfile_Api = `${API_BASE}/public/members/profile`;
export const updateProfile_Api = `${API_BASE}/public/members/profile`;
