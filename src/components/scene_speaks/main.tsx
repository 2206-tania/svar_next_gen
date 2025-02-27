"use client"
import Image from 'next/image'
import { Dispatch, MutableRefObject, SetStateAction, useEffect, useRef, useState } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, useDisclosure } from "@nextui-org/react";
import { ToastContainer, toast } from "react-toastify";

export default function SS_Main({ sectionString, setSection, session_id , consoleLog, transitionMap}: { sectionString: string, setSection: Dispatch<SetStateAction<string>>, session_id: MutableRefObject<string | null>, consoleLog : (msg: string) => void , transitionMap:any }) {

    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    // const moduleId = "1234";
    // const [moduleID , setModuleID] = useState<string>("1234") 
    const moduleIDRef = useRef<string>("2345")
    const audioChunks = useRef<Blob[]>([]);
    const [isNextDisabled, setIsNextDisabled] = useState<boolean>(true);
    const questionTimerIntervalId = useRef<NodeJS.Timeout | null>(null);
    const maxTime = 40;
    const [questionTimeLeft, setQuestionTimeLeft] = useState(maxTime);
    const totalAssessmentTime =120; 
  const [totalTime, setTotalTime ] = useState(totalAssessmentTime);
  const assessmentIntervalId = useRef<NodeJS.Timeout | null>(null);

    const totalQuestions = 1;
    

    const [currentQuestion, setCurrentQuestion] = useState(0);

    const updateQuestion = () => {
        stopRecording();
        if(questionTimerIntervalId.current){
            clearInterval(questionTimerIntervalId.current);
        }
        if (currentQuestion == totalQuestions - 1) {
            consoleLog("Candidate exiting from Scene Speaks Main Page");
        consoleLog(" Candidate exiting from Scene Speaks Main Page by CLICKING NEXT")
            // setSection("PostInterview");
            setSection(transitionMap["SS"])
        }
        else {
            consoleLog("Scene Speaks: Moving on to the next question" + (currentQuestion +1))
            setCurrentQuestion((que) => (que + 1));
            if (questionTimerIntervalId.current) {
                clearInterval(questionTimerIntervalId.current);
            }
            setQuestionTimeLeft(maxTime);
            setIsNextDisabled(true);
            setIsRecording(false);
            
        }
    };
    const handleRecord = () => {
        if (isRecording == false) {
            questionTimerIntervalId.current = setInterval(()=>{
                setQuestionTimeLeft((time)=>(time-1));
            },1000)
            startRecording();
            
            setIsNextDisabled(false);
            setIsRecording(true);
        }
        else {
            return;
        }

    }

    async function sendAudioToServer(audioBlob: Blob) {
        const formData = new FormData();

        formData.append('file', audioBlob);
        if (session_id.current) {
            formData.append('session_id', session_id.current);
        }
        formData.append('file_name', "ss_" + String(currentQuestion));
        formData.append('moduleId', moduleIDRef.current);

        const response = await fetch('https://labs.shl.com/svar-next-gen-frontend/save_fs_audio', {
            mode: 'no-cors',

            method: 'POST',
            body: formData,

            credentials: 'include',
        });


        if (response.ok) {
            consoleLog('Audio uploaded successfully');
        } else {
            consoleLog('Failed to upload audio');
        }
    }
    const startRecording = async () => {
        try {
            consoleLog("Scene Speaks: Started Recoding");
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            mediaRecorder.start();
            setIsRecording(true);
            audioChunks.current = [];

            mediaRecorder.ondataavailable = (event) => {
                // Handle the recorded audio data here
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
        consoleLog("Scene Speaks: Stopped Recoding");
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };
    const formatTime = (seconds: number) => {

        if (seconds < 0) {
            seconds = 0;
        }
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };


    useEffect(() => {
        if (questionTimeLeft <= 0) {
            updateQuestion();
            if (questionTimerIntervalId.current) {
                clearInterval(questionTimerIntervalId.current);
            }
        }
    }, [questionTimeLeft]);

    

    useEffect(()=>{
        if (assessmentIntervalId.current == null){
            consoleLog("Candidate entered in Scene Speaks Main Page");
            assessmentIntervalId.current = setInterval(()=>{
                setTotalTime((time)=>(time-1));
            },1000);
        }
        if (process.env.NEXT_PUBLIC_Module_ID){
            moduleIDRef.current =(process.env.NEXT_PUBLIC_Module_ID);
          }
    },[]);
    useEffect(()=>{
        if (totalTime ==15){
            toast("Your have less than 15 seconds for this section. ");
        }
        if(totalTime <=0 ){
            consoleLog("Candidate exiting from Scene Speaks Main Page");
        consoleLog(" Candidate exiting from Scene Speaks Main Page by Assessment Time Up");
        // setSection("PostInterview");
        setSection(transitionMap["SS"]);
        }
    },[totalTime])

    return (
        <main className="flex-grow flex h-full flex-col justify-center items-center px-2">
            <div className="w-[100%] h-full bg-white rounded-lg flex flex-col justify-between items-center">
                <div className='w-full'>
                    <div className="w-full flex justify-between items-center p-2 relative ">
                        {/* <div> */}
                        <span className="text-2xl font-semibold  text-left ">{sectionString}</span>
 <span className={`absolute left-1/2 transform -translate-x-1/2 text-center text-2xl  ${totalTime<=15? "text-red-500": "text-black-500"}  font-semibold`}>0{formatTime(totalTime)}</span>

                        {/* </div> */}
                        <button
                            onClick={onOpen}
                            className={`bg-orange-400 hover:bg-green-500  text-white font-semibold py-1 px-4 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 `}
                        > Exit Test </button>
                    </div>
                    <hr className='mb-2 border-slate-600 border-1 	'></hr>
                    <div className='flex flex-grow w-[100%] lg:w-[60%]  mx-auto flex-col  '>




                        <div className="flex justify-end items-center w-full mb-4 mt-2">
                            <div className="text-lg font-medium text-gray-700">
                                Image: {currentQuestion + 1}/{totalQuestions}
                            </div>
                        </div>
                        <p className="text-lg font-medium text-center">
                                Please describe the image
                            </p>
                        <div className="h-4 flex justify-center items-center w-full mb-2 mt-2">
                            <div className="text-xl font-semibold text-gray-700">
                               {isRecording && "0" + formatTime(questionTimeLeft)}
                            </div>
                        </div>
                        <img 
                        className='mx-auto max-h-64'
                        src="/t1/SS/Image3.png"
                        
                        alt="Image"
                         />
                        <div className="flex space-x-4 justify-center mt-4">
                            <button
                                onClick={handleRecord}
                                disabled={isNextDisabled == false }
                                className={`mr-4 w-32 flex items-center space-x-2 px-2 py-2 rounded-md text-center font-medium ${isNextDisabled === false 
                                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                    : "bg-gray-500 text-white hover:bg-green-500"
                                    }`}
                            >
                                {isRecording == false && <span className="material-icons"><img
                                    src="/t1/mic.png"
                                    alt="Mic"
                                    className="w-6 h-6 invert mr-2"
                                /> </span>}
                                <span className="mx-auto text-white"> {isRecording ? "Recording" : "Record"}</span>
                            </button>
                            <button
                                onClick={updateQuestion}
                                disabled={isNextDisabled}
                                className={`ml-4 px-6 py-2 w-32 text-white rounded-md font-medium ${isNextDisabled
                                        ? "bg-gray-300 cursor-not-allowed"
                                        : "bg-gray-500 hover:bg-green-500"
                                    }`}
                            >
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
                                <Button color="primary" onPress={onClose} onClick={() => {
                                              consoleLog("Candidate exiting from Scene Speaks Main Page");
                                              consoleLog(" Candidate exiting from Scene Speaks Main Page by CLICKING EXIT INTERVIEW");
                                               setSection("PostInterview") }}  >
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