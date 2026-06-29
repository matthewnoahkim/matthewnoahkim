import { Metadata } from 'next';
import BridgeSimulatorGame from '@/components/fun/BridgeSimulatorGame';

export const metadata: Metadata = {
  title: 'Bridge Simulator',
  description: 'A Poly Bridge-style educational physics simulator. Design trusses and get the car across.',
};

export default function BridgeSimulatorPage() {
  return <BridgeSimulatorGame />;
}
