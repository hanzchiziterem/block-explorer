import React from 'react';
import { AdvancedMarker } from '@vis.gl/react-google-maps';
import type { LatLng } from '../types/geospatial';

interface CustomMapMarkerProps {
  position: LatLng;
  title: string;
  onClick?: () => void;
}

/**
 * Custom dark navy teardrop location pin rendered via AdvancedMarkerElement,
 * matching the visual specification in the reference screenshot.
 */
export const CustomMapMarker: React.FC<CustomMapMarkerProps> = ({
  position,
  title,
  onClick,
}) => {
  return (
    <AdvancedMarker
      position={position}
      title={title}
      onClick={onClick}
    >
      <div
        className="relative flex flex-col items-center cursor-pointer group"
        aria-label={title}
      >
        <svg
          width="32"
          height="42"
          viewBox="0 0 32 42"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_4px_8px_rgba(15,23,42,0.35)] transition-transform duration-150 group-hover:scale-105"
        >
          <path
            d="M16 1.5C7.99187 1.5 1.5 7.99187 1.5 16C1.5 26.625 14.3712 38.9475 15.1762 39.7012C15.6362 40.1325 16.3638 40.1325 16.8238 39.7012C17.6288 38.9475 30.5 26.625 30.5 16C30.5 7.99187 24.0081 1.5 16 1.5Z"
            fill="#0B1221"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <circle cx="16" cy="15.5" r="5" fill="#FFFFFF" />
        </svg>
      </div>
    </AdvancedMarker>
  );
};
