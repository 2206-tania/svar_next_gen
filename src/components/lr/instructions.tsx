"use client"

import { Dispatch, SetStateAction, useEffect } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, useDisclosure } from "@nextui-org/react";

export default function LRInstructions({ sectionString, setCurrentPart, setSection , consoleLog}: { sectionString: string, setCurrentPart: Dispatch<SetStateAction<string>>, setSection: Dispatch<SetStateAction<string>>, consoleLog : (msg: string) => void }) {
    const { isOpen, onOpen , onOpenChange } = useDisclosure();
    const guidelines = [
        "In this section, you will listen to a sentence and then record yourself repeating the sentence.",
        "Once the test begins, there will be a speaker icon on the screen that you can press to listen to the sentence.",
        "You can listen to a sentence for maximum 2 times.",
        "You will only have one chance to record the sentence, so you can practice before you record it.",
        "Once recording starts, you will have maximum of 10 seconds to repeat the sentence.",
        "There will be a total of 3 sentences in this section and you can listen a sentence for maximum 2 times.",
        "You are required to complete this section within 2 minutes.",
        // "Click Next button, once you are done recording to move to the next sentence.",
    ]


    const updateQuestion = () => {
        // set_next_part(next_part);
        consoleLog("Candidate exiting from Listen and Repeat Instructions Page");
        consoleLog(" Candidate exiting from Listen and Repeat Instructions Page by CLICKING NEXT");
                setCurrentPart("question")
    };
    useEffect(()=>{
        consoleLog("Candidate entered in Listen and Repeat Instructions Page");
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
                                            <Button color="primary" onPress={onClose} onClick={() => {
                                                consoleLog("Candidate exiting from Listen and Repeat Instructions Page");
                                                consoleLog(" Candidate exiting from Listen and Repeat Instructions Page by CLICKING EXIT INTERVIEW");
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