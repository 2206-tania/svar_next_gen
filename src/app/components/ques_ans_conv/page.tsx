'use client'
import { useState } from "react";
// import Custom_Conversation from "../fs_new/custom_conversation/page";
// import FS_SysReq from "./systemReq/page";
import Instructions from "../instructions/page";
import ConversationQuesAns from "./conv/page";
import FS_Instructions from "../fs_new/page";

export default function QuesAnsConversational({  session_id , setSection }) {

    const [selectedTopic, setSelectedTopic] = useState<number>(0);
    const [fs_part , set_fs_part] = useState("first_instructions");
    const [main_question_arr , set_main_question_arr] = useState();
    const sectionString = "Section E: Conversation" 
    if (fs_part == "first_instructions"){
        const first_part_instructions = "In this section, you will be provided with a context description that includes a role for you to act. You will engage in a conversation with another character described in the context. Based on the details provided, you must drive the conversation by framing and asking relevant questions. The questions that you will ask should gather information from the character and should align with the details provided in the context. The details in the description will guide you on what information to gather."
        // const first_part_instructions = `In this section, you will be provided with topics to speak about. For each topic, you will be provided with 3 cue questions to help you speak about the topic. Please note that these are just suggestions and you don't neccessarily need to answer these 3 suggested cue questions. You will have 30 seconds to think about the topic and 1 minute to speak about it. Please speak about the topic in as much detail and depth as you can for at least 45 seconds. You may take notes during preparation in order to structure your thoughts.`;

        return <Instructions instructions={first_part_instructions} audioPath="./LR/LR_1.mp3" sectionString={sectionString}  next_part="FS_Instructions" set_next_part={set_fs_part} />
    }
    if (fs_part == "FS_Instructions"){
        // const fsInstructions = `In this section, you will be provided with topics to speak about. For each topic, you will be provided with 3 cue questions to help you speak about the topic. Please note that these are just suggestions and you don't neccessarily need to answer these 3 suggested cue questions. You will have 30 seconds to think about the topic and 1 minute to speak about it. Please speak about the topic in as much detail and depth as you can for at least 45 seconds. You may take notes during preparation in order to structure your thoughts. Begin speaking on the topic when you see the message SPEAK NOW on the screen.`;
        const fsInstructions= "You must read the description provided to you carefully. You will have 1 minute to read the description and frame your questions based on the information given. You must start the conversation when prompted and start asking your questions. You must ensure that your questions cover all the details outlined in the context description to gather all the required information. You must avoid asking the questions that do not align with the description provided. You must ask one question at a time and wait for a response before proceeding to the next question. You must ask a maximum of eight questions. You may contact the recruiter if you have any questions about the assessment."
        const topics = [
            {'value':0, "Text" :"Random" , "sID":0 , "question_text":"" },
            {'value':1, "Text" :"Weekend", "sID":1 , "question_text":"What is your favorite way to spend a weekend?" },
            {'value':2, "Text" :"Recent Meal", "sID":2, "question_text":"Describe a memorable meal you had recently?" },
            {'value':3, "Text" :"Favourite Season", "sID":5, "question_text":"What is your favorite season?" },
          ]
        return <FS_Instructions instructions={fsInstructions} selectedTopic={selectedTopic} setSelectedTopic={setSelectedTopic} set_fs_part={set_fs_part} set_main_question_arr={set_main_question_arr} next_part="ConversationQuesAns" topics={topics} sectionString={sectionString} audioPath="./LR/LR_1.mp3"   />
    }
    else if(fs_part == "ConversationQuesAns"){
        return  <ConversationQuesAns  session_id ={session_id}  main_question_arr={main_question_arr} setSection={setSection} /> 
    }
    
}