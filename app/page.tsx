import Link from "next/link";
import { appStoreUrl } from "@/lib/config";

export default function HomePage() {
  return (
    <main className="page">
      <div className="shell not-found">
        <div className="brand" style={{ justifyContent: "center" }}>
          <span className="brand-dot" />
          Fikret
        </div>
        <h1>Creator-powered travel</h1>
        <p>Book curated trips from creators you already follow.</p>
        <a className="cta" href={appStoreUrl}>
          Get the app
        </a>
        <p className="footer-note">
          Trip links look like <strong>fikret.app/t/123</strong>
        </p>
      </div>
    </main>
  );
}
