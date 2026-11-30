import { DesignSandbox } from './components/DesignSandbox';
import { HubView } from './components/HubView';
import { useHashRoute } from './hooks/useHashRoute';
import { DESIGNS } from './registry/designs';

export default function App() {
  const { route, navigateHub, navigateDesign } = useHashRoute();

  if (route.view === 'design') {
    const activeDesign = DESIGNS.find((d) => d.id === route.slug);
    if (activeDesign) {
      return (
        <DesignSandbox
          design={activeDesign}
          designs={DESIGNS}
          onBack={navigateHub}
          onNavigate={navigateDesign}
        />
      );
    }
  }

  return <HubView designs={DESIGNS} onSelectDesign={navigateDesign} />;
}
