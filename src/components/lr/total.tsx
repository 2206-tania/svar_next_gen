"use client"
import { Dispatch, MutableRefObject, SetStateAction, useState } from "react";
import LRInstructions from "./instructions";
import LR_Main from "./new_page";

export default function LR({setSection, session_id, consoleLog, transitionMap, sectionString}:{setSection :Dispatch<SetStateAction<string>>, session_id :MutableRefObject<string | null>, consoleLog : (msg: string) => void , transitionMap:any, sectionString:string}){
    const [currentPart , setCurrentPart] = useState("instructions");
    // const sectionString = "Section D: Listen and Repeat"
    if (currentPart == "instructions"){
        return  <LRInstructions sectionString={sectionString} setCurrentPart={setCurrentPart} setSection={setSection} consoleLog={consoleLog} />
    }
    else {
        return <LR_Main sectionString={sectionString} setSection={setSection} session_id={session_id} consoleLog={consoleLog} transitionMap={transitionMap} />
    }
}