'use client';

import { useState, useEffect } from 'react';
import { FaMicrophone, FaVolumeUp, FaChrome, FaCheck, FaTimes, FaVolumeOff } from 'react-icons/fa';

export default function DeviceCompatibilityCheck() {
  const [microphoneAccess, setMicrophoneAccess] = useState<boolean | null>(null);
  const [audioPlayback, setAudioPlayback] = useState<boolean | null>(null);
  const [isChrome, setIsChrome] = useState<boolean | null>(null);

  useEffect(() => {
    // Check if browser is Chrome
    const checkBrowser = () => {
      const userAgent = navigator.userAgent;
      setIsChrome(userAgent.indexOf("Chrome") > -1);
    };

    // Check microphone access
    const checkMicrophone = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach(track => track.stop());
        setMicrophoneAccess(true);
      } catch (error) {
        setMicrophoneAccess(false);
      }
    };

    // Check audio playback
    const checkAudio = () => {
      try {
        const audio = new Audio();
        audio.play().then(() => {
          setAudioPlayback(true);
        }).catch(() => {
          setAudioPlayback(false);
        });
      } catch (error) {
        setAudioPlayback(false);
      }
    };

    checkBrowser();
    checkMicrophone();
    checkAudio();
  }, []);

  const RequirementRow = ({ 
    icon, 
    title, 
    status 
  }: { 
    icon: React.ReactNode, 
    title: string, 
    status: boolean | null 
  }) => (
    <div className="flex items-center gap-4 p-4 border rounded-lg mb-4">
      <div className="text-2xl">{icon}</div>
      <div className="flex-grow">{title}</div>
      <div>
        {status === null ? (
          <div className="animate-spin">⌛</div>
        ) : status ? (
          <FaCheck className="text-green-500" />
        ) : (
          <FaTimes className="text-red-500" />
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Please complete the device requirements below before proceeding</h1>
      
      <RequirementRow
        icon={<FaMicrophone />}
        title="Microphone Access"
        status={microphoneAccess}
      />
      
      <RequirementRow
        icon={<FaVolumeUp />}
        title="Audio Playback"
        status={audioPlayback}
      />
      
      <RequirementRow
        icon={<FaChrome />}
        title="Chrome Browser"
        status={isChrome}
      />

      {(!isChrome || !microphoneAccess || !audioPlayback) && (
        <div className="mt-6 p-4 bg-red-100 text-red-700 rounded-lg">
          <h2 className="font-bold mb-2">Requirements Not Met</h2>
          <ul className="list-disc list-inside">
            {!microphoneAccess && (
              <li>Please allow microphone access in your browser settings</li>
            )}
            {!audioPlayback && (
              <li>Please ensure audio playback is working on your device</li>
            )}
            {!isChrome && (
              <li>Please use Google Chrome browser</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}