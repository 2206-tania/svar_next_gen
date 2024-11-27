'use client'
import { useState } from "react";
import Custom_Conversation from "../fs_new/custom_conversation/page";
import FS_Instructions from "../fs_new/page";
import FS_SysReq from "./systemReq/page";
import Instructions from "../instructions/page";

export default function FS_Main({ section, setSection, session_id }: { section: any, setSection: any, session_id: any }) {

    const [selectedTopic, setSelectedTopic] = useState<number>(0);
    const [fs_part , set_fs_part] = useState("FS_Instructions");
    const [main_question_arr , set_main_question_arr] = useState();
    
    if (fs_part == "first_instructions"){
        const first_part_instructions = "FS Instructions "
        return <Instructions instructions={first_part_instructions} audioPath="./LR/LR_1.mp3" sectionString="Section D: Free Speech" session_id={session_id} setSection={setSection} next_part="FS_Instructions" set_next_part={set_fs_part} />
    }
    if (fs_part == "FS_Instructions"){
        return <FS_Instructions    session_id ={session_id} selectedTopic={selectedTopic} setSelectedTopic={setSelectedTopic} set_fs_part={set_fs_part} set_main_question_arr={set_main_question_arr} />
    }
    else if(fs_part == "Custom_Conversation"){
        return  <Custom_Conversation  section={section} setSection={setSection} session_id ={session_id}  main_question_arr={main_question_arr} /> 
    }
    // else if (fs_part == "FS_SysReq"){
    //     return <FS_SysReq  session_id ={session_id} set_fs_part={set_fs_part} />
    // }
}