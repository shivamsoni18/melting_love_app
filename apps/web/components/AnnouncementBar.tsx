'use client';

import { useState, useEffect } from 'react';
import { getApiUrl } from '../lib/config';

interface AnnouncementBarSettings {
  text: string;
  isEnabled: boolean;
  backgroundColor: string;
  textColor: string;
  animationSpeed: number;
}

export default function AnnouncementBar() {
  const [settings, setSettings] = useState<AnnouncementBarSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch(`${getApiUrl()}/announcement-bar`);
        if (response.ok) {
          const data = await response.json();
          setSettings(data);
        }
      } catch (error) {
        console.error('Error fetching announcement bar:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // Don't render if loading or disabled
  if (loading || !settings || !settings.isEnabled) {
    return null;
  }

  return (
    <div 
      className="relative overflow-hidden" 
      style={{ backgroundColor: settings.backgroundColor }}
    >
      <div className="py-2 px-4">
        <div 
          className="animate-marquee whitespace-nowrap inline-block"
          style={{
            animationDuration: `${settings.animationSpeed}s`
          }}
        >
          {[...Array(8)].map((_, i) => (
            <span
              key={i}
              className="font-semibold text-sm md:text-base mx-8"
              style={{ color: settings.textColor }}
            >
              {settings.text}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

