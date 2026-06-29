import CodingGate from '@/components/CodingGate';
import { isCodingAuthenticated } from '@/lib/coding-auth';
import { isCodingGateEnabled } from '@/lib/site-settings';

interface CategoryLayoutProps {
  children: React.ReactNode;
  params: Promise<{ category: string }>;
}

export default async function ProjectCategoryLayout({ children, params }: CategoryLayoutProps) {
  const { category } = await params;

  if (category === 'coding' && isCodingGateEnabled()) {
    const authed = await isCodingAuthenticated();
    if (!authed) {
      return <CodingGate />;
    }
  }

  return <>{children}</>;
}
