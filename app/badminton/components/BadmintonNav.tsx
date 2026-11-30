import Link from 'next/link';
import { LogoutButton } from './LogoutButton';

interface BadmintonNavProps {
  active: 'main' | 'laporan';
}

export function BadmintonNav({ active }: BadmintonNavProps) {
  return (
    <header className="bd-topbar">
      <div className="bd-brand">
        <span className="bd-brand-mark" aria-hidden="true">
          PH
        </span>
        <div className="min-w-0">
          <div className="bd-brand-name">Philo House</div>
          <div className="bd-brand-sub">Badminton Club Finance</div>
        </div>
      </div>

      <nav className="bd-topnav" aria-label="Halaman badminton">
        <Link href="/badminton" data-active={active === 'main'}>
          Beranda
        </Link>
        <Link href="/badminton/laporan" data-active={active === 'laporan'}>
          Laporan Keuangan
        </Link>
      </nav>

      <span className="bd-chip">Admin</span>
      <LogoutButton />
    </header>
  );
}
