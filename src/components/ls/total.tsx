"use client"
import { Dispatch, MutableRefObject, SetStateAction, useState } from "react";
import LSInstructions from "./instructions/first";
import LS_Main from "./new_page";


export default function LS({setSection, session_id, consoleLog, transitionMap, sectionString}:{setSection :Dispatch<SetStateAction<string>>, session_id :MutableRefObject<string | null>, consoleLog : (msg: string) => void , transitionMap:any, sectionString:string}){
    const [currentPart , setCurrentPart] = useState("instructions");
    // const sectionString = "Section E: Listen and Summarize"
    if (currentPart == "instructions"){
        return  <LSInstructions sectionString={sectionString} setCurrentPart={setCurrentPart} setSection={setSection} consoleLog={consoleLog} />
    }
    else {
        return <LS_Main sectionString={sectionString} setSection={setSection} session_id={session_id} consoleLog={consoleLog} transitionMap={transitionMap}  />
    }
}