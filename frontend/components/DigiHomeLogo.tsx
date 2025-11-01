import React from 'react';
import { Svg, Rect } from 'react-native-svg';

interface DigiHomeLogoProps {
  width?: number;
  height?: number;
}

export default function DigiHomeLogo({ width = 120, height = 120 }: DigiHomeLogoProps) {
  const scale = width / 60;
  
  return (
    <Svg width={width} height={height} viewBox="0 0 60 60" fill="none">
      <Rect
        x="0.000488281"
        y="-5.34058e-05"
        width="59.9741"
        height="59.9741"
        rx="3.47676"
        fill="#D298FF"
      />
      <Rect
        width="6.60155"
        height="14.5107"
        transform="matrix(-1 -8.60946e-08 0.173648 -0.984808 45.0359 36.7341)"
        fill="#1F1F1F"
      />
      <Rect
        width="6.60155"
        height="14.5107"
        transform="matrix(-1 -8.60946e-08 0.173648 -0.984808 42.5159 51.0244)"
        fill="#1F1F1F"
      />
      <Rect
        width="6.60155"
        height="14.5107"
        transform="matrix(-1 -8.60946e-08 0.173648 -0.984808 47.5559 22.4436)"
        fill="#1F1F1F"
      />
      <Rect
        width="6.60155"
        height="14.5107"
        transform="matrix(-1 -8.60946e-08 0.173648 -0.984808 18.6284 36.7341)"
        fill="#1F1F1F"
      />
      <Rect
        width="6.60155"
        height="14.5107"
        transform="matrix(-1 -8.60946e-08 0.173648 -0.984808 29.3123 51.0244)"
        fill="#1F1F1F"
      />
      <Rect
        width="6.60155"
        height="14.5107"
        transform="matrix(-1 -8.60946e-08 0.173648 -0.984808 34.3521 22.4436)"
        fill="#1F1F1F"
      />
      <Rect
        width="6.60155"
        height="14.5107"
        transform="matrix(-1 -8.60946e-08 0.173648 -0.984808 16.1084 51.0244)"
        fill="#1F1F1F"
      />
      <Rect
        width="6.60155"
        height="14.5107"
        transform="matrix(-1 -8.60946e-08 0.173648 -0.984808 21.1484 22.4436)"
        fill="#1F1F1F"
      />
    </Svg>
  );
}
