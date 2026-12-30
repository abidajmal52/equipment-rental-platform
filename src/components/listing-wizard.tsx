"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft, ArrowRight, BadgeCheck, Check, CheckCircle2, ChevronDown,
  ChevronUp, CircleHelp, Camera, House, Laptop, Mic, PackageCheck, Projector, ShieldCheck,
  Smartphone, Sparkles, Upload, Wrench, X,
} from "lucide-react";
import { formatTaka } from "@/lib/format";
import { useRentalStore, type ListingPhotoSlot } from "@/lib/store";
import { VerificationBadge } from "@/components/verification-badge";

const categories = [
  { name: "Cameras", label: "ক্যামেরা", icon: Camera, image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80" },
  { name: "Laptops", label: "ল্যাপটপ", icon: Laptop, image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80" },
  { name: "Smartphones", label: "স্মার্টফোন", icon: Smartphone, image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80" },
  { name: "Audio equipment", label: "অডিও সরঞ্জাম", icon: Mic, image: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=600&q=80" },
  { name: "Projectors", label: "প্রজেক্টর", icon: Projector, image: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=600&q=80" },
  { name: "Tools", label: "টুলস", icon: Wrench, image: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80" },
  { name: "Home appliances", label: "গৃহস্থালি", icon: House, image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=600&q=80" },
  { name: "Sports equipment", label: "খেলাধুলা", icon: Sparkles, image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80" },
  { name: "Other permitted items", label: "অন্যান্য অনুমোদিত", icon: PackageCheck, image: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=600&q=80" },
];

const photoSlots: ListingPhotoSlot[] = ["Front view", "Back view", "Side view", "Important details", "Existing visible damage", "Accessories"];
const weekDays = ["শনিবার", "রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার"];
const defaultImage = categories[0].image;

type ListingForm = {
  title: string;
  brand: string;
  model: string;
  description: string;
  condition: string;
  accessories: string;
  specifications: string;
  dailyRent: string;
  minimumDays: string;
  maximumDays: string;
  availableDays: string[];
  estimatedValue: string;
  deposit: string;
};

const initialForm: ListingForm = {
  title: "", brand: "", model: "", description: "", condition: "ভালো",
  accessories: "", specifications: "", dailyRent: "", minimumDays: "1",
  maximumDays: "7", availableDays: [...weekDays], estimatedValue: "", deposit: "",
};

type PhotoItem = { slot: ListingPhotoSlot; dataUrl: string };

async function compressImage(file: File): Promise<string> {
  const source = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = source;
    await image.decode();
    const scale = Math.min(1, 760 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image preview could not be prepared.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.62);
  } finally {
    URL.revokeObjectURL(source);
  }
}

function ListingPreview({ form, category, photo }: { form: ListingForm; category: string; photo?: string }) {
  return (
    <article className="live-listing-preview">
      <div className="live-preview-image" style={{ backgroundImage: `url("${photo || defaultImage}")` }}>
        <span>{category || "Category"}</span><button type="button" aria-label="Save preview"><Check size={14} /></button>
      </div>
      <div className="live-preview-content">
        <div className="listing-name-row"><h3>{form.title || "আপনার সরঞ্জামের নাম"}</h3><span className="rating">★ New</span></div>
        <p className="listing-location">⌖ Mirpur, Dhaka</p>
        <div className="owner-line"><span className="owner-avatar">K</span><span>Karim</span><VerificationBadge status="Verified" compact /></div>
        <div className="listing-price-row"><div><strong>{formatTaka(Number(form.dailyRent) || 0)}</strong><span> / দিন</span></div><span className="preview-deposit">জামানত আলাদা</span></div>
      </div>
    </article>
  );
}

export function ListingWizard() {
  const role = useRentalStore((state) => state.role);
  const submitListing = useRentalStore((state) => state.submitListing);
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState("Cameras");
  const [form, setForm] = useState<ListingForm>(initialForm);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [error, setError] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<ListingPhotoSlot | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedId, setSubmittedId] = useState("");

  const value = Number(form.estimatedValue) || 0;
  const suggestedMin = Math.round(value * 0.1 / 100) * 100;
  const suggestedMax = Math.round(value * 0.2 / 100) * 100;
  const previewPhoto = photos[0]?.dataUrl;
  const owner = role === "Owner" ? "Karim Ahmed" : "Rafi Ahmed";

  const stepTitles = ["Choose item", "Item details", "Rent & deposit", "Photos"];
  const dailyTotal = useMemo(() => (Number(form.dailyRent) || 0) * (Number(form.minimumDays) || 1), [form.dailyRent, form.minimumDays]);

  function patch(field: keyof ListingForm, next: string | string[]) {
    setForm((current) => ({ ...current, [field]: next }));
  }

  function nextStep() {
    setError("");
    if (step === 1 && !category) return setError("একটি ক্যাটাগরি নির্বাচন করুন।");
    if (step === 2 && (!form.title.trim() || !form.brand.trim() || !form.description.trim())) return setError("শিরোনাম, ব্র্যান্ড ও বিবরণ পূরণ করুন।");
    if (step === 3) {
      const rent = Number(form.dailyRent);
      const minDays = Number(form.minimumDays);
      const maxDays = Number(form.maximumDays);
      if (rent < 1 || value < 1 || Number(form.deposit) < 0) return setError("দৈনিক ভাড়া এবং আইটেমের বর্তমান মূল্য দিন; জামানত শূন্য বা বেশি হতে হবে।");
      if (minDays < 1 || maxDays < minDays || maxDays > 7) return setError("ভাড়ার দিন ১ থেকে ৭-এর মধ্যে দিন এবং সর্বোচ্চ দিন ন্যূনতম দিনের চেয়ে কম হবে না।");
      if (!form.availableDays.length) return setError("অন্তত একটি দিন বাছুন।");
    }
    if (step < 4) setStep((current) => current + 1);
  }

  function toggleDay(day: string) {
    patch("availableDays", form.availableDays.includes(day) ? form.availableDays.filter((item) => item !== day) : [...form.availableDays, day]);
  }

  async function selectPhoto(slot: ListingPhotoSlot, file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("শুধু ছবি আপলোড করা যাবে।");
      return;
    }
    setUploadingSlot(slot);
    setError("");
    try {
      const dataUrl = await compressImage(file);
      setPhotos((current) => {
        const existing = current.findIndex((photo) => photo.slot === slot);
        if (existing === -1) return [...current, { slot, dataUrl }];
        const next = [...current];
        next[existing] = { slot, dataUrl };
        return next;
      });
    } catch {
      setError("ছবিটি প্রস্তুত করা যায়নি। অন্য ছবি দিয়ে আবার চেষ্টা করুন।");
    } finally {
      setUploadingSlot(null);
    }
  }

  function reorder(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    setPhotos((current) => {
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function submit() {
    if (photos.length < 2) {
      setError("Review-এর জন্য অন্তত ২টি ছবি দিন।");
      return;
    }
    const id = `LS-${Date.now().toString().slice(-6)}`;
    const createdAt = new Date().toISOString().slice(0, 16).replace("T", " ");
    submitListing({
      id,
      title: form.title,
      category,
      brand: form.brand,
      model: form.model,
      description: form.description,
      condition: form.condition,
      accessories: form.accessories,
      specifications: form.specifications,
      dailyRent: Number(form.dailyRent),
      minimumDays: Number(form.minimumDays),
      maximumDays: Math.min(7, Number(form.maximumDays)),
      availableDays: form.availableDays,
      estimatedValue: value,
      deposit: Number(form.deposit),
      photos,
      owner,
      ownerPhone: "+880 1712 345 428",
      status: "Pending Admin Review",
      createdAt,
      adminReason: "",
    });
    setSubmittedId(id);
    setIsSubmitted(true);
  }

  if (isSubmitted) {
    return (
      <main className="page-wrap inner-page narrow-page">
        <section className="listing-submitted-card">
          <span><CheckCircle2 size={28} /></span>
          <span className="eyebrow">Listing submitted</span>
          <h1>অ্যাডমিন পর্যালোচনার জন্য জমা হয়েছে</h1>
          <p><strong>{form.title}</strong> এখন Pending Admin Review অবস্থায় আছে। W5.1 Work List-এ একটি নতুন কাজ তৈরি হয়েছে। অনুমোদনের আগে এটি Explore-এ প্রকাশিত হবে না।</p>
          <div className="submitted-reference"><small>REFERENCE ID</small><strong>{submittedId}</strong><span><BadgeCheck size={14} /> Owner verified</span></div>
          <div className="submitted-actions"><Link href="/admin/listing-reviews" className="button button-outline">Admin review খুলুন <ArrowRight size={15} /></Link><Link href="/explore" className="text-link">Explore Rentals <ArrowRight size={15} /></Link></div>
        </section>
      </main>
    );
  }

  return (
    <main className="page-wrap inner-page listing-wizard-page">
      <div className="listing-wizard-heading">
        <div><span className="eyebrow">Verified owner · Dhaka</span><h1>আপনার সরঞ্জাম লিস্ট করুন</h1><p>প্রতিটি লিস্টিং প্রকাশের আগে অ্যাডমিন ম্যানুয়ালি পর্যালোচনা করবেন।</p></div>
        <VerificationBadge status="Verified" />
      </div>
      <div className="listing-stepper">{stepTitles.map((title, index) => <div className={step === index + 1 ? "listing-step active" : step > index + 1 ? "listing-step complete" : "listing-step"} key={title}><span>{step > index + 1 ? <Check size={14} /> : `0${index + 1}`}</span><strong>{title}</strong></div>)}</div>
      {step === 1 ? (
        <section className="listing-step-content">
          <div className="listing-step-title"><div><span className="eyebrow">B1.1 · Category</span><h2>কোন ধরনের জিনিস লিস্ট করছেন?</h2><p>সঠিক ক্যাটাগরি বাছলে ভাড়াটে সহজে খুঁজে পাবেন।</p></div></div>
          <div className="listing-category-grid">{categories.map(({ name, label, icon: Icon, image }) => <button type="button" className={category === name ? "listing-category-card selected" : "listing-category-card"} onClick={() => setCategory(name)} key={name}><span className="listing-category-photo" style={{ backgroundImage: `linear-gradient(180deg, transparent 24%, rgba(14, 35, 28, .72)), url("${image}")` }}><Icon size={20} /></span><span className="listing-category-name"><strong>{name}</strong><small>{label}</small></span><span className="category-select-check">{category === name ? <Check size={13} /> : null}</span></button>)}</div>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="listing-step-content">
          <div className="listing-step-title"><div><span className="eyebrow">B1.3 · Details</span><h2>আপনার জিনিসটির বিবরণ দিন</h2><p>সৎ এবং নির্ভুল তথ্য মালিক ও ভাড়াটে—দুজনেরই আস্থা বাড়ায়।</p></div><button type="button" className="preview-toggle" onClick={() => setShowPreview(!showPreview)}>{showPreview ? "Form দেখুন" : "Preview দেখুন"}</button></div>
          <div className="listing-details-layout">
            <div className="listing-form-grid">
              <label className="form-field full"><span>Listing title <b>*</b></span><input value={form.title} onChange={(event) => patch("title", event.target.value)} placeholder="যেমন: Sony A7 III + 50mm lens" /></label>
              <label className="form-field"><span>Category</span><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>
              <label className="form-field"><span>Brand <b>*</b></span><input value={form.brand} onChange={(event) => patch("brand", event.target.value)} placeholder="Sony" /></label>
              <label className="form-field"><span>Model</span><input value={form.model} onChange={(event) => patch("model", event.target.value)} placeholder="A7 III" /></label>
              <label className="form-field"><span>Current condition</span><select value={form.condition} onChange={(event) => patch("condition", event.target.value)}><option>একদম নতুন</option><option>খুব ভালো</option><option>ভালো</option><option>ব্যবহারের চিহ্ন আছে</option></select></label>
              <label className="form-field full"><span>Description <b>*</b></span><textarea rows={4} value={form.description} onChange={(event) => patch("description", event.target.value)} placeholder="ব্যবহার, কার্যকারিতা ও ভাড়ার জন্য প্রয়োজনীয় তথ্য লিখুন…" /></label>
              <label className="form-field"><span>Included accessories</span><input value={form.accessories} onChange={(event) => patch("accessories", event.target.value)} placeholder="Battery, charger, 50mm lens" /></label>
              <label className="form-field"><span>Important specifications</span><input value={form.specifications} onChange={(event) => patch("specifications", event.target.value)} placeholder="24MP, 4K video, 2 batteries" /></label>
            </div>
            <aside className={showPreview ? "listing-preview-pane mobile-show" : "listing-preview-pane"}><span className="eyebrow">Live preview</span><ListingPreview form={form} category={category} photo={previewPhoto} /><div className="preview-security"><ShieldCheck size={15} /> Verified owner · Pickup-only · Admin review before publish</div></aside>
          </div>
        </section>
      ) : null}

      {step === 3 ? (
        <section className="listing-step-content">
          <div className="listing-step-title"><div><span className="eyebrow">B1.5 · F2.1 · F2.3</span><h2>ভাড়া, মূল্য ও জামানত নির্ধারণ করুন</h2><p>দৈনিক ভাড়া এবং জিনিসের বর্তমান মূল্য আলাদা তথ্য।</p></div></div>
          <div className="rental-pricing-grid">
            <section className="pricing-form">
              <label className="form-field"><span>দৈনিক ভাড়া (BDT) <b>*</b></span><div className="money-input"><span>৳</span><input type="number" min="1" value={form.dailyRent} onChange={(event) => patch("dailyRent", event.target.value)} placeholder="1,800" /><small>/ দিন</small></div></label>
              <div className="form-field"><span>ভাড়ার সময়সীমা</span><div className="days-input-row"><label>ন্যূনতম দিন<input type="number" min="1" max="7" value={form.minimumDays} onChange={(event) => patch("minimumDays", event.target.value)} /></label><label>সর্বোচ্চ দিন<input type="number" min="1" max="7" value={form.maximumDays} onChange={(event) => patch("maximumDays", String(Math.min(7, Number(event.target.value) || 1)))} /></label></div><small className="field-hint">Q1 নিয়ম: একটি বুকিং সর্বোচ্চ ৭ দিন।</small></div>
              <div className="form-field"><span>কোন দিনগুলোতে পাওয়া যাবে?</span><div className="available-days">{weekDays.map((day) => <button type="button" className={form.availableDays.includes(day) ? "day-chip selected" : "day-chip"} onClick={() => toggleDay(day)} key={day}>{day.slice(0, 1)}</button>)}</div></div>
              <label className="form-field"><span>Estimated Current Item Value (BDT) <b>*</b> <span className="tooltip-wrap"><CircleHelp size={13} /><span className="tooltip-content">ক্ষতি হলে যুক্তিসঙ্গত জামানত সুপারিশ ও ম্যানুয়াল পর্যালোচনার জন্য বর্তমান বাজারমূল্য জানা প্রয়োজন। এটি দৈনিক ভাড়া নয়।</span></span></span><div className="money-input value-input"><span>৳</span><input type="number" min="1" value={form.estimatedValue} onChange={(event) => { patch("estimatedValue", event.target.value); if (!form.deposit) patch("deposit", String(Math.round(Number(event.target.value) * .15 / 100) * 100)); }} placeholder="1,45,000" /></div><small className="field-hint">আনুমানিক বর্তমান বাজারমূল্য—ভাড়ার মূল্য থেকে আলাদা।</small></label>
              <label className="form-field"><span>আপনার নির্বাচিত জামানত (BDT)</span><div className="money-input"><span>৳</span><input type="number" min="0" value={form.deposit} onChange={(event) => patch("deposit", event.target.value)} placeholder={suggestedMin ? String(suggestedMin) : "0"} /></div></label>
              {value > 0 ? <div className="deposit-recommendation"><div><span>আপনার দেওয়া বর্তমান মূল্য</span><strong>{formatTaka(value)}</strong></div><div><span>প্ল্যাটফর্মের সুপারিশকৃত সীমা</span><strong>{formatTaka(suggestedMin)} – {formatTaka(suggestedMax)}</strong></div><div><span>মালিক নির্বাচিত জামানত</span><strong>{form.deposit ? formatTaka(Number(form.deposit)) : "মূল্য দিন"}</strong></div><p><ShieldCheck size={14} /> জামানত প্ল্যাটফর্মের নিয়ম ও মালিকের নিশ্চিতকরণের অধীন। কোনো অর্থ held/escrow হিসেবে নিশ্চিত নয়।</p></div> : null}
            </section>
            <aside className="price-summary"><span className="eyebrow">Rent summary</span><h3>আপনার ভাড়ার হিসাব</h3><div><span>দৈনিক ভাড়া</span><strong>{formatTaka(Number(form.dailyRent) || 0)}</strong></div><div><span>ন্যূনতম ভাড়া</span><strong>{form.minimumDays || 1} দিন</strong></div><div className="price-summary-total"><span>ন্যূনতম বুকিং ভাড়া</span><strong>{formatTaka(dailyTotal)}</strong></div><p>জামানত ভাড়ার থেকে আলাদা এবং বুকিং নিশ্চিতের আগে শর্ত দেখানো হবে।</p></aside>
          </div>
        </section>
      ) : null}

      {step === 4 ? (
        <section className="listing-step-content">
          <div className="listing-step-title"><div><span className="eyebrow">E1.1 · Photo guide</span><h2>বিভিন্ন দিক থেকে পরিষ্কার ছবি দিন</h2><p>ছবি বাছুন বা ক্যামেরা ব্যবহার করুন। প্রথম ছবি Explore কার্ডে দেখা যাবে।</p></div></div>
          <div className="photo-guide-grid">{photoSlots.map((slot) => {
            const photo = photos.find((item) => item.slot === slot);
            return <article className={photo ? "photo-slot filled" : "photo-slot"} key={slot}>
              {photo ? <div className="photo-slot-preview" style={{ backgroundImage: `url("${photo.dataUrl}")` }}><span>{slot}</span><button type="button" aria-label={`${slot} ছবি সরান`} onClick={() => setPhotos((current) => current.filter((item) => item.slot !== slot))}><X size={15} /></button></div> : <div className="photo-slot-empty"><Camera size={22} /><strong>{slot}</strong><small>{uploadingSlot === slot ? "ছবি প্রস্তুত হচ্ছে…" : "একটি ছবি বাছুন বা তুলুন"}</small><div className="photo-pick-actions"><label><Camera size={12} /> Camera<input type="file" accept="image/*" capture="environment" onChange={(event) => selectPhoto(slot, event.target.files?.[0])} /></label><label><Upload size={12} /> Gallery<input type="file" accept="image/*" onChange={(event) => selectPhoto(slot, event.target.files?.[0])} /></label></div></div>}
              {photo ? <div className="photo-reorder"><span><CheckCircle2 size={13} /> Ready</span><div><button type="button" disabled={photos.findIndex((item) => item.slot === slot) === 0} onClick={() => reorder(photos.findIndex((item) => item.slot === slot), -1)} aria-label="Move photo up"><ChevronUp size={14} /></button><button type="button" disabled={photos.findIndex((item) => item.slot === slot) === photos.length - 1} onClick={() => reorder(photos.findIndex((item) => item.slot === slot), 1)} aria-label="Move photo down"><ChevronDown size={14} /></button></div></div> : null}
            </article>;
          })}</div>
          <div className="photo-upload-note"><Upload size={15} /><span>কমপক্ষে ২টি ছবি দিন। ক্ষতি থাকলে “Existing visible damage” ছবিতে স্পষ্টভাবে দেখান।</span><strong>{photos.length}/6</strong></div>
        </section>
      ) : null}

      {error ? <p className="listing-form-error" role="alert">{error}</p> : null}
      <div className="listing-wizard-footer">
        {step > 1 ? <button type="button" className="listing-back-button" onClick={() => { setStep((current) => current - 1); setError(""); }}><ArrowLeft size={16} /> Back</button> : <Link className="listing-back-button" href="/profile"><ArrowLeft size={16} /> Cancel</Link>}
        <span>{step} of 4</span>
        {step < 4 ? <button type="button" className="button button-primary" onClick={nextStep}>Continue <ArrowRight size={16} /></button> : <button type="button" className="button button-primary" onClick={submit}>Submit for admin review <ArrowRight size={16} /></button>}
      </div>
    </main>
  );
}
