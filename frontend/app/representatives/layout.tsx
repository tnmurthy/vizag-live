import { pageMeta } from '@/lib/pageMeta';

export const metadata = pageMeta('representatives');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
