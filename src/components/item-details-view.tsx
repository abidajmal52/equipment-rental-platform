"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight,
  Clock3, Heart, Info, LockKeyhole, MapPin, Star, X,
} from "lucide-react";
import Link from "next/link";
import { listings, type Booking } from "@/lib/data";
import { formatTaka } from "@/lib/format";
import { useRentalStore } from "@/lib/store";
import { VerificationBadge } from "@/components/verification-badge";

const detailsById: Record<string, { condition: string; conditionNotes: string; accessories: string[]; specifications: string[] }> = {
  "sony-a7iii": {
    condition: "খুব ভালো · নিয়মিত যত্নে রাখা",
    conditionNotes: "সেন্সর ও লেন্স পরিষ্কার। বডির নিচের কোণায় হালকা ব্যবহারের দাগ আছে—ছবিতে দেখুন।",
    accessories: ["Sony 50mm lens", "২টি battery", "চার্জার", "ক্যামেরা স্ট্র্যাপ"],
    specifications: ["24.2MP full-frame sensor", "4K video", "Dual SD card slots"],
  },
  "macbook-pro": {
    condition: "ভালো · সব ফাংশন সচল",
    conditionNotes: "স্ক্রিন ও কিবোর্ড ভালো অবস্থায় আছে। ঢাকনা বন্ধের পাশে ছোট একটি দাগ রয়েছে।",
    accessories: ["USB-C charger", "Protective sleeve"],
    specifications: ["Apple M2 Pro", "14-inch Liquid Retina XDR", "16GB unified memory"],
  },
  "rode-wireless": {
    condition: "খুব ভালো · অডিও পরীক্ষা করা",
    conditionNotes: "দুই ট্রান্সমিটার ও রিসিভার পরীক্ষা করা হয়েছে। চার্জিং কেসে সামান্য আঁচড় আছে।",
    accessories: ["২টি transmitter", "Receiver", "Charging case", "USB-C cable"],
    specifications: ["Dual-channel wireless audio", "Built-in recording", "USB-C / Lightning output"],
  },
  "epson-projector": {
    condition: "ভালো · লেন্স পরিষ্কার",
    conditionNotes: "প্রজেক্টর চালিয়ে দেখা হয়েছে। কেসের ডান পাশে হালকা পুরোনো দাগ আছে।",
    accessories: ["Remote control", "Power cable", "HDMI cable"],
    specifications: ["Full HD 1080p", "3,600 lumens", "HDMI input"],
  },
};

const galleryImages: Record<string, string[]> = {
  Cameras: [
    "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1400&q=88",
    "https://images.unsplash.com/photo-1510127034890-1e589a88b8f4?auto=format&fit=crop&w=1400&q=88",
    "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=1400&q=88",
  ],
  Laptops: [
    "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1400&q=88",
    "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1400&q=88",
    "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=1400&q=88",
  ],
};

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pickupTimes = ["9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"];
const subscribeToHydration = () => () => {};

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function daysBetween(start: string, end: string) {
  if (!start || !end) return 0;
  const startDate = new Date(`${start}T00:00:00`);
  const endDate = new Date(`${end}T00:00:00`);
  return Math.round((endDate.getTime() - startDate.getTime()) / 86_400_000);
}

function formatDate(date: string) {
  if (!date) return "তারিখ বাছুন";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${date}T12:00:00`));
}

function localDateString(date: Date) {
  return dateKey(date);
}

function timeOptions() {
  return pickupTimes;
}

function AccessCalendar({
  month,
  startDate,
  endDate,
  bookedKeys,
  onMonthChange,
  onSelect,
}: {
  month: Date;
  startDate: string;
  endDate: string;
  bookedKeys: Set<string>;
  onMonthChange: (month: Date) => void;
  onSelect: (date: string) => void;
}) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const todayKey = dateKey(new Date());
  const cells = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];

  return (
    <section className="item-calendar">
      <div className="calendar-heading">
        <div><span className="eyebrow">C1.1 · Availability</span><h3>Pick your rental dates</h3></div>
        <div className="calendar-controls"><button type="button" onClick={() => onMonthChange(new Date(year, monthIndex - 1, 1))} aria-label="Previous month"><ChevronLeft size={16} /></button><strong>{new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(month)}</strong><button type="button" onClick={() => onMonthChange(new Date(year, monthIndex + 1, 1))} aria-label="Next month"><ChevronRight size={16} /></button></div>
      </div>
      <div className="calendar-legend"><span><i className="available" /> Available</span><span><i className="booked" /> Booked</span><span><i className="unavailable" /> Unavailable</span></div>
      <div className="calendar-grid">
        {weekDays.map((day) => <span className="calendar-weekday" key={day}>{day}</span>)}
        {cells.map((day, index) => {
          if (!day) return <span className="calendar-blank" key={`blank-${index}`} />;
          const key = dateKey(new Date(year, monthIndex, day));
          const past = key < todayKey;
          const booked = bookedKeys.has(key);
          const unavailable = past || new Date(year, monthIndex, day).getDay() === 1;
          const selected = key === startDate || key === endDate;
          const inRange = Boolean(startDate && endDate && key > startDate && key < endDate);
          const state = booked ? "booked" : unavailable ? "unavailable" : "available";
          return (
            <button
              type="button"
              key={key}
              className={`calendar-day ${state} ${selected ? "selected" : ""} ${inRange ? "in-range" : ""}`}
              disabled={booked || unavailable}
              aria-label={`${key} ${booked ? "Booked" : unavailable ? "Unavailable" : "Available"}`}
              onClick={() => onSelect(key)}
            >{day}</button>
          );
        })}
      </div>
    </section>
  );
}

function RentalRules({ accepted, onAccept }: { accepted: boolean; onAccept: (accepted: boolean) => void }) {
  return (
    <section className="rental-rules-panel">
      <div className="section-heading-compact"><div><span className="eyebrow">C3.1 · C3.4</span><h3>Rental Rules & Agreement</h3></div><span className="rules-required">Required</span></div>
      <div className="rental-rules-scroll" tabIndex={0} aria-label="Scrollable rental rules">
        <h4>Before requesting this item</h4>
        <ol>
          <li><strong>Rental period:</strong> select the agreed start and return dates. One booking may not exceed 7 days.</li>
          <li><strong>Pickup only:</strong> renter and owner arrange an in-person pickup in the owner’s area. No courier or delivery is provided.</li>
          <li><strong>Item handling:</strong> use the equipment for its stated purpose and follow the owner’s operating instructions. Existing marks should be recorded at handover.</li>
          <li><strong>Security deposit:</strong> the owner-selected deposit is separate from rent, subject to platform rules and owner confirmation. No held-funds arrangement is implied by this request.</li>
          <li><strong>Cancellation:</strong> one common Q1 cancellation policy applies to every booking. Cancellation and any refund are reviewed and handled manually; there are no tiered policies.</li>
          <li><strong>Payment:</strong> a rental request is not payment confirmation. Follow the booking’s payment instructions and treat contact details as private until payment is confirmed as Paid.</li>
          <li><strong>Handover and return:</strong> renter and owner check the item together and both confirm by phone. Return it directly to the owner in the recorded condition.</li>
          <li><strong>Mutual responsibility:</strong> owner provides the item as described; renter takes reasonable care and reports an issue promptly. Existing damage visible in the before-handover photos is not new renter damage.</li>
        </ol>
      </div>
      <label className="rules-acceptance"><input type="checkbox" checked={accepted} onChange={(event) => onAccept(event.target.checked)} /><span><strong>I have read and agree to these rental rules.</strong><small>আপনার সম্মতি বুকিং রিকোয়েস্টের সঙ্গে সঠিক সময়সহ সংরক্ষিত হবে।</small></span></label>
    </section>
  );
}

export function ItemDetailsView({ itemId }: { itemId: string }) {
  const router = useRouter();
  const published = useRentalStore((state) => state.publishedListings);
  const bookings = useRentalStore((state) => state.bookings);
  const addBooking = useRentalStore((state) => state.addBooking);
  const addTask = useRentalStore((state) => state.addTask);
  const addSmsMessage = useRentalStore((state) => state.addSmsMessage);
  const updateSmsStatus = useRentalStore((state) => state.updateSmsStatus);
  const setSmsInboxOpen = useRentalStore((state) => state.setSmsInboxOpen);
  const renterName = useRentalStore((state) => state.verificationName);
  const renterVerificationStatus = useRentalStore((state) => state.verificationStatus);
  const [activeImage, setActiveImage] = useState(0);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [pickupTime, setPickupTime] = useState("10:00 AM");
  const [returnTime, setReturnTime] = useState("5:00 PM");
  const [rulesAccepted, setRulesAccepted] = useState(false);
  const [rulesAcceptedAt, setRulesAcceptedAt] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [bookingPurpose, setBookingPurpose] = useState("");
  const mounted = useSyncExternalStore(subscribeToHydration, () => true, () => false);

  const id = itemId;
  const item = useMemo(() => published.find((listing) => listing.id === id) ?? listings.find((listing) => listing.id === id), [id, published]);
  const defaults = item ? detailsById[item.id] : undefined;
  const condition = item?.condition ?? defaults?.condition ?? "ভালো · নিয়মিত পরীক্ষা করা";
  const conditionNotes = item?.conditionNotes ?? defaults?.conditionNotes ?? item?.description ?? "পিকআপের সময় মালিকের সঙ্গে পণ্যের অবস্থা মিলিয়ে নিন।";
  const accessories = item?.accessories ?? defaults?.accessories ?? ["মূল যন্ত্র", "চার্জার / প্রয়োজনীয় কেবল"];
  const specifications = [
    [item?.brand, item?.model].filter(Boolean).join(" "),
    ...(item?.specifications ?? defaults?.specifications ?? ["লিস্টিংয়ে দেওয়া বিবরণ দেখুন"]),
  ].filter(Boolean);
  const itemPhotos = item?.photos?.map((photo) => ({ src: photo.dataUrl, label: photo.slot })) ?? [];
  const fallbackImages = item ? galleryImages[item.category] ?? [item.image, item.image, item.image] : [];
  const gallery = itemPhotos.length ? itemPhotos : fallbackImages.map((src, index) => ({ src, label: ["Front view", "Side view", "Details"][index] }));
  const selectedGallery = gallery[activeImage];

  const bookedKeys = useMemo(() => {
    const dates = new Set<string>();
    bookings
      .filter((booking) =>
        booking.itemId === id &&
        booking.status !== "Rejected" &&
        booking.status !== "Returned" &&
        booking.status !== "Completed",
      )
      .forEach((booking) => {
        if (!booking.startDate || !booking.endDate) return;
        let date = new Date(`${booking.startDate}T12:00:00`);
        const end = new Date(`${booking.endDate}T12:00:00`);
        while (date <= end) {
          dates.add(dateKey(date));
          date = addDays(date, 1);
        }
      });
    return dates;
  }, [bookings, id]);
  const days = daysBetween(startDate, endDate);
  const rentalCost = Math.max(0, days) * (item?.price ?? 0);
  const deposit = item?.deposit ?? 0;
  const platformFee = 0;
  const totalPayable = rentalCost + deposit + platformFee;

  if (!item && !mounted) {
    return <main className="page-wrap inner-page"><p>সরঞ্জামের তথ্য লোড হচ্ছে…</p></main>;
  }

  if (!item) {
    return <main className="page-wrap inner-page narrow-page"><section className="item-not-found"><span className="eyebrow">Item details</span><h1>এই সরঞ্জামটি পাওয়া যায়নি</h1><p>লিস্টিংটি সরানো হয়েছে বা এখনও অনুমোদিত হয়নি।</p><Link href="/explore" className="button button-primary"><ArrowLeft size={15} /> Explore Rentals-এ ফিরুন</Link></section></main>;
  }

  function isDateUnavailable(key: string) {
    if (key < dateKey(new Date())) return true;
    const date = new Date(`${key}T12:00:00`);
    return date.getDay() === 1 || bookedKeys.has(key);
  }

  function chooseDate(key: string) {
    setError("");
    if (isDateUnavailable(key)) return;
    if (!startDate || endDate || key <= startDate) {
      setStartDate(key);
      setEndDate("");
      return;
    }
    const duration = daysBetween(startDate, key);
    if (duration > 7) {
      setError("একটি ভাড়া সর্বোচ্চ ৭ দিন হতে পারে।");
      return;
    }
    let current = new Date(`${startDate}T12:00:00`);
    const end = new Date(`${key}T12:00:00`);
    while (current <= end) {
      const key = dateKey(current);
      if (bookedKeys.has(key)) {
        setError("Booking conflict: এই তারিখগুলোতে অন্য একটি অনুরোধ বা বুকিং আছে। অন্য তারিখ বাছুন।");
        return;
      }
      if (isDateUnavailable(key)) {
        setError("আপনার নির্বাচিত সময়ের মধ্যে বুকড বা অনুপলব্ধ দিন আছে। অন্য তারিখ বাছুন।");
        return;
      }
      current = addDays(current, 1);
    }
    setEndDate(key);
  }

  function updateDate(which: "start" | "end", value: string) {
    setError("");
    if (which === "start") {
      setStartDate(value);
      if (endDate && value >= endDate) setEndDate("");
    } else {
      setEndDate(value);
    }
  }

  const dateValidation = (() => {
    if (!startDate || !endDate) return "তারিখ ও সময় নির্বাচন করুন।";
    const duration = daysBetween(startDate, endDate);
    if (duration < 1) return "ফেরতের তারিখ শুরুর তারিখের পরে হতে হবে।";
    if (duration > 7) return "একটি ভাড়া সর্বোচ্চ ৭ দিন হতে পারে।";
    let cursor = new Date(`${startDate}T12:00:00`);
    const end = new Date(`${endDate}T12:00:00`);
    while (cursor <= end) {
      const key = dateKey(cursor);
      if (bookedKeys.has(key)) return "Booking conflict: নির্বাচিত তারিখে অন্য একটি অনুরোধ বা বুকিং আছে।";
      if (isDateUnavailable(key)) return "নির্বাচিত তারিখে সরঞ্জামটি পাওয়া যাবে না।";
      cursor = addDays(cursor, 1);
    }
    if (startDate === endDate && pickupTime >= returnTime) return "একই দিনে পিকআপের সময় ফেরতের সময়ের আগে হতে হবে।";
    return "";
  })();
  const canRequest = !dateValidation && rulesAccepted;

  function acceptRules(accepted: boolean) {
    setRulesAccepted(accepted);
    setRulesAcceptedAt(accepted ? new Date().toISOString() : null);
  }

  function requestBooking() {
    if (!item) return;
    if (!canRequest || !rulesAcceptedAt) {
      setError(dateValidation || "রিকোয়েস্ট পাঠানোর আগে Rental Rules-এ সম্মতি দিন।");
      return;
    }
    const bookingId = `BK-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const booking: Booking = {
      id: bookingId,
      listing: item.name,
      owner: item.owner,
      location: item.location,
      pickupPhone: item.owner === "Karim Ahmed" ? "+880 1712 345 428" : "+880 1800 000 019",
      pickupAddress: item.owner === "Karim Ahmed" ? "Road 4, Mirpur-10, Dhaka" : `${item.location} · Exact point to confirm by phone`,
      start: formatDate(startDate),
      end: formatDate(endDate),
      price: rentalCost,
      status: "Awaiting confirmation",
      paymentStatus: "Pending",
      image: selectedGallery?.src ?? item.image,
      itemId: item.id,
      startDate,
      endDate,
      pickupTime,
      returnTime,
      rentalDays: days,
      depositAmount: deposit,
      platformFee,
      totalAmountPayable: totalPayable,
      rulesAcceptedAt,
      renterName,
      renterPhoto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&h=160&q=80",
      renterVerificationStatus,
      purpose: bookingPurpose.trim(),
      dailyRateSnapshot: item.price,
      depositSnapshot: deposit,
      totalAmountSnapshot: totalPayable,
      priceLocked: false,
    };
    if (!addBooking(booking)) {
      setError("Booking conflict: এই তারিখগুলো ইতিমধ্যে অনুরোধ বা বুক করা হয়েছে। নতুন তারিখ বাছুন।");
      return;
    }
    addTask({
      id: bookingId,
      title: "New rental request",
      reference: bookingId,
      category: "Rental request",
      relatedUser: renterName,
      relatedItem: item.name,
      createdAt: new Date().toISOString().slice(0, 16).replace("T", " "),
      status: "Pending",
      priority: "High",
      actionHref: "/admin/bookings",
    });
    const smsId = `sms-rental-${bookingId}`;
    addSmsMessage({
      id: smsId,
      event: "rental-request",
      recipient: `Owner · ${item.owner}`,
      title: "নতুন ভাড়ার অনুরোধ",
      message: `${renterName} ${item.name} ভাড়ার অনুরোধ করেছেন (${formatDate(startDate)} – ${formatDate(endDate)}). বুকিং ${bookingId} দেখুন।`,
      status: "Sending",
      createdAt: "এইমাত্র",
    });
    setSmsInboxOpen(true);
    window.setTimeout(() => updateSmsStatus(smsId, "Sent"), 900);
    setReviewOpen(false);
    router.push(`/bookings/${bookingId}`);
  }

  return (
    <main className="page-wrap inner-page item-details-page">
      <Link className="item-back-link" href="/explore"><ArrowLeft size={15} /> Explore Rentals</Link>
      <div className="item-detail-layout">
        <div className="item-main-column">
          <section className="item-gallery-section">
            <div className="item-gallery-main" style={{ backgroundImage: `url("${selectedGallery?.src ?? item.image}")` }} role="img" aria-label={`${item.name} · ${selectedGallery?.label ?? "item photo"}`}>
              <span className="gallery-view-label">{selectedGallery?.label ?? "Item condition photo"}</span>
              <button className="gallery-prev" type="button" onClick={() => setActiveImage((activeImage + gallery.length - 1) % gallery.length)} aria-label="Previous photo"><ChevronLeft size={20} /></button>
              <button className="gallery-next" type="button" onClick={() => setActiveImage((activeImage + 1) % gallery.length)} aria-label="Next photo"><ChevronRight size={20} /></button>
              <span className="gallery-count">{activeImage + 1} / {gallery.length}</span>
            </div>
            <div className="item-gallery-thumbs">{gallery.map((photo, index) => <button type="button" key={`${photo.src}-${index}`} className={activeImage === index ? "gallery-thumb active" : "gallery-thumb"} style={{ backgroundImage: `url("${photo.src}")` }} onClick={() => setActiveImage(index)} aria-label={`View ${photo.label}`}><span>{photo.label}</span></button>)}</div>
            <div className="condition-note"><Info size={16} /><div><strong>Existing condition notes</strong><p>{conditionNotes}</p></div></div>
          </section>

          <section className="item-overview">
            <div className="item-title-line"><div><span className="eyebrow">{item.category} · Pickup only</span><h1>{item.name}</h1></div><button type="button" className={saved ? "item-save saved" : "item-save"} onClick={() => setSaved(!saved)} aria-label={saved ? "Remove saved item" : "Save item"}><Heart size={19} fill={saved ? "currentColor" : "none"} /></button></div>
            <div className="item-location-line"><MapPin size={15} /><span>{item.location}</span><span className="location-privacy">Exact pickup address shared only after confirmed payment</span></div>
            <div className="item-owner-row"><div className="owner-avatar owner-avatar-large">{item.owner[0]}</div><div><strong>{item.owner}</strong><span>Local equipment owner · {item.rating === "New" ? "New on Dhar" : `${item.rating} owner rating`}</span></div><VerificationBadge status="Verified" /></div>
            <div className="item-condition-summary"><span className="condition-icon"><Check size={15} /></span><div><strong>{condition}</strong><p>মালিকের দেওয়া অবস্থা; পিকআপের সময় দুই পক্ষ মিলে পরীক্ষা করুন।</p></div></div>
            {item.description ? <p className="item-description">{item.description}</p> : null}
            <div className="item-info-columns"><section><span className="eyebrow">Included accessories</span><ul>{accessories.map((accessory) => <li key={accessory}><Check size={13} />{accessory}</li>)}</ul></section><section><span className="eyebrow">Important specifications</span><ul>{specifications.map((specification) => <li key={specification}><Check size={13} />{specification}</li>)}</ul></section></div>
          </section>

          <section className="item-cost-rules-section">
            <div className="cost-rules-heading"><span className="eyebrow">F1.1 · Who pays</span><h2>Responsibility & Cost Allocation</h2><p>বুকিংয়ের আগে কে কী দেবে এবং কোন অবস্থায় কী দায়িত্ব—পরিষ্কারভাবে দেখুন।</p></div>
            <div className="responsibility-table">
              <div className="responsibility-head"><span>Responsibility</span><span>রেন্টার</span><span>মালিক</span></div>
              <div><strong>ভাড়া</strong><span>নির্বাচিত দিন × দৈনিক ভাড়া</span><span>সম্মত ভাড়া বুঝে দেবেন</span></div>
              <div><strong>নিরাপত্তা জামানত</strong><span>নির্বাচিত জামানত দেবেন</span><span>ফেরতের পর শর্ত অনুযায়ী ফেরত দেওয়ার দায়িত্ব</span></div>
              <div><strong>চুক্তির চার্জ</strong><span>শুধু সম্মত ও দেখানো চার্জ</span><span>লিস্টিংয়ের চার্জ স্বচ্ছভাবে দেখাবেন</span></div>
              <div><strong>ব্যবহারের সময় ক্ষতি</strong><span>ব্যবহারের সময় নতুন ক্ষতি হলে জানাবেন; ফোনে সমাধান ও ম্যানুয়াল পর্যালোচনা</span><span>ক্ষতির প্রমাণ ও আগের অবস্থার ছবি দেবেন</span></div>
              <div><strong>হারানো / ফেরত না দেওয়া</strong><span>মালিককে অবিলম্বে জানাবেন; বিরোধ ফোনে পর্যালোচিত হবে</span><span>অ্যাডমিনকে তথ্য ও প্রমাণ দেবেন</span></div>
              <div><strong>ছবিতে থাকা পুরোনো দাগ</strong><span>আগে থেকেই দেখানো ক্ষতির জন্য রেন্টার দায়ী নন</span><span>হস্তান্তরের আগে ছবি ও নোটে নথিভুক্ত করবেন</span></div>
            </div>
          </section>

          <RentalRules accepted={rulesAccepted} onAccept={acceptRules} />
        </div>

        <aside className="item-booking-column">
          <section className="booking-summary-card">
            <div className="booking-summary-price"><div><strong>{formatTaka(item.price)}</strong><span> / day</span></div><span className="summary-rating"><Star size={13} fill="currentColor" /> {item.rating}</span></div>
            <p className="summary-deposit">Security deposit · {formatTaka(deposit)}</p>
            <p className="item-value-note"><span>Estimated current item value</span><strong>{formatTaka(item.estimatedValue ?? 0)}</strong><small>মালিকের দেওয়া আনুমানিক মূল্য; এটি ভাড়ার চার্জ নয়।</small></p>
            <AccessCalendar month={month} startDate={startDate} endDate={endDate} bookedKeys={bookedKeys} onMonthChange={setMonth} onSelect={chooseDate} />
            <div className="date-time-fields">
              <label><span>Rental start date</span><input type="date" min={localDateString(new Date())} value={startDate} onChange={(event) => updateDate("start", event.target.value)} /></label>
              <label><span>Rental end date</span><input type="date" min={startDate || localDateString(addDays(new Date(), 1))} value={endDate} onChange={(event) => updateDate("end", event.target.value)} /></label>
              <label><span>Pickup time</span><select value={pickupTime} onChange={(event) => setPickupTime(event.target.value)}>{timeOptions().map((time) => <option key={`pickup-${time}`}>{time}</option>)}</select></label>
              <label><span>Return time</span><select value={returnTime} onChange={(event) => setReturnTime(event.target.value)}>{timeOptions().map((time) => <option key={`return-${time}`}>{time}</option>)}</select></label>
            </div>
            {dateValidation ? <p className="date-validation"><Info size={14} />{dateValidation}</p> : <p className="date-selection-valid"><Check size={14} />{days} rental day{days === 1 ? "" : "s"} selected · maximum 7 days</p>}
            {error ? <p className="date-validation" role="alert"><Info size={14} />{error}</p> : null}
            <div className="full-cost-breakdown">
              <h3>Full cost breakdown</h3>
              <div><span>Daily rental price</span><strong>{formatTaka(item.price)}</strong></div>
              <div><span>Number of rental days</span><strong>{days || "—"}</strong></div>
              <div><span>Total rental cost</span><strong>{formatTaka(rentalCost)}</strong></div>
              <div><span>Security deposit</span><strong>{formatTaka(deposit)}</strong></div>
              <div><span>Platform fee</span><strong>{formatTaka(platformFee)}</strong></div>
              <div className="full-cost-total"><span>Total Amount Payable</span><strong>{formatTaka(totalPayable)}</strong></div>
              <small>জামানত আলাদা; রিকোয়েস্ট পাঠানো মানে পেমেন্ট হয়েছে এমন নয়।</small>
            </div>
            <div className="privacy-banner"><LockKeyhole size={17} /><p><strong>Contact details stay private</strong><br />এখন শুধু এলাকা দেখা যাচ্ছে। পেমেন্ট Paid নিশ্চিত হলে পিকআপের ফোন ও সঠিক ঠিকানা জানানো হবে।</p></div>
            <button className="item-request-button" type="button" disabled={!canRequest} onClick={() => setReviewOpen(true)}>Continue to Request <ArrowRight size={16} /></button>
            {!rulesAccepted ? <small className="request-helper">তারিখ বৈধ করুন এবং Rental Rules-এ সম্মতি দিন।</small> : null}
            {rulesAcceptedAt ? <small className="acceptance-time">Rules accepted · {new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(rulesAcceptedAt))}</small> : null}
            <div className="no-chat-note"><CalendarDays size={14} /> যোগাযোগ ও পিকআপের ব্যবস্থা বুকিং নিশ্চিত হওয়ার পর নির্ধারিত হবে।</div>
          </section>
          <Link href="/help" className="item-help-link"><Clock3 size={14} /> Cancellation & rental help</Link>
        </aside>
      </div>
      {reviewOpen ? (
        <div className="modal-backdrop item-request-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setReviewOpen(false); }}>
          <section className="item-request-review" role="dialog" aria-modal="true" aria-labelledby="request-review-title">
            <button className="request-review-close" type="button" aria-label="Close request review" onClick={() => setReviewOpen(false)}><X size={18} /></button>
            <span className="eyebrow">C4.1 · Final review</span>
            <h2 id="request-review-title">Review your rental request</h2>
            <p className="request-review-intro">অনুরোধ পাঠানোর আগে তারিখ, খরচ ও মালিকের তথ্য নিশ্চিত করুন। মালিক গ্রহণ না করা পর্যন্ত এটি কেবল অনুরোধ।</p>
            <div className="request-review-item"><div className="request-review-photo" style={{ backgroundImage: `url("${item.image}")` }} /><div><strong>{item.name}</strong><span>{item.owner} · {item.location}</span></div></div>
            <dl className="request-review-facts">
              <div><dt>Rental dates</dt><dd>{formatDate(startDate)} – {formatDate(endDate)} · {pickupTime} to {returnTime}</dd></div>
              <div><dt>Rental price</dt><dd>{formatTaka(rentalCost)} ({days} days)</dd></div>
              <div><dt>Security deposit</dt><dd>{formatTaka(deposit)}</dd></div>
              <div className="request-review-total"><dt>Total amount</dt><dd>{formatTaka(totalPayable)}</dd></div>
              <div><dt>Request status</dt><dd>Pending owner decision</dd></div>
            </dl>
            <label className="request-purpose-field"><span>Booking purpose</span><textarea rows={3} maxLength={240} value={bookingPurpose} onChange={(event) => setBookingPurpose(event.target.value)} placeholder="যেমন: একদিনের পারিবারিক অনুষ্ঠানের ছবি তোলা" /></label>
            {error ? <p className="request-review-error" role="alert">{error}</p> : null}
            <button className="item-request-button" type="button" disabled={!bookingPurpose.trim()} onClick={requestBooking}>Send rental request <ArrowRight size={16} /></button>
          </section>
        </div>
      ) : null}
    </main>
  );
}
