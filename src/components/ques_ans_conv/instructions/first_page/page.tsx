"use client"
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, useDisclosure } from "@nextui-org/react";

import { Dispatch, SetStateAction, useEffect } from "react";

export default function FirstInstructions({ sectionString, next_part, set_next_part , setSection ,timeLeft, consoleLog}: { sectionString: string, next_part: string, set_next_part: Dispatch<SetStateAction<string>>, setSection : Dispatch<SetStateAction<string>> , timeLeft : number, consoleLog : (msg: string) => void }) {

    const { isOpen, onOpen , onOpenChange } = useDisclosure();

    const guidelines = [
        "In this section, you will choose a role that you prefer. The conversation will be based on the role you pick.",
        "Guidelines for your chosen role will be shown to you. You will have 60 seconds to go through the guidelines.",
        "Please ask relevant questions based on these guidelines to get the information from the system.",
        "You should ask only one question at a time and wait for the system's response before asking the next question.",
        "You can ask up to 8 questions to complete the assessment.",
        "If you want to stop the conversation, you can click 'Exit Conversation' or say a closing statement to end it."
    ];


    const updateQuestion = async() => {
        // const messageArr:string[] = [
        //     `[${new Date().toISOString()}] ` + "Candidate exiting from Realtime Conversation First Instructions Page ",
        //     `[${new Date().toISOString()}] ` + "Candidate exiting from Realtime Conversation First Instructions Page by CLICKING NEXT"

        //  ]
        // await sendLogsToBackend(messageArr);
        consoleLog("Candidate exiting from Realtime Conversation First Instructions Page ")
        consoleLog("Candidate exiting from Realtime Conversation First Instructions Page by CLICKING NEXT")
        set_next_part(next_part);
    };

    // const sendLogsToBackend = async (message: string[]) => {

    //     console.log(message);
    //     const session_id = sessionStorage.getItem("sessionID");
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
        // const message =`[${new Date().toISOString()}] ` + "Candidate entered in Realtime Conversation First Instructions Page ";
        consoleLog("Candidate entered in Realtime Conversation First Instructions Page ")
        // sendLogsToBackend([message]);
    },[])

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
                    <div className='flex-grow w-[100%] lg:w-[60%] mx-auto flex-col  '>
                    <div className='text-lg mb-4 font-bold text-center' >Instructions</div>

                        
                        <div className='text-left w-full' >

                            <ul className="list-disc pl-6">
                                {guidelines.map((guideline, index) => (
                                    <li key={index} className="text-gray-800 text-justify">{guideline}</li>
                                ))}

                            </ul>
                            <div className='text-justify mt-8 ml-2 '>
                                Click on the &quot;Next&quot; button to select your preferred role.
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
                                            <Button color="primary" onPress={onClose} onClick={async() => {
                                                // const messageArr:string[] = [
                                                //    `[${new Date().toISOString()}] ` + "Candidate exiting from Realtime Conversation First Instructions Page ",
                                                //    `[${new Date().toISOString()}] ` + "Candidate exiting from Realtime Conversation First Instructions Page by CLICKING EXIT INTERVIEW"

                                                // ]
                                                consoleLog("Candidate exiting from Realtime Conversation First Instructions Page ");
                                                consoleLog("Candidate exiting from Realtime Conversation First Instructions Page by CLICKING EXIT INTERVIEW")
                                                // await sendLogsToBackend(messageArr);
                                                  setSection("PostInterview"); }}  >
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