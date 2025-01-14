"use client"

import { Dispatch, MutableRefObject, SetStateAction, useRef, useState } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, useDisclosure } from "@nextui-org/react";

export default function LR_Main({ sectionString, setSection, session_id }: { sectionString: string, setSection: Dispatch<SetStateAction<string>>, session_id: MutableRefObject<string | null> }) {

    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const moduleId = "1234";
    const audioChunks = useRef<Blob[]>([]);
    const [isNextDisabled, setIsNextDisabled] = useState<boolean>(true);


    const totalQuestions = 5;
    const [currentQuestion, setCurrentQuestion] = useState(0);

    const updateQuestion = () => {
        if (currentQuestion == totalQuestions - 1) {
            setSection("LS")
        }
        else {
            setCurrentQuestion((que) => (que + 1));
        }
    };
    const handleRecord = () => {
        if (isRecording == false) {
            startRecording();
        }
        else {
            stopRecording();
        }
        setIsRecording((temp) => { if (isNextDisabled == false && temp == false) { return temp; } return (!temp); });
        setIsNextDisabled(false);
    }

    async function sendAudioToServer(audioBlob: Blob) {
        const formData = new FormData();

        formData.append('file', audioBlob);
        if (session_id.current) {
            formData.append('session_id', session_id.current);
        }
        formData.append('file_name', "lr_" + String(currentQuestion));
        formData.append('moduleId', moduleId);

        const response = await fetch('https://labs.shl.com/svar-next-gen-frontend/save_fs_audio', {
            mode: 'no-cors',

            method: 'POST',
            body: formData,

            credentials: 'include',
        });


        if (response.ok) {
            console.log('Audio uploaded successfully');
        } else {
            console.log('Failed to upload audio');
        }
    }
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            mediaRecorder.start();
            setIsRecording(true);
            audioChunks.current = [];

            mediaRecorder.ondataavailable = (event) => {
                // Handle the recorded audio data here
                console.log("Audio data:", event.data);
                audioChunks.current.push(event.data)
                // You can send this data to a server or process it as needed
            };

            mediaRecorder.onstop = () => {
                stream.getTracks().forEach(track => track.stop());
                const audioBlob = new Blob(audioChunks.current, { type: 'audio/wav' });
                sendAudioToServer(audioBlob);
            };

        } catch (error) {
            console.error("Error starting recording:", error);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    return (
        <main className="flex-grow flex h-full flex-col justify-center items-center p-4">
            <div className="w-[100%] h-full bg-white rounded-lg flex flex-col justify-between items-center">
                <div className='w-full'>
                    <div className="w-full flex justify-between items-center mb-1 ">
                        {/* <div> */}
                        <span className="text-2xl font-semibold  text-left ">{sectionString}</span>
                        {/* </div> */}
                        <button
                            onClick={onOpen}
                            className={`bg-orange-400 hover:bg-green-500  text-white font-semibold py-1 px-4 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 `}
                        > Exit Test </button>
                    </div>
                    <hr className='mb-2 border-slate-600 border-1 	'></hr>
                    <div className='flex-grow w-[100%] lg:w-[60%]  mx-auto flex-col  '>




                        <div className='min-h-[10%] mt-10' ></div>
                        <div className="w-full bg-gray-200 h-4 rounded-md mb-6">
                            <div className="bg-blue-500 h-full rounded-md" style={{ width: `${(((currentQuestion) * 100) / totalQuestions)}%` }}></div>
                        </div>
                        <div className="" >  </div>
                        <div className="flex flex-col items-center justify-center space-x-4 mb-8">
                            <p className="text-2xl font-medium text-center">
                                Click on Speaker Icon to listen to the sentence
                            </p>
                            <div className="mt-4 w-32 h-32 border-black border-2 rounded-full flex items-center justify-center">
                                <img
                                    src="/t1/speaker.png"
                                    alt="Speaker"
                                    className="w-24 h-24"
                                />
                            </div>
                            <p className="text-2xl font-medium text-center mt-4">
                                Replay Left: 1
                            </p>

                        </div>
                        <div className="flex space-x-4 justify-center ">
                            <button
                                onClick={handleRecord}
                                className={`mr-4 w-32 flex items-center space-x-2 px-2 py-2 rounded-md text-white  text-center font-medium bg-gray-500 hover:bg-green-500`}
                            >
                                {isRecording == false && <span className="material-icons"><img
                                    src="/t1/mic.png"
                                    alt="Mic"
                                    className="w-6 h-6 invert mr-2"
                                /> </span>}
                                <span className="mx-auto "> {isRecording ? "Recording" : "Record"}</span>
                            </button>
                            <button
                                onClick={updateQuestion}
                                disabled={isNextDisabled}
                                className="ml-4 px-6 py-2 w-32 bg-gray-500 hover:bg-green-500 text-white rounded-md font-medium">
                                Next
                            </button>
                        </div>
                        <div></div>
                    </div>
                </div>
                <div className="flex-grow"></div>

            </div>

            <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">Exit Interview</ModalHeader>
                            <ModalBody>
                                <p>
                                    Are you sure you wants to exit the interview
                                </p>
                            </ModalBody>
                            <ModalFooter>
                                <Button color="danger" variant="light" onPress={onClose}>
                                    Close
                                </Button>
                                <Button color="primary" onPress={onClose} onClick={() => { setSection("PostInterview") }}  >
                                    Exit Interview
                                </Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>

        </main>
    )
}