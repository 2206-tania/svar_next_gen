"use client"

import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { ToastContainer } from "react-toastify";
import { toast } from "react-toastify"
import 'react-toastify/dist/ReactToastify.css';


export default function NewSystemRequirements({ setSection , transitionMap , consoleLog}:{setSection:Dispatch<SetStateAction<string>>,  transitionMap:any,  consoleLog : (msg: string) => void }) {
    const [micPermission, setMicPermission] = useState<boolean | null>(null)
    const [isAudioTestDone, setIsAudioTestDone] = useState(false);
    const [isChrome, setIsChrome] = useState<boolean | null>(null);
    useEffect(() => {
        consoleLog("Candidate entered in System Requirements Page");
        navigator.mediaDevices.getUserMedia({ audio: true }).then(() => { setMicPermission(true); })
    }, []);

    const handleAudioTest = () => {
        const audioPlayer = document.getElementById("audioPlayer") as HTMLAudioElement; // Get the hidden audio player
        audioPlayer.play().then(() => { setIsAudioTestDone(true) }).catch(error => {
            console.error("Error playing audio:", error);
        });
    }

    useEffect(() => {
        checkMicrophonePermission()
    }, [])
    const handleSubmit = () => {
        if (!isChrome) {
            toast("Please use chrome browser");
        }
        else if (!micPermission) {
            toast("Please enable microphone permissions from site settings.");
        }
        else if (!isAudioTestDone) {
            toast("Please test audio first.");
        }
        else {
            // setSection("QuesAnsConversational");
            consoleLog("Candidate exiting from System Requirements Page");
        consoleLog(" Candidate exiting from System Requirements Page by CLICKING NEXT")
            setSection(transitionMap["SystemRequirements"])
        }
    }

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

    const checkIsChrome = () => {
        const userAgent = navigator.userAgent;
        return userAgent.includes("Chrome") && !userAgent.includes("Edg"); // Exclude Edge
    }
    useEffect(() => {
        if (!checkIsChrome()) {
            toast.error("This application only supports Chrome browser.");
            setIsChrome(false); // Optionally set mic permission to false
        } else {
            setIsChrome(true);
        }
    }, []);

    return (

        <main className="flex-grow flex h-full flex-col justify-center items-center px-2 overflow-y-auto">
            <div className="w-[100%] h-full bg-white rounded-lg flex flex-col justify-between items-center">
                <div className='w-full flex-grow px-2'>
                    <ToastContainer />
                    <h2 className="text-2xl font-semibold  text-left ">Device compatibility check</h2>
                    <hr className='mb-2 border-slate-600 border-1 	'></hr>
                    <div className=' flex-grow w-[100%] lg:w-[60%] mx-auto flex-col'>
                        {/* <div ></div> */}
                        <div className="w-full   ">

                            <div>
                                <h3 className="text-lg font-semibold text-left mb-2 block">Please check the device compatibility before proceeding</h3>
                            </div>
                            <div className="flex flex-col gap-2">
                                <div className="flex items-center" >
                                    < h3 className="mr-2 text-lg font-semibold " >🎤 Microphone </h3>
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

                                <div className="flex items-center ">
                                    {/* <span>Speaker:</span> */}
                                    <h3 className="mr-2 text-lg font-semibold">🔊 Speaker</h3>
                                    {isAudioTestDone === null ? (
                                        <span>Checking...</span>
                                    ) : isAudioTestDone ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    )}
                                    <button className="bg-blue-500 text-white font-semibold py-0.5 px-2 ml-2 rounded-lg" onClick={handleAudioTest}>
                                        Test Audio
                                    </button>
                                    <audio id="audioPlayer" src="/t2/systemReq/systemReq.mp3" hidden></audio>

                                </div>
                                <div className="flex items-center" >
                                    < h3 className="mr-2 text-lg font-semibold " >{`🌐 Browser(Chrome)`}</h3>
                                    {isChrome === null ? (
                                        <span>Checking...</span>
                                    ) : isChrome ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    )}
                                </div>
                            </div>
                            <div>

                            </div>
                        </div>


                        <div className="flex-grow"></div>
                        <div className="w-full px-4 py-2 bg-gray-100 rounded-lg mt-8">
                            <h3 className="text-lg font-semibold mb-2">Tips</h3>
                            <ul className="list-disc list-inside">
                                <li>Make sure your surrounding are quiet.</li>
                                <li>If you can&apos;t hear the audio after clicking &apos;Test&apos;, check your device settings.</li>
                                {/* <li>Please speak to test your mi</li>
                        <li>Use a quiet environment for the best audio quality.</li> */}
                            </ul>
                        </div>
                    </div>
                </div>
                <button
                    className={`bg-gray-500 hover:bg-green-500  text-white font-semibold py-2 px-6 mb-4 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 mt-4 `}
                    onClick={handleSubmit}
                >
                    Next
                </button>
            </div>
        </main>
    )
}