'use client'
import { Dispatch, MutableRefObject, SetStateAction, useEffect, useRef, useState } from "react";
import Custom_Conversation from "../fs_new/custom_conversation/page";
import FS_Instructions from "../fs_new/page";
// import FS_SysReq from "./systemReq/page";
import Instructions from "../instructions/page";
import FirstFSInstructions from "./instructions/first_page/page";
import SecondFSInstructions from "./instructions/second_page/page";
import ThirdFSInstructions from "./instructions/third_page/page";

export default function FS_Main({ session_id, setSection }:{session_id : MutableRefObject<string | null> , setSection: Dispatch<SetStateAction<string>>}) {


    const [fs_part, set_fs_part] = useState("first_instructions");
    const [main_question_arr, set_main_question_arr] = useState<{
        value: number;
        sID: string;
        Text: string;
        question_text: string;
    }[]>([]);
    const sectionString ="Section B: Dialogue Discovery";
    const randomTopicsRef = useRef<{
        value: number;
        sID: string;
        Text: string;
        question_text: string;
    }[]>([]);
    useEffect(()=>{
        if (randomTopicsRef.current.length ==0){
        const topics = [{ 'value': 0, 'sID': '1', 'Text': 'Favourite Weekend Activity', 'question_text': 'What is your favorite way to spend a weekend?' },
             { 'value': 1, 'sID': '2', 'Text': 'Recent Memorable Meal', 'question_text': 'Describe a memorable meal you had recently?' },
              { 'value': 2, 'sID': '3', 'Text': 'Impactful Book', 'question_text': 'What is a book that has influenced you?' },
               { 'value': 3, 'sID': '4', 'Text': 'Skill to Master', 'question_text': 'What is a skill you would like to learn?' },
               { 'value': 4, 'sID': '5', 'Text': 'Favourite Season', 'question_text': 'What is your favorite season?' },
                { 'value': 5, 'sID': '6', 'Text': 'Dream Travel Destination', 'question_text': 'If you could travel anywhere in the world, where would you go?' }, 
                // { 'value': 6, 'sID': '7', 'Text': 'What is a hobby you enjoy ?', 'question_text': 'What is a hobby you enjoy ?' }, 
                // { 'value': 7, 'sID': '8', 'Text': 'What is your favorite type of music ?', 'question_text': 'What is your favorite type of music ?' },
                //  { 'value': 8, 'sID': '9', 'Text': 'What is a goal you have set for yourself this year?', 'question_text': 'What is a goal you have set for yourself this year?' }, 
                //  { 'value': 9, 'sID': '10', 'Text': 'What is your favorite way to stay active?', 'question_text': 'What is your favorite way to stay active?' }, 
                //  { 'value': 10, 'sID': '11', 'Text': 'Can you tell me about a time when you overcame a challenge?', 'question_text': 'Can you tell me about a time when you overcame a challenge?' },
            //  { 'value': 11, 'sID': '12', 'Text': 'What is your favorite childhood memory?', 'question_text': 'What is your favorite childhood memory?' }, { 'value': 12, 'sID': '13', 'Text': 'If you could meet any historical figure, who would it be ?', 'question_text': 'If you could meet any historical figure, who would it be ?' }, { 'value': 13, 'sID': '14', 'Text': 'What is a tradition you enjoy in your culture?', 'question_text': 'What is a tradition you enjoy in your culture?' }, { 'value': 14, 'sID': '15', 'Text': 'What is a personal achievement you are proud of?', 'question_text': 'What is a personal achievement you are proud of?' }, { 'value': 15, 'sID': '16', 'Text': "What is a place you've visited that left a lasting impression on you ?", 'question_text': "What is a place you've visited that left a lasting impression on you ?" }, { 'value': 16, 'sID': '17', 'Text': "What is a hobby you've always wanted to try?", 'question_text': "What is a hobby you've always wanted to try?" }, { 'value': 17, 'sID': '18', 'Text': 'What is a significant event in your life that shaped who you are today?', 'question_text': 'What is a significant event in your life that shaped who you are today?' }, { 'value': 18, 'sID': '19', 'Text': 'What is a cause that you feel strongly about ?', 'question_text': 'What is a cause that you feel strongly about ?' }, { 'value': 19, 'sID': '20', 'Text': 'What is a dream you have for the future?', 'question_text': 'What is a dream you have for the future?' }
        ]
        const randomTopics =  topics.sort(() => Math.random() - 0.5).slice(0, 6);
        randomTopicsRef.current = randomTopics; 
    }
    },[])

    if (fs_part == "first_instructions") {
        // const first_part_instructions = "FS Instructions "
        // const first_part_instructions = `In this section, you will be provided with topics to speak about. For each topic, you will be provided with 3 cue questions to help you speak about the topic. Please note that these are just suggestions and you don't neccessarily need to answer these 3 suggested cue questions. You will have 30 seconds to think about the topic and 1 minute to speak about it. Please speak about the topic in as much detail and depth as you can for at least 45 seconds. You may take notes during preparation in order to structure your thoughts.`;
        // const first_part_instructions = `In this section, you will be given general topics to speak about. You will have 1 minute to speak about the topic. Please speak in detail, providing as much depth and clarity as possible for at least 45 seconds.`
        const first_part_instructions = `In this section, you will be given general topics to speak about. You will have 1 minute to speak about the topic. Please speak in detail, providing as much depth and clarity as possible for at least 45 seconds. You will also be asked few subsequent questions on each topic.`
        // return <Instructions instructions={first_part_instructions} audioPath="/t1/FS/FS_0.mp3" sectionString={sectionString} next_part="FS_Instructions" set_next_part={set_fs_part} />
        return <FirstFSInstructions setSection={setSection} sectionString={sectionString} next_part="second_instructions" set_next_part={set_fs_part} />
    }
    if (fs_part == "second_instructions") {
        // const fsInstructions = `In this section, you will be provided with topics to speak about. For each topic, you will be provided with 3 cue questions to help you speak about the topic. Please note that these are just suggestions and you don't neccessarily need to answer these 3 suggested cue questions. You will have 30 seconds to think about the topic and 1 minute to speak about it. Please speak about the topic in as much detail and depth as you can for at least 45 seconds. You may take notes during preparation in order to structure your thoughts. Begin speaking on the topic when you see the message SPEAK NOW on the screen.`;
        const fsInstructions = `Please select 2 topics from the provided dropdown menu. You will be asked questions on that topic after speaking.

You should answer questions clearly and directly without deviating from the topic.

You should have 30 seconds of thinking time for each topic and no thinking time for the subsequent questions asked on that topic.

You should avoid long pauses and irrelevant questions during the assessment.`
        // const topics = [
        //     // {'value':0, "Text" :"Random" , "sID":0 , "question_text":"" },
        //     {'value':1, "Text" :"Weekend", "sID":1 , "question_text":"What is your favorite way to spend a weekend?" },
        //     {'value':2, "Text" :"Recent Meal", "sID":2, "question_text":"Describe a memorable meal you had recently?" },
        //     {'value':3, "Text" :"Favourite Season", "sID":5, "question_text":"What is your favorite season?" },
        //   ].
        
        // return <FS_Instructions section="FS_Main" instructions={fsInstructions} set_fs_part={set_fs_part} set_main_question_arr={set_main_question_arr} next_part="Custom_Conversation" topics={randomTopicsRef.current } sectionString={sectionString} audioPath="/t1/FS/FS_1.mp3" />
        return <SecondFSInstructions setSection={setSection} sectionString={sectionString} next_part="third_instructions" set_next_part={set_fs_part} topics={randomTopicsRef.current} set_main_question_arr={set_main_question_arr} />
    }
    else if (fs_part == "third_instructions"){
        return <ThirdFSInstructions setSection={setSection} set_next_part={set_fs_part} next_part="Custom_Conversation" sectionString={sectionString} />
    }
    else if (fs_part == "Custom_Conversation") {
        return <Custom_Conversation session_id={session_id} main_question_arr={main_question_arr} setSection={setSection} />
    }

}