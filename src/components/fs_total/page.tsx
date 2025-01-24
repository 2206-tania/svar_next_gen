'use client'
import { Dispatch, MutableRefObject, SetStateAction, useEffect, useRef, useState } from "react";
import Custom_Conversation from "../fs_new/custom_conversation/page";
import FirstFSInstructions from "./instructions/first_page/page";
import SecondFSInstructions from "./instructions/second_page/page";
import ThirdFSInstructions from "./instructions/third_page/page";
import FS_Main_New from "../fs_new/custom_conversation/new_page";

export default function FS_Main({ session_id, setSection , consoleLog, transitionMap, sectionString}:{session_id : MutableRefObject<string | null> , setSection: Dispatch<SetStateAction<string>>, consoleLog : (msg: string) => void , transitionMap:any, sectionString: string}) {

    const [totalTimeLeft, setTotalTimeLeft] = useState(180);
    const mainTimerIntervalId = useRef<NodeJS.Timeout|null>(null);
    
    const [fs_part, set_fs_part] = useState("first_instructions");
    const [main_question_arr, set_main_question_arr] = useState<{
        value: number;
        sID: string;
        Text: string;
        question_text: string;
    }[]>([]);
    // const sectionString ="Section B: Dialogue Discovery";
    const randomTopicsRef = useRef<{
        value: number;
        sID: string;
        Text: string;
        question_text: string;
    }[]>([]);
    useEffect(()=>{
        if (randomTopicsRef.current.length ==0){
        const topics = [
            { 'value': 0, 'sID': '1', 'Text': 'Favourite Hobby', 'question_text': 'What is your hobby?' },
            { 'value': 5, 'sID': '6', 'Text': 'Favourite Season', 'question_text': 'What is your favorite season?' },
            { 'value': 1, 'sID': '2', 'Text': 'Favourite Weekend Activity', 'question_text': 'What is your favorite way to spend a weekend?' },  
            { 'value': 3, 'sID': '4', 'Text': 'Impactful Book', 'question_text': 'What is a book that has influenced you?' },
               { 'value': 4, 'sID': '5', 'Text': 'Skill to Master', 'question_text': 'What is a skill you would like to learn?' },
               { 'value': 2, 'sID': '3', 'Text': 'Recent Memorable Meal', 'question_text': 'Describe a memorable meal you had recently?' },
            ]
        // const randomTopics =  topics.sort(() => Math.random() - 0.5).slice(0, 6);
        randomTopicsRef.current = topics; 
    }
    },[]);
    useEffect(()=>{
        if(mainTimerIntervalId.current ==null && fs_part == "second_instructions"){
        mainTimerIntervalId.current = setInterval(()=>{
            setTotalTimeLeft((time)=>{   return time-1});
        }, 1000 );
    }
    },[fs_part])

    if (fs_part == "first_instructions") {
        return <FirstFSInstructions setSection={setSection} sectionString={sectionString} next_part="second_instructions" set_next_part={set_fs_part} consoleLog={consoleLog}  />
    }
    if (fs_part == "second_instructions") {
        return <SecondFSInstructions setSection={setSection} sectionString={sectionString} next_part="third_instructions" set_next_part={set_fs_part} topics={randomTopicsRef.current} set_main_question_arr={set_main_question_arr} totalTimeLeft={totalTimeLeft} consoleLog={consoleLog}  />
    }
    else if (fs_part == "third_instructions"){
        return <ThirdFSInstructions setSection={setSection} set_next_part={set_fs_part} next_part="Custom_Conversation" sectionString={sectionString} totalTimeLeft={totalTimeLeft} consoleLog={consoleLog} main_question_arr={main_question_arr} />
    }
    else if (fs_part == "Custom_Conversation") {
        const startLines:any = {
            "1":"Tell me about your favorite hobby or activity you enjoy in your free time.", 
        }
        // return <Custom_Conversation session_id={session_id} main_question_arr={main_question_arr} setSection={setSection} totalTimeLeft={totalTimeLeft} consoleLog={consoleLog}  transitionMap={transitionMap} />
        return <FS_Main_New sectionString={sectionString} session_id={session_id} main_question_arr={main_question_arr} setSection={setSection} timeLeft={totalTimeLeft} consoleLog={consoleLog}  transitionMap={transitionMap} startLines={startLines} />

    }

}