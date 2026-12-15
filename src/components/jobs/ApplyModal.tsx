"use client";

import { CircleCheck, LoaderCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/dialog";
import { FormMessage } from "@/components/ui/FormMessage";
import { Checkbox, FileInput, Honeypot, Input, Textarea } from "@/components/ui/fields";
import type { Job } from "@/data/jobs";
import { applySchema, CV_ACCEPT, validateCv } from "@/lib/schemas";
import { useFormSubmit } from "@/lib/useFormSubmit";

export function ApplyModal({ job, onClose }: { job: Job | null; onClose: () => void }) {
  return (
    <Modal
      open={Boolean(job)}
      onClose={onClose}
      title={job ? `Apply for ${job.title}` : "Apply"}
      description={job ? `${job.company} · ${job.location} · ${job.type}` : undefined}
    >
      {job && <ApplyForm key={job.id} job={job} onDone={onClose} />}
    </Modal>
  );
}

function ApplyForm({ job, onDone }: { job: Job; onDone: () => void }) {
  const { onSubmit, onChange, errors, status, message } = useFormSubmit({
    schema: applySchema,
    endpoint: "/api/apply",
    multipart: true,
    resetOnSuccess: false,
    validateExtra: (data) => {
      const cv = data.get("cv");
      const error = validateCv(cv instanceof File ? cv : null);
      return error ? { cv: error } : {};
    },
  });
  const busy = status === "submitting";

  if (status === "success") {
    return (
      <div role="status" aria-live="polite" className="flex flex-col items-center py-6 text-center">
        <span className="grid size-16 animate-rise place-items-center rounded-full bg-marigold-tint text-ink">
          <CircleCheck aria-hidden className="size-8" />
        </span>
        <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight">Application sent</h3>
        <p className="mt-2 max-w-sm leading-relaxed text-ink-soft">{message}</p>
        <Button onClick={onDone} className="mt-8" autoFocus>
          Back to jobs
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} onChange={onChange} aria-label={`Apply for ${job.title}`} className="relative grid gap-5 sm:grid-cols-2">
      <Honeypot />
      <input type="hidden" name="jobId" value={job.id} />
      <Input label="Full name" name="name" autoComplete="name" error={errors.name} fieldClassName="sm:col-span-2" />
      <Input label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
      <Input label="Phone" name="phone" type="tel" autoComplete="tel" placeholder="416 555 0123" error={errors.phone} />
      <div className="sm:col-span-2">
        <FileInput label="CV" name="cv" accept={CV_ACCEPT} error={errors.cv} />
      </div>
      <Textarea
        label="Cover note"
        name="coverNote"
        optional
        rows={4}
        placeholder="A few lines on why this role suits you"
        error={errors.coverNote}
        fieldClassName="sm:col-span-2"
      />
      <Checkbox
        name="consent"
        className="sm:col-span-2"
        error={errors.consent}
        label="I agree that Job Rotator may store my details and share them with this employer for this application."
      />
      <div className="flex flex-col gap-4 sm:col-span-2">
        <FormMessage status={status} message={message} />
        <Button type="submit" size="lg" disabled={busy} aria-busy={busy} className="w-full">
          {busy ? (
            <>
              <LoaderCircle aria-hidden className="size-4 animate-spin" />
              Sending application
            </>
          ) : (
            <>
              Submit application
              <Send aria-hidden className="size-4" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
