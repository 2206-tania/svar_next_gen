"use client"

import { Dispatch, SetStateAction, useEffect } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, useDisclosure } from "@nextui-org/react";

export default function SSInstructions({ sectionString, setCurrentPart, setSection, consoleLog }: { sectionString: string, setCurrentPart: Dispatch<SetStateAction<string>>, setSection: Dispatch<SetStateAction<string>>, consoleLog : (msg: string) => void }) {

    const guidelines : string[] = [
        "In this section, you will be shown an image depicting a situation.",
        "You need to describe the displayed image in detail.",
        "Once you press the Record button, you will have 20 seconds to describe details of the image before the next image is automatically displayed.",
        "Once you are done recording, you may click Next to move to the subsequent image.",
        "There will be a total of 3 questions in this section.",
        "You are required to complete this section within 3 minutes."
      ];
      
      const { isOpen, onOpen , onOpenChange } = useDisclosure();


    const updateQuestion = () => {
        consoleLog("Candidate exiting from Scene Speaks Instructions Page");
        consoleLog(" Candidate exiting from Scene Speaks Instructions Page by CLICKING NEXT");
        setCurrentPart("question")
    };
    useEffect(()=>{
        consoleLog("Candidate entered in Scene Speaks Instructions Page");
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
                                                consoleLog("Candidate exiting from Scene Speaks Instructions Page");
                                                consoleLog(" Candidate exiting from Scene Speaks Instructions Page by CLICKING EXIT INTERVIEW");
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