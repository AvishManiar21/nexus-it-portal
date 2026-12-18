import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/site/PageHeader";

export const metadata: Metadata = {
  title: "How to try this demo",
  description: "A short walkthrough of the Nexus IT portal: from a visitor browsing products to the lead in the admin dashboard.",
};

const STEPS: { title: string; body: React.ReactNode }[] = [
  {
    title: "Browse as a visitor",
    body: (
      <>
        Open <Link href="/products" className="font-semibold text-brand hover:text-brand-hover">Solutions</Link>,
        pick a product and play its demo video for a few seconds. The site records these page views and video plays
        against your browser, even before you tell it who you are.
      </>
    ),
  },
  {
    title: "Become a lead",
    body: (
      <>
        Send a <Link href="/rfd" className="font-semibold text-brand hover:text-brand-hover">demo request</Link> or
        a message on the <Link href="/contact" className="font-semibold text-brand hover:text-brand-hover">contact page</Link>.
        Use any made-up details; an address ending in <code>@example.com</code> works well. Submitting turns your
        browsing from step 1 into a lead.
      </>
    ),
  },
  {
    title: "Sign in to the admin dashboard",
    body: (
      <>
        Go to <Link href="/admin/login" className="font-semibold text-brand hover:text-brand-hover">Admin sign in</Link>{" "}
        with the demo login you were given. The dashboard shows totals, the most-viewed product, how much of each
        demo video people watched, and where leads came from.
      </>
    ),
  },
  {
    title: "Open your lead",
    body: (
      <>
        Find your submission under Demo requests or Leads and click View. The timeline lists the pages and videos
        from step 1, and the lead score shows exactly which actions earned which points.
      </>
    ),
  },
  {
    title: "Follow it up",
    body: (
      <>
        Change the status from New to Contacted or Converted, and add an internal note. Both are saved with who made
        the change and when, and the dashboard totals update.
      </>
    ),
  },
];

const NOTES = [
  "The demo runs on a free hosting plan. If nobody has used it for a while, the first page can take up to a minute to load.",
  "No emails are sent from this demo, so you will not receive a confirmation.",
  "Activity is tracked per browser. Several test submissions from the same browser share one browsing history.",
  "The AI lead summary needs a language model connected to the server, which this demo does not have, so that button shows an error here.",
];

export default function GuidePage() {
  return (
    <>
      <PageHeader
        eyebrow="Demo guide"
        title="How to try this demo"
        intro="Five steps, about five minutes: see a visitor's activity turn into a lead you can follow up in the admin dashboard."
      />

      <section className="py-20">
        <div className="container-page grid gap-12 lg:grid-cols-[2fr_1fr]">
          <ol className="space-y-8">
            {STEPS.map(({ title, body }, i) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line font-heading font-semibold text-ink">
                  {i + 1}
                </span>
                <div>
                  <h2 className="text-xl font-semibold">{title}</h2>
                  <p className="mt-2 leading-relaxed">{body}</p>
                </div>
              </li>
            ))}
          </ol>

          <aside className="h-fit rounded-lg border border-line p-6">
            <h2 className="text-lg font-semibold">Good to know</h2>
            <ul className="mt-4 list-disc space-y-3 pl-5 leading-relaxed">
              {NOTES.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </aside>
        </div>
      </section>
    </>
  );
}
