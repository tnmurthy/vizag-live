import { pageMeta } from '@/lib/pageMeta';

export const metadata = pageMeta('ai-assistant');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
