import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-[#cfdeea] bg-[#0f2231] text-[#c4d6e4]">
      <div className="section-shell grid grid-cols-1 gap-10 py-14 md:grid-cols-4">
        <div>
          <h2 className="mb-4 text-xl font-bold text-white">PySpeaker</h2>
          <p className="mb-6 text-sm leading-relaxed">
            A Python-focused speaker network for universities,
            developer communities, and technical institutions.
          </p>

          <div className="flex gap-4 text-sm text-[#8fc4ef]">
            <a href="#" className="hover:text-[#b4ddff]">GitHub</a>
            <a href="#" className="hover:text-[#b4ddff]">LinkedIn</a>
            <a href="#" className="hover:text-[#b4ddff]">YouTube</a>
          </div>
        </div>

        <div>
          <h3 className="mb-3 font-semibold text-white">About</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="#" className="hover:text-white">About</Link></li>
            <li><Link href="#" className="hover:text-white">Governance</Link></li>
            <li><Link href="#" className="hover:text-white">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-semibold text-white">Community</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/speakers" className="hover:text-white">Speakers</Link></li>
            <li><Link href="#" className="hover:text-white">Events</Link></li>
            <li><Link href="#" className="hover:text-white">Universities</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-semibold text-white">Policies</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/guidelines" className="hover:text-white">Guidelines</Link></li>
            <li><Link href="#" className="hover:text-white">Code of Conduct</Link></li>
            <li><Link href="#" className="hover:text-white">Privacy</Link></li>
            <li><Link href="#" className="hover:text-white">Accessibility</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#284258] py-4 text-center text-sm text-[#89a4b8]">
        Copyright {new Date().getFullYear()} PySpeaker. Python Community Platform.
      </div>
    </footer>
  );
}
