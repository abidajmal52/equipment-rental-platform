"use client";

import { useState } from "react";
import { Camera, CheckCircle2, ImagePlus, RotateCcw, Upload, XCircle } from "lucide-react";
import { ProtectedNid } from "@/components/protected-nid";
import { NidMockCard } from "@/components/nid-mock-card";
import { useRentalStore } from "@/lib/store";

type SideState = "empty" | "uploading" | "success" | "error";

function NidCaptureCard({ side }: { side: "front" | "back" }) {
  const [state, setState] = useState<SideState>("empty");
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const setDocumentCaptured = useRentalStore((stateStore) => stateStore.setDocumentCaptured);

  function handleFile(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setState("error");
      setPreview(null);
      return;
    }
    setState("uploading");
    setProgress(18);
    const url = URL.createObjectURL(file);
    setPreview(url);
    let value = 18;
    const timer = window.setInterval(() => {
      value += 17;
      setProgress(Math.min(value, 100));
      if (value >= 100) {
        window.clearInterval(timer);
        setState("success");
        setDocumentCaptured(side);
      }
    }, 180);
  }

  function reset() {
    setPreview(null);
    setProgress(0);
    setState("empty");
  }

  return (
    <article className="nid-capture-card">
      <div className="nid-capture-title"><div><span className="eyebrow">{side === "front" ? "NID Front" : "NID Back"}</span><strong>{side === "front" ? "সামনের ছবি" : "পিছনের ছবি"}</strong></div>{state === "success" ? <span className="capture-success"><CheckCircle2 size={14} /> Uploaded</span> : null}</div>
      {state === "empty" ? (
        <div className="nid-frame">
          <NidMockCard side={side} />
          <div className="nid-frame-guide" aria-hidden="true"><span /><span /><span /><span /></div>
          <div className="nid-frame-label">কার্ডের চারকোণা ফ্রেমের ভেতরে রাখুন</div>
        </div>
      ) : preview ? (
        <div className="nid-preview">{/* Blob previews cannot be optimized by next/image without an external loader. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt={`${side} NID preview`} /><div className="nid-preview-label">Preview · Demo upload</div></div>
      ) : <div className="nid-frame mock-only"><NidMockCard side={side} /></div>}
      {state === "uploading" ? <div className="upload-progress"><span><i style={{ width: `${progress}%` }} /></span><small>{progress}% আপলোড হয়েছে</small></div> : null}
      {state === "error" ? <div className="upload-error"><XCircle size={15} /> ছবি আপলোড হয়নি। JPG বা PNG নির্বাচন করুন।</div> : null}
      {state === "success" ? (
        <button className="capture-action secondary" type="button" onClick={reset}><RotateCcw size={15} /> Retake</button>
      ) : (
        <div className="capture-actions">
          <label className="capture-action"><Camera size={15} /> Camera<input type="file" accept="image/*" capture="environment" onChange={(event) => handleFile(event.target.files?.[0])} /></label>
          <label className="capture-action"><ImagePlus size={15} /> Gallery<input type="file" accept="image/png,image/jpeg" onChange={(event) => handleFile(event.target.files?.[0])} /></label>
        </div>
      )}
    </article>
  );
}

export default function NidUploadPage() {
  const nidFrontCaptured = useRentalStore((state) => state.nidFrontCaptured);
  const nidBackCaptured = useRentalStore((state) => state.nidBackCaptured);
  return (
    <ProtectedNid title="A2.2 · NID photo capture">
      <div className="page-heading"><span className="eyebrow">দস্তাবেজের ছবি</span><h1>NID-এর সামনের ও পেছনের ছবি দিন</h1><p>ক্যামেরা বা গ্যালারি থেকে একটি স্পষ্ট কার্ড ছবি আপলোড করুন। এখানে mock card ব্যবহার করুন—আসল পরিচয়পত্র নয়।</p></div>
      <div className="nid-capture-grid"><NidCaptureCard side="front" /><NidCaptureCard side="back" /></div>
      <div className="nid-upload-footer"><span><Upload size={16} /> {nidFrontCaptured && nidBackCaptured ? "দুই পাশের ছবি প্রস্তুত" : "দুই পাশের ছবি প্রয়োজন"}</span><a className={nidFrontCaptured && nidBackCaptured ? "auth-primary" : "auth-primary disabled"} href={nidFrontCaptured && nidBackCaptured ? "/verification/nid-review" : "#"} onClick={(event) => { if (!(nidFrontCaptured && nidBackCaptured)) event.preventDefault(); }}>তথ্য পর্যালোচনা করুন</a></div>
    </ProtectedNid>
  );
}
