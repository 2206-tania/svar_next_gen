"use client"
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, useDisclosure } from "@nextui-org/react";


interface secondInstructionsInterface {
    sectionString: string,
    next_part: string,
    set_next_part: Dispatch<SetStateAction<string>>,
    topics: {
        value: number;
        sID: number;
        Text: string;
        bot_description: string;
        bot_role: string;
        candidate_description: string;

    }[], set_main_question_arr: Dispatch<SetStateAction<{
        value: number;
        sID: number;
        Text: string;
        bot_description: string;
        bot_role: string;
        candidate_description: string;
    }[]>>;
    setSection: Dispatch<SetStateAction<string>>;
    timeLeft : number;
    consoleLog : (msg: string) => void
}

export default function SecondInstructions({ sectionString, next_part, set_next_part, topics, set_main_question_arr, setSection , timeLeft , consoleLog}: secondInstructionsInterface) {


    const [selectedTopicIndex, setSelectedTopicIndex] = useState<number | null>(null);
    const moduleID = "1234"

    const { isOpen, onOpen , onOpenChange } = useDisclosure();

    const updateQuestion = async() => {
        if (selectedTopicIndex == null) {
            toast("Choose a role first.")
            return;
        }
        // const messageArr:string[] = [
        //     `[${new Date().toISOString()}] ` + "Candidate exiting from Realtime Conversation Second Instructions Page ",
        //     `[${new Date().toISOString()}] ` + "Candidate exiting from Realtime Conversation Second Instructions Page by CLICKING NEXT"

        //  ]
         consoleLog("Candidate exiting from Realtime Conversation Second Instructions Page ");
         consoleLog("Candidate exiting from Realtime Conversation Second Instructions Page by CLICKING NEXT")
        //  await sendLogsToBackend(messageArr);
        set_next_part(next_part);
    };
    const formatTime = (seconds: number) => {

        if (seconds < 0) {
            seconds = 0;
        }
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    // const sendLogsToBackend = async (message: string[]) => {

    //     console.log(message);
    //     const session_id = sessionStorage.getItem("sessionID")
    //     try{
    //     const response = await fetch('https://labs.shl.com/svar-next-gen-frontend/save_fs_logs', {
    //         method: 'POST',
    //         headers: {
    //             'Content-Type': 'application/json',
    //         },
    //         body: JSON.stringify({ logs: message, session_id: session_id, moduleId: moduleID }),
    //     });
    // }
    // catch(err){
    //     console.log("unable to send logs "+ JSON.stringify(err));
    // }
    // }

    useEffect(()=>{
        if(timeLeft <0){
            
            const messageArr:string[] = [
                `[${new Date().toISOString()}] ` + "Candidate exiting from Realtime Conversation Second Instructions Page ",
                `[${new Date().toISOString()}] ` + "Candidate exiting from Realtime Conversation Second Instructions Page by Assessment Page Time Up"

             ]
             consoleLog("Candidate exiting from Realtime Conversation Second Instructions Page ")
             consoleLog("Candidate exiting from Realtime Conversation Second Instructions Page by Assessment Page Time Up")
            //  sendLogsToBackend(messageArr).then(()=>{setSection("FS_Main")});

            //  setSection("FS_Main");
        }
    },[timeLeft]);
    useEffect(()=>{
        const message =`[${new Date().toISOString()}] ` + "Candidate entered in Realtime Conversation Second Instructions Page Choosing Topics ";
        consoleLog("Candidate entered in Realtime Conversation Second Instructions Page Choosing Topics ");
        // sendLogsToBackend([message]);
    },[])
    return (
        <main className="flex-grow flex h-full flex-col justify-center items-center p-4">
            <div className="w-[100%] h-full bg-white rounded-lg flex flex-col justify-between items-center">
                <div className='w-full'>

                    <div className="w-full flex justify-between items-center mb-1 relative">
                        {/* <div> */}
                        <span className="text-2xl font-semibold  text-left max-w-[40%] ">{sectionString}</span>

                        <span className="absolute left-1/2 transform -translate-x-1/2 text-center text-2xl text-black-500 m-2 font-semibold">0{formatTime(timeLeft)}</span>
                        <button
                            onClick={onOpen}
                            className={`bg-orange-400 hover:bg-green-500  text-white font-semibold py-1 px-4 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 `}
                        > Exit Test </button>
                    </div>
                    <hr className='mb-2 border-slate-600 border-1 	'></hr>
                    <div className='w-[100%] lg:w-[60%] mx-auto flex-col '>
                        <ToastContainer />
                        {/* <div ></div> */}
                        <div className=' my-2 pt-2 font-semibold text-center'>
                            Please select your role for this assessment
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2  ">
                            {topics.map((item, index) => {
                                return (
                                    <div
                                        key={index}
                                        onClick={() => {
                                            if (index!=0){
                                                return;
                                            }
                                            setSelectedTopicIndex(index);
                                            set_main_question_arr([item]);
                                        }}
                                        className={` p-2 m-2 rounded-lg text-center cursor-pointer transition-all duration-300
          ${index == selectedTopicIndex ? "bg-green-400 shadow-2xl ring-4 ring-green-300" : "bg-gray-200"}
          ${index != 0 ? "cursor-not-allowed opacity-50" : ""}
          hover:shadow-lg active:shadow-xl`}
          
                                    >
                                        {item["Text"]}
                                    </div>
                                );
                            })}
                        </div>

                        <div className='h-[10%]' ></div>
                        <div className='text-left w-full' >

                           
                            <div className='text-justify mt-12 '>
                                Click on the &quot;Next&quot; button to view the guidelines for the above selected role.
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex-grow"></div>
                <button
                    className={`bg-gray-500 hover:bg-green-500  text-white font-semibold py-2 px-6 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 mt-4 `}
                    onClick={updateQuestion}
                >
                    Next
                </button>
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
                                            <Button color="primary" onPress={onClose} onClick={async() => {const messageArr:string[] = [
                                                   `[${new Date().toISOString()}] ` + "Candidate exiting from Realtime Conversation Second Instructions Page ",
                                                   `[${new Date().toISOString()}] ` + "Candidate exiting from Realtime Conversation Second Instructions Page by CLICKING EXIT INTERVIEW"

                                                ]
                                                consoleLog("Candidate exiting from Realtime Conversation Second Instructions Page ");
                                                consoleLog("Candidate exiting from Realtime Conversation Second Instructions Page by CLICKING EXIT INTERVIEW")
                                                // await sendLogsToBackend(messageArr); setSection("PostInterview");
                                             }}
                                                  >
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