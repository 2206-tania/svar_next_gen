"use client"
import { Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react';


export default function NewInstructions({ sectionString, next_part, set_next_part, instructions, audioPath , topics , set_main_question_arr }) {
    const audioRef = useRef<HTMLAudioElement>(null);

    useEffect(() => { audioRef.current?.load() }, [])

    // const topics = [
    //     { 'value': 0, "sID": 1, "Text": 'Hotel Receptionist', 'bot_description': "Your name is Alex Morgan, and you are checking into Hotel Vista Grand for a business trip. You have a reservation under your name for a three-night stay, with check-in scheduled for today and a planned check-out time of 11:00 AM on your departure day. You specifically requested a quiet room on a higher floor with a good view. You like Italian and chinese food. You are also interested in information about the hotel's gym, restaurant, and any other amenities available to guests. Additionally, you would like to know about nearby dining options and transportation services for exploring the city in your free time. You are carrying your passport ID for verification. Upon arrival, you will speak with the receptionist, to finalize your check-in.", 'bot_role': 'hotel guest', 'candidate_description': 'You are Emily, a hotel receptionist at Hotel Vista Grand. You will be having a chat with a guest checking into the hotel. Your objective is to verify the guest’s reservation by asking for their full name and confirming the details of their stay, which includes the number of nights and the planned check-out time. You must enquire about any specific room preferences, such as room type or location. Ask which hotel amenities they would like information about, such as the gym, restaurant, or other services. Gather details about their food preferences and check if they require any transportation services during their stay. Finally, ask which valid ID they are carrying for identification for the check-in process. You will have to frame and ask eight questions given the context to you. You must ask one question at a time and avoid merging multiple questions into a single query. You should try to maintain an order in the flow of the conversation. You should ensure that all questions are relevant to the scenario provided to you, sticking strictly to the context and avoiding any unnecessary or unrelated enquiries.' },
    //     { 'value': 1, "sID": 2, "Text": "Cooking Class Participant", 'bot_description': 'You are attending a cooking class for the first time, focused on preparing traditional Italian pasta dishes. You have some basic experience with cooking, but this is your first time learning how to make fresh pasta. You enjoy Italian food, especially pasta dishes, and are eager to improve your cooking skills. You decided to join the class to learn how to make pasta from scratch and perfect your skills with sauces. Aside from pasta, you are also familiar with preparing simple dishes like stir-fries and salads. You particularly enjoy pairing pasta with a classic tomato and basil sauce. Recently, you had a meal at a local restaurant, Bella Pasta, and were so impressed. You are excited to learn the proper techniques for rolling and cutting fresh pasta dough by hand and to explore new tips and tricks from Chef Marco.', 'bot_role': 'Cooking Class Participant', 'candidate_description': " You are chef Marco. You will act as the instructor of a cooking class focused on preparing traditional Italian pasta dishes. Your objective is to engage in a conversation with a participant who is attending the class for the first time. Your goal is to gather relevant information about the participant’s cooking experience, understand what motivated them to join the class, and learn about their preferences and expectations from this class. Through the conversation, aim to identify the participant's favourite pasta dishes, sauces, and any specific cooking techniques they are interested in learning. Additionally, inquire about other dishes they know how to cook apart from pasta. You will have to frame and ask eight questions given the context to you. You must ask one question at a time and avoid merging multiple questions into a single query. You should try to maintain an order in the flow of the conversation. You should ensure that all questions are relevant to the scenario provided to you, sticking strictly to the context and avoiding any unnecessary or unrelated enquiries." },
    //     { 'value': 2, "sID": 3, "Text": "Project coordinator in a company", 'bot_description': 'You recently joined a new company as a project coordinator in the marketing department. This is your first corporate job. You are working on a client event scheduled for March 15th and are responsible for managing communication with vendors, tracking project deadlines, and coordinating with the internal design team for promotional materials. You have already spoken to three vendors about potential venues and catering options: EventVenue Co. for the venue, CaterRight for catering services, and Prestige Events for event management support. The status of the vendor proposals is that EventVenue Co. has submitted a proposal which has been accepted, CaterRight is finalizing the menu choices, and Prestige Events is still working on their proposal. You have created a preliminary timeline for the event tasks, which includes key upcoming deadlines. The venue proposed by EventVenue Co. are The Leela and Luxera Resort.  These deadlines include finalizing vendor contracts by the end of this week, confirming the venue and catering choices by next Monday, and ensuring the promotional materials are ready for printing by the end of this week. You are meeting with your manager, Ms. Davis, to update her on your progress.', 'bot_role': 'Project coordinator in a company', 'candidate_description': 'You will act as Ms. Davis, a manager in the marketing department. You will have a conversation with a new project coordinator who has recently joined the company. Your objective is to evaluate their progress on organizing a client event. Engage in a conversation to understand how they are managing their responsibilities. You must enquire about the responsibilities provided to them. You will ask whether they have created a clear timeline for event tasks and if they are staying on track with critical deadlines. You will seek updates on the vendors they have contacted, and the status of their proposals. You will ask about the deadline for finalizing arrangements for the venue and catering. You will confirm the scheduled date of the event, and you must inquire about the proposed venues in the vendor proposals. You will have to frame and ask eight questions given the context to you. You must ask one question at a time and avoid merging multiple questions into a single query. You should try to maintain an order in the flow of the conversation. You should ensure that all questions are relevant to the scenario provided to you, sticking strictly to the context and avoiding any unnecessary or unrelated enquiries.' },
    //     { 'value': 3, "sID": 4, "Text": "Customer at Pizza shop", 'bot_description': 'Your name is Peter, and you are calling Pizza Grill to place an order for home delivery. You are ordering a large pepperoni pizza with extra cheese and mushrooms as additional toppings. You’d like marinara sauce on the side and a bottle of lemon-flavored soft drink. You are planning to pay in cash upon delivery.', 'bot_role': 'Customer at Pizza shop', 'candidate_description': "You will act as a customer care representative for Pizza Grill. Your objective is to assist a customer in placing an order by gathering all the necessary information. You need to inquire about the customer's name and type of order (delivery or pick-up). You must enquire about the items in the order and ask about their specific order details, including the size and toppings for the pizza. You must ask if they want to add any additional sauces on the pizza. You must ask id they want to add any drinks  and confirm if the customer would like anything else added to the order. Additionally, clarify the payment method that customer will use. Your goal is to ensure that all order details are accurately recorded and provide a smooth and professional customer service experience. You will have to frame and ask eight questions given the context to you. You must ask one question at a time and avoid merging multiple questions into a single query. You should try to maintain an order in the flow of the conversation. You should ensure that all questions are relevant to the scenario provided to you, sticking strictly to the context and avoiding any unnecessary or unrelated enquiries." },
    //     { 'value': 4, "sID": 5, "Text": "Co-Passenger on a flight", 'bot_description': "You are heading to London for a week-long vacation with your best friend Sara. This is your first time visiting London, and you are excited to explore the city's iconic landmarks. You plan to visit the Tower of London, Buckingham Palace, and the British Museum. You are also looking forward to trying some local dishes like fish and chips. You are thinking about catching a show at the West End theatre. On your first day, you plan to visit the St. Cathedral Church, which is located near your hotel.You also plan to buy some traditional tea and postcards, to take back home. During the flight, a friendly fellow passenger seated next to you starts a conversation.", 'bot_role': 'Co-Passenger on a flight', 'candidate_description': 'You will act as a friendly co-passenger seated next to a passenger traveling to London for a vacation. Your objective is to engage the traveller in a casual and pleasant conversation during the flight. You should ask about where they are heading and their plans at the trip. You should Inquire if it is their first visit to the place they are going or they have past experiences. Ask them whom they are traveling with, and how long they plan to stay. Explore what places they are most excited to visit, whether they plan to try local dishes, and if they have any special activities lined up during their stay. Additionally, ask about their first-day plans and if they are planning to shop for anything specific during the trip. Your goal is to create a warm and engaging interaction, making the traveller feel comfortable and excited about their upcoming adventure. You will have to frame and ask eight questions given the context to you. You must ask one question at a time and avoid merging multiple questions into a single query. You should try to maintain an order in the flow of the conversation. You should ensure that all questions are relevant to the scenario provided to you, sticking strictly to the context and avoiding any unnecessary or unrelated enquiries.' }
    // ]
    const [selectedTopic, setSelectedTopic] = useState(0);
    useEffect(() => {
          set_main_question_arr([topics[selectedTopic]]);
      }, [selectedTopic])

    const instructionsArray = [
        "Based on the above selected role, a scenario description will be provided to you in the next screen.",
"Please ask scenario-based questions to gather information from the system. Avoid irrelevant questions.",
"Please ask one question at a time and wait for the system response before proceeding. ",
"A maximum of 8 questions are allowed to complete the required task.",
`To end the assessment, you may click on "Exit Conversation" or make a closing statement.`,
    ]


    const updateQuestion = () => {
        set_next_part(next_part)
    };

    return (
        <main className="flex-grow flex h-full flex-col justify-center items-center p-4">
            <div className="w-[100%] h-full bg-white rounded-lg flex flex-col justify-between items-center">
                <div className='w-full'>
                    <h2 className="text-2xl font-semibold  text-left mb-1">{sectionString}</h2>
                    <hr className='mb-2 border-orange-500	'></hr>
                    <div className='w-[100%] lg:w-[60%] mx-auto flex-col'>
                        {/* <div ></div> */}
                        <div className=' m-2 pt-2 font-semibold'>
                            Please select your role for this assessment
                        </div>

                        <div className=' m-2 mb-16'>
                            <select
                                value={selectedTopic}
                                onChange={(e) => setSelectedTopic(e.target.value)}
                                className="w-[60%] p-0.5 border border-gray-500 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            >
                                {topics.map((item) => { return (<option key={item['value']} value={item['value']}>{item['Text']}</option>) })}
                            </select>
                        </div>
                        <div className='h-[10%]' ></div>
                        <div className='text-left w-full' >
                            {/* <p className="text-gray-700 text-md font-medium leading-relaxed  rounded-lg text-justify ">
                                {instructions}
                            </p> */}
                            <ul className="list-disc pl-6">
                                {instructionsArray.map((instruction, index) => (
                                    <li key={index} className="text-gray-800 text-justify">{instruction}</li>
                                ))}
                                
                            </ul>
                            <div className='text-justify mt-8 '>
                                Click on the "Next" button below to move to the assessment
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex-grow"></div>
                <button
                    className={`bg-green-500 text-white font-semibold py-2 px-6 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 mt-4 ${'hover:bg-green-700'
                        }`}
                    onClick={updateQuestion}
                >
                    Next
                </button>
            </div>

        </main>
    )
}