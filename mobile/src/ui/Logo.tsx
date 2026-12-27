import Svg, { Path, Rect } from 'react-native-svg';
import { C } from './theme';
import { WORDMARK as W } from './wordmark';

/** The brand file's wordmark, with its bars in the palette's teal and red. */
export function Wordmark({ width = 240, mono }: { width?: number; mono?: string }) {
  const bars = [C.teal, C.red, C.teal];
  return (
    <Svg width={width} height={(width * W.height) / W.width} viewBox={`0 0 ${W.width} ${W.height}`} accessibilityLabel="The Musical Buds" style={{ flexShrink: 0 }}>
      {W.bars.map(([x, y, w, h], i) => <Rect key={i} x={x} y={y} width={w} height={h} rx={w * 0.37} fill={mono ?? bars[i]} />)}
      <Path d={W.letters} fill={mono ?? C.ink} fillRule="evenodd" />
    </Svg>
  );
}
