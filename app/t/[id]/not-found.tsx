import Link from "next/link";
import { appStoreUrl } from "@/lib/config";

export default function NotFound() {
  return (
    <main className="page">
      <div className="shell not-found">
        <h1>Trip not found</h1>
        <p>This listing may be private or no longer available.</p>
        <a className="cta" href={appStoreUrl}>
          Get Fikret
        </a>
        <Link className="cta-secondary" href="/">
          Back home
        </Link>
      </div>
    </main>
  );
}
