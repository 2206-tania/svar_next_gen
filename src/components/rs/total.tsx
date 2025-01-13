"use client"
import { Dispatch, MutableRefObject, SetStateAction, useState } from "react";
import RSInstructions from "./instructions";
import RS_Main from "./new_page";

export default function RS({setSection , session_id}:{setSection :Dispatch<SetStateAction<string>>, session_id :MutableRefObject<string | null>}){
    const [currentPart , setCurrentPart] = useState("instructions");
    const sectionString = "Section C: Read and Speak"
    if (currentPart == "instructions"){
        return  <RSInstructions sectionString={sectionString} setCurrentPart={setCurrentPart} setSection={setSection} />
    }
    else {
        return <RS_Main sectionString={sectionString} setSection={setSection} session_id={session_id} />
    }
}