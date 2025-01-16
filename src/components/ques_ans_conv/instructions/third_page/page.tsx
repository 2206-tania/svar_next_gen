"use client"

import { Dispatch, SetStateAction, useEffect, useRef, useState } from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, useDisclosure } from "@nextui-org/react";


interface thirdPageInterface {
    next_part: string,
    set_next_part: Dispatch<SetStateAction<string>>,
    sectionString: string,
    setSection: Dispatch<SetStateAction<string>>,
    timeLeft: number,
    consoleLog : (msg: string) => void
}

export default function ThinkingPage({ set_next_part, next_part, sectionString, setSection, timeLeft, consoleLog }: thirdPageInterface) {

    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const moduleID = "1234"

    const thinking_time = 60;
    const [thinkingTimeLeft, setThinkingTimeLeft] = useState(thinking_time);
    const timerIntervalId = useRef<NodeJS.Timeout | null>(null)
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
    //     const session_id = sessionStorage.getItem("sessionID");
    //     try{
    //     const response =  fetch('https://labs.shl.com/svar-next-gen-frontend/save_fs_logs', {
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
    const updateQuestion = () => {
        set_next_part(next_part)
    };
    useEffect(() => {
        if (timerIntervalId.current != null) {
            return;
        }
        // const message = `[${new Date().toISOString()}] ` + "Candidate entered in Realtime Conversation Thinking Page ";
        // sendLogsToBackend([message]);
        consoleLog("Candidate entered in Realtime Conversation Thinking Page ")
        timerIntervalId.current = setInterval(() => {
            setThinkingTimeLeft((time) => {
                return time - 1
            });
        }, 1000)
    }, [])
    useEffect(() => {
        if (thinkingTimeLeft <= 0) {
            if (timerIntervalId.current != null) {
                clearInterval(timerIntervalId.current);
            }
            const messageArr = [`[${new Date().toISOString()}] ` + " Candidate exiting from Realtime Conversation Thinking Page",
            `[${new Date().toISOString()}] ` + " Candidate exiting from Realtime Conversation Thinking Page by THINKING TIME UP"];
            consoleLog(" Candidate exiting from Realtime Conversation Thinking Page")
            consoleLog(" Candidate exiting from Realtime Conversation Thinking Page by THINKING TIME UP")
            // sendLogsToBackend(messageArr).then(()=>{set_next_part(next_part);});
            

        }
    }, [thinkingTimeLeft]);
    useEffect(() => {
        if (timeLeft < 0) {

            const messageArr = [`[${new Date().toISOString()}] ` + " Candidate exiting from Realtime Conversation Thinking Page",
            `[${new Date().toISOString()}] ` + " Candidate exiting from Realtime Conversation Thinking Page by Total Assessment Page Time Up"];
            // sendLogsToBackend(messageArr).then(()=>{setSection("FS_Main");});
            consoleLog(" Candidate exiting from Realtime Conversation Thinking Page")
            consoleLog("Candidate exiting from Realtime Conversation Thinking Page by Total Assessment Page Time Up")
            

        }
    }, [timeLeft]);
    const instructionsArray = [
        { "title": "Verify the guest's reservation", "description": ["Ask for their full name", "Confirm the details of their stay (number of nights, planned check-out time)"] },
        { "title": "Enquire about room preferences", "description": ["Room type, Room location"] },
        { "title": "Ask about hotel amenities (Gym, Restaurant, Other services)", "description": [] },
        { "title": "Gather food preferences", "description": [] },
        { "title": "Check transportation service requirements", "description": [] },
        { "title": "Ask for valid ID they are carrying for check-in", "description": [] },
        // {"title":"Maintain order and flow, avoiding merging questions and staying on context","description":[]}
    ]

    return (
        <main className="flex h-full flex-col justify-center items-center p-4 ">
            <div className="w-[100%] flex-grow bg-white rounded-lg flex flex-col justify-between items-center ">
                <div className='w-full '>
                    {/* <h2 className="text-2xl font-semibold  text-left ">{sectionString}</h2> */}
                    <div className="w-full flex justify-between items-center mb-1 relative">
                        {/* <div> */}
                        <span className="text-2xl font-semibold  text-left max-w-[40%] ">{sectionString}</span>

                        {/* <span className='text-center text-2xl text-black-500 m-2 font-semibold' >0{formatTime(0)}</span> */}
                        <span className="absolute left-1/2 transform -translate-x-1/2 text-center text-2xl text-black-500 m-2 font-semibold">0{formatTime(timeLeft)}</span>
                        <button
                            onClick={onOpen}
                            className={`bg-orange-400 hover:bg-green-500  text-white font-semibold py-1 px-4 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 `}
                        > Exit Test </button>
                    </div>
                    <hr className=' border-slate-600 border-1	'></hr>
                    <div className='w-[100%] lg:w-[60%] mx-auto flex-col '>
                        <div className='font-medium mt-2 w-full text-center '>
                            Please read the guidelines below carefully.
                        </div>
                        <div className='font-medium w-full text-center '>
                            Your Conversation will automatically begin in:
                        </div>

                        <div className=' text-center text-2xl text-orange-500 m-2 font-semibold ml-6'  > 0{formatTime(thinkingTimeLeft)}</div>


                        {/* <div className='h-[10%]' ></div> */}

                        <div className='font-semibold my-2' >Role: Hotel Receptionist{ }</div>
                        <div className='font-semibold' >Guidelines: { }</div>

                        <div>
                            <ul className='list-disc pl-6'>
                                {instructionsArray.map((instruction, index) => (

                                    <li key={index}>
                                        <p className='' >{instruction["title"]}</p>
                                        <ul className='list-disc pl-6 ' key={index}>
                                            {instruction["description"].map((item_description, new_index) => {
                                                return <li key={new_index} className='text-semibold' >{item_description}</li>

                                            })}
                                        </ul>
                                    </li>
                                ))}
                            </ul>
                        </div>


                    </div>
                </div>
                <div className="flex-grow"></div>
                <button
                    className={`bg-gray-500 hover:bg-green-500  text-white font-semibold py-2 px-6 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 mt-3 `}
                    onClick={updateQuestion}
                >
                    Start Conversation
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
                                <Button color="primary" onPress={onClose}
                                    onClick={async() => {

                                        const messageArr = [`[${new Date().toISOString()}] ` + " Candidate exiting from Realtime Conversation Thinking Page",
                                        `[${new Date().toISOString()}] ` + " Candidate exiting from Realtime Conversation Thinking Page by CLICKING EXIT INTERVIEW"];
                                        // await sendLogsToBackend(messageArr); 
                                        consoleLog("Candidate exiting from Realtime Conversation Thinking Page");
                                        consoleLog(" Candidate exiting from Realtime Conversation Thinking Page by CLICKING EXIT INTERVIEW")
                                        
                                        setSection("PostInterview")
                                    }}  >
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