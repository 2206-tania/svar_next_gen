"use client"

import { Dispatch, SetStateAction, useEffect, useMemo, useRef, useState } from "react"

export default function NavBar({ currentState, isMobile, isNavBarOpen, setIsNavBarOpen, navBarItemsList }: { currentState: string, isMobile: boolean, isNavBarOpen: boolean, setIsNavBarOpen: Dispatch<SetStateAction<boolean>>, navBarItemsList:any }) {
    // const sectionsArr = [
    //     { label: 'Realtime', section: 'QuesAnsConversational' },
    //     { label: 'Dialogue Discovery', section: 'FS_Main' },
    //     { label: 'Read and Speak', section: 'RS' },
    //     { label: 'Listen and Repeat', section: 'LR' },
    //     { label: 'Listen and Summarize', section: 'LS' },
    //     { label: 'Scene Speaks', section: 'SS' },
    // ]

    const navBarWidth = useMemo(() => {
        if (isNavBarOpen == false) {
            return "w-[5%]";
        }
        else {
            return "w-[20%]";
        }
    }, [isNavBarOpen]);

    const [currentStateIndex , setCurrentStateIndex] = useState<number>(20);

    const indexCss = (state: string, indexState: string, index: number) => {
        let ind = 20 ; 
        console.log("aaa", state, currentState, navBarItemsList)
        for (let i=0;i<navBarItemsList.length;i++){
            if (navBarItemsList[i]['section']==currentState){
                ind = i;
                break;
            }
        }
        console.log("iiii", ind)
        if (state == indexState) {

            return 'bg-green-500 text-white border-green-500'
        }
        else if (index <= ind) {
            return 'bg-gray-200 text-gray-400 border-gray-400'
        }
        else {
            return 'bg-white text-gray-400 border-gray-400'
        }
    }

    useEffect(()=>{
        for (let i =0;i < navBarItemsList.length; i++){
            if(navBarItemsList[i]['section']==currentState){
                setCurrentStateIndex(i);
            }
        }
    },[currentState])

    return <div className={` ${navBarWidth} bg-gray-100 p-4 flex-col items-center  `}>
        <div className={` flex ${isNavBarOpen == true && "justify-end"} items-center`}>
            <button
                onClick={() => setIsNavBarOpen((isOpen) => (!isOpen))}
                className=" z-20 p-2 bg-gray-300 rounded-md shadow-md"
                aria-label="Toggle navigation"
            >
                <span className="block w-5 h-0.5 bg-black mb-1"></span>
                <span className="block w-4 h-0.5 bg-black mb-1"></span>
                <span className="block w-3 h-0.5 bg-black"></span>
            </button>
        </div>
        <div className="flex items-center mt-10 ">
        
            <ul className=" space-y-4 ">
                {navBarItemsList.map((state:any, index:number) => {
                    
                     return (

                        <li key={index} className={`flex items-center `}>
                             
                            <div
                                className={`flex items-center z-8 justify-center w-8 h-8 rounded-full border-2 ${indexCss(currentState, state["section"], index)}`}
                            >
                                {/* {index + 1} */}
                                {String.fromCharCode(65 + index)}
                            </div>
                            {isNavBarOpen == true && <span
                                className={`ml-4 ${currentState == state["section"] ? 'text-black font-bold' : 'text-gray-400'
                                    }`}
                            >
                                {state["label"]}
                            </span>}
                        </li>
                    )
                })}
            </ul>
        </div>

    </div>
}