import { pageMeta } from '@/lib/pageMeta';

export const metadata = pageMeta('public-works');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
