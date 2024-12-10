'use client'
import { useState } from "react";
import Custom_Conversation from "../fs_new/custom_conversation/page";
import FS_Instructions from "../fs_new/page";
// import FS_SysReq from "./systemReq/page";
import Instructions from "../instructions/page";

export default function FS_Main({  session_id , setSection}) {

    const [selectedTopic, setSelectedTopic] = useState<number>(0);
    const [fs_part , set_fs_part] = useState("first_instructions");
    const [main_question_arr , set_main_question_arr] = useState();
    
    if (fs_part == "first_instructions"){
        // const first_part_instructions = "FS Instructions "
        // const first_part_instructions = `In this section, you will be provided with topics to speak about. For each topic, you will be provided with 3 cue questions to help you speak about the topic. Please note that these are just suggestions and you don't neccessarily need to answer these 3 suggested cue questions. You will have 30 seconds to think about the topic and 1 minute to speak about it. Please speak about the topic in as much detail and depth as you can for at least 45 seconds. You may take notes during preparation in order to structure your thoughts.`;
        const first_part_instructions = `In this section, you will be given general topics to speak about. You will have 1 minute to speak about the topic. Please speak in detail, providing as much depth and clarity as possible for at least 45 seconds.`
        return <Instructions instructions={first_part_instructions} audioPath="./LR/LR_1.mp3" sectionString="Section D: Free Speech"   next_part="FS_Instructions" set_next_part={set_fs_part} />
    }
    if (fs_part == "FS_Instructions"){
        // const fsInstructions = `In this section, you will be provided with topics to speak about. For each topic, you will be provided with 3 cue questions to help you speak about the topic. Please note that these are just suggestions and you don't neccessarily need to answer these 3 suggested cue questions. You will have 30 seconds to think about the topic and 1 minute to speak about it. Please speak about the topic in as much detail and depth as you can for at least 45 seconds. You may take notes during preparation in order to structure your thoughts. Begin speaking on the topic when you see the message SPEAK NOW on the screen.`;
        const fsInstructions = `You can select a topic of your choice from the dropdown menu.

You will be asked questions related to the selected topic.

You must ensure that your response is clear and directly answers the specific questions asked without deviating from the topic.

You should begin speaking immediately after the question is asked, as no preparation time is provided.

You should avoid taking long pauses while answering the questions.

You must ensure that you do not ask any irrelevant questions during the assessment.

You may contact the recruiter if you have any questions about the assessment.`
        const topics = [
            {'value':0, "Text" :"Random" , "sID":0 , "question_text":"" },
            {'value':1, "Text" :"Weekend", "sID":1 , "question_text":"What is your favorite way to spend a weekend?" },
            {'value':2, "Text" :"Recent Meal", "sID":2, "question_text":"Describe a memorable meal you had recently?" },
            {'value':3, "Text" :"Favourite Season", "sID":5, "question_text":"What is your favorite season?" },
          ]
        return <FS_Instructions instructions={fsInstructions} selectedTopic={selectedTopic} setSelectedTopic={setSelectedTopic} set_fs_part={set_fs_part} set_main_question_arr={set_main_question_arr} next_part="Custom_Conversation" topics={topics} sectionString="Section D: Free Speech" audioPath="./LR/LR_1.mp3"   />
    }
    else if(fs_part == "Custom_Conversation"){
        return  <Custom_Conversation  session_id ={session_id}  main_question_arr={main_question_arr} setSection={setSection} /> 
    }
    
}