'use client'
import {  Dispatch, MutableRefObject, SetStateAction, useEffect, useRef, useState } from "react";
import ConversationQuesAns from "./conv/page";
import SecondInstructions from "./instructions/second_page/page";
import ThinkingPage from "./instructions/third_page/page";
import FirstInstructions from "./instructions/first_page/page";

export default function QuesAnsConversational({ session_id, setSection, fs_part, set_fs_part, consoleLog , transitionMap, sectionString}:{ session_id:MutableRefObject<string | null>, setSection:Dispatch<SetStateAction<string>>, fs_part:string, set_fs_part:Dispatch<SetStateAction<string>>, consoleLog : (msg: string) => void , transitionMap:any, sectionString:string }) {

    const [main_question_arr, set_main_question_arr] = useState<{
        value: number;
        sID: number;
        Text: string;
        bot_description: string;
        bot_role: string;
        candidate_description: string;
    }[]>([]);

    const instructionsArray :any= { "1": [
        { "title": "Verify the guest's reservation", "description": ["Ask for their full name", "Confirm the details of their stay (number of nights, planned check-out time)"] },
        { "title": "Enquire about room preferences", "description": ["Room type, Room location"] },
        { "title": "Ask about hotel amenities (Gym, Restaurant, Other services)", "description": [] },
        { "title": "Gather food preferences", "description": [] },
        { "title": "Check transportation service requirements", "description": [] },
        { "title": "Ask for valid ID they are carrying for check-in", "description": [] },
        // {"title":"Maintain order and flow, avoiding merging questions and staying on context","description":[]}
    ],
    "2":[
        { "title": "Gather customer details", "description": ["Ask for the customer's name", "Inquire about the type of order (delivery or pick-up)", "Ask for the delivery address"] },
        { "title": "Gather order specific details", "description": ["Type and size of the pizza", "Toppings for the pizza", "Ask if they would like to add any drinks"] },
        { "title": "Clarify payment mode", "description": ["Clarify the payment method the customer will use"] }
    ]
}

    const [timeLeft, setTimeLeft] = useState(240);
    const mainTimerIntervalId = useRef<NodeJS.Timeout|null>(null);

    useEffect(()=>{
        if(mainTimerIntervalId.current ==null && fs_part == "SecondInstructions"){
        mainTimerIntervalId.current = setInterval(()=>{
            setTimeLeft((time)=>{   return time-1});
        }, 1000 );
    }
    },[fs_part])


    // const sectionString = "Section A: Realtime Conversation"
    if (fs_part == "first_instructions") {
        
       return <FirstInstructions sectionString={sectionString} next_part="SecondInstructions" set_next_part={set_fs_part} setSection={setSection} timeLeft={timeLeft} consoleLog={consoleLog}  />
    }
    if (fs_part == "SecondInstructions") {
    
const topics = [
    {'value': 0, "sID": 1, "Text": 'Hotel Receptionist', 'bot_description': "Your name is Alex Morgan, and you are checking into Hotel Vista Grand for a business trip. You have a reservation under your name for a three-night stay, with check-in scheduled for today and a planned check-out time of 11:00 AM on your departure day. You specifically requested a quiet room on a higher floor with a good view. You like Italian and chinese food. You are also interested in information about the hotel's gym, restaurant, and any other amenities available to guests. Additionally, you would like to know about nearby dining options and transportation services for exploring the city in your free time. You are carrying your passport ID for verification. Upon arrival, you will speak with the receptionist, to finalize your check-in.", 'bot_role': 'hotel guest', 'candidate_description': 'You are Emily, a hotel receptionist at Hotel Vista Grand. You will be having a chat with a guest checking into the hotel. Your objective is to verify the guest’s reservation by asking for their full name and confirming the details of their stay, which includes the number of nights and the planned check-out time. You must enquire about any specific room preferences, such as room type or location. Ask which hotel amenities they would like information about, such as the gym, restaurant, or other services. Gather details about their food preferences and check if they require any transportation services during their stay. Finally, ask which valid ID they are carrying for identification for the check-in process. You will have to frame and ask eight questions given the context to you. You must ask one question at a time and avoid merging multiple questions into a single query. You should try to maintain an order in the flow of the conversation. You should ensure that all questions are relevant to the scenario provided to you, sticking strictly to the context and avoiding any unnecessary or unrelated enquiries.' },
    {'value': 1, "sID": 2, "Text": "Pizza Shop Cashier", 'bot_description': 'Your name is Peter, and you are calling Pizza Grill to place an order for home delivery. You are ordering a large pepperoni pizza with extra cheese and mushrooms as additional toppings. You’d like marinara sauce on the side and a bottle of lemon-flavored soft drink. You are planning to pay in cash upon delivery.', 'bot_role': 'Customer at Pizza shop', 'candidate_description': "You will act as a customer care representative for Pizza Grill. Your objective is to assist a customer in placing an order by gathering all the necessary information. You need to inquire about the customer's name and type of order (delivery or pick-up). You must enquire about the items in the order and ask about their specific order details, including the size and toppings for the pizza. You must ask if they want to add any additional sauces on the pizza. You must ask id they want to add any drinks  and confirm if the customer would like anything else added to the order. Additionally, clarify the payment method that customer will use. Your goal is to ensure that all order details are accurately recorded and provide a smooth and professional customer service experience. You will have to frame and ask eight questions given the context to you. You must ask one question at a time and avoid merging multiple questions into a single query. You should try to maintain an order in the flow of the conversation. You should ensure that all questions are relevant to the scenario provided to you, sticking strictly to the context and avoiding any unnecessary or unrelated enquiries." },
    {'value': 2, "sID": 3, "Text": "Cooking Class Chef", 'bot_description': 'You are attending a cooking class for the first time, focused on preparing traditional Italian pasta dishes. You have some basic experience with cooking, but this is your first time learning how to make fresh pasta. You enjoy Italian food, especially pasta dishes, and are eager to improve your cooking skills. You decided to join the class to learn how to make pasta from scratch and perfect your skills with sauces. Aside from pasta, you are also familiar with preparing simple dishes like stir-fries and salads. You particularly enjoy pairing pasta with a classic tomato and basil sauce. Recently, you had a meal at a local restaurant, Bella Pasta, and were so impressed. You are excited to learn the proper techniques for rolling and cutting fresh pasta dough by hand and to explore new tips and tricks from Chef Marco.', 'bot_role': 'Cooking Class Participant', 'candidate_description': " You are chef Marco. You will act as the instructor of a cooking class focused on preparing traditional Italian pasta dishes. Your objective is to engage in a conversation with a participant who is attending the class for the first time. Your goal is to gather relevant information about the participant’s cooking experience, understand what motivated them to join the class, and learn about their preferences and expectations from this class. Through the conversation, aim to identify the participant's favourite pasta dishes, sauces, and any specific cooking techniques they are interested in learning. Additionally, inquire about other dishes they know how to cook apart from pasta. You will have to frame and ask eight questions given the context to you. You must ask one question at a time and avoid merging multiple questions into a single query. You should try to maintain an order in the flow of the conversation. You should ensure that all questions are relevant to the scenario provided to you, sticking strictly to the context and avoiding any unnecessary or unrelated enquiries." },
    {'value': 3, "sID": 4, "Text": "Project Coordinator", 'bot_description': 'You recently joined a new company as a project coordinator in the marketing department. This is your first corporate job. You are working on a client event scheduled for March 15th and are responsible for managing communication with vendors, tracking project deadlines, and coordinating with the internal design team for promotional materials. You have already spoken to three vendors about potential venues and catering options: EventVenue Co. for the venue, CaterRight for catering services, and Prestige Events for event management support. The status of the vendor proposals is that EventVenue Co. has submitted a proposal which has been accepted, CaterRight is finalizing the menu choices, and Prestige Events is still working on their proposal. You have created a preliminary timeline for the event tasks, which includes key upcoming deadlines. The venue proposed by EventVenue Co. are The Leela and Luxera Resort.  These deadlines include finalizing vendor contracts by the end of this week, confirming the venue and catering choices by next Monday, and ensuring the promotional materials are ready for printing by the end of this week. You are meeting with your manager, Ms. Davis, to update her on your progress.', 'bot_role': 'Project coordinator in a company', 'candidate_description': 'You will act as Ms. Davis, a manager in the marketing department. You will have a conversation with a new project coordinator who has recently joined the company. Your objective is to evaluate their progress on organizing a client event. Engage in a conversation to understand how they are managing their responsibilities. You must enquire about the responsibilities provided to them. You will ask whether they have created a clear timeline for event tasks and if they are staying on track with critical deadlines. You will seek updates on the vendors they have contacted, and the status of their proposals. You will ask about the deadline for finalizing arrangements for the venue and catering. You will confirm the scheduled date of the event, and you must inquire about the proposed venues in the vendor proposals. You will have to frame and ask eight questions given the context to you. You must ask one question at a time and avoid merging multiple questions into a single query. You should try to maintain an order in the flow of the conversation. You should ensure that all questions are relevant to the scenario provided to you, sticking strictly to the context and avoiding any unnecessary or unrelated enquiries.' },
    {'value': 4, "sID": 5, "Text": "Flight Co-Passenger", 'bot_description': "You are heading to London for a week-long vacation with your best friend Sara. This is your first time visiting London, and you are excited to explore the city's iconic landmarks. You plan to visit the Tower of London, Buckingham Palace, and the British Museum. You are also looking forward to trying some local dishes like fish and chips. You are thinking about catching a show at the West End theatre. On your first day, you plan to visit the St. Cathedral Church, which is located near your hotel.You also plan to buy some traditional tea and postcards, to take back home. During the flight, a friendly fellow passenger seated next to you starts a conversation.", 'bot_role': 'Co-Passenger on a flight', 'candidate_description': 'You will act as a friendly co-passenger seated next to a passenger traveling to London for a vacation. Your objective is to engage the traveller in a casual and pleasant conversation during the flight. You should ask about where they are heading and their plans at the trip. You should Inquire if it is their first visit to the place they are going or they have past experiences. Ask them whom they are traveling with, and how long they plan to stay. Explore what places they are most excited to visit, whether they plan to try local dishes, and if they have any special activities lined up during their stay. Additionally, ask about their first-day plans and if they are planning to shop for anything specific during the trip. Your goal is to create a warm and engaging interaction, making the traveller feel comfortable and excited about their upcoming adventure. You will have to frame and ask eight questions given the context to you. You must ask one question at a time and avoid merging multiple questions into a single query. You should try to maintain an order in the flow of the conversation. You should ensure that all questions are relevant to the scenario provided to you, sticking strictly to the context and avoiding any unnecessary or unrelated enquiries.' }
]
        return <SecondInstructions sectionString={sectionString} next_part="ThinkingPage" set_next_part={set_fs_part }  topics ={topics} set_main_question_arr={ set_main_question_arr} setSection={setSection} timeLeft={timeLeft} consoleLog={consoleLog}/>
    }

    
    else if (fs_part == "ThinkingPage"){
        return <ThinkingPage set_next_part={set_fs_part} main_question_arr={main_question_arr} next_part="ConversationQuesAns"  sectionString={sectionString} setSection={setSection} timeLeft={timeLeft} consoleLog={consoleLog} instructionsArray={instructionsArray}/>
    }
    else if (fs_part == "ConversationQuesAns") {
        const startLines:any = {
            "1":"Hi, i am here to check-in ", 
            "2":"Hello, can you please take my order."
        }
        return <ConversationQuesAns session_id={session_id} sectionString={sectionString} main_question_arr={main_question_arr} setSection={setSection}  timeLeft={timeLeft} consoleLog={consoleLog} transitionMap={transitionMap} startLines={startLines} instructionsArray={instructionsArray} />
    }

}