import { pageMeta } from '@/lib/pageMeta';

export const metadata = pageMeta('rti');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
