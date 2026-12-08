
import { useState } from "react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { save_contact } from "@/api/Index";

function Contact() {
  const [sent, setSent] = useState(false);
  const [formData, setFormData] = useState({
  full_name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
});
const [loading, setLoading] = useState(false);
const handleChange = (
  e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
) => {
  setFormData({
    ...formData,
    [e.target.name]: e.target.value,
  });
};
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);

  try {
    const res = await fetch(save_contact, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    const data = await res.json();

    if (data.status === "success") {
      setSent(true);

      setFormData({
        full_name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    } else {
      alert(data.message);
    }
  } catch (error) {
    console.error(error);
    alert("Something went wrong");
  } finally {
    setLoading(false);
  }
};
  return (
    <SiteLayout>
      <PageHeader title="Contact Us" subtitle="We'd love to hear from you." breadcrumb={[{ label: "Home", to: "/" }, { label: "Contact" }]} />
      <section className="container-page py-12 grid lg:grid-cols-[1.2fr_1fr] gap-10">
        <form onSubmit={handleSubmit} className="rounded-3xl bg-card border border-border p-8 shadow-card-soft space-y-4">
          <h2 className="font-display text-2xl font-bold">Send us a message</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Full name"><input   name="full_name"
  value={formData.full_name}
  onChange={handleChange} required className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm" /></Field>
            <Field label="Email"><input  type="email"
  name="email"
  value={formData.email}
  onChange={handleChange} required className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm" /></Field>
          </div>
          <Field label="Phone"><input   name="phone"
  value={formData.phone}
  onChange={handleChange} className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm" /></Field>
          <Field label="Subject"><input   name="subject"
  value={formData.subject}
  onChange={handleChange} className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm" /></Field>
          <Field label="Message"><textarea   name="message"
  value={formData.message}
  onChange={handleChange} required rows={5} className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm" /></Field>
          <button   type="submit"
  disabled={loading} className="inline-flex items-center gap-2 rounded-full gradient-rose px-6 py-3 text-sm font-bold text-primary-foreground"><Send className="h-4 w-4" /> Send Message</button>
          {sent && <p className="text-sm text-primary font-medium">Thank you! We'll get back within 24 hours.</p>}
        </form>

        <div className="space-y-6">
          <div className="rounded-3xl bg-card border border-border p-8 shadow-card-soft space-y-5">
            <Info icon={MapPin} title="Visit us" lines={["14 Rosewood Avenue", "Bandra West, Mumbai 400050", "India"]} />
            <Info icon={Phone} title="Call us" lines={["+91 98765 64288", "+91 7986441319", "Mon–Sat, 9am–7pm IST"]} />
            <Info icon={Mail} title="Email" lines={["hello@v2vbandhan.co", "support@v2vbandhan.com"]} />
          </div>
          <div className="aspect-[4/3] rounded-3xl overflow-hidden border border-border bg-muted">
            <iframe title="Map" className="h-full w-full" loading="lazy" src="https://maps.google.com/maps?q=Mumbai&t=&z=11&ie=UTF8&iwloc=&output=embed" />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span><div className="mt-1">{children}</div></label>;
}
function Info({ icon: Icon, title, lines }: { icon: any; title: string; lines: string[] }) {
  return (
    <div className="flex items-start gap-4">
      <div className="grid h-10 w-10 place-items-center rounded-xl gradient-rose text-primary-foreground shrink-0"><Icon className="h-4 w-4" /></div>
      <div>
        <div className="font-display text-base font-bold">{title}</div>
        {lines.map((l) => <div key={l} className="text-sm text-muted-foreground">{l}</div>)}
      </div>
    </div>
  );
}

export default Contact;
