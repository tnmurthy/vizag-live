import { pageMeta } from '@/lib/pageMeta';

export const metadata = pageMeta('panchang');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
