import { notFound } from "next/navigation";

export const dynamicParams = true;

// Any unknown path under /en or /ar shows the site's own 404 page.
export default function CatchAll() {
  notFound();
}
