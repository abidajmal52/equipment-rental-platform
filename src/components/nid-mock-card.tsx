export function NidMockCard({ side }: { side: "front" | "back" }) {
  return (
    <div className={`nid-mock-card ${side}`}>
      <div className="nid-mock-top"><span>গণপ্রজাতন্ত্রী বাংলাদেশ সরকার</span><strong>জাতীয় পরিচয়পত্র</strong></div>
      <div className="nid-mock-body">
        <div className="nid-mock-avatar">R</div>
        <div className="nid-mock-lines">
          <span>{side === "front" ? "নাম: DEMO USER" : "ঠিকানা: ঢাকা, বাংলাদেশ"}</span>
          <span>{side === "front" ? "Name: DEMO USER" : "Address: DHAKA, BANGLADESH"}</span>
          <strong>{side === "front" ? "ID NO: •••• •••• 4281" : "এই কার্ডটি শুধুমাত্র পরীক্ষা — MOCK DOCUMENT"}</strong>
        </div>
      </div>
      <div className="nid-mock-watermark">SAMPLE · DEMO ONLY</div>
    </div>
  );
}
