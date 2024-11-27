"use client"
import { useEffect, useRef, useState } from 'react';
import SystemRequirements from '../../device_compatibility/new';


export default function FS_SysReq({ session_id, set_fs_part }: { session_id: any, set_fs_part: any }) {
    const [questionNo, setQuestionNo] = useState<number>(0);
    const [isNextDisabled, setIsNextDisabled] = useState<boolean>(false);

    const [isChrome, setIsChrome] = useState<boolean>(false);
    const [isMicAllowed, setIsMicAllowed] = useState<boolean>(false);
    const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
    const [audioURL, setAudioURL] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);


    useEffect(() => {
        // Check if the browser is Chrome
        setIsChrome(navigator.userAgent.includes("Chrome"));

        // Request microphone permissions
        navigator.mediaDevices.getUserMedia({ audio: true })
            .then(() => setIsMicAllowed(true))
            .catch(() => setIsMicAllowed(false));
    }, []);


    const startRecording = () => {
        navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
            const recorder = new MediaRecorder(stream);
            recorder.ondataavailable = (event) => {
                const url = URL.createObjectURL(event.data);
                setAudioURL(url);
            };
            recorder.start();
            setMediaRecorder(recorder);
        });
    };

    const stopRecording = () => {
        mediaRecorder?.stop();
    };



    //   const fsInstructions = 'system requirements'



    const updateQuestion = () => {
        set_fs_part("FS_Instructions");
    }
    return (
        <main className="flex-grow flex h-full flex-col justify-center items-center p-4">
            <div className=" w-[100%] lg:w-[60%]  h-full bg-white rounded-lg shadow-lg p-4 flex flex-col justify-between items-center">
                <div className='w-full'>
                    <h2 className="text-2xl font-bold  text-left mb-1">Section D: Free Speech</h2>
                    <hr className='mb-2'></hr>
                    <div className="space-y-6">
                        <div className='text-left w-full' >
                            {questionNo != 0 && <h3 className="text-lg font-semibold mb-2 text-blue-500">Read out loud the given sentence.</h3>}
                            <p className="text-gray-700 text-xl font-medium leading-relaxed  rounded-lg ">
                                {/* {fsInstructions} */}
                            </p>
                        </div>
                        {/* <div className='flex items-center mb-4'>
                            <input
                                type="checkbox"
                                checked={isChrome}
                                readOnly
                                className="mr-2"
                            />
                            <label className="text-gray-700">Browser is Chrome</label>
                        </div> */}
                        <SystemRequirements />
                    </div>
                </div>

                <div className="flex-grow"></div>

                <div className='h-[10%]'>

                </div>
            </div>
            <button
                className={`bg-blue-500 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-300 ease-in-out transform hover:scale-105 mt-4 ${(isNextDisabled) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-600'
                    }`}
                onClick={updateQuestion}
                disabled={isNextDisabled}
            >
                {questionNo == 0 ? "Start Assessment" : "Submit"}
            </button>
        </main>
    )
}