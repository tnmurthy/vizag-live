import { pageMeta } from '@/lib/pageMeta';

export const metadata = pageMeta('volunteers');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
