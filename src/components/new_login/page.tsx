"use client"

import { Button, Input } from "@nextui-org/react";
import { Dispatch, MutableRefObject, SetStateAction, useEffect, useMemo, useState } from "react";
import { ToastContainer } from "react-toastify";
import { toast } from "react-toastify"
import 'react-toastify/dist/ReactToastify.css';


// export const MailIcon = (props) => {
//     return (
//         <svg
//             aria-hidden="true"
//             fill="none"
//             focusable="false"
//             height="1em"
//             role="presentation"
//             viewBox="0 0 24 24"
//             width="1em"
//             {...props}
//         >
//             <path
//                 d="M17 3.5H7C4 3.5 2 5 2 8.5V15.5C2 19 4 20.5 7 20.5H17C20 20.5 22 19 22 15.5V8.5C22 5 20 3.5 17 3.5ZM17.47 9.59L14.34 12.09C13.68 12.62 12.84 12.88 12 12.88C11.16 12.88 10.31 12.62 9.66 12.09L6.53 9.59C6.21 9.33 6.16 8.85 6.41 8.53C6.67 8.21 7.14 8.15 7.46 8.41L10.59 10.91C11.35 11.52 12.64 11.52 13.4 10.91L16.53 8.41C16.85 8.15 17.33 8.2 17.58 8.53C17.84 8.85 17.79 9.33 17.47 9.59Z"
//                 fill="currentColor"
//             />
//         </svg>
//     );
// };

export default function NewLogin({ setSection , session_id, userNameRef, consoleLog, transitionMap}:{setSection:Dispatch<SetStateAction<string>> , session_id:MutableRefObject<string | null> , userNameRef:MutableRefObject<string>, consoleLog : (msg: string) => void ,  transitionMap:any} ) {
    const [userName, setUserName] = useState('');
    const [email, setEmail] = useState('');
    const moduleID = "1234"
    const [clicked , setClicked] = useState(false);

    const validateEmail = (value: string) => value.match(/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i);
    const isInvalidEmail = useMemo(() => {
        // if (clicked == false){
        //     return false ;
        // }
        
        // if (email == "" && clicked == true) return true;
        if (email === "") return false;
        

        return validateEmail(email) ? false : true;
    }, [email, clicked]);

    const isInvalidUserName = useMemo(()=>{
        if (clicked == false){
            return false ; 
        }
        return (userName.length <3  && userName.length!=0)|| (userName.length==0 &&clicked);
    },[userName, clicked])

    const handleSubmit = async () => {
        userNameRef.current =userName;
        setClicked(true);
        console.log("aaaaa", isInvalidEmail);
        if (isInvalidEmail == true || email ==""){
            toast("Please enter a valid email address");
            return;
        }
        if ( isInvalidUserName == true || userName == "" ){
            toast("Please enter a valid user name")
            return ; 
        }
        try {
            sessionStorage.setItem('userName', userName.trim());
            const message =  "candidate details are : " + JSON.stringify({ "name": userName.trim(), "email": email.trim() });
            consoleLog(message)
            // const response = await fetch('https://labs.shl.com/svar-next-gen-frontend/save_fs_logs', {
            //     method: 'POST',
            //     headers: {
            //         'Content-Type': 'application/json',
            //     },
            //     body: JSON.stringify({ logs: [message], session_id: session_id.current, moduleId: moduleID }),
            // });

            // if (!response.ok) {
            //     throw new Error(`Failed to send logs: ${response.statusText}`);
            // }
            // else {
            //     setSection("SystemRequirements");
            // }

            // setSection("SystemRequirements")
            console.log("aaaa", transitionMap)
            setSection(transitionMap["NewLogin"]);

            

            // consoleLog('Logs sent to backend:' + logBatch);
            // return await response.json();
        } catch (error) {
            console.log('Error sending logs to backend:' + JSON.stringify(error));
            // return { success: false, message: error.message };
        }
        // setSection("SystemRequirements")
        
    }



    return (
        <div className="flex flex-col items-center justify-center h-full w-full bg-white">
         <ToastContainer />
            <div className="text-2xl font-bold mb-4 text-center ">
                Login
            </div>
            <div className="flex flex-col gap-4 p-4 round-lg w-full max-w-sm" >
                <div className="">
                    <Input
                        isRequired
                        label="Name"
                        labelPlacement="outside"
                        name="name"
                        placeholder="Enter your name"
                        classNames={
                            {
                                // "inputWrapper":"bg-blue-300 hover:bg-blue-500"
                                // "input":"font-bold",
                                "label":"font-bold"
                            }
                        }
                        isInvalid={  isInvalidUserName }
                        errorMessage="Enter a valid name"
                        value={userName}
                        isClearable
                        onValueChange={setUserName}
                        type="string"
                    // validate={(value)=>{if (value.length <=3){return "Enter "}}}
                    />
                </div>
                <div>
                    <Input
                        isRequired
                        label="Email"
                        // startContent={
                        //     <MailIcon className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                        //   }
                        classNames={{
                            "label":"font-bold"
                        }}                        
                        errorMessage="Enter a valid email address"
                        isInvalid={isInvalidEmail}
                        labelPlacement="outside"
                        onValueChange={setEmail}
                        isClearable
                        name="email"
                        placeholder="Enter your email"
                        type="email"
                        value={email}
                        onChange={(e)=>{setEmail(e.target.value)}}
                    />
                </div>
            </div>
            <div className="submit button  w-[15%]" >
                <Button  className="bg-gray-500 hover:bg-green-500 text-white w-full" type="submit" onClick={handleSubmit}  > Submit </Button>
            </div>
            {/* <div className="for signup"></div> */}
        </div>
    )
}