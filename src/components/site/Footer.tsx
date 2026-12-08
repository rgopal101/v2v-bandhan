import { Link } from "react-router-dom";
import { Facebook, Instagram, Twitter, Youtube, Mail, Phone, MapPin } from "lucide-react";
import logoUrl from "@/assets/v2v-bandhan-logo.png";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-gradient-to-b from-background to-accent/30">
      <div className="container-page py-16 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center">
            <img src={logoUrl} alt="V2V Bandhan — Your Wedding Partner" className="h-14 w-auto object-contain" />
          </Link>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            India's most trusted matrimonial destination. Premium matches, verified profiles, and stories that last forever.
          </p>
          <div className="mt-5 flex items-center gap-2">
            {[Facebook, Instagram, Twitter, Youtube].map((Icon, i) => (
              <a key={i} href="#" className="grid h-9 w-9 place-items-center rounded-full border border-border hover:gradient-rose hover:text-primary-foreground transition">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-display text-base font-semibold mb-4">Explore</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {/* <li><Link to="/browse" className="hover:text-primary">Browse Profiles</Link></li> */}
            <li><Link to="/search" className="hover:text-primary">Advanced Search</Link></li>
            <li><Link to="/membership" className="hover:text-primary">Membership Plans</Link></li>
            <li><Link to="/success-stories" className="hover:text-primary">Success Stories</Link></li>
            <li><Link to="/compare" className="hover:text-primary">Compare Profiles</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-base font-semibold mb-4">Company</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/about-us" className="hover:text-primary">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-primary">Contact</Link></li>
            <li><Link to="/faq-page" className="hover:text-primary">FAQ</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-primary">Privacy Policy</Link></li>
            <li><Link to="/terms-condition" className="hover:text-primary">Terms & Conditions</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-base font-semibold mb-4">Get In Touch</h4>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2"><MapPin className="h-4 w-4 mt-0.5 shrink-0 text-primary" /> 14 Rosewood Avenue, Mumbai 400001</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0 text-primary" /> +91 98765 64288, 7986441319</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0 text-primary" />  support@v2vbandhan.com</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="container-page py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} V2V Bandhan. Crafted with love.</p>
          <p>Made for hearts that believe in forever.</p>
        </div>
      </div>
    </footer>
  );
}
