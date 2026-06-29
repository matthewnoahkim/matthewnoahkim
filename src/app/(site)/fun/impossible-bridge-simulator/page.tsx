import { Metadata } from 'next';
import ImpossibleBridgeSimulatorGame from '@/components/fun/ImpossibleBridgeSimulatorGame';

export const metadata: Metadata = {
  title: 'Impossible Bridge Simulator',
  description:
    'A Poly Bridge-style physics simulator. Design trusses and get the car across an impossible gap.',
};

export default function ImpossibleBridgeSimulatorPage() {
  return <ImpossibleBridgeSimulatorGame />;
}
