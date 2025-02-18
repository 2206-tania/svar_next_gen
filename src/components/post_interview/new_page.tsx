import { Dispatch, SetStateAction } from "react";
import ModernPostInterviewFeedbackForm from "./new_feedback";

export default function PostInterview({postInterviewStage, setPostInterviewStage, consoleLog}:{postInterviewStage:string, setPostInterviewStage: Dispatch<SetStateAction<string>>, consoleLog:(msg: string) => void}) {
    return (
        <main className="flex  h-full flex-col justify-center items-center  p-4">
            <div className=" w-[100%] h-full p-4 bg-white rounded-lg   flex flex-col justify-between items-center">
                {/* <div className="bg-white shadow-md rounded-lg p-8 max-w-md w-full"> */}
                { postInterviewStage == "feedback"?
                    <div className=" flex flex-col justify-center items-center ">
                
                  <ModernPostInterviewFeedbackForm setPostInterviewStage ={setPostInterviewStage} consoleLog={consoleLog}/> 
                
                </div>
                :
                <div className=" flex flex-col justify-center items-center h-full">
                <h1 className="text-2xl font-bold text-center mb-4">Thank You!</h1>
                <p className="text-center font-semibold text-gray-600 mb-6">
                    Your assessment has been successfully completed. We appreciate your time and effort.
                </p>
                
                
                </div>
                }
            </div>
        </main>
    )
}