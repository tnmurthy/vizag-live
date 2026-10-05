import { pageMeta } from '@/lib/pageMeta';

export const metadata = pageMeta('water-bill');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
