import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { DesktopOnlyGate } from './desktopGate/DesktopOnlyGate.tsx'
import './styles/global.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DesktopOnlyGate
      appName="Design Space Explorer"
      pitch="Ten thousand synthetic airfoil designs in linked D3 views: brush a range on one chart and every other chart filters with it."
      reason="The charts sit side by side and are driven by mouse brushing, which a phone screen and a finger cannot do justice."
      repoUrl="https://github.com/jaworskig00/design-space-explorer"
      previewAlt="Design Space Explorer on a desktop: parallel coordinates, a focused scatter and a Pareto front, with one range brushed."
    >
      <App />
    </DesktopOnlyGate>
  </StrictMode>,
)
