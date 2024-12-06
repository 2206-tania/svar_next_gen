"use client"

import { useEffect, useRef, useState } from "react";
import { ToastContainer } from "react-toastify";
import { toast } from "react-toastify"
import 'react-toastify/dist/ReactToastify.css';


export default function SystemRequirements({ setSection }) {
    const [micPermission, setMicPermission] = useState<boolean | null>(null)
    const [isAudioTestDone, setIsAudioTestDone] = useState(false);
    useEffect(() => {
        navigator.mediaDevices.getUserMedia({ audio: true }).then(() => { setMicPermission(true); })
    }, []);
    const handleMicrophoneTest = () => {
        navigator.mediaDevices.getUserMedia({ audio: true }).then(() => { setMicPermission(true); })
    }
    const handleAudioTest = () => {
        const audio = new Audio('./LR/LR_1.mp3'); // Specify the path to your audio file
        audio.play().then(() => { setIsAudioTestDone(true) }).catch(error => {
            console.error("Error playing audio:", error);
        })
    }

    const [audioPlaybackSupported, setAudioPlaybackSupported] = useState<boolean | null>(null)

    useEffect(() => {
      checkMicrophonePermission()
    }, [])
  
    const checkMicrophonePermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        stream.getTracks().forEach(track => track.stop())
        setMicPermission(true)
      } catch (err) {
        console.error("Error accessing microphone:", err)
        setMicPermission(false)
      }
    }


    return (
        <main className="flex-grow flex h-full flex-col justify-center items-center p-4">
            <div className=" w-[100%] lg:w-[60%]  h-full bg-white rounded-lg shadow-lg p-4 flex flex-col justify-between items-center">
                <div className='w-full'>
                    <h2 className="text-2xl font-bold  text-left mb-1">System Requirements</h2>
                    <hr className='mb-2'></hr>

                </div>
                {/* <div className="w-full">
                    <button
                        className={`bg-green-500 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-300 ease-in-out transform hover:scale-105 mt-4 ${'hover:bg-green-600'}`}
                        onClick={handleMicrophoneTest}
                    >
                        Test Microphone
                    </button>
                </div>

                <div className="w-full">
                    <button
                        className={`bg-green-500 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-300 ease-in-out transform hover:scale-105 mt-4 ${'hover:bg-green-600'}`}
                        onClick={handleAudioTest}
                    >
                        Test Audio
                    </button>
                </div>

                <div className="flex-grow"></div>

                <ToastContainer /> */}






                {/* <div className="p-4 space-y-4 w-full"> */}
                    <div className="w-full flex ">
                        <span>Microphone Permission:</span>
                        {micPermission === null ? (
                            <span>Checking...</span>
                        ) : micPermission ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        )}
                    </div>
                    <div className="w-full flex">
                        <span>Audio Playback:</span>
                        {audioPlaybackSupported === null ? (
                            <span>Checking...</span>
                        ) : audioPlaybackSupported ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        )}
                    </div>
                {/* </div> */}
                <div className="flex-grow"></div>
                <div className="p-4 border-t w-full">
                    {micPermission && isAudioTestDone ? (
                        <span className="text-green-500">Your system meets the requirements!</span>
                    ) : (
                        <span className="text-red-500">Please ensure your microphone and audio are working.</span>
                    )}
                </div>


            </div>
            <button
                className={`bg-blue-500 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-300 ease-in-out transform hover:scale-105 mt-4 ${'hover:bg-blue-600'
                    }`}
            >
                Start Assessment
            </button>
        </main>
    )
}