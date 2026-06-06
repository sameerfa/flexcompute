"use client";

import { FormEvent, useState } from "react";

export default function WaitlistForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<string>("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      fullName: String(formData.get("fullName")),
      workEmail: String(formData.get("workEmail")),
      companyName: String(formData.get("companyName")),
      monthlyGpuSpendBand: String(formData.get("monthlyGpuSpendBand")),
      workloadProfile: String(formData.get("workloadProfile"))
    };

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      setConfirmation(
        `You're on the list. Reference ${data.data.id} was saved for ${data.data.companyName}.`
      );
      form.reset();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="waitlistForm" onSubmit={handleSubmit}>
      <label>
        Full name
        <input name="fullName" placeholder="Jordan Lee" required />
      </label>
      <label>
        Work email
        <input name="workEmail" type="email" placeholder="jordan@acme.ai" required />
      </label>
      <label>
        Company
        <input name="companyName" placeholder="Acme AI" required />
      </label>
      <label>
        Monthly GPU spend
        <select name="monthlyGpuSpendBand" required defaultValue="2500-10000">
          <option value="under-2500">Under €2.5k</option>
          <option value="2500-10000">€2.5k - €10k</option>
          <option value="10000-50000">€10k - €50k</option>
          <option value="50000-plus">€50k+</option>
        </select>
      </label>
      <label>
        Main workload
        <select name="workloadProfile" required defaultValue="training">
          <option value="training">Model training</option>
          <option value="fine-tuning">Fine-tuning</option>
          <option value="batch-inference">Batch inference</option>
          <option value="rendering">Rendering / generation</option>
          <option value="embeddings">Embeddings pipeline</option>
        </select>
      </label>
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Joining..." : "Join the waitlist"}
      </button>
      <p className="waitlistFootnote">
        We’re looking for teams with flexible GPU demand who want lower blended inference or
        training cost.
      </p>
      {confirmation ? <p className="waitlistConfirmation">{confirmation}</p> : null}
    </form>
  );
}
