"use client"
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, useDisclosure } from "@nextui-org/react";


interface secondInstructionsInterface {
    sectionString: string,
    next_part: string,
    set_next_part: Dispatch<SetStateAction<string>>,
    setSection: Dispatch<SetStateAction<string>>,
    topics: {
        value: number;
        sID: string;
        Text: string;
        question_text: string;
    }[],
     set_main_question_arr: Dispatch<SetStateAction<{
        value: number;
        sID: string;
        Text: string;
        question_text: string;
    }[]>>,
    totalTimeLeft: number,
    consoleLog : (msg: string) => void
}

export default function SecondFSInstructions({ sectionString, next_part, set_next_part, topics, set_main_question_arr, setSection, totalTimeLeft, consoleLog }: secondInstructionsInterface) {


    const [selectedTopicsArray, setSelectedTopicsArray] = useState<number[]>([]);
    const { isOpen, onOpen , onOpenChange } = useDisclosure();


    const updateQuestion = () => {
        if (selectedTopicsArray.length <1) {
            toast("Choose a topic first.")
            return;
        }
        consoleLog("Dialogue Discovery: Selected topics are: "+ JSON.stringify(topics[selectedTopicsArray[0]]));
        consoleLog("Candidate exiting from Dialogue Discovery Second Instructions Page ");
         consoleLog("Candidate exiting from Dialogue Discovery Second Instructions Page by CLICKING NEXT");
        
        set_next_part(next_part)
    };
    const formatTime = (seconds: number) => {

        if (seconds < 0) {
            seconds = 0;
        }
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    useEffect(()=>{
        set_main_question_arr(selectedTopicsArray.map((ind)=>{return topics[ind];}))
    },[selectedTopicsArray])

    useEffect(()=>{
        if (totalTimeLeft ==15){
            toast("Your have less than 15 seconds for this section. ");
        }
        if(totalTimeLeft< 0){
            consoleLog("Candidate exiting from Dialogue Discovery Second Instructions Page ");
             consoleLog("Candidate exiting from Dialogue Discovery Second Instructions Page by Assessment Page Time Up");
            setSection("RS");
        }
    },[totalTimeLeft]);

    useEffect(()=>{
        consoleLog("Candidate entered in Dialogue Discovery Second Instructions Page Choosing Topics ");
    },[])

    return (
        <main className="flex-grow flex h-full flex-col justify-center items-center px-2">
            <div className="w-[100%] h-full bg-white rounded-lg flex flex-col justify-between items-center">
                <div className='w-full'>
                    {/* <h2 className="text-2xl font-semibold  text-left ">{sectionString}</h2> */}

                    <div className="w-full flex justify-between items-center p-2 relative">
                        {/* <div> */}
                        <span className="text-2xl font-semibold  text-left max-w-[40%] ">{sectionString}</span>

                        {/* <span className='text-center text-2xl text-black-500 m-2 font-semibold' >0{formatTime(0)}</span> */}
                        <span className={`absolute left-1/2 transform -translate-x-1/2 text-center text-2xl  ${totalTimeLeft<=15? "text-red-500": "text-black-500"} m-2 font-semibold`}>0{formatTime(totalTimeLeft)}</span>                        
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
                            Please select a topic of interest for conversation.
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2  ">
                            {topics.map((item, index) => {
                                return (
                                    <div
                                        key={index}
                                        // onClick={() => {
                                        //     if (selectedTopicsArray.includes(index)){
                                        //         setSelectedTopicsArray((arr)=>(arr.filter((item)=>{return item!=index})))
                                        //         return ;
                                        //     }
                                        //     else if( selectedTopicsArray.length >=2 ){
                                        //         toast("Unselect any topic among selected topics first.");
                                        //         return;
                                        //     }
                                        //     else {
                                        //         setSelectedTopicsArray((arr)=>([...arr, index]));
                                        //     }
                                        // }}
                                        onClick ={()=>{
                                            if(index !=0){
                                                return;
                                            }
                                            setSelectedTopicsArray([index]);
                                            // set_main_question_arr([item]);
                                        }}
                                        className={` p-2 m-2  rounded-lg text-center cursor-pointer transition-all duration-300 flex justify-center items-center
          ${selectedTopicsArray.includes(index) ? "bg-green-400 shadow-2xl ring-4 ring-green-300" : "bg-gray-200"}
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
                            Upon clicking &quot;Next&quot; you will have 60 seconds of preparation time before the conversation starts automatically
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex-grow"></div>
                <button
                    className={`bg-gray-500 hover:bg-green-500  text-white font-semibold py-2 px-6 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 mt-4 mb-4 `}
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
                                            <Button color="primary" onPress={onClose} onClick={() => {
                                                consoleLog("Candidate exiting from Dialogue Discovery Second Instructions Page ");
                                                consoleLog("Candidate exiting from Dialogue Discovery Second Instructions Page by CLICKING EXIT INTERVIEW");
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