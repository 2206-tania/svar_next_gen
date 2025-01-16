"use client"

import { Dispatch, SetStateAction, useEffect } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, useDisclosure } from "@nextui-org/react";

export default function LSInstructions({ sectionString, setCurrentPart, setSection, consoleLog }: { sectionString: string, setCurrentPart: Dispatch<SetStateAction<string>>, setSection: Dispatch<SetStateAction<string>>, consoleLog : (msg: string) => void }) {

    const guidelines : string[] = [
        "In this section, you will hear a story and then will be asked to narrate the story back in your own words.",
        "Please refrain from repeating the story as it is heard.",
        "You can listen to a story for a maximum of 2 times.",
        "You can only record once and there will be a maximum of 20 seconds to narrate the story. Press Record button to start recording.",
        "There will be a total of 3 stories in this section.",
        "Once you are done narrating a story, click Next to move ahead or the test will automatically move after 20 seconds.",
        "You are required to complete this section within 5 minutes."
      ];
      
    const { isOpen, onOpen , onOpenChange } = useDisclosure();


    const updateQuestion = () => {
        consoleLog("Candidate exiting from Listen and Summarize Instructions Page");
        consoleLog(" Candidate exiting from Listen and Summarize Instructions Page by CLICKING NEXT");
        setCurrentPart("question")
    };

       useEffect(()=>{
            consoleLog("Candidate entered in Listen and Summarize Instructions Page");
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
                                                consoleLog("Candidate exiting from Listen and Summarize Instructions Page");
                                                consoleLog(" Candidate exiting from Listen and Summarize Instructions Page by CLICKING EXIT INTERVIEW");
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