import Link from "next/link";
import { InformationPage } from "@/components/information-page";

export default function NotFound() {
  return (
    <InformationPage title="Page not found">
      <p>This address may have changed. <Link href="/#tools">Browse developer tools</Link> to find what you need.</p>
    </InformationPage>
  );
}
