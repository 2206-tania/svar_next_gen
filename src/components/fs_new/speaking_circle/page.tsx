"use client"
import { useEffect, useRef, useState } from "react";

export default function Speaking_Circle({current_state}:{current_state: string}) {
    const [pulseScale, setPulseScale] = useState(1);
    // Add refs for audio context
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);

    useEffect(() => {
        // if (current_state != "LISTENING") {
        //     if (mediaStreamRef.current) {
        //         mediaStreamRef.current.getTracks().forEach(track => track.stop());
        //     }
        //     if (audioContextRef.current) {
        //         audioContextRef.current.close();
        //     }
        //     setPulseScale(1);
        //     return;
        // }

        const initAudio = async () => {
            try {
                // Get microphone access
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                mediaStreamRef.current = stream;

                // Create audio context and analyzer
                const audioContext = new AudioContext();
                const analyser = audioContext.createAnalyser();
                const source = audioContext.createMediaStreamSource(stream);

                source.connect(analyser);
                analyser.fftSize = 256;

                audioContextRef.current = audioContext;
                analyserRef.current = analyser;

                // Start analyzing audio
                const dataArray = new Uint8Array(analyser.frequencyBinCount);


                const analyzeAudio = () => {
                    // if (current_state != "LISTENING") return;

                    analyser.getByteFrequencyData(dataArray);

                    // Calculate average volume focusing on lower frequencies
                    let sum = 0;
                    const lowerHalf = Math.floor(dataArray.length / 4); // Focus more on lower frequencies
                    for (let i = 0; i < dataArray.length; i++) {
                        // Enhanced weight for lower frequencies
                        const weight = i < lowerHalf ? 4 : 1; // Increased weight for lower frequencies
                        sum += dataArray[i] * weight;
                    }
                    const average = sum / (dataArray.length * 2);

                    // Increased minimum pulse and pulse range
                    const minPulse = 1; // Higher minimum pulse
                    const pulseRange = 0.8; // Larger pulse range
                    const sensitivity = 2; // Increased sensitivity

                    // Calculate scale with minimum pulse
                    const scale = minPulse + (Math.pow(average / 255, sensitivity) * pulseRange);
                    setPulseScale(scale);

                    requestAnimationFrame(analyzeAudio);
                };



                analyzeAudio();
            } catch (error) {
                console.error("Error accessing microphone:", error);
            }
        };

        initAudio();

        // Cleanup
        return () => {
            if (mediaStreamRef.current) {
                mediaStreamRef.current.getTracks().forEach(track => track.stop());
            }
            if (audioContextRef.current) {
                audioContextRef.current.close();
            }
        };
    }, [current_state]);


    return (
        <div
            className={`w-48 h-48 my-auto rounded-full bg-gradient-to-r from-green-300 via-green-400 to-green-500 
                        transition-transform duration-50 ease-out`}
            style={{
                transform: `scale(${pulseScale})`,
                backgroundSize: '400% 400%',
                animation: 'gradient-xy 15s ease infinite'
            }}
        >
        </div>
    )
}