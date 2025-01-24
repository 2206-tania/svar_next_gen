"use client"
import { Dispatch, MutableRefObject, SetStateAction, useState } from "react";
import SSInstructions from "./instructions";
import SS_Main from "./main";


export default function SS({setSection, session_id, consoleLog, transitionMap, sectionString}:{setSection :Dispatch<SetStateAction<string>>, session_id :MutableRefObject<string | null>, consoleLog : (msg: string) => void , transitionMap:any, sectionString:string}){
    const [currentPart , setCurrentPart] = useState("instructions");
    // const sectionString = "Section F: Scene Speaks"
    if (currentPart == "instructions"){
        return  <SSInstructions sectionString={sectionString} setCurrentPart={setCurrentPart} setSection={setSection} consoleLog={consoleLog}/>
    }
    else {
        return <SS_Main sectionString={sectionString} setSection={setSection} session_id={session_id} consoleLog={consoleLog} transitionMap={transitionMap} />
    }
}