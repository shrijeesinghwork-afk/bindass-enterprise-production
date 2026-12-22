import Link from "next/link";
import UnlockForm from "./unlock-form";
export default function PortfolioPage(){return <main className="admin-shell"><Link href="/">← Website</Link><p className="eyebrow">SELECTED WORK</p><h1 style={{fontFamily:"Playfair Display"}}>Portfolio access</h1><p className="muted">Sign in and enter the private portfolio access code to view selected project links.</p><UnlockForm/></main>}
