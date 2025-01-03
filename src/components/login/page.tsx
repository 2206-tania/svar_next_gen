"use client"

import { useState } from "react";
import { ToastContainer } from "react-toastify";
import { toast } from "react-toastify"
import 'react-toastify/dist/ReactToastify.css';


export default function Login({ setSection , session_id}) {
    const [userName, setUserName] = useState('');
    const [email, setEmail] = useState('');
    const moduleID = "1234"
    
    const handleSubmit = async() => {
        if (userName.trim() == "") {
            console.log("ad", userName)
            // alert("Invalid username");
            toast("Invalid Username");
            return;
        }
        else if (email.trim() == "" || email.split("@").length < 2 || email.split("@")[0].trim() == "" || email.split("@")[1].trim() == "") {
            toast("Invalid Email");
            return;
        }
        try {
            const message = `[${new Date().toISOString()}] `  + "candidate details are : "+ JSON.stringify({"name":userName.trim(), "email":email.trim()});
            console.log(message)
            const response = await fetch('https://labs.shl.com/svar-next-gen-frontend/save_fs_logs', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ logs: [message], session_id: session_id.current, moduleId: moduleID }),
            });

            if (!response.ok) {
                throw new Error(`Failed to send logs: ${response.statusText}`);
            }

            // consoleLog('Logs sent to backend:' + logBatch);
            // return await response.json();
        } catch (error) {
            console.log('Error sending logs to backend:' + JSON.stringify(error));
            // return { success: false, message: error.message };
        }
        setSection("SystemRequirements");
    }


    return (
        <main className="flex-grow flex h-full flex-col justify-center items-center p-4">
            <div className=" w-[100%] lg:w-[60%]  h-full bg-white rounded-lg shadow-lg p-4 flex flex-col justify-between items-center">
                <div className='w-full'>
                    <h2 className="text-2xl font-bold  text-left mb-1">Login</h2>
                    <hr className='mb-2'></hr>

                </div>
                <div className="w-full flex-col items-center  ">
                    <div className=' flex-col  w-[90%] lg:w-[50%]  mt-4 mx-auto'>
                        <h3 className="text-lg font-semibold mb-2 text-gray-700  w-[90%] lg:w-[50%] ">Name</h3>
                        <input
                            type="text"
                            placeholder="XYZ"
                            className="border rounded-lg p-2 w-[90%] "
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                        />
                    </div>
                    <div className=' flex-col justify-center mt-4 w-[90%] lg:w-[50%] mx-auto'>
                        <h3 className="text-lg font-semibold mb-2 text-gray-700  w-[90%] lg:w-[50%]">Email</h3>
                        <input
                            type="email"
                            placeholder="example@gmail.com"
                            value={email}
                            onChange={(e) => { setEmail(e.target.value) }}
                            className="border rounded-lg p-2 w-[90%] "
                        />
                    </div>
                </div>
                <div className="flex-grow"></div>

                <ToastContainer />
                <div className='h-[3%]' ></div>
            </div>
            <button
                className={`bg-blue-500 text-white font-semibold py-2 px-6 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 mt-4 ${'hover:bg-blue-600'
                    }`}
                onClick={handleSubmit}
            >
                Next
            </button>
        </main>
    )
}