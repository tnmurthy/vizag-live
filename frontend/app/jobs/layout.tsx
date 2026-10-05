import { pageMeta } from '@/lib/pageMeta';

export const metadata = pageMeta('jobs');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
