import FuzzyText from '../components/ui/FuzzyText';


export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
    <FuzzyText
  colorSplit={0}
  trigger="hover"
  direction="horizontal"
  baseIntensity={0.2}
  hoverIntensity={0.5}
  fuzzRange={30}
  sliceSize={1}
  fps={60}
  transitionDuration={0}
  intro
  introDuration={1400}
  letterSpacing={0}
  enableHover
  clickEffect={false}
  glitchMode={false}
  glitchInterval={2000}
  glitchDuration={200}
>
  404
</FuzzyText>
</div>
  );
}
