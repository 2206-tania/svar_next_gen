import { useEffect, useRef, useState } from "react";
import { RetellWebClient } from "retell-client-js-sdk";

const agentId = "agent_b1f6f85a16136af5d33fd76b27";

interface RegisterCallResponse {
  access_token: string;
}

const retellWebClient = new RetellWebClient();

export default function FS_Conversation({ section, setSection }: { section: any, setSection: any }) {
    const [timeLeft, setTimeLeft] = useState(300);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isCalling, setIsCalling] = useState(false);

    const [pulseScale, setPulseScale] = useState(1);
    
    // Add refs for audio context
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);

    useEffect(() => {
        if (!isSpeaking){
            return ; 
        }
        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 0) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isSpeaking]);

    useEffect(() => {
        if (!isSpeaking) {
            if (mediaStreamRef.current) {
                mediaStreamRef.current.getTracks().forEach(track => track.stop());
            }
            if (audioContextRef.current) {
                audioContextRef.current.close();
            }
            setPulseScale(1);
            return;
        }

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
                    if (!isSpeaking) return;
                    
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
    }, [isSpeaking]);

    useEffect(() => {
        retellWebClient.on("call_started", () => {
          console.log("call started");
        });
        
        retellWebClient.on("call_ended", () => {
          console.log("call ended");
          setIsCalling(false);
        });
        
        // When agent starts talking for the utterance
        // useful for animation
        retellWebClient.on("agent_start_talking", () => {
          console.log("agent_start_talking");
        });
        
        // When agent is done talking for the utterance
        // useful for animation
        retellWebClient.on("agent_stop_talking", () => {
          console.log("agent_stop_talking");
        });
        
        // Real time pcm audio bytes being played back, in format of Float32Array
        // only available when emitRawAudioSamples is true
        retellWebClient.on("audio", (audio) => {
          // console.log(audio);
        });
        
        // Update message such as transcript
        // You can get transcrit with update.transcript
        // Please note that transcript only contains last 5 sentences to avoid the payload being too large
        retellWebClient.on("update", (update) => {
          // console.log(update);
        });
        
        retellWebClient.on("metadata", (metadata) => {
          // console.log(metadata);
        });
        
        retellWebClient.on("error", (error) => {
          console.error("An error occurred:", error);
          // Stop the call
          retellWebClient.stopCall();
        });
      }, []);

    const startStopClick = ()=>{
        setIsSpeaking(!isSpeaking)
    }

    const toggleConversation = async () => {
        if (isCalling) {
          retellWebClient.stopCall();
        } else {
          const registerCallResponse = await registerCall(agentId);
          if (registerCallResponse.access_token) {
            retellWebClient
              .startCall({
                accessToken: registerCallResponse.access_token,
              })
              .catch(console.error);
            setIsCalling(true); // Update button to "Stop" when conversation starts
          }
        }
      };

      async function registerCall(agentId: string): Promise<RegisterCallResponse> {
        try {
          // Update the URL to match the new backend endpoint you created
          const payload = { agent_id : agentId }; 
          const response = await fetch('https://api.retellai.com/v2/create-web-call', {
            method: 'POST',
            headers: {
              'Authorization': 'Bearer fb6b93e0-cff6-483d-b2ea-28266e752bd8',
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
          });
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
      
        const data: RegisterCallResponse = await response.json();
          return data;
        } catch (err) {
          console.log(err);
          throw new Error(err);
        }
      }

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };
    return (
        <main className="flex-grow flex h-full flex-col justify-center items-center p-4">
            <div className=" w-[100%] lg:w-[30%] h-full bg-white rounded-lg shadow-lg p-4 flex flex-col justify-between items-center">
            <div className="text-2xl font-bold mb-4">
                    {formatTime(timeLeft)}
                </div>

                {/* Speaking Circle */}
                <div 
                    className={`w-48 h-48 rounded-full bg-gradient-to-r from-pink-400 via-sky-400 to-violet-400 
                        transition-transform duration-50 ease-out`}
                    style={{ transform: `scale(${pulseScale})`,
                    backgroundSize: '400% 400%',
                    animation: 'gradient-xy 15s ease infinite' }}
                >
                </div>

                <div className="flex gap-4 mt-8">
                    <button
                        // onClick={() => setIsSpeaking(true)}
                        onClick={()=>{ startStopClick(); toggleConversation(); } }
                        className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                    >
                        {isSpeaking ? "Stop": "Start"}
                    </button>
                    
                </div>


            </div>
        </main>
    )
}