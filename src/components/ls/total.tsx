"use client"
import { Dispatch, MutableRefObject, SetStateAction, useState } from "react";
import LSInstructions from "./instructions/first";
import LS_Main from "./new_page";


export default function LS({setSection, session_id, consoleLog}:{setSection :Dispatch<SetStateAction<string>>, session_id :MutableRefObject<string | null>, consoleLog : (msg: string) => void}){
    const [currentPart , setCurrentPart] = useState("instructions");
    const sectionString = "Section E: Listen and Summarize"
    if (currentPart == "instructions"){
        return  <LSInstructions sectionString={sectionString} setCurrentPart={setCurrentPart} setSection={setSection} consoleLog={consoleLog} />
    }
    else {
        return <LS_Main sectionString={sectionString} setSection={setSection} session_id={session_id} consoleLog={consoleLog} />
    }
}