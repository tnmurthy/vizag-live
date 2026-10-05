import { pageMeta } from '@/lib/pageMeta';

export const metadata = pageMeta('market-rates');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
