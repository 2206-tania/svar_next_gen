"use client"

import { Dispatch, SetStateAction, useEffect, useRef, useState } from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, useDisclosure } from "@nextui-org/react";
import { ToastContainer, toast } from "react-toastify";


interface thirdPageInterface {
    next_part: string,
    set_next_part: Dispatch<SetStateAction<string>>,
    sectionString: string,
    setSection: Dispatch<SetStateAction<string>>,
    totalTimeLeft: number,
    consoleLog : (msg: string) => void,
    main_question_arr :any[]
}

export default function ThirdFSInstructions({ set_next_part, next_part, sectionString, setSection , totalTimeLeft, consoleLog, main_question_arr }: thirdPageInterface) {

    const { isOpen, onOpen , onOpenChange } = useDisclosure();

    const thinking_time = 60;
    const [timeLeft, setTimeLeft] = useState(thinking_time);
    const timerIntervalId = useRef<NodeJS.Timeout | null>(null)
    const formatTime = (seconds: number) => {

        if (seconds < 0) {
            seconds = 0;
        }
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    const updateQuestion = () => {
        consoleLog("Candidate exiting from Dialogue Discovery Thinking Page ");
         consoleLog("Candidate exiting from Dialogue Discovery Thinking Page Page by CLICKING NEXT");
        set_next_part(next_part)
    };
    useEffect(() => {
        if (timerIntervalId.current != null) {
            return;
        }
        consoleLog("Candidate entered in Dialogue Discovery Thinking Page ")
        timerIntervalId.current = setInterval(() => {
            setTimeLeft((time) => {
                return time - 1
            });
        }, 1000)
    }, [])
    useEffect(() => {
        if(timeLeft ==15){
            toast("Your have less than 15 seconds for this section. ")
        }
        if (timeLeft <= 0) {
            consoleLog(" Candidate exiting from Dialogue Discovery Thinking Page")
            consoleLog(" Candidate exiting from Dialogue Discovery Thinking Page by THINKING TIME UP")
            if (timerIntervalId.current != null) {
                clearInterval(timerIntervalId.current);
            }
            set_next_part(next_part);

        }
    }, [timeLeft])
    const instructionsArray = [
        { "title": "Your chosen topics: ", "description": [main_question_arr[0]["Text"] ] },
    ];
    useEffect(()=>{
        if(totalTimeLeft < 0){
            consoleLog(" Candidate exiting from Dialogue Discovery Thinking Page")
            consoleLog("Candidate exiting from Dialogue Discovery Thinking Page by Total Assessment Page Time Up")
            
            setSection("RS");
        }
    },[totalTimeLeft])

    return (
        <main className="flex h-full flex-col justify-center items-center px-2 ">
            <div className="w-[100%] flex-grow bg-white rounded-lg flex flex-col justify-between items-center overflow-y-auto ">
                <div className='w-full '>
                    <div className="w-full flex justify-between items-center p-2 relative">
                        <span className="text-2xl font-semibold  text-left max-w-[40%] ">{sectionString}</span>

                        <span className={`absolute left-1/2 transform -translate-x-1/2 text-center text-2xl  ${timeLeft<=15? "text-red-500": "text-black-500"} m-2 font-semibold`}>0{formatTime(totalTimeLeft)}</span>
                        <button
                        onClick={onOpen}
                            className={`bg-orange-400 hover:bg-green-500  text-white font-semibold py-1 px-4 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 `}
                        > Exit Test </button>
                    </div>
                    <hr className=' border-slate-600 border-1	'></hr>
                    <div className='w-[100%] lg:w-[60%] mx-auto flex-col '>
                    <ToastContainer
                    pauseOnHover
                    closeOnClick
                    draggable
                />
                        <div className='font-semibold text-lg mt-2 w-full text-center '>
                        Prepare for your conversation
                        </div>
                        <div className='font-medium w-full text-center mt-2 '>
                            Take a moment to gather your thoughts. Your conversation will begin in:
                        </div>

                        <div className=' text-center text-2xl text-orange-500 m-2 font-semibold ml-6'  > 0{formatTime(timeLeft)}</div>




                        <div>
                            <ul className=' pl-6'>
                                {instructionsArray.map((instruction, index) => (

                                    <li key={index}>
                                        <p className='' >{instruction["title"]}</p>
                                        <ul className='list-disc pl-6 ' key={index}>
                                            {instruction["description"].map((item_description, new_index) => {
                                                return <li key={new_index} className='font-semibold' >{item_description}</li>

                                            })}
                                        </ul>
                                    </li>
                                ))}
                            </ul>
                            
                        </div>
                        <div className='text-justify mt-8 ml-6 '>
                            Click on &quot;Start Conversation&quot; to skip the preparation time.
                            </div>


                    </div>
                </div>
                <div className="flex-grow"></div>
                <button
                    className={`bg-gray-500 hover:bg-green-500  text-white font-semibold py-2 px-6 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 mt-3 mb-4`}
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
                                            <Button color="primary" onPress={onClose} onClick={() => {
                                                consoleLog("Candidate exiting from Dialogue Discovery Thinking Page");
                                        consoleLog(" Candidate exiting from Dialogue Discovery Thinking Page by CLICKING EXIT INTERVIEW")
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