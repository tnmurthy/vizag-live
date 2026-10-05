import { pageMeta } from '@/lib/pageMeta';

export const metadata = pageMeta('traffic');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
